import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseEnvironment } from '../../src/config/environment.ts';
import { corsOptions } from '../../src/config/cors.ts';
import { errorResponse } from '../../src/common/error-response.ts';
import { probeDatabase } from '../../src/database/probe.ts';

const base = () => ({ DATABASE_URL: 'postgresql://app:unit_test@127.0.0.1:15432/app_test' });

test('development config applies bounded defaults and is immutable', () => {
  const config = parseEnvironment(base());
  assert.equal(config.nodeEnv, 'development');
  assert.equal(config.host, '127.0.0.1');
  assert.equal(config.port, 3000);
  assert.equal(config.database.timeoutMs, 3000);
  assert.equal(config.database.poolSize, 5);
  assert.ok(Object.isFrozen(config));
  assert.ok(Object.isFrozen(config.database));
  assert.ok(Object.isFrozen(config.corsOrigins));
});

for (const [label, changes, field] of [
  ['missing database', { DATABASE_URL: undefined }, 'DATABASE_URL'],
  ['wrong database driver', { DATABASE_URL: 'mysql://app:unit_test@localhost/app' }, 'DATABASE_URL'],
  ['missing database name', { DATABASE_URL: 'postgresql://app:unit_test@localhost/' }, 'DATABASE_URL'],
  ['missing database username', { DATABASE_URL: 'postgresql://localhost/app' }, 'DATABASE_URL'],
  ['database options cannot weaken TLS', { DATABASE_URL: 'postgresql://app:unit_test@localhost/app?sslmode=disable' }, 'DATABASE_URL'],
  ['unknown mode', { NODE_ENV: 'preview' }, 'NODE_ENV'],
  ['invalid host', { APP_HOST: 'localhost/path' }, 'APP_HOST'],
  ['port outside range', { PORT: '65536' }, 'PORT'],
  ['port coercion', { PORT: '3e3' }, 'PORT'],
  ['fractional timeout', { DATABASE_TIMEOUT_MS: '500.5' }, 'DATABASE_TIMEOUT_MS'],
  ['unbounded query timeout', { DATABASE_TIMEOUT_MS: '999999' }, 'DATABASE_TIMEOUT_MS'],
  ['empty pool', { DATABASE_POOL_SIZE: '0' }, 'DATABASE_POOL_SIZE'],
  ['invalid SSL flag', { DATABASE_SSL: 'yes' }, 'DATABASE_SSL'],
  ['wildcard CORS', { CORS_ORIGINS: '*' }, 'CORS_ORIGINS'],
  ['CORS path', { CORS_ORIGINS: 'https://example.test/chat' }, 'CORS_ORIGINS'],
  ['CORS credentials', { CORS_ORIGINS: 'https://user:password@example.test' }, 'CORS_ORIGINS'],
  ['empty CORS item', { CORS_ORIGINS: 'https://example.test,' }, 'CORS_ORIGINS'],
]) {
  test(`configuration rejects ${label} without leaking values`, () => {
    assert.throws(() => parseEnvironment({ ...base(), ...changes }), error => {
      assert.equal(error.message, `Invalid configuration: ${field}`);
      assert.ok(!error.message.includes('unit_test'));
      return true;
    });
  });
}

test('production requires real database configuration, verified TLS and explicit HTTPS origins', () => {
  const production = { ...base(), NODE_ENV: 'production', DATABASE_SSL: 'true', CORS_ORIGINS: 'https://app.example.test', AUTH_MODE: 'google', AUTH_SESSION_SECRET: 'a'.repeat(64), GOOGLE_CLIENT_IDS: 'test.apps.googleusercontent.com' };
  assert.equal(parseEnvironment(production).nodeEnv, 'production');
  assert.throws(() => parseEnvironment({ ...production, DATABASE_SSL: 'false' }), /DATABASE_SSL/);
  assert.throws(() => parseEnvironment({ ...production, CORS_ORIGINS: undefined }), /CORS_ORIGINS/);
  assert.throws(() => parseEnvironment({ ...production, CORS_ORIGINS: 'http://app.example.test' }), /CORS_ORIGINS/);
  assert.throws(() => parseEnvironment({ ...production, DATABASE_URL: 'postgresql://app:replace_me@localhost/app' }), /DATABASE_URL/);
  assert.throws(() => parseEnvironment({ ...production, DATABASE_URL: 'postgresql://app@localhost/app' }), /DATABASE_URL/);
});

test('CORS returns an exact allowlist with no wildcard, origin reflection or credential cookies', () => {
  const config = parseEnvironment({ ...base(), CORS_ORIGINS: 'https://app.example.test,https://app.example.test' });
  const options = corsOptions(config);
  assert.deepEqual(options.origin, ['https://app.example.test']);
  assert.equal(options.credentials, false);
  assert.deepEqual(options.exposedHeaders, ['X-Request-Id']);
});

test('readiness runs SQL and verifies successful probe and UTF-8', async () => {
  let sql;
  await probeDatabase({ query: async query => { sql = query; return [{ ready: 1, encoding: 'UTF8' }]; } });
  assert.match(sql, /current_setting\('server_encoding'\)/);
});

test('readiness rejects query errors, wrong encoding, empty and malformed results', async () => {
  for (const result of [[], [{ ready: 1, encoding: 'LATIN1' }], [{ ready: 0, encoding: 'UTF8' }], null, {}]) {
    await assert.rejects(probeDatabase({ query: async () => result }), /Database readiness failed/);
  }
  await assert.rejects(probeDatabase({ query: async () => { throw new Error('offline'); } }), /offline/);
});

test('HTTP error envelope uses safe messages and correlation identifiers', () => {
  const unavailable = errorResponse(503, 'test-request');
  assert.equal(unavailable.success, false);
  assert.equal(unavailable.error.code, 'SERVICE_UNAVAILABLE');
  assert.equal(unavailable.requestId, 'test-request');
  assert.equal(unavailable.error.statusCode, 503);
  assert.equal(errorResponse(404, 'test').error.message, 'Resource not found');
  assert.equal(errorResponse(500, 'test').error.message, 'Internal server error');
  assert.equal(errorResponse(200, 'test').error.statusCode, 500);
  assert.ok(Number.isFinite(Date.parse(unavailable.timestamp)));
});
