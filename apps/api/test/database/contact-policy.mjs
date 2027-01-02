import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import { createApplication } from '../../dist/application.js';
import { parseEnvironment } from '../../dist/config/environment.js';
import { ContactPolicyService } from '../../dist/contacts/contact-policy.service.js';
import { SessionService } from '../../dist/auth/session.service.js';

export async function checkContactPolicy(source,base) {
  const config=parseEnvironment({NODE_ENV:'test',DATABASE_URL:base.database.url,DATABASE_TIMEOUT_MS:'10000',AUTH_MODE:'fake',
    AUTH_SESSION_SECRET:randomBytes(32).toString('hex'),AUTH_FAKE_SECRET:randomBytes(32).toString('hex'),AUTH_ALLOW_REGISTRATION:'true'});
  const app=await createApplication(config,false);
  try {
    await app.listen(0,'127.0.0.1');const origin=await app.getUrl();
    const request=async(path,body,session,method='POST')=>{
      const response=await fetch(origin+'/v1'+path,{method,headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(session?{Authorization:'Bearer '+session.accessToken}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
      const value=await response.json();return {status:response.status,data:response.ok?value.data:value.error};
    };
    const login=async suffix=>{
      const proof=await new SignJWT({}).setProtectedHeader({alg:'HS256'}).setSubject('policy-'+suffix).setIssuer('translated-app-development').setAudience('google-development').setIssuedAt().setExpirationTime('5m').sign(Buffer.from(config.auth.fakeSecret,'hex'));
      const session=(await request('/auth/google/exchange',{proof,deviceId:'contact-policy'})).data;
      assert.equal((await request('/me/onboarding',{username:'policy_'+suffix,displayName:'Policy fixture',receiveLanguage:'vi',interfaceLanguage:'en'},session)).status,201);
      return {...session,actor:await app.get(SessionService).authenticate(session.accessToken)};
    };
    const a=await login('a'),b=await login('b'),c=await login('c'),d=await login('d');
    const policy=app.get(ContactPolicyService);
    const withPair=(x,y,work)=>policy.withPair(x.actor,y.userId,work);
    const denied=(promise,status)=>assert.rejects(promise,error=>error.getStatus?.()===status);
    const writeFixture=async(ctx)=>{
      await policy.authorizeMessage(ctx,'text');
      const [message]=await ctx.manager.query("INSERT INTO messages(conversation_id,sender_id,recipient_id,client_message_id,kind,original_text) VALUES($1,$2,$3,gen_random_uuid(),'text','Pending slot fixture') RETURNING id",[ctx.conversationId,ctx.actor.userId,ctx.peerId]);
      return message.id;
    };
    await denied(withPair(a,b,ctx=>policy.authorizeMessage(ctx,'image')),403);
    const writes=await Promise.allSettled([withPair(a,b,writeFixture),withPair(a,b,writeFixture)]);
    assert.equal(writes.filter(x=>x.status==='fulfilled').length,1);
    assert.equal(writes.find(x=>x.status==='rejected').reason.getStatus(),429);
    const [counter]=await source.query('SELECT text_used,text_limit,conversation_id FROM contact_requests WHERE requester_id=$1 AND recipient_id=$2',[a.userId,b.userId]);
    assert.equal(counter.text_used,1);assert.equal(counter.text_limit,1);
    await assert.rejects(source.query('UPDATE contact_requests SET text_used=2 WHERE conversation_id=$1',[counter.conversation_id]),e=>e.driverError?.code==='23514');
    await assert.rejects(source.query('INSERT INTO contact_requests(conversation_id,requester_id,recipient_id) VALUES($1,$2,$3)',[counter.conversation_id,c.userId,b.userId]),e=>e.driverError?.code==='23503');
    await assert.rejects(source.query('INSERT INTO contact_requests(conversation_id,requester_id,recipient_id) VALUES($1,$2,$2)',[counter.conversation_id,b.userId]),e=>e.driverError?.code==='23514');
    await withPair(b,a,ctx=>policy.authorizeReceive(ctx,a.userId,'1'));
    await withPair(a,b,ctx=>policy.authorizeReceive(ctx,a.userId,'1'));
    await denied(withPair(a,b,ctx=>policy.authorizeReceive(ctx,b.userId)),403);
    await assert.rejects(withPair(c,d,async ctx=>{await policy.authorizeMessage(ctx,'text');throw Error('deliberate rollback');}),/deliberate rollback/);
    assert.equal((await source.query('SELECT count(*)::int AS n FROM contact_requests WHERE requester_id=$1 AND recipient_id=$2',[c.userId,d.userId]))[0].n,0);
    await withPair(c,d,writeFixture);
    const declinedRequest=(await request('/me/message-requests',{peerUserId:b.userId},c)).data;
    assert.equal((await request('/conversations/'+declinedRequest.conversationId+'/request',{decision:'declined',expectedRequestVersion:'1'},b,'PUT')).status,200);
    await denied(withPair(c,b,writeFixture),403);
    await request('/me/blocks/'+b.userId,{},c,'PUT');await request('/me/blocks/'+b.userId,undefined,c,'DELETE');
    assert.equal((await request('/me/message-requests',{peerUserId:b.userId},c)).status,403);
    await request('/me/following/'+b.userId,{},c,'PUT');await request('/me/following/'+c.userId,{},b,'PUT');
    assert.equal((await withPair(c,b,async ctx=>policy.permissions(ctx))).mode,'direct');
    await withPair(c,b,ctx=>policy.authorizeMessage(ctx,'image'));
    await request('/me/following/'+b.userId,undefined,c,'DELETE');
    assert.equal((await withPair(c,b,async ctx=>policy.permissions(ctx))).mode,'request');
    await request('/conversations/'+counter.conversation_id+'/request',{decision:'accepted',expectedRequestVersion:'1'},b,'PUT');
    await withPair(a,b,ctx=>policy.authorizeMessage(ctx,'image'));
    const [historyBeforeBlock]=await source.query('SELECT count(*)::int AS n FROM messages WHERE conversation_id=$1',[counter.conversation_id]);
    await request('/me/blocks/'+a.userId,{},b,'PUT');
    assert.equal((await source.query('SELECT count(*)::int AS n FROM messages WHERE conversation_id=$1',[counter.conversation_id]))[0].n,historyBeforeBlock.n);
    await denied(withPair(a,b,ctx=>policy.authorizeReceive(ctx,a.userId)),404);
    await denied(withPair(b,a,ctx=>policy.authorizeMessage(ctx,'text')),404);
    await request('/me/blocks/'+a.userId,undefined,b,'DELETE');
    assert.equal((await withPair(a,b,async ctx=>policy.permissions(ctx))).mode,'request');
    assert.equal((await request('/conversations/'+counter.conversation_id+'/request',{decision:'accepted',expectedRequestVersion:'1'},b,'PUT')).status,409);
    await withPair(a,b,writeFixture);
    await denied(withPair(b,a,ctx=>policy.authorizeReceive(ctx,a.userId,'1')),403);
    const [currentGrant]=await source.query('SELECT version::text FROM contact_requests WHERE requester_id=$1 AND recipient_id=$2',[a.userId,b.userId]);
    await withPair(b,a,ctx=>policy.authorizeReceive(ctx,a.userId,currentGrant.version));
    await request('/me/blocks/'+b.userId,{},a,'PUT');await request('/me/blocks/'+b.userId,undefined,a,'DELETE');
    await denied(withPair(a,b,writeFixture),429);
    // User cannot grant themselves direct access through the legacy member field.
    await source.query("UPDATE conversation_members SET request_state='accepted' WHERE conversation_id=$1",[counter.conversation_id]);
    assert.equal((await withPair(a,b,async ctx=>policy.permissions(ctx))).mode,'request');
    const messageCount=(await source.query('SELECT count(*)::int AS n FROM messages WHERE conversation_id=$1',[counter.conversation_id]))[0].n;
    const followBlock=await Promise.all([request('/me/following/'+d.userId,{},a,'PUT'),request('/me/blocks/'+a.userId,{},d,'PUT')]);
    assert.equal(followBlock[1].status,200);assert.ok([200,404].includes(followBlock[0].status));
    assert.equal((await source.query('SELECT count(*)::int AS n FROM follows WHERE (follower_id=$1 AND followed_id=$2) OR (follower_id=$2 AND followed_id=$1)',[a.userId,d.userId]))[0].n,0);
    assert.equal((await source.query('SELECT count(*)::int AS n FROM messages WHERE conversation_id=$1',[counter.conversation_id]))[0].n,messageCount);
    const blocker=source.createQueryRunner();let waiting;
    try {
      await blocker.connect();await blocker.startTransaction();
      const pair=[b.userId,d.userId].sort();
      await blocker.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',['contact:'+pair.join(':')]);
      const [pid]=await blocker.query('SELECT pg_backend_pid() AS pid');
      waiting=withPair(b,d,ctx=>policy.authorizeMessage(ctx,'text')).then(()=>({allowed:true}),()=>({allowed:false}));
      let observed=false;
      for(let i=0;i<150;i++) {
        const [row]=await source.query('SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE $1::int=ANY(pg_blocking_pids(pid))) AS waiting',[pid.pid]);
        if(row.waiting){observed=true;break;}await new Promise(resolve=>setTimeout(resolve,20));
      }
      assert.equal(observed,true);
      await blocker.query('INSERT INTO blocks(blocker_id,blocked_id) VALUES($1,$2)',[d.userId,b.userId]);
      await blocker.commitTransaction();assert.equal((await waiting).allowed,false);
    } finally {if(blocker.isTransactionActive)await blocker.rollbackTransaction();await blocker.release();if(waiting)await waiting;}
    await source.query("UPDATE users SET status='disabled' WHERE id=$1",[d.userId]);
    assert.equal((await request('/users/'+d.userId,undefined,c,'GET')).status,404);
    const revokeBlocker=source.createQueryRunner();let revokedFollow;
    try {
      await revokeBlocker.connect();await revokeBlocker.startTransaction();
      await revokeBlocker.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',['contact:'+([c.userId,a.userId].sort().join(':'))]);
      const [pid]=await revokeBlocker.query('SELECT pg_backend_pid() AS pid');
      revokedFollow=request('/me/following/'+a.userId,{},c,'PUT');let observed=false;
      for(let i=0;i<150;i++) {
        const [row]=await source.query('SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE $1::int=ANY(pg_blocking_pids(pid))) AS waiting',[pid.pid]);
        if(row.waiting){observed=true;break;}await new Promise(resolve=>setTimeout(resolve,20));
      }
      assert.equal(observed,true);await source.query('UPDATE user_sessions SET revoked_at=now() WHERE id=$1',[c.sessionId]);
      await revokeBlocker.commitTransaction();assert.equal((await revokedFollow).status,401);
      assert.equal((await source.query('SELECT count(*)::int AS n FROM follows WHERE follower_id=$1 AND followed_id=$2',[c.userId,a.userId]))[0].n,0);
    } finally {if(revokeBlocker.isTransactionActive)await revokeBlocker.rollbackTransaction();await revokeBlocker.release();if(revokedFollow)await revokedFollow.catch(()=>undefined);}
  } catch(error) {
    const location=error.stack?.split('\n').find(line=>/at .*contact-policy\.mjs:\d+/.test(line));if(location)console.error(location.trim());throw error;
  } finally {await app.close();}
}
