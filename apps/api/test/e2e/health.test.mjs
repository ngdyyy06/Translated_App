import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadEnvFile } from 'node:process';
import { existsSync } from 'node:fs';
import { createApplication } from '../../dist/application.js';
import { parseEnvironment } from '../../dist/config/environment.js';
import { DatabaseService } from '../../dist/database/database.service.js';

const envFile = new URL('../../../../../.env', import.meta.url);
if (existsSync(envFile)) loadEnvFile(envFile);

test('real HTTP liveness, CORS, error sanitization and database-down readiness', async () => {
  const app = await createApplication(parseEnvironment({
    NODE_ENV: 'test', DATABASE_URL: 'postgresql://app:test_only@127.0.0.1:1/no_database',
    DATABASE_TIMEOUT_MS: '200', CORS_ORIGINS: 'https://allowed.example.test',
  }), false);
  try {
    await app.listen(0, '127.0.0.1');
    const origin = await app.getUrl();
    for (const route of ['/health', '/health/live']) {
      const response = await fetch(origin + route);
      assert.equal(response.status, 200);
      assert.equal((await response.json()).status, 'ok');
      assert.match(response.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
    }
    const allowed = await fetch(origin + '/health', { headers: { Origin: 'https://allowed.example.test' } });
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://allowed.example.test');
    const denied = await fetch(origin + '/health', { headers: { Origin: 'https://denied.example.test' } });
    assert.equal(denied.headers.get('access-control-allow-origin'), null);
    const preflight = await fetch(origin + '/health', { method: 'OPTIONS', headers: {
      Origin: 'https://allowed.example.test', 'Access-Control-Request-Method': 'GET',
    } });
    assert.equal(preflight.status, 204);
    const unknown = await fetch(origin + '/not-a-route?token=do_not_echo');
    assert.equal(unknown.status, 404);
    assert.ok(!(await unknown.text()).includes('do_not_echo'));
    const malformed = await fetch(origin + '/health', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"private":' });
    assert.equal(malformed.status, 400);
    assert.ok(!(await malformed.text()).includes('private'));
    const ready = await fetch(origin + '/health/ready');
    assert.equal(ready.status, 503);
    const error = await ready.json();
    assert.equal(error.error.code, 'SERVICE_UNAVAILABLE');
    assert.ok(!JSON.stringify(error).includes('test_only'));
    const database = app.get(DatabaseService);
    await assert.rejects(database.assertReady());
    await assert.rejects(database.assertReady());
    assert.equal((await fetch(origin + '/health/live')).status, 200);
  } finally { await app.close(); }
});

test('real PostgreSQL readiness', { skip: process.env.RUN_DATABASE_SMOKE !== '1' }, async () => {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL must point to a dedicated local/test PostgreSQL');
  const app = await createApplication(parseEnvironment({ ...process.env, NODE_ENV: 'test' }), false);
  try {
    await app.listen(0, '127.0.0.1');
    const response = await fetch((await app.getUrl()) + '/health/ready');
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok', checks: { database: 'up' } });
  } finally { await app.close(); }
});
