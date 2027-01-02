import assert from 'node:assert/strict';
import { randomBytes,randomUUID } from 'node:crypto';
import { SignJWT } from 'jose';
import { createApplication } from '../../dist/application.js';
import { parseEnvironment } from '../../dist/config/environment.js';

export async function checkMessages(source,base) {
  const config=parseEnvironment({NODE_ENV:'test',DATABASE_URL:base.database.url,DATABASE_TIMEOUT_MS:'10000',AUTH_MODE:'fake',AUTH_SESSION_SECRET:randomBytes(32).toString('hex'),AUTH_FAKE_SECRET:randomBytes(32).toString('hex'),AUTH_ALLOW_REGISTRATION:'true'});
  const app=await createApplication(config,false);
  try {
    await app.listen(0,'127.0.0.1');const origin=await app.getUrl();
    const call=async(path,body,s,method=body===undefined?'GET':'POST')=>{
      const r=await fetch(origin+'/v1'+path,{method,headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(s?{Authorization:'Bearer '+s.accessToken}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
      const v=await r.json();return {status:r.status,data:r.ok?v.data:v.error};
    };
    const login=async suffix=>{
      const proof=await new SignJWT({}).setProtectedHeader({alg:'HS256'}).setSubject('msg-'+suffix).setIssuer('translated-app-development').setAudience('google-development').setIssuedAt().setExpirationTime('5m').sign(Buffer.from(config.auth.fakeSecret,'hex'));
      const s=(await call('/auth/google/exchange',{proof,deviceId:'message-fixture'})).data;
      assert.equal((await call('/me/onboarding',{username:'msg_'+suffix,displayName:'原文 👋',receiveLanguage:'ja',interfaceLanguage:'vi'},s)).status,201);return s;
    };
    const a=await login('a'),b=await login('b'),c=await login('c'),d=await login('d');
    const creates=await Promise.all([call('/conversations',{peerUserId:b.userId},a),call('/conversations',{peerUserId:a.userId},b)]);
    assert.equal(creates.filter(x=>x.status===201).length,1);assert.equal(creates.filter(x=>x.status===200).length,1);
    const create=creates.find(x=>x.status===201);
    assert.equal(create.status,201,'create conversation route');const id=create.data.id;
    assert.equal((await call('/conversations',{peerUserId:a.userId},b)).data.id,id);
    assert.equal((await call('/conversations',{peerUserId:b.userId},a)).status,200);
    const route='/conversations/'+id+'/messages';
    const payload={clientMessageId:randomUUID(),kind:'text',originalText:'  Xin cha\u0300o 👋\n日本語  '};
    assert.equal((await call(route,payload)).status,401);
    assert.equal((await call(route,payload,c)).status,404);
    assert.equal((await call(route,undefined,c)).status,404);
    const race=await Promise.all(Array.from({length:4},()=>call(route,payload,a)));
    assert.equal(race.filter(x=>x.status===201).length,1);assert.equal(race.filter(x=>x.status===200).length,3);
    const m=race[0].data;assert.equal(m.originalText,payload.originalText);assert.equal(m.sequence,'1');assert.equal(m.targetLanguage,'ja');assert.equal(m.settingsVersion,'1');assert.equal(m.messageVersion,'1');assert.equal(m.translation.status,'pending');
    assert.ok(race.every(x=>x.data.id===m.id));
    assert.equal((await call(route,{...payload,originalText:'changed'},a)).data.code,'CLIENT_MESSAGE_CONFLICT');
    assert.equal((await call(route,{...payload,clientMessageId:randomUUID()},a)).data.code,'PENDING_LIMIT_REACHED');
    assert.equal((await source.query('SELECT text_used FROM contact_requests WHERE conversation_id=$1 AND requester_id=$2',[id,a.userId]))[0].text_used,1);
    const [stored]=await source.query('SELECT contact_mode,contact_request_id,contact_request_version FROM messages WHERE id=$1',[m.id]);assert.equal(stored.contact_mode,'request');assert.ok(stored.contact_request_id);assert.equal(stored.contact_request_version,'1');
    for(const table of ['message_translations','translation_jobs','outbox_events'])assert.equal((await source.query('SELECT count(*)::int n FROM '+table+' WHERE message_id=$1',[m.id]))[0].n,1);
    await source.query("UPDATE message_translations SET status='translated',provider='fixture',translated_text='保存した翻訳' WHERE message_id=$1",[m.id]);
    assert.equal((await call(route+'/'+m.id,undefined,a)).data.translation.translatedText,null);
    assert.equal((await call(route+'/'+m.id,undefined,b)).data.translation.translatedText,'保存した翻訳');
    await call('/me/blocks/'+b.userId,{},a,'PUT');
    for(const s of [a,b]) {
      assert.equal((await call(route,undefined,s)).data.items[0].id,m.id);
      assert.equal((await call('/conversations/'+id,undefined,s)).data.peer,null);
      assert.equal((await call('/conversations',undefined,s)).data.items.find(x=>x.id===id).peer,null);
    }
    assert.equal((await call(route,{...payload,clientMessageId:randomUUID()},a)).status,404);
    assert.equal((await call(route,payload,a)).status,200);
    await call('/me/blocks/'+b.userId,undefined,a,'DELETE');
    await call('/me/following/'+b.userId,{},a,'PUT');await call('/me/following/'+a.userId,{},b,'PUT');
    for(const originalText of ['', '   ','x'.repeat(2001),'\u0000','\ud800'])assert.equal((await call(route,{clientMessageId:randomUUID(),kind:'text',originalText},a)).status,400);
    assert.equal((await call(route,{...payload,clientMessageId:randomUUID(),targetLanguage:'en'},a)).status,400);
    assert.equal((await call(route,{...payload,clientMessageId:randomUUID(),kind:'image'},a)).status,400);
    const writes=await Promise.all(Array.from({length:8},(_,i)=>call(route,{clientMessageId:randomUUID(),kind:'text',originalText:i===0?'👋'.repeat(2000):'concurrent '+i},a)));
    assert.ok(writes.every(x=>x.status===201));assert.equal(new Set(writes.map(x=>x.data.sequence)).size,8);
    const page=(await call(route+'?limit=3',undefined,b)).data;assert.equal(page.items.length,3);assert.equal(page.hasMore,true);
    const extra=await call(route,{clientMessageId:randomUUID(),kind:'text',originalText:'new after page'},a);assert.equal(extra.status,201);
    const next=(await call(route+'?limit=3&beforeSequence='+page.nextBeforeSequence,undefined,b)).data;
    assert.ok(next.items.every(x=>BigInt(x.sequence)<BigInt(page.nextBeforeSequence)));assert.ok(next.items.every(x=>!page.items.some(y=>x.id===y.id)));
    const seen=new Set([...page.items,...next.items].map(x=>x.id));let continuation=next;
    while(continuation.hasMore){
      continuation=(await call(route+'?limit=3&beforeSequence='+continuation.nextBeforeSequence,undefined,b)).data;
      for(const row of continuation.items){assert.ok(!seen.has(row.id));seen.add(row.id);}
    }
    assert.equal(seen.size,9);assert.equal(continuation.nextBeforeSequence,null);assert.ok(!seen.has(extra.data.id));
    for(const suffix of ['?beforeSequence=0','?beforeSequence=9223372036854775808','?beforeSequence=1%0A','?limit=101','?cursor=abc','?limit=2&limit=3'])assert.equal((await call(route+suffix,undefined,a)).status,400);
    const cd=(await call('/conversations',{peerUserId:d.userId},c)).data.id;
    // Outbox failure must undo the pending slot, sequence, message, translation and job.
    await source.query(`CREATE FUNCTION test_reject_outbox09() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.conversation_id='${cd}'::uuid THEN RAISE EXCEPTION 'fixture'; END IF; RETURN NEW; END $$; CREATE TRIGGER test_outbox09 BEFORE INSERT ON outbox_events FOR EACH ROW EXECUTE FUNCTION test_reject_outbox09()`);
    const failedPayload={clientMessageId:randomUUID(),kind:'text',originalText:'private rollback fixture'};
    try {const failure=await call('/conversations/'+cd+'/messages',failedPayload,c);assert.equal(failure.status,500);assert.ok(!JSON.stringify(failure).includes(failedPayload.originalText));}
    finally {await source.query('DROP TRIGGER test_outbox09 ON outbox_events; DROP FUNCTION test_reject_outbox09()');}
    assert.equal((await source.query('SELECT last_sequence FROM conversations WHERE id=$1',[cd]))[0].last_sequence,'0');
    assert.equal((await source.query('SELECT count(*)::int n FROM messages WHERE conversation_id=$1',[cd]))[0].n,0);
    assert.equal((await source.query('SELECT coalesce(sum(text_used),0)::int n FROM contact_requests WHERE conversation_id=$1',[cd]))[0].n,0);
    assert.equal((await call('/conversations/'+cd+'/messages',failedPayload,c)).status,201);
    assert.equal((await call('/conversations/'+cd+'/messages',payload,a)).status,404);
    const ac=(await call('/conversations',{peerUserId:c.userId},a)).data.id;
    assert.equal((await call('/conversations/'+ac+'/messages',payload,a)).data.code,'CLIENT_MESSAGE_CONFLICT');
    const list=(await call('/conversations?limit=1',undefined,a)).data;assert.equal(list.hasMore,true);
    assert.equal((await call('/conversations?cursor='+encodeURIComponent(list.nextCursor),undefined,b)).status,400);
    const listNext=(await call('/conversations?limit=1&cursor='+encodeURIComponent(list.nextCursor),undefined,a)).data;assert.notEqual(listNext.items[0].id,list.items[0].id);
    const waitBlocked=async pid=>{
      for(let i=0;i<150;i++){
        const [r]=await source.query('SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE datname=current_database() AND $1::int=ANY(pg_blocking_pids(pid))) AS waiting',[pid]);
        if(r.waiting)return;await new Promise(resolve=>setTimeout(resolve,20));
      }throw Error('Expected PostgreSQL lock wait');
    };
    // Settings wins first: send waits and snapshots the committed new version.
    const settingsLock=source.createQueryRunner();let waitingSend;
    try {
      await settingsLock.connect();await settingsLock.startTransaction();
      const [pid]=await settingsLock.query('SELECT pg_backend_pid() pid');
      await settingsLock.query("UPDATE user_settings SET receive_language='en' WHERE user_id=$1",[b.userId]);
      waitingSend=call(route,{clientMessageId:randomUUID(),kind:'text',originalText:'settings before send'},a);
      await waitBlocked(pid.pid);await settingsLock.commitTransaction();
      const accepted=await waitingSend;assert.equal(accepted.status,201);assert.equal(accepted.data.targetLanguage,'en');assert.equal(accepted.data.settingsVersion,'2');
      assert.equal((await call(route+'/'+m.id,undefined,b)).data.targetLanguage,'ja');
    }finally{if(settingsLock.isTransactionActive)await settingsLock.rollbackTransaction();await settingsLock.release();if(waitingSend)await waitingSend.catch(()=>undefined);}
    // Send wins first: while outbox is locked, no ack or uncommitted row is visible.
    const outboxLock=source.createQueryRunner();let commitSend,settingsUpdate,acknowledged=false;
    const commitPayload={clientMessageId:randomUUID(),kind:'text',originalText:'commit visibility'};
    try {
      await outboxLock.connect();await outboxLock.startTransaction();
      const [pid]=await outboxLock.query('SELECT pg_backend_pid() pid');
      await outboxLock.query('LOCK TABLE outbox_events IN EXCLUSIVE MODE');
      commitSend=call(route,commitPayload,a).then(r=>{acknowledged=true;return r;});await waitBlocked(pid.pid);
      assert.equal(acknowledged,false);
      assert.equal((await source.query('SELECT count(*)::int n FROM messages WHERE sender_id=$1 AND client_message_id=$2',[a.userId,commitPayload.clientMessageId]))[0].n,0);
      settingsUpdate=call('/me/settings',{receiveLanguage:'vi',interfaceLanguage:'vi',expectedSettingsVersion:'2'},b,'PUT');
      let settingsWait=false;
      for(let i=0;i<150;i++){
        const [r]=await source.query("SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE datname=current_database() AND query LIKE 'SELECT%user_settings%FOR UPDATE%' AND cardinality(pg_blocking_pids(pid))>0) AS waiting");
        if(r.waiting){settingsWait=true;break;}await new Promise(resolve=>setTimeout(resolve,20));
      }
      assert.equal(settingsWait,true,'settings update waits behind accepted send');
      await outboxLock.commitTransaction();
      const committed=await commitSend;assert.equal(committed.status,201);assert.equal(committed.data.targetLanguage,'en');assert.equal(committed.data.settingsVersion,'2');
      assert.equal((await settingsUpdate).status,200);
    }finally{if(outboxLock.isTransactionActive)await outboxLock.rollbackTransaction();await outboxLock.release();if(commitSend)await commitSend.catch(()=>undefined);if(settingsUpdate)await settingsUpdate.catch(()=>undefined);}
    // Revoke while send waits for settings: no message or pending reservation may commit.
    const e=await login('revoked');const eb=(await call('/conversations',{peerUserId:b.userId},e)).data.id;
    const revokeLock=source.createQueryRunner();let denied;
    try {
      await revokeLock.connect();await revokeLock.startTransaction();const [pid]=await revokeLock.query('SELECT pg_backend_pid() pid');
      await revokeLock.query('SELECT user_id FROM user_settings WHERE user_id=$1 FOR UPDATE',[b.userId]);
      denied=call('/conversations/'+eb+'/messages',{clientMessageId:randomUUID(),kind:'text',originalText:'must not persist'},e);
      await waitBlocked(pid.pid);await source.query('UPDATE user_sessions SET revoked_at=clock_timestamp() WHERE id=$1',[e.sessionId]);
      await revokeLock.commitTransaction();assert.equal((await denied).status,401);
      assert.equal((await source.query('SELECT count(*)::int n FROM messages WHERE conversation_id=$1',[eb]))[0].n,0);
    }finally{if(revokeLock.isTransactionActive)await revokeLock.rollbackTransaction();await revokeLock.release();if(denied)await denied.catch(()=>undefined);}
    // Another API instance sees the same persisted idempotency key, not an in-memory cache.
    const second=await createApplication(config,false);
    try {
      await second.listen(0,'127.0.0.1');
      const response=await fetch((await second.getUrl())+'/v1'+route,{method:'POST',headers:{Authorization:'Bearer '+a.accessToken,'Content-Type':'application/json'},body:JSON.stringify(payload)});
      assert.equal(response.status,200);assert.equal((await response.json()).data.id,m.id);
    }finally{await second.close();}
    const counts=async()=> (await source.query('SELECT (SELECT count(*)::int FROM translation_jobs) jobs,(SELECT count(*)::int FROM outbox_events) events'))[0];
    const beforeRead=await counts();await call(route,undefined,a);await call(route,undefined,b);await call('/conversations',undefined,a);assert.deepEqual(await counts(),beforeRead);
    // Account-wide limit includes messages across conversations, and exact retries are free.
    let accepted=(await source.query('SELECT count(*)::int n FROM messages WHERE sender_id=$1',[a.userId]))[0].n;
    for(;accepted<29;accepted++)assert.equal((await call(route,{clientMessageId:randomUUID(),kind:'text',originalText:'rate fixture'},a)).status,201);
    const boundary=await Promise.all([call(route,{clientMessageId:randomUUID(),kind:'text',originalText:'boundary'},a),call('/conversations/'+ac+'/messages',{clientMessageId:randomUUID(),kind:'text',originalText:'boundary other'},a)]);
    assert.equal(boundary.filter(x=>x.status===201).length,1);assert.equal(boundary.filter(x=>x.status===429&&x.data.code==='RATE_LIMITED').length,1);
    const exceeded=await Promise.all([call(route,{clientMessageId:randomUUID(),kind:'text',originalText:'over'},a),call('/conversations/'+ac+'/messages',{clientMessageId:randomUUID(),kind:'text',originalText:'over other'},a)]);
    assert.ok(exceeded.every(x=>x.status===429&&x.data.code==='RATE_LIMITED'));
    assert.equal((await call(route,payload,a)).status,200);
    assert.equal((await call(route,{...payload,originalText:'changed'},a)).status,409);
    await source.query("UPDATE messages SET accepted_at=clock_timestamp()-interval '61 seconds' WHERE sender_id=$1",[a.userId]);
    assert.equal((await call(route,{clientMessageId:randomUUID(),kind:'text',originalText:'after window'},a)).status,201);
    // Bigints must survive HTTP and the JSON summary projection without Number rounding.
    const f=await login('bigint');
    await source.query('DELETE FROM user_settings WHERE user_id=$1',[f.userId]);
    await source.query("INSERT INTO user_settings(user_id,receive_language,interface_language,version) VALUES($1,'ja','vi',9223372036854775806)",[f.userId]);
    const bf=(await call('/conversations',{peerUserId:f.userId},b)).data.id;
    await source.query('UPDATE conversations SET last_sequence=9007199254740992 WHERE id=$1',[bf]);
    const big=await call('/conversations/'+bf+'/messages',{clientMessageId:randomUUID(),kind:'text',originalText:'bigint snapshot'},b);
    assert.equal(big.status,201);assert.equal(big.data.sequence,'9007199254740993');assert.equal(big.data.settingsVersion,'9223372036854775806');
    const bigSummary=(await call('/conversations/'+bf,undefined,f)).data;
    assert.equal(bigSummary.lastSequence,'9007199254740993');assert.equal(bigSummary.lastMessage.sequence,'9007199254740993');assert.equal(bigSummary.lastMessage.settingsVersion,'9223372036854775806');assert.equal(bigSummary.unreadCount,'1');
    assert.equal((await call('/conversations/'+bf+'/request',{decision:'declined',expectedRequestVersion:'1'},f,'PUT')).status,200);
    assert.equal((await call('/conversations/'+bf+'/messages',undefined,b)).data.items[0].id,big.data.id);
    assert.equal((await call('/conversations/'+bf+'/messages/'+m.id,undefined,b)).status,404);
    assert.equal((await call('/conversations/'+bf+'/request',{decision:'accepted',expectedRequestVersion:'2'},f,'PUT')).status,200);
    assert.equal((await call('/me/settings',{receiveLanguage:'vi',interfaceLanguage:'vi',expectedSettingsVersion:'9223372036854775806'},f,'PUT')).status,200);
    const max=await call('/conversations/'+bf+'/messages',{clientMessageId:randomUUID(),kind:'text',originalText:'max settings'},b);
    assert.equal(max.data.settingsVersion,'9223372036854775807');assert.equal(max.data.targetLanguage,'vi');
    await source.query('UPDATE messages SET revoked_at=clock_timestamp() WHERE id=$1',[big.data.id]);
    const tombstone=(await call('/conversations/'+bf+'/messages/'+big.data.id,undefined,f)).data;
    assert.equal(tombstone.state,'revoked');assert.equal(tombstone.originalText,null);assert.equal(tombstone.translation,null);
    await assert.rejects(source.query('UPDATE messages SET contact_request_version=2 WHERE id=$1',[m.id]),error=>error.driverError?.code==='23514');
    const [outbox]=await source.query('SELECT payload FROM outbox_events WHERE message_id=$1',[m.id]);
    assert.equal(outbox.payload.requestVersion,'1');assert.equal(outbox.payload.messageVersion,'1');assert.ok(!JSON.stringify(outbox.payload).includes(payload.originalText));
  }catch(error){const location=error.stack?.split('\n').find(line=>/at .*messages\.mjs:\d+/.test(line));if(location)console.error(location.trim());throw error;}
  finally{await app.close();}
}
