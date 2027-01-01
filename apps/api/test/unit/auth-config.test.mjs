import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseEnvironment } from '../../src/config/environment.ts';
const base = { DATABASE_URL: 'postgresql://app:test@localhost/test' };
test('production refuses disabled/fake auth and missing real signing configuration', () => {
  const prod = { ...base, NODE_ENV: 'production', DATABASE_SSL: 'true', CORS_ORIGINS: 'https://app.test' };
  assert.throws(() => parseEnvironment(prod), /AUTH_MODE/);
  assert.throws(() => parseEnvironment({ ...prod, AUTH_MODE: 'fake' }), /AUTH_MODE/);
  assert.throws(() => parseEnvironment({ ...prod, AUTH_MODE: 'google' }), /AUTH_SESSION_SECRET/);
});
test('auth configuration requires explicit fake key and bounded lifetimes', () => {
  assert.throws(() => parseEnvironment({ ...base, AUTH_MODE: 'fake' }), /AUTH_SESSION_SECRET/);
  assert.throws(() => parseEnvironment({ ...base, AUTH_MODE: 'google', AUTH_SESSION_SECRET: 'a'.repeat(64) }), /GOOGLE_CLIENT_IDS/);
  assert.throws(() => parseEnvironment({ ...base, AUTH_ACCESS_TTL_SECONDS: '0' }), /AUTH_ACCESS_TTL_SECONDS/);
});
test('fake credentials cannot reuse production signing key or be enabled implicitly', () => {
  assert.equal(parseEnvironment(base).auth.mode, 'disabled');
  for (const changes of [
    { AUTH_MODE: 'unknown' },
    { AUTH_MODE: 'fake', AUTH_SESSION_SECRET: 'a'.repeat(64), AUTH_FAKE_SECRET: 'a'.repeat(64) },
    { AUTH_MODE: 'fake', AUTH_SESSION_SECRET: 'a'.repeat(64), AUTH_FAKE_SECRET: 'weak' },
    { AUTH_ALLOW_REGISTRATION: 'yes' },
    { AUTH_REFRESH_TTL_SECONDS: '9999999999' },
  ]) assert.throws(() => parseEnvironment({ ...base, ...changes }), /Invalid configuration: AUTH_/);
});
