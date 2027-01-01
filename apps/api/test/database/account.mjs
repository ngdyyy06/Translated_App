import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import { createApplication } from '../../dist/application.js';
import { parseEnvironment } from '../../dist/config/environment.js';

export async function checkAccount(source, base) {
  const config = parseEnvironment({ NODE_ENV:'test', DATABASE_URL:base.database.url, DATABASE_TIMEOUT_MS:'10000', AUTH_MODE:'fake',
    AUTH_SESSION_SECRET:randomBytes(32).toString('hex'), AUTH_FAKE_SECRET:randomBytes(32).toString('hex'), AUTH_ALLOW_REGISTRATION:'true' });
  const app = await createApplication(config,false);
  try {
    await app.listen(0,'127.0.0.1');
    const origin = await app.getUrl();
    const request = async (path, body, session, method='GET') => {
      const response = await fetch(origin+'/v1'+path,{ method, headers:{ ...(body===undefined?{}:{'Content-Type':'application/json'}),
        ...(session?{Authorization:'Bearer '+session.accessToken}:{}) }, ...(body===undefined?{}:{body:JSON.stringify(body)}) });
      const decoded = await response.json();
      if(response.ok) { assert.equal(decoded.success,true); assert.match(decoded.requestId,/^[0-9a-f-]{36}$/); }
      return {status:response.status,data:response.ok?decoded.data:decoded.error};
    };
    const login = async sub => {
      const proof = await new SignJWT({}).setProtectedHeader({alg:'HS256'}).setSubject(sub).setIssuer('translated-app-development')
        .setAudience('google-development').setIssuedAt().setExpirationTime('5m').sign(Buffer.from(config.auth.fakeSecret,'hex'));
      const result = await request('/auth/google/exchange',{proof,deviceId:'account-test'},undefined,'POST');
      assert.equal(result.status,201); return result.data;
    };
    assert.equal((await request('/me')).status,401);
    const a = await login('account-a');
    const b = await login('account-b');
    const initial = await request('/me',undefined,a);
    assert.equal(initial.status,200);
    assert.equal(initial.data.id,a.userId);
    assert.equal(initial.data.onboardingRequired,true);
    assert.equal(initial.data.settings,null);
    const needsOnboarding = await request('/me/settings',undefined,a);
    assert.equal(needsOnboarding.status,403);
    assert.equal(needsOnboarding.data.code,'ONBOARDING_REQUIRED');
    // Seed only this disposable DB to exercise settings independently of pending username policy.
    await source.query("UPDATE users SET username='account_settings_a',display_name='Account A' WHERE id=$1",[a.userId]);
    await source.query("INSERT INTO user_settings(user_id,receive_language,interface_language) VALUES($1,'vi','en')",[a.userId]);
    const settings = (await request('/me/settings',undefined,a)).data;
    assert.equal(settings.settingsVersion,'1');
    assert.equal(settings.receiveLanguage,'vi');
    assert.equal(settings.interfaceLanguage,'en');
    const update = {receiveLanguage:'ja',interfaceLanguage:'vi',expectedSettingsVersion:'1'};
    const changed = await request('/me/settings',update,a,'PUT');
    assert.equal(changed.status,200);
    assert.equal(changed.data.settingsVersion,'2');
    assert.equal((await request('/me/settings',update,a,'PUT')).status,409);
    const same = await request('/me/settings',{...update,expectedSettingsVersion:'2'},a,'PUT');
    assert.equal(same.data.settingsVersion,'2');
    const races = await Promise.all([
      request('/me/settings',{receiveLanguage:'en',interfaceLanguage:'ja',expectedSettingsVersion:'2'},a,'PUT'),
      request('/me/settings',{receiveLanguage:'vi',interfaceLanguage:'en',expectedSettingsVersion:'2'},a,'PUT'),
    ]);
    assert.deepEqual(races.map(x=>x.status).sort(),[200,409]);
    for(const version of [3,'03','0','-1','9223372036854775808','1e2']) {
      assert.equal((await request('/me/settings',{...update,expectedSettingsVersion:version},a,'PUT')).status,400);
    }
    assert.equal((await request('/me/settings',{...update,receiveLanguage:'fr'},a,'PUT')).status,400);
    assert.equal((await request('/me/settings',{...update,userId:b.userId},a,'PUT')).status,400);
    assert.equal((await request('/users/'+b.userId+'/settings',update,a,'PUT')).status,404);
    const fresh = (await request('/me',undefined,a)).data;
    assert.equal(fresh.settings.settingsVersion,'3');
    assert.equal(fresh.onboardingRequired,false);
    for(const field of ['providerSubject','phoneNumber','refreshToken','avatarObjectKey','usernameNormalized']) assert.ok(!JSON.stringify(fresh).includes(field));
    assert.equal((await request('/me',undefined,b)).data.id,b.userId);
    assert.equal((await source.query('SELECT count(*)::int AS n FROM user_settings WHERE user_id=$1',[b.userId]))[0].n,0);
    const rawName='  Nguye\u0302̃n 👩🏽‍💻 日本語  ';
    const rawBio='第一行\nProfile nguyên văn 💬';
    await source.query('UPDATE users SET display_name=$1,bio=$2,avatar_object_key=$3 WHERE id=$4',[rawName,rawBio,'private/avatar/object',a.userId]);
    const rawMe=(await request('/me?userId='+b.userId,undefined,a)).data;
    assert.equal(rawMe.id,a.userId);
    assert.equal(rawMe.profile.displayName,rawName);
    assert.equal(rawMe.profile.bio,rawBio);
    assert.equal(rawMe.profile.avatarAvailable,true);
    assert.ok(!JSON.stringify(rawMe).includes('private/avatar/object'));
    const waitBlocked = async blockerPid => {
      for(let attempt=0;attempt<150;attempt++) {
        const [row]=await source.query('SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE datname=current_database() AND $1::int=ANY(pg_blocking_pids(pid))) AS waiting',[blockerPid]);
        if(row.waiting) return;
        await new Promise(resolve=>setTimeout(resolve,20));
      }
      throw Error('Expected PostgreSQL row-lock wait was not observed');
    };
    await source.query("UPDATE users SET username='account_settings_b',display_name='Account B' WHERE id=$1",[b.userId]);
    await source.query("INSERT INTO user_settings(user_id,receive_language,interface_language) VALUES($1,'en','ja')",[b.userId]);
    const [conversation]=await source.query('INSERT INTO conversations(user_low,user_high) VALUES(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid)) RETURNING id',[a.userId,b.userId]);
    const messageSql="INSERT INTO messages(conversation_id,sender_id,recipient_id,client_message_id,kind,original_text) VALUES($1,$2,$3,gen_random_uuid(),'text','Account test original') RETURNING id,target_language,settings_version::text";
    const [oldMessage]=await source.query(messageSql,[conversation.id,a.userId,b.userId]);
    await source.query("INSERT INTO message_translations(message_id,recipient_id,target_language,settings_version,translated_text,provider,status) VALUES($1,$2,$3,$4,'Stored original translation','development-test','translated')",[oldMessage.id,b.userId,oldMessage.target_language,oldMessage.settings_version]);
    const [jobCounts]=await source.query('SELECT (SELECT count(*)::int FROM translation_jobs) AS jobs,(SELECT count(*)::int FROM outbox_events) AS events');
    const sender=source.createQueryRunner();
    let pendingUpdate;
    try {
      await sender.connect(); await sender.startTransaction();
      const [pid]=await sender.query('SELECT pg_backend_pid() AS pid');
      const [accepted]=await sender.query(messageSql,[conversation.id,a.userId,b.userId]);
      assert.equal(accepted.target_language,'en'); assert.equal(accepted.settings_version,'1');
      pendingUpdate=request('/me/settings',{receiveLanguage:'ja',interfaceLanguage:'vi',expectedSettingsVersion:'1'},b,'PUT');
      await waitBlocked(pid.pid);
      await sender.commitTransaction();
      const response=await pendingUpdate;
      assert.equal(response.status,200); assert.equal(response.data.settingsVersion,'2');
      const [stillOld]=await source.query('SELECT target_language,settings_version::text FROM messages WHERE id=$1',[accepted.id]);
      assert.deepEqual(stillOld,{target_language:'en',settings_version:'1'});
    } finally {
      if(sender.isTransactionActive) await sender.rollbackTransaction();
      await sender.release(); if(pendingUpdate) await pendingUpdate.catch(()=>undefined);
    }
    const [newMessage]=await source.query(messageSql,[conversation.id,a.userId,b.userId]);
    assert.equal(newMessage.target_language,'ja'); assert.equal(newMessage.settings_version,'2');
    const [storedTranslation]=await source.query('SELECT target_language,settings_version::text,translated_text FROM message_translations WHERE message_id=$1',[oldMessage.id]);
    assert.deepEqual(storedTranslation,{target_language:'en',settings_version:'1',translated_text:'Stored original translation'});
    assert.deepEqual((await source.query('SELECT (SELECT count(*)::int FROM translation_jobs) AS jobs,(SELECT count(*)::int FROM outbox_events) AS events'))[0],jobCounts);
    const revoked=await login('account-revoked-during-wait');
    await source.query("UPDATE users SET username='account_revoked',display_name='Before revoke' WHERE id=$1",[revoked.userId]);
    await source.query("INSERT INTO user_settings(user_id,receive_language,interface_language) VALUES($1,'vi','en')",[revoked.userId]);
    const blocker=source.createQueryRunner();
    let deniedMutation;
    try {
      await blocker.connect(); await blocker.startTransaction();
      const [pid]=await blocker.query('SELECT pg_backend_pid() AS pid');
      await blocker.query('SELECT id FROM users WHERE id=$1 FOR UPDATE',[revoked.userId]);
      deniedMutation=request('/me/settings',{receiveLanguage:'ja',interfaceLanguage:'ja',expectedSettingsVersion:'1'},revoked,'PUT');
      await waitBlocked(pid.pid);
      await source.query('UPDATE user_sessions SET revoked_at=now() WHERE id=$1',[revoked.sessionId]);
      await blocker.commitTransaction();
      assert.equal((await deniedMutation).status,401);
      assert.equal((await source.query('SELECT version::text FROM user_settings WHERE user_id=$1',[revoked.userId]))[0].version,'1');
    } finally {
      if(blocker.isTransactionActive) await blocker.rollbackTransaction();
      await blocker.release(); if(deniedMutation) await deniedMutation.catch(()=>undefined);
    }
    const revokedAtSettings=await login('account-revoked-at-settings');
    await source.query("UPDATE users SET username='account_revoked_settings',display_name='Wait at settings' WHERE id=$1",[revokedAtSettings.userId]);
    await source.query("INSERT INTO user_settings(user_id,receive_language,interface_language) VALUES($1,'vi','en')",[revokedAtSettings.userId]);
    const settingsBlocker=source.createQueryRunner();
    let deniedAfterSettings;
    try {
      await settingsBlocker.connect(); await settingsBlocker.startTransaction();
      const [pid]=await settingsBlocker.query('SELECT pg_backend_pid() AS pid');
      await settingsBlocker.query('SELECT user_id FROM user_settings WHERE user_id=$1 FOR SHARE',[revokedAtSettings.userId]);
      deniedAfterSettings=request('/me/settings',{receiveLanguage:'ja',interfaceLanguage:'ja',expectedSettingsVersion:'1'},revokedAtSettings,'PUT');
      await waitBlocked(pid.pid);
      await source.query('UPDATE user_sessions SET revoked_at=now() WHERE id=$1',[revokedAtSettings.sessionId]);
      await settingsBlocker.commitTransaction();
      assert.equal((await deniedAfterSettings).status,401);
      assert.equal((await source.query('SELECT version::text FROM user_settings WHERE user_id=$1',[revokedAtSettings.userId]))[0].version,'1');
    } finally {
      if(settingsBlocker.isTransactionActive) await settingsBlocker.rollbackTransaction();
      await settingsBlocker.release(); if(deniedAfterSettings) await deniedAfterSettings.catch(()=>undefined);
    }
    const largeVersion=await login('account-large-version');
    await source.query("UPDATE users SET username='account_large',display_name='Bigint' WHERE id=$1",[largeVersion.userId]);
    await source.query("INSERT INTO user_settings(user_id,receive_language,interface_language,version) VALUES($1,'vi','en',9223372036854775806)",[largeVersion.userId]);
    const max=await request('/me/settings',{receiveLanguage:'ja',interfaceLanguage:'en',expectedSettingsVersion:'9223372036854775806'},largeVersion,'PUT');
    assert.equal(max.status,200); assert.equal(max.data.settingsVersion,'9223372036854775807');
    assert.equal((await request('/me/settings',{receiveLanguage:'vi',interfaceLanguage:'en',expectedSettingsVersion:'9223372036854775807'},largeVersion,'PUT')).status,409);
  } catch(error) {
    const location=error.stack?.split('\n').find(line=>/at .*account\.mjs:\d+/.test(line));
    if(location) console.error(location.trim());
    throw error;
  } finally { await app.close(); }
}
