import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import { mock } from 'node:test';
import { format } from 'node:util';
import { createApplication } from '../../dist/application.js';
import { parseEnvironment } from '../../dist/config/environment.js';

export async function checkOtp(source, base) {
  const secret = randomBytes(32).toString('hex');
  const fakeSecret = randomBytes(32).toString('hex');
  const numbers = Object.fromEntries(Array.from({ length: 16 }, (_, i) => ['+120255501' + String(i).padStart(2, '0'), '004321']));
  const config = parseEnvironment({ NODE_ENV: 'test', DATABASE_URL: base.database.url, DATABASE_TIMEOUT_MS: '10000',
    AUTH_MODE: 'fake', AUTH_SESSION_SECRET: secret, AUTH_FAKE_SECRET: fakeSecret, AUTH_ALLOW_REGISTRATION: 'true',
    AUTH_IDENTITY_MANAGEMENT_ENABLED: 'true',
    AUTH_OTP_MODE: 'fake', AUTH_OTP_TTL_SECONDS: '300', AUTH_OTP_RESEND_SECONDS: '30', AUTH_OTP_MAX_ATTEMPTS: '2',
    AUTH_OTP_PHONE_HOURLY_LIMIT: '2', AUTH_OTP_DEVICE_HOURLY_LIMIT: '20', AUTH_OTP_IP_HOURLY_LIMIT: '100', AUTH_OTP_DAILY_SEND_LIMIT: '100',
    AUTH_OTP_ALLOWED_COUNTRIES: 'US', AUTH_OTP_TEST_NUMBERS: JSON.stringify(numbers),
  });
  const app = await createApplication(config, false);
  const logs = [];
  const logMocks = ['log','warn','error'].map(name => mock.method(console, name, (...args) => { logs.push(format(...args)); }));
  try {
    await app.listen(0, '127.0.0.1');
    const origin = await app.getUrl();
    const request = async (path, body, session, method = 'POST', target = origin) => {
      const response = await fetch(target + '/v1' + path, { method, headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(session ? { Authorization: 'Bearer ' + session.accessToken } : {}),
      }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
      const decoded = await response.json();
      const safe = JSON.stringify(decoded);
      assert.ok(!safe.includes('004321') && !safe.includes('providerReference') && !safe.includes('+120255501'));
      if (response.ok) assert.equal(decoded.success, true);
      return { status: response.status, data: response.ok ? decoded.data : decoded.error };
    };
    const google = (subject, iat = Math.floor(Date.now()/1000)) => new SignJWT({ iat })
      .setProtectedHeader({ alg: 'HS256' }).setSubject(subject).setIssuer('translated-app-development')
      .setAudience('google-development').setExpirationTime('5m').sign(Buffer.from(fakeSecret, 'hex'));
    const loginGoogle = async subject => (await request('/auth/google/exchange', { proof: await google(subject), deviceId: 'google-device' })).data;
    const challenge = (index, deviceId = 'device-' + index) => request('/auth/otp/challenges', { phoneNumber: '+120255501' + String(index).padStart(2, '0'), deviceId });
    const verify = (id, code = '004321') => request('/auth/otp/verify', { challengeId: id, code, deviceId: 'device-0' });
    const a = await loginGoogle('otp-account-a');
    const b = await loginGoogle('otp-account-b');
    await source.query("UPDATE users SET username='otp_profile_kept',display_name='Original profile' WHERE id=$1", [a.userId]);
    await source.query("INSERT INTO user_settings(user_id,receive_language,interface_language) VALUES($1,'vi','vi'),($2,'en','en')", [a.userId,b.userId]);
    await source.query('INSERT INTO follows(follower_id,followed_id) VALUES($1,$2)', [a.userId,b.userId]);
    const [conversation] = await source.query('INSERT INTO conversations(user_low,user_high) VALUES(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid)) RETURNING id', [a.userId,b.userId]);
    const [message] = await source.query("INSERT INTO messages(conversation_id,sender_id,recipient_id,client_message_id,kind,original_text) VALUES($1,$2,$3,gen_random_uuid(),'text','Original test text') RETURNING id", [conversation.id,a.userId,b.userId]);
    assert.equal((await request('/me/identities', undefined, a, 'GET')).status, 200);
    const first = await challenge(0);
    assert.equal(first.status, 201);
    assert.equal((await challenge(0)).status, 429);
    assert.equal((await verify(first.data.challengeId, '111111')).status, 401);
    assert.equal((await verify(first.data.challengeId, '222222')).status, 401);
    assert.equal((await verify(first.data.challengeId)).status, 401);
    assert.equal((await source.query('SELECT attempts FROM auth_otp_challenges WHERE id=$1', [first.data.challengeId]))[0].attempts, 2);
    const second = await challenge(1);
    const body1 = { challengeId: second.data.challengeId, code: '004321', deviceId: 'device-1' };
    const race = await Promise.all([request('/auth/otp/verify', body1), request('/auth/otp/verify', body1)]);
    assert.deepEqual(race.map(x => x.status).sort(), [201, 401]);
    const phoneSession = race.find(x => x.status === 201).data;
    assert.notEqual(phoneSession.userId, a.userId);
    const clearCooldown = id => source.query("UPDATE auth_otp_challenges SET created_at=now()-interval '1 hour',resend_after=now()-interval '1 second' WHERE id=$1", [id]);
    await clearCooldown(second.data.challengeId);
    const phoneAgain = await challenge(1);
    const loginAgain = await request('/auth/otp/verify', { challengeId: phoneAgain.data.challengeId, code: '004321', deviceId: 'device-1' });
    assert.equal(loginAgain.status, 201);
    assert.equal(loginAgain.data.userId, phoneSession.userId);
    await clearCooldown(phoneAgain.data.challengeId);
    assert.equal((await challenge(1)).status, 429);
    const expired = await challenge(2);
    await source.query("UPDATE auth_otp_challenges SET created_at=now()-interval '1 hour',expires_at=now()-interval '1 second' WHERE id=$1", [expired.data.challengeId]);
    assert.equal((await request('/auth/otp/verify', { challengeId: expired.data.challengeId, code: '004321', deviceId: 'device-2' })).status, 401);
    assert.equal((await request('/auth/otp/challenges', { phoneNumber: '+84901234567', deviceId: 'vn' })).status, 400);
    const bound = await challenge(3);
    assert.equal((await request('/auth/otp/verify', { challengeId: bound.data.challengeId, code: '004321', deviceId: 'forged-device' })).status, 401);
    const [anotherRef] = await source.query('SELECT provider_reference FROM auth_otp_challenges WHERE id=$1', [second.data.challengeId]);
    await source.query('UPDATE auth_otp_challenges SET provider_reference=$1 WHERE id=$2', [anotherRef.provider_reference,bound.data.challengeId]);
    assert.equal((await request('/auth/otp/verify', { challengeId: bound.data.challengeId, code: '004321', deviceId: 'device-3' })).status, 401);
    const link = await request('/me/identities/phone/challenges', { phoneNumber: '+12025550104' }, a);
    assert.equal(link.status, 201);
    const linkBody = { challengeId: link.data.challengeId, code: '004321' };
    assert.equal((await request('/auth/otp/verify', { ...linkBody, deviceId: 'google-device' })).status, 401);
    assert.equal((await request('/me/identities/phone/verify', linkBody, b)).status, 401);
    const sameUserOtherSession = await loginGoogle('otp-account-a');
    assert.equal((await request('/me/identities/phone/verify', linkBody, sameUserOtherSession)).status, 401);
    const linked = await request('/me/identities/phone/verify', linkBody, a);
    assert.equal(linked.status, 201);
    assert.equal((await request('/me/identities/phone/verify', linkBody, a)).status, 401);
    await clearCooldown(link.data.challengeId);
    const duplicatePhone = await request('/me/identities/phone/challenges', { phoneNumber: '+12025550104' }, b);
    const conflictPhone = await request('/me/identities/phone/verify', { challengeId: duplicatePhone.data.challengeId, code: '004321' }, b);
    assert.equal(conflictPhone.status, 409);
    assert.equal(conflictPhone.data.code, 'IDENTITY_CONFLICT');
    const racePhoneA = await request('/me/identities/phone/challenges', { phoneNumber: '+12025550106' }, a);
    await clearCooldown(racePhoneA.data.challengeId);
    const racePhoneB = await request('/me/identities/phone/challenges', { phoneNumber: '+12025550106' }, b);
    const linkRace = await Promise.all([
      request('/me/identities/phone/verify', { challengeId: racePhoneA.data.challengeId, code: '004321' }, a),
      request('/me/identities/phone/verify', { challengeId: racePhoneB.data.challengeId, code: '004321' }, b),
    ]);
    assert.deepEqual(linkRace.map(x => x.status).sort(), [201,409]);
    const list = (await request('/me/identities', undefined, a, 'GET')).data;
    assert.ok(list.length >= 2);
    assert.ok(list.some(x => x.provider === 'development:phone'));
    assert.ok(list.every(x => !Object.hasOwn(x, 'providerSubject')));
    const freshGoogle = await google('link-shared-google');
    const competing = await Promise.all([request('/me/identities/google', { proof: freshGoogle }, a), request('/me/identities/google', { proof: freshGoogle }, b)]);
    assert.deepEqual(competing.map(x => x.status).sort(), [201, 409]);
    assert.equal(competing.find(x => x.status === 409).data.code, 'IDENTITY_CONFLICT');
    const winner = competing[0].status === 201 ? a : b;
    assert.equal((await request('/me/identities/google', { proof: freshGoogle }, winner)).status, 401);
    assert.equal((await request('/me/identities/google', { proof: await google('old-proof', Math.floor(Date.now()/1000)-360) }, a)).status, 401);
    const single = await loginGoogle('only-identity');
    const singleIds = (await request('/me/identities', undefined, single, 'GET')).data;
    const last = await request('/me/identities/' + singleIds[0].identityId, undefined, single, 'DELETE');
    assert.equal(last.status, 409);
    assert.equal(last.data.code, 'LAST_IDENTITY');
    assert.equal((await request('/me/identities/' + singleIds[0].identityId, undefined, a, 'DELETE')).status, 404);
    const singleGoogle = await request('/me/identities/google', { proof: await google('second-for-unlink') }, single);
    assert.equal(singleGoogle.status, 201);
    const twoIds = (await request('/me/identities', undefined, single, 'GET')).data;
    const unlinkRace = await Promise.all(twoIds.map(identity => request('/me/identities/' + identity.identityId, undefined, single, 'DELETE')));
    assert.deepEqual(unlinkRace.map(x => x.status).sort(), [200, 409]);
    assert.equal((await request('/me/identities', undefined, single, 'GET')).data.length, 1);
    const sendRace = await Promise.all([challenge(5), challenge(5)]);
    assert.deepEqual(sendRace.map(x => x.status).sort(), [201, 429]);
    const [usage] = await source.query("SELECT sum(used)::int AS n FROM auth_otp_usage WHERE scope_key='global:daily'");
    assert.ok(usage.n > 0);
    const rollbackOtp = await challenge(7);
    await source.query(`CREATE FUNCTION test_otp_insert_failure() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'test failure'; END $$;
      CREATE TRIGGER test_otp_insert_failure BEFORE INSERT ON user_sessions FOR EACH ROW EXECUTE FUNCTION test_otp_insert_failure()`);
    try {
      assert.equal((await request('/auth/otp/verify', { challengeId: rollbackOtp.data.challengeId, code: '004321', deviceId: 'device-7' })).status,500);
      const [retained] = await source.query('SELECT attempts,status FROM auth_otp_challenges WHERE id=$1',[rollbackOtp.data.challengeId]);
      assert.deepEqual(retained,{ attempts:0,status:'ready' });
    } finally { await source.query('DROP TRIGGER test_otp_insert_failure ON user_sessions; DROP FUNCTION test_otp_insert_failure()'); }
    assert.equal((await request('/auth/otp/verify', { challengeId: rollbackOtp.data.challengeId, code: '004321', deviceId: 'device-7' })).status,201);
    const failedDelivery = await request('/auth/otp/challenges', { phoneNumber: '+12025550199', deviceId: 'unconfigured-test-number' });
    assert.equal(failedDelivery.status,503);
    assert.equal((await source.query("SELECT status FROM auth_otp_challenges WHERE device_id='unconfigured-test-number'"))[0].status,'failed');
    const scopedApp = async (changes, run, authChanges = {}) => {
      const other = await createApplication({ ...config, auth: { ...config.auth, ...authChanges, otp: { ...config.auth.otp, ...changes } } }, false);
      try { await other.listen(0,'127.0.0.1'); await run(await other.getUrl()); }
      finally { await other.close(); }
    };
    const startScoped = (index, deviceId, target) => request('/auth/otp/challenges', { phoneNumber: '+120255501' + String(index).padStart(2,'0'), deviceId }, undefined, 'POST', target);
    await scopedApp({ deviceLimit: 1 }, async target => {
      assert.equal((await startScoped(8,'capped-device',target)).status,201);
      assert.equal((await startScoped(9,'capped-device',target)).status,429);
      assert.equal((await request('/auth/otp/verify', { challengeId: first.data.challengeId, code: '004321', deviceId: 'device-0' }, undefined, 'POST', target)).status,401);
    });
    await scopedApp({ deviceLimit: 1 }, async target => {
      assert.equal((await startScoped(9,'capped-device',target)).status,429);
    });
    const [ipUsage] = await source.query("SELECT max(used)::int AS n FROM auth_otp_usage WHERE scope_key LIKE 'ip:%'");
    await scopedApp({ ipLimit: ipUsage.n+1 }, async target => {
      assert.equal((await startScoped(9,'ip-first',target)).status,201);
      assert.equal((await startScoped(10,'ip-next',target)).status,429);
    });
    const [daily] = await source.query("SELECT used FROM auth_otp_usage WHERE scope_key='global:daily' ORDER BY window_start DESC LIMIT 1");
    await scopedApp({ dailyLimit: daily.used+1 }, async target => {
      const budgetRace = await Promise.all([startScoped(10,'budget-first',target), startScoped(11,'budget-next',target)]);
      assert.deepEqual(budgetRace.map(x=>x.status).sort(),[201,429]);
    });
    await scopedApp({}, async target => {
      const reserved = await startScoped(12,'registration-off',target);
      assert.equal(reserved.status,201);
      assert.equal((await request('/auth/otp/verify', { challengeId:reserved.data.challengeId,code:'004321',deviceId:'registration-off' },undefined,'POST',target)).status,401);
      const [consumed] = await source.query('SELECT status,attempts FROM auth_otp_challenges WHERE id=$1',[reserved.data.challengeId]);
      assert.deepEqual(consumed,{status:'consumed',attempts:1});
    },{allowRegistration:false});
    const [profile] = await source.query('SELECT username,display_name FROM users WHERE id=$1', [a.userId]);
    assert.equal(profile.username,'otp_profile_kept');
    assert.equal(profile.display_name,'Original profile');
    assert.equal((await source.query('SELECT count(*)::int AS n FROM follows WHERE follower_id=$1 AND followed_id=$2',[a.userId,b.userId]))[0].n,1);
    assert.equal((await source.query('SELECT original_text FROM messages WHERE id=$1',[message.id]))[0].original_text,'Original test text');
    const textLogs = logs.join('\n');
    for (const privateValue of [secret,fakeSecret,a.accessToken,a.refreshToken,b.accessToken,freshGoogle,'004321',...Object.keys(numbers)]) assert.ok(!textLogs.includes(privateValue));
  } catch (error) {
    for (const logMock of logMocks) logMock.mock.restore();
    const location = error.stack?.split('\n').find(line => /at .*otp\.mjs:\d+/.test(line));
    if (location) console.error(location.trim());
    throw error;
  } finally {
    try { await app.close(); }
    finally { for (const logMock of logMocks) logMock.mock.restore(); }
  }
}
