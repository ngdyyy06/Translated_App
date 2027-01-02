import 'reflect-metadata';
import { DataSource } from 'typeorm';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnvironment } from '../apps/api/dist/config/environment.js';
import { databaseOptions } from '../apps/api/dist/database/options.js';
import { seedTestDatabase } from '../apps/api/test/database/seed.mjs';
import { checkAuth } from '../apps/api/test/database/auth.mjs';
import { checkOtp } from '../apps/api/test/database/otp.mjs';
import { checkAccount } from '../apps/api/test/database/account.mjs';
import { checkProfiles } from '../apps/api/test/database/profile.mjs';
import { checkContacts } from '../apps/api/test/database/contacts.mjs';
import { checkContactPolicy } from '../apps/api/test/database/contact-policy.mjs';
import { checkMessages } from '../apps/api/test/database/messages.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const data = path.join(root,'.local','postgres','data');
const stateFile = path.join(root,'.local','postgres','state.json');
const database = 'translated_app_test_' + randomBytes(12).toString('hex');
const executable = name => process.env.POSTGRES_BIN
  ? path.join(process.env.POSTGRES_BIN,name+(process.platform==='win32'?'.exe':'')) : name;
let admin, test, created=false, started=false, failures=0, passed=0, stage='setup';
process.env.NODE_ENV='test';

function local(action) {
  const result=spawnSync(process.execPath,['scripts/local-postgres.mjs',action],{cwd:root,stdio:'inherit',windowsHide:true});
  if(result.status!==0)throw Error('Local postgres operation failed');
}
function status() {
  return spawnSync(executable('pg_ctl'),['-D',data,'status'],{windowsHide:true,stdio:'ignore'}).status;
}
function connection(state,name) {
  const url=new URL('postgresql://127.0.0.1:15432/'+name);
  url.username=state.user;
  url.password=state.password;
  return new DataSource(databaseOptions(parseEnvironment({
    NODE_ENV:'test', DATABASE_URL:url.href,DATABASE_SSL:'false',DATABASE_TIMEOUT_MS:'10000'
  })));
}
async function checkIdentity(source, name) {
  const [row]=await source.query("SELECT current_database() AS name, inet_server_addr()::text AS host, inet_server_port() AS port, current_setting('server_encoding') AS encoding, current_setting('TimeZone') AS timezone");
  assert.equal(row.name,name);assert.equal(row.host,'127.0.0.1/32');
  assert.equal(row.port,15432);assert.equal(row.encoding,'UTF8');assert.equal(row.timezone,'UTC');
}
async function check(name,fn) {
  try { await fn(); passed++;console.log('PASS '+name); }
  catch(error){failures++;console.error('FAIL '+name+' ('+(error?.driverError?.code??error?.code??error?.name??'error')+')');}
}
function rejectsCode(query,code) {
  return assert.rejects(query,error=>error?.driverError?.code===code);
}
function messageSql() {
  return "INSERT INTO messages(conversation_id,sender_id,recipient_id,client_message_id,kind,original_text) VALUES($1,$2,$3,$4,'text',$5) RETURNING id,sequence,target_language,settings_version";
}
try {
  const originalStatus=status();
  if(originalStatus!==0 && originalStatus!==3)throw Error('Cannot verify owned local cluster status');
  if(!fs.existsSync(stateFile))throw Error('Initialize owned development cluster first');
  const state=JSON.parse(fs.readFileSync(stateFile,'utf8'));
  assert.equal(state.owner,'translated-app-local-v1');
  assert.equal(state.data,data); assert.equal(state.port,15432);
  assert.equal(state.user,'translated_app_local');assert.equal(state.database,'translated_app_local');
  assert.equal(typeof state.password,'string');
  if(originalStatus===3){started=true;local('start');}
  else local('check');
  admin=connection(state,'postgres');
  await admin.initialize();
  await checkIdentity(admin,'postgres');
  stage='create isolated test database';
  await admin.query('CREATE DATABASE "'+database+'" TEMPLATE template0 ENCODING \'UTF8\'');
  created=true;
  test=connection(state,database);
  await test.initialize();
  await checkIdentity(test,database);
  stage='initial migration';
  const migrations=await test.runMigrations({transaction:'all'});
  assert.equal(migrations.length,5);
  assert.equal((await test.runMigrations({transaction:'all'})).length,0);
  console.log('PASS migration from empty database and repeat without duplicate');
  passed++;
  stage='seed';
  const {a,b,c,conversation,message}=await seedTestDatabase(test,database);
  const q=(sql,params=[])=>test.query(sql,params);
  await check('auth HTTP/socket, identity concurrency, refresh replay and revocation on real PostgreSQL', async()=>checkAuth(test, parseEnvironment({NODE_ENV:'test',DATABASE_URL:test.options.url,DATABASE_TIMEOUT_MS:'10000'})));
  await check('OTP and identity linking, durable limits and concurrent unlink', async()=>checkOtp(test, parseEnvironment({NODE_ENV:'test',DATABASE_URL:test.options.url,DATABASE_TIMEOUT_MS:'10000'})));
  await check('account/profile/settings HTTP, Unicode and concurrent versions', async()=>checkAccount(test, parseEnvironment({NODE_ENV:'test',DATABASE_URL:test.options.url,DATABASE_TIMEOUT_MS:'10000'})));
  await check('onboarding/profile policy, username races and atomic storage', async()=>checkProfiles(test, parseEnvironment({NODE_ENV:'test',DATABASE_URL:test.options.url,DATABASE_TIMEOUT_MS:'10000'})));
  await check('contacts discovery, follow/block and request HTTP policy', async()=>checkContacts(test, parseEnvironment({NODE_ENV:'test',DATABASE_URL:test.options.url,DATABASE_TIMEOUT_MS:'10000'})));
  await check('locked contact authorization, pending quota and block concurrency', async()=>checkContactPolicy(test, parseEnvironment({NODE_ENV:'test',DATABASE_URL:test.options.url,DATABASE_TIMEOUT_MS:'10000'})));
  await check('message HTTP atomic send, replay, history and account rate limit', async()=>checkMessages(test, parseEnvironment({NODE_ENV:'test',DATABASE_URL:test.options.url,DATABASE_TIMEOUT_MS:'10000'})));
  await check('22 business tables and UTF8/UTC',async()=>{
    const tables=await q("SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename<>'app_migrations'");
    assert.deepEqual(tables.map(row=>row.tablename).sort(), [
      'users','user_settings','auth_identities','user_sessions','session_refresh_history','auth_otp_challenges','auth_otp_usage','auth_identity_proof_uses','follows','blocks','contact_requests',
      'conversations','conversation_members','messages','message_translations','attachments',
      'message_receipts','device_tokens','translation_jobs','outbox_events','usage_counters','reports'
    ].sort());
  });
  await check('username normalized uniqueness under concurrency',async()=>{
    const results=await Promise.allSettled([
      q('INSERT INTO users(username) VALUES($1) RETURNING id',[' Race_User ']),
      q('INSERT INTO users(username) VALUES($1) RETURNING id',['race_user'])
    ]);
    assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
    assert.equal(results.find(x=>x.status==='rejected').reason.driverError.code,'23505');
    await q('INSERT INTO users(username) VALUES($1)',['École']);
    await rejectsCode(q('INSERT INTO users(username) VALUES($1)',['E\u0301COLE']),'23505');
  });
  await check('fixed user ID and identity uniqueness',async()=>{
    await rejectsCode(q('UPDATE users SET id=gen_random_uuid() WHERE id=$1',[a]),'23514');
    await q("INSERT INTO auth_identities(user_id,provider,provider_subject) VALUES($1,'test','subject-demo')",[a]);
    await rejectsCode(q("INSERT INTO auth_identities(user_id,provider,provider_subject) VALUES($1,'test','subject-demo')",[b]),'23505');
    await rejectsCode(q("INSERT INTO auth_identities(user_id,provider,provider_subject) VALUES($1,'test','missing')",[randomUUID()]),'23503');
  });
  await check('follow and block unique pairs, no self links',async()=>{
    for(const [table,from,to] of [['follows','follower_id','followed_id'],['blocks','blocker_id','blocked_id']]){
      const sql='INSERT INTO '+table+'('+from+','+to+') VALUES($1,$2)';
      await q(sql,[a,c]);await rejectsCode(q(sql,[a,c]),'23505');await rejectsCode(q(sql,[a,a]),'23514');
    }
  });
  await check('canonical conversation, exactly two members, outsider rejected',async()=>{
    const members=await q('SELECT user_id FROM conversation_members WHERE conversation_id=$1',[conversation]);
    assert.deepEqual(new Set(members.map(r=>r.user_id)),new Set([a,b]));
    await rejectsCode(q('INSERT INTO conversations(user_low,user_high) VALUES(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid))',[a,b]),'23505');
    await rejectsCode(q('INSERT INTO conversations(user_low,user_high) VALUES(greatest($1::uuid,$2::uuid),least($1::uuid,$2::uuid))',[a,b]),'23514');
    await rejectsCode(q('INSERT INTO conversation_members(conversation_id,user_id,user_low,user_high) VALUES($1,$2,least($3::uuid,$4::uuid),greatest($3::uuid,$4::uuid))',[conversation,c,a,b]),'23514');
    await rejectsCode(q(messageSql(),[conversation,c,b,randomUUID(),'outside']),'23503');
  });
  await check('duplicate send race, atomic sequence and concurrent distinct sends',async()=>{
    const id=randomUUID();
    const replays=await Promise.allSettled([
      q(messageSql(),[conversation,a,b,id,'duplicate']),
      q(messageSql(),[conversation,a,b,id,'duplicate'])
    ]);
    assert.equal(replays.filter(x=>x.status==='fulfilled').length,1);
    assert.equal(replays.find(x=>x.status==='rejected').reason.driverError.code,'23505');
    const concurrent=await Promise.all([q(messageSql(),[conversation,a,b,randomUUID(),'one']),q(messageSql(),[conversation,b,a,randomUUID(),'two'])]);
    assert.notEqual(concurrent[0][0].sequence,concurrent[1][0].sequence);
    const rows=await q('SELECT sequence FROM messages WHERE conversation_id=$1 ORDER BY sequence',[conversation]);
    assert.deepEqual(rows.map(r=>Number(r.sequence)),[1,2,3,4]);
    const [counter]=await q('SELECT last_sequence FROM conversations WHERE id=$1',[conversation]);
    assert.equal(Number(counter.last_sequence),4);
    await rejectsCode(q('UPDATE messages SET sequence=1 WHERE conversation_id=$1 AND sequence=2',[conversation]),'23514');
  });
  await check('language snapshot survives change; cannot rewrite or mismatch translation',async()=>{
    const [old]=await q('SELECT target_language,settings_version,original_text FROM messages WHERE id=$1',[message]);
    assert.equal(old.target_language,'ja');assert.equal(Number(old.settings_version),1);assert.equal(old.original_text,'Xin chào 👋');
    await q("UPDATE user_settings SET receive_language='en' WHERE user_id=$1",[b]);
    const [latest]=await q(messageSql(),[conversation,a,b,randomUUID(),'new']);
    assert.equal(latest.target_language,'en');assert.equal(Number(latest.settings_version),2);
    const [snapshot]=await q('SELECT target_language,settings_version FROM message_translations WHERE message_id=$1',[message]);
    assert.equal(snapshot.target_language,'ja');assert.equal(Number(snapshot.settings_version),1);
    await rejectsCode(q("UPDATE messages SET target_language='en' WHERE id=$1",[message]),'23514');
    await rejectsCode(q("UPDATE message_translations SET target_language='en' WHERE message_id=$1",[message]),'23514');
    await rejectsCode(q("INSERT INTO message_translations(message_id,recipient_id,target_language,settings_version) VALUES($1,$2,'ja',1)",[latest.id,b]),'23503');
  });
  await check('concurrent setting update is ordered before message acceptance',async()=>{
    const runner=test.createQueryRunner();
    await runner.connect();await runner.startTransaction();
    let send;
    try{
      await runner.query("UPDATE user_settings SET receive_language='vi' WHERE user_id=$1",[b]);
      send=q(messageSql(),[conversation,a,b,randomUUID(),'snapshot race']);
      await runner.commitTransaction();
      const [row]=await send;
      assert.equal(row.target_language,'vi');assert.equal(Number(row.settings_version),3);
    }finally{
      if(runner.isTransactionActive)await runner.rollbackTransaction();
      await runner.release();
      if(send)await send.catch(()=>undefined);
    }
  });
  await check('message, translation job and outbox roll back together',async()=>{
    const counts=async()=> (await q('SELECT (SELECT count(*)::int FROM translation_jobs) AS jobs,(SELECT count(*)::int FROM outbox_events) AS events'))[0];
    const before=await counts();
    const client=randomUUID();
    await assert.rejects(test.transaction(async manager=>{
      const [row]=await manager.query(messageSql(),[conversation,a,b,client,'rollback fixture']);
      await manager.query('INSERT INTO message_translations(message_id,recipient_id,target_language,settings_version) VALUES($1,$2,$3,$4)',[row.id,b,row.target_language,row.settings_version]);
      await manager.query('INSERT INTO translation_jobs(message_id) VALUES($1)',[row.id]);
      await manager.query("INSERT INTO outbox_events(event_type,conversation_id,message_id) VALUES('message.created',$1,$2)",[conversation,row.id]);
      throw Error('intentional rollback');
    }),/intentional rollback/);
    assert.equal((await q('SELECT id FROM messages WHERE sender_id=$1 AND client_message_id=$2',[a,client])).length,0);
    assert.deepEqual(await counts(),before);
  });
  await check('image ownership and verified status; no translation for image',async()=>{
    const [attachment]=await q("INSERT INTO attachments(conversation_id,uploader_id,object_key,mime_type,byte_size) VALUES($1,$2,'test/image','image/png',100) RETURNING id",[conversation,a]);
    const sql="INSERT INTO messages(conversation_id,sender_id,recipient_id,client_message_id,kind,attachment_id) VALUES($1,$2,$3,gen_random_uuid(),'image',$4) RETURNING id,target_language,settings_version";
    await rejectsCode(q(sql,[conversation,a,b,attachment.id]),'23514');
    await q("UPDATE attachments SET status='ready', verified_at=now() WHERE id=$1",[attachment.id]);
    await rejectsCode(q(sql,[conversation,b,a,attachment.id]),'23514');
    const [image]=await q(sql,[conversation,a,b,attachment.id]);assert.equal(image.target_language,null);assert.equal(image.settings_version,null);
    await rejectsCode(q("INSERT INTO message_translations(message_id,recipient_id,target_language,settings_version) VALUES($1,$2,'en',2)",[image.id,b]),'23503');
    await rejectsCode(q(sql,[conversation,a,b,attachment.id]),'23505');
  });
  await check('receipts, usage, jobs and outbox reject invalid relations',async()=>{
    await q('INSERT INTO message_receipts(conversation_id,user_id,received_through_sequence,read_through_sequence) VALUES($1,$2,1,1)',[conversation,b]);
    await rejectsCode(q('UPDATE message_receipts SET read_through_sequence=2 WHERE conversation_id=$1 AND user_id=$2',[conversation,b]),'23514');
    await rejectsCode(q('UPDATE message_receipts SET received_through_sequence=0,read_through_sequence=0 WHERE conversation_id=$1 AND user_id=$2',[conversation,b]),'23514');
    await rejectsCode(q('UPDATE message_receipts SET received_through_sequence=999999 WHERE conversation_id=$1 AND user_id=$2',[conversation,b]),'23514');
    await rejectsCode(q('INSERT INTO message_receipts(conversation_id,user_id) VALUES($1,$2)',[conversation,c]),'23503');
    await rejectsCode(q("INSERT INTO usage_counters(user_id,metric,period_start,period_end,used) VALUES($1,'sms',now(),now()+interval '1 day',-1)",[a]),'23514');
    await rejectsCode(q("INSERT INTO translation_jobs(message_id) VALUES($1)",[randomUUID()]),'23503');
    await rejectsCode(q("UPDATE translation_jobs SET status='processing' WHERE message_id=$1",[message]),'23514');
    await rejectsCode(q("INSERT INTO outbox_events(event_type,conversation_id,message_id) VALUES('message.created',$1,$2)",[conversation,randomUUID()]),'23503');
  });
  if(failures===0) {
    stage='test-only rollback and rebuild';
    await test.undoLastMigration({transaction:'all'});
    assert.equal((await q("SELECT count(*)::int AS n FROM information_schema.columns WHERE table_name='messages' AND column_name='message_version'"))[0].n,0);
    await test.undoLastMigration({transaction:'all'});
    assert.equal((await q("SELECT to_regclass('public.contact_requests') AS name"))[0].name,null);
    await test.undoLastMigration({transaction:'all'});
    assert.equal((await q("SELECT to_regclass('public.auth_otp_challenges') AS name"))[0].name,null);
    await test.undoLastMigration({transaction:'all'});
    assert.equal((await q("SELECT to_regclass('public.session_refresh_history') AS name"))[0].name,null);
    await test.undoLastMigration({transaction:'all'});
    assert.equal((await q("SELECT count(*)::int AS n FROM pg_tables WHERE schemaname='public' AND tablename<>'app_migrations'"))[0].n,0);
    assert.equal((await test.runMigrations({transaction:'all'})).length,5);
    console.log('PASS test-only migration rollback and rebuild'); passed++;
  }
} catch(error) {
  failures++;
  console.error('FAIL '+stage+' ('+(error?.driverError?.code??error?.code??error?.name??'error')+')');
  // No SQL parameters, credentials or user content in logs.
  if(error?.driverError?.position)console.error('SQL error position: '+error.driverError.position);
} finally {
  if(test?.isInitialized) await test.destroy().catch(()=>{failures++;});
  if(created && admin?.isInitialized){
    try {
      assert.match(database,/^translated_app_test_[a-f0-9]{24}$/);
      await checkIdentity(admin,'postgres');
      await admin.query('DROP DATABASE "'+database+'"');
      console.log('Disposable test database removed; development database preserved.');
    } catch { failures++;console.error('Failed to remove disposable test database; inspect owned cluster.'); }
  }
  if(admin?.isInitialized)await admin.destroy().catch(()=>{failures++;});
  if(started){try{local('stop');}catch{failures++;}}
  console.log('Database checks: '+passed+' passed, '+failures+' failed');
  if(failures)process.exitCode=1;
}
