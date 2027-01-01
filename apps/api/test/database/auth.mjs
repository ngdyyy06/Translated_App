import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import { io } from 'socket.io-client';
import { createApplication } from '../../dist/application.js';

export async function checkAuth(source, config) {
  const secret = randomBytes(32).toString('hex');
  const fakeSecret = randomBytes(32).toString('hex');
  const app = await createApplication({ ...config, auth: {
    mode: 'fake', sessionSecret: secret, fakeSecret, googleClientIds: [],
    allowRegistration: true, accessTtl: 900, refreshTtl: 3600,
  } }, false);
  const clients = [];
  try {
    await app.listen(0, '127.0.0.1');
    const origin = await app.getUrl();
    const request = async (path, body, token, method = 'POST') => {
      const response = await fetch(origin + '/v1' + path, { method, headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
      const decoded = await response.json();
      if (response.ok) {
        assert.equal(decoded.success, true);
        assert.match(decoded.requestId, /^[0-9a-f-]{36}$/);
        assert.ok(Number.isFinite(Date.parse(decoded.timestamp)));
      }
      return { status: response.status, data: response.ok ? decoded.data : decoded };
    };
    const proof = (sub, options = {}) => new SignJWT({ email: 'same-untrusted-email@example.test', ...options.claims }).setProtectedHeader({ alg: 'HS256' })
      .setSubject(sub).setIssuer(options.issuer ?? 'translated-app-development')
      .setAudience(options.audience ?? 'google-development').setIssuedAt()
      .setExpirationTime(options.expires ?? '5m').sign(Buffer.from(fakeSecret, 'hex'));
    const exchange = async (sub, deviceId = 'test-device') => request('/auth/google/exchange', { proof: await proof(sub), deviceId });
    assert.equal((await request('/me/sessions', undefined, undefined, 'GET')).status, 401);
    assert.equal((await request('/auth/otp/challenges', { phoneNumber: '+12025550123', deviceId: 'disabled-otp' })).status, 503);
    for (const value of ['invalid', await proof('bad', { expires: 1 }), await proof('bad', { issuer: 'wrong' }), await proof('bad', { audience: 'wrong' })]) {
      const result = await request('/auth/google/exchange', { proof: value, deviceId: 'test' });
      assert.equal(result.status, 401);
      assert.ok(!JSON.stringify(result.data).includes(value));
    }
    assert.equal((await request('/auth/google/exchange', { proof: await proof('a'), deviceId: 'x', userId: 'client-forged' })).status, 400);
    const results = await Promise.all([exchange('same-sub'), exchange('same-sub')]);
    for (const r of results) assert.equal(r.status, 201);
    const a = results[0].data;
    assert.equal(a.userId, results[1].data.userId);
    assert.notEqual(a.sessionId, results[1].data.sessionId);
    assert.equal(a.onboardingRequired, true);
    const b = (await exchange('other-sub')).data;
    assert.notEqual(a.userId, b.userId);
    for (const body of [null, [], {}, { refreshToken: 'bad' }]) assert.equal((await request('/auth/refresh', body)).status, 400);
    assert.equal((await request('/me/sessions?limit=101', undefined, a.accessToken, 'GET')).status, 400);
    assert.equal((await request('/me/sessions?cursor=bad', undefined, a.accessToken, 'GET')).status, 400);
    const [stored] = await source.query('SELECT refresh_token_hash FROM user_sessions WHERE id=$1', [a.sessionId]);
    assert.notEqual(stored.refresh_token_hash, a.refreshToken);
    assert.equal(stored.refresh_token_hash.length, 64);
    const listing = await request('/me/sessions?limit=1', undefined, a.accessToken, 'GET');
    assert.equal(listing.status, 200);
    assert.equal(listing.data.items.length, 1);
    assert.ok(listing.data.nextCursor);
    assert.equal(listing.data.hasMore, true);
    const secondPage = await request('/me/sessions?limit=1&cursor=' + listing.data.nextCursor, undefined, a.accessToken, 'GET');
    assert.equal(secondPage.data.items.length, 1);
    assert.notEqual(listing.data.items[0].id, secondPage.data.items[0].id);
    assert.ok(!JSON.stringify(listing.data).includes('hash'));
    assert.equal((await request('/me/sessions/' + b.sessionId, undefined, a.accessToken, 'DELETE')).status, 404);
    assert.equal((await request('/me/sessions?accessToken=' + a.accessToken, undefined, undefined, 'GET')).status, 401);
    const tampered = a.accessToken.slice(0, -4) + 'xxxx';
    assert.equal((await request('/me/sessions', undefined, tampered, 'GET')).status, 401);
    const connect = (accessToken, headers = {}, transports = ['websocket']) => new Promise((resolve, reject) => {
      const socket = io(origin + '/chat', { auth: { accessToken }, extraHeaders: headers,
        reconnection: false, timeout: 3000, transports });
      clients.push(socket);
      socket.once('connect', () => resolve(socket));
      socket.once('connect_error', reject);
    });
    await assert.rejects(connect('bad'));
    await assert.rejects(connect(a.accessToken, { Origin: 'https://denied.invalid' }));
    const polling = await fetch(origin + '/socket.io/?EIO=4&transport=polling', { headers: { Origin: 'http://localhost:8080' } });
    assert.equal(polling.headers.get('access-control-allow-origin'), 'http://localhost:8080');
    const pollingSocket = await connect(b.accessToken, { Origin: 'http://localhost:8080' }, ['polling']);
    assert.equal((await pollingSocket.timeout(3000).emitWithAck('session.check')).userId, b.userId);
    pollingSocket.disconnect();
    const socket = await connect(a.accessToken);
    const ping = await socket.timeout(3000).emitWithAck('session.check');
    assert.equal(ping.userId, a.userId);
    const rotated = await request('/auth/refresh', { refreshToken: a.refreshToken });
    assert.equal(rotated.status, 201);
    assert.equal(rotated.data.sessionId, a.sessionId);
    assert.notEqual(rotated.data.refreshToken, a.refreshToken);
    const disconnect = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Socket remained authorized after revoke')), 4000);
      socket.once('disconnect', () => { clearTimeout(timer); resolve(); });
    });
    assert.equal((await request('/auth/refresh', { refreshToken: a.refreshToken })).status, 401);
    await disconnect;
    assert.equal((await request('/me/sessions', undefined, rotated.data.accessToken, 'GET')).status, 401);
    assert.equal((await request('/auth/refresh', { refreshToken: rotated.data.refreshToken })).status, 401);
    const racing = (await exchange('refresh-race')).data;
    const race = await Promise.all([request('/auth/refresh', { refreshToken: racing.refreshToken }), request('/auth/refresh', { refreshToken: racing.refreshToken })]);
    assert.deepEqual(race.map(x => x.status).sort(), [201, 401]);
    assert.equal((await request('/me/sessions', undefined, racing.accessToken, 'GET')).status, 401);
    const c = (await exchange('logout')).data;
    assert.equal((await request('/auth/logout', {}, c.accessToken)).status, 201);
    assert.equal((await request('/me/sessions', undefined, c.accessToken, 'GET')).status, 401);
    const d = (await exchange('disabled')).data;
    await source.query("UPDATE users SET status='disabled' WHERE id=$1", [d.userId]);
    assert.equal((await request('/me/sessions', undefined, d.accessToken, 'GET')).status, 401);
    assert.equal((await exchange('disabled')).status, 401);
    const e = (await exchange('expired-session')).data;
    await source.query("UPDATE user_sessions SET expires_at=now()-interval '1 second',created_at=now()-interval '1 hour' WHERE id=$1", [e.sessionId]);
    assert.equal((await request('/me/sessions', undefined, e.accessToken, 'GET')).status, 401);
    assert.equal((await request('/auth/refresh', { refreshToken: e.refreshToken })).status, 401);
    // Expired access JWT signed by the actual app key; database session remains active.
    const expired = await new SignJWT({ sid: b.sessionId }).setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setSubject(b.userId).setIssuer('translated-app').setAudience('translated-app-api')
      .setIssuedAt(1).setExpirationTime(2).sign(Buffer.from(secret, 'hex'));
    assert.equal((await request('/me/sessions', undefined, expired, 'GET')).status, 401);
    const short = await new SignJWT({ sid: b.sessionId }).setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setSubject(b.userId).setIssuer('translated-app').setAudience('translated-app-api')
      .setIssuedAt().setExpirationTime(Math.floor(Date.now()/1000)+2).sign(Buffer.from(secret, 'hex'));
    const expiringSocket = await connect(short);
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Expired socket was not disconnected')), 4500);
      expiringSocket.once('disconnect', () => { clearTimeout(timer); resolve(); });
    });
    const external = (await exchange('external-revoke')).data;
    const externalSocket = await connect(external.accessToken);
    const externalDisconnect = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('External revoke was not observed')), 4500);
      externalSocket.once('disconnect', () => { clearTimeout(timer); resolve(); });
    });
    await source.query('UPDATE user_sessions SET revoked_at=now() WHERE id=$1', [external.sessionId]);
    await externalDisconnect;
    // Force a storage error after identity provisioning. No partial user/identity may survive.
    await source.query(`CREATE FUNCTION test_auth_insert_failure() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'test failure'; END $$;
      CREATE TRIGGER test_auth_insert_failure BEFORE INSERT ON user_sessions FOR EACH ROW EXECUTE FUNCTION test_auth_insert_failure()`);
    try {
      assert.equal((await exchange('rollback-sub')).status, 500);
      const [count] = await source.query("SELECT count(*)::int AS n FROM auth_identities WHERE provider='development:google' AND provider_subject='rollback-sub'");
      assert.equal(count.n, 0);
    } finally { await source.query('DROP TRIGGER test_auth_insert_failure ON user_sessions; DROP FUNCTION test_auth_insert_failure()'); }
    // A second application instance reads durable sessions and respects registration-off.
    const existingOnly = await createApplication({ ...config, auth: {
      mode: 'fake', sessionSecret: secret, fakeSecret, googleClientIds: [],
      allowRegistration: false, accessTtl: 900, refreshTtl: 3600,
    } }, false);
    try {
      await existingOnly.listen(0, '127.0.0.1');
      const otherOrigin = await existingOnly.getUrl();
      const sessions = await fetch(otherOrigin + '/v1/me/sessions', { headers: { Authorization: 'Bearer ' + b.accessToken } });
      assert.equal(sessions.status, 200);
      for (const [sub, status] of [['other-sub', 201], ['not-provisioned', 401]]) {
        const response = await fetch(otherOrigin + '/v1/auth/google/exchange', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ proof: await proof(sub), deviceId: 'second-instance' }) });
        assert.equal(response.status, status);
        if (response.ok) assert.equal((await response.json()).data.userId, b.userId);
      }
      const [count] = await source.query("SELECT count(*)::int AS n FROM auth_identities WHERE provider='development:google' AND provider_subject='not-provisioned'");
      assert.equal(count.n, 0);
    } finally { await existingOnly.close(); }
  } catch (error) {
    const location = error.stack?.split('\n').find(line => /at .*auth\.mjs:\d+/.test(line));
    if (location) console.error(location.trim());
    throw error;
  } finally {
    for (const socket of clients) socket.disconnect();
    await app.close();
  }
}
