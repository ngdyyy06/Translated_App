import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import { mock } from 'node:test';
import { format } from 'node:util';
import { createApplication } from '../../dist/application.js';
import { parseEnvironment } from '../../dist/config/environment.js';

export async function checkProfiles(source,base) {
  const config=parseEnvironment({NODE_ENV:'test',DATABASE_URL:base.database.url,DATABASE_TIMEOUT_MS:'10000',AUTH_MODE:'fake',
    AUTH_SESSION_SECRET:randomBytes(32).toString('hex'),AUTH_FAKE_SECRET:randomBytes(32).toString('hex'),AUTH_ALLOW_REGISTRATION:'true'});
  const app=await createApplication(config,false);
  const logs=[];
  const spies=['log','warn','error'].map(name=>mock.method(console,name,(...args)=>logs.push(format(...args))));
  try {
    await app.listen(0,'127.0.0.1');
    const origin=await app.getUrl();
    const request=async(path,body,session,method='POST')=>{
      const response=await fetch(origin+'/v1'+path,{method,headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(session?{Authorization:'Bearer '+session.accessToken}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
      const value=await response.json();
      if(response.ok) assert.equal(value.success,true);
      return {status:response.status,data:response.ok?value.data:value.error};
    };
    const login=async subject=>{
      const proof=await new SignJWT({}).setProtectedHeader({alg:'HS256'}).setSubject(subject).setIssuer('translated-app-development').setAudience('google-development').setIssuedAt().setExpirationTime('5m').sign(Buffer.from(config.auth.fakeSecret,'hex'));
      const result=await request('/auth/google/exchange',{proof,deviceId:'profile-test'});
      assert.equal(result.status,201); return result.data;
    };
    const onboarding={username:'profile_shared',displayName:'  Nguye\u0302̃n 👩🏽‍💻 日本語  ',receiveLanguage:'ja',interfaceLanguage:'vi'};
    const [jobCounts]=await source.query('SELECT (SELECT count(*)::int FROM translation_jobs) AS jobs,(SELECT count(*)::int FROM outbox_events) AS events');
    assert.equal((await request('/me/onboarding',onboarding)).status,401);
    const a=await login('profile-a'); const b=await login('profile-b');
    assert.equal((await request('/me/profile',{bio:'before onboarding'},a,'PATCH')).status,403);
    const races=await Promise.all([request('/me/onboarding',onboarding,a),request('/me/onboarding',onboarding,b)]);
    assert.deepEqual(races.map(x=>x.status).sort(),[201,409]);
    assert.equal(races.find(x=>x.status===409).data.code,'USERNAME_TAKEN');
    const winner=races[0].status===201?a:b; const loser=winner===a?b:a;
    const result=races.find(x=>x.status===201).data;
    assert.equal(result.id,winner.userId); assert.equal(result.onboardingRequired,false);
    assert.equal(result.profile.username,'profile_shared'); assert.equal(result.profile.displayName,onboarding.displayName);
    assert.equal(result.settings.receiveLanguage,'ja'); assert.equal(result.settings.interfaceLanguage,'vi');
    assert.equal(result.settings.settingsVersion,'1');
    const untouched=(await request('/me',undefined,loser,'GET')).data;
    assert.equal(untouched.profile.username,null); assert.equal(untouched.profile.displayName,null); assert.equal(untouched.settings,null);
    assert.equal((await request('/me/onboarding',{...onboarding,username:'profile_other'},winner)).status,409);
    for(const username of ['ab','a'.repeat(31),'UpperCase','a-b',' a_b','a_b ','ユーザー','ab\nc','abc\n'])
      assert.equal((await request('/me/onboarding',{...onboarding,username},loser)).status,400);
    for(const displayName of ['',null,'  \n\t','😀'.repeat(81),'name\u0000','\ud800'])
      assert.equal((await request('/me/onboarding',{...onboarding,username:'profile_other',displayName},loser)).status,400);
    assert.equal((await request('/me/onboarding',{...onboarding,username:'profile_other',receiveLanguage:'fr'},loser)).status,400);
    assert.equal((await request('/me/onboarding',{...onboarding,username:'profile_other',userId:winner.userId},loser)).status,400);
    assert.equal((await request('/me/onboarding',{username:'profile_other',displayName:'Name',receiveLanguage:'en'},loser)).status,400);
    assert.equal((await request('/me/onboarding',{...onboarding,username:'profile_other',displayName:'😀'.repeat(80)},loser)).status,201);
    for(const name of ['a_0','a'.repeat(30)]) {
      const edge=await login('profile-boundary-'+name);
      assert.equal((await request('/me/onboarding',{...onboarding,username:name,displayName:'🦋'},edge)).status,201);
    }
    const sameAccount=await login('profile-same-account');
    const sameRace=await Promise.all(['profile_one','profile_two'].map(username=>request('/me/onboarding',{...onboarding,username},sameAccount)));
    assert.deepEqual(sameRace.map(x=>x.status).sort(),[201,409]);
    assert.equal(sameRace.find(x=>x.status===409).data.code,'INVALID_STATE');
    const reserved=await login('profile-reserved');
    await source.query("INSERT INTO users(username) VALUES(' Profile_Reserved ')");
    assert.equal((await request('/me/onboarding',{...onboarding,username:'profile_reserved'},reserved)).data.code,'USERNAME_TAKEN');
    const rawBio='  第一行\r\nTiểu sử e\u0301 💬  ';
    const patched=await request('/me/profile',{displayName:'Tên giữ nguyên 🧑🏽‍💻',bio:rawBio},winner,'PATCH');
    assert.equal(patched.status,200); assert.equal(patched.data.profile.bio,rawBio);
    assert.equal(patched.data.profile.displayName,'Tên giữ nguyên 🧑🏽‍💻');
    assert.equal(patched.data.settings.settingsVersion,'1');
    assert.equal((await request('/me/profile',{displayName:'Must not be saved',bio:'😀'.repeat(501)},winner,'PATCH')).status,400);
    assert.equal((await request('/me',undefined,winner,'GET')).data.profile.displayName,'Tên giữ nguyên 🧑🏽‍💻');
    for(const body of [{},{username:'changed_name'},{id:loser.userId,bio:'forged'},{userId:loser.userId,bio:'forged'},{avatarObjectKey:'private'},{displayName:null},{bio:3},{bio:'😀'.repeat(501)},{bio:'x\u0000'},{bio:'\udfff'}])
      assert.equal((await request('/me/profile',body,winner,'PATCH')).status,400);
    assert.equal((await request('/users/'+loser.userId+'/profile',{bio:'forged'},winner,'PATCH')).status,404);
    const largeBio='😀'.repeat(500);
    assert.equal((await request('/me/profile',{bio:largeBio},winner,'PATCH')).data.profile.bio,largeBio);
    assert.equal((await request('/me/profile',{bio:''},winner,'PATCH')).data.profile.bio,'');
    assert.equal((await request('/me/profile',{bio:null},winner,'PATCH')).data.profile.bio,null);
    assert.equal((await request('/me',undefined,loser,'GET')).data.profile.bio,null);
    const concurrentName='Giữ cả hai trường 🧑‍💻';
    const concurrentBio='Hai bản vá song song';
    const patchRace=await Promise.all([
      request('/me/profile',{displayName:concurrentName},winner,'PATCH'),
      request('/me/profile',{bio:concurrentBio},winner,'PATCH'),
    ]);
    assert.ok(patchRace.every(x=>x.status===200));
    const combined=(await request('/me',undefined,winner,'GET')).data;
    assert.equal(combined.profile.displayName,concurrentName); assert.equal(combined.profile.bio,concurrentBio);
    assert.equal((await request('/me/profile?userId='+loser.userId,{bio:rawBio},winner,'PATCH')).status,200);
    assert.equal((await request('/me',undefined,loser,'GET')).data.profile.bio,null);
    const rollback=await login('profile-rollback');
    await source.query(`CREATE FUNCTION test_profile_settings_failure() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'test failure'; END $$;
      CREATE TRIGGER test_profile_settings_failure BEFORE INSERT ON user_settings FOR EACH ROW EXECUTE FUNCTION test_profile_settings_failure()`);
    try {
      assert.equal((await request('/me/onboarding',{...onboarding,username:'profile_rollback'},rollback)).status,500);
      const current=(await request('/me',undefined,rollback,'GET')).data;
      assert.equal(current.profile.username,null); assert.equal(current.profile.displayName,null); assert.equal(current.settings,null);
    } finally { await source.query('DROP TRIGGER test_profile_settings_failure ON user_settings; DROP FUNCTION test_profile_settings_failure()'); }
    assert.equal((await request('/me/onboarding',{...onboarding,username:'profile_rollback'},rollback)).status,201);
    const latest=(await request('/me',undefined,winner,'GET')).data;
    assert.equal(latest.profile.username,'profile_shared'); assert.equal(latest.id,winner.userId);
    assert.equal((await login(winner===a?'profile-a':'profile-b')).onboardingRequired,false);
    assert.deepEqual((await source.query('SELECT (SELECT count(*)::int FROM translation_jobs) AS jobs,(SELECT count(*)::int FROM outbox_events) AS events'))[0],jobCounts);
    const logged=logs.join('\n');
    for(const value of [onboarding.displayName,rawBio,config.auth.sessionSecret,config.auth.fakeSecret,winner.accessToken,winner.refreshToken]) assert.ok(!logged.includes(value));
  } catch(error) {
    for(const spy of spies) spy.mock.restore();
    const location=error.stack?.split('\n').find(line=>/at .*profile\.mjs:\d+/.test(line));
    if(location) console.error(location.trim()); throw error;
  } finally { try {await app.close();} finally {for(const spy of spies) spy.mock.restore();} }
}
