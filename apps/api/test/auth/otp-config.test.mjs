import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseEnvironment } from '../../dist/config/environment.js';

const base = { DATABASE_URL: 'postgresql://test:test@localhost/test' };
test('production rejects fake OTP, development requires explicit safety configuration', () => {
  assert.throws(() => parseEnvironment({ ...base, AUTH_OTP_MODE: 'fake' }), /AUTH_OTP_/);
  assert.throws(() => parseEnvironment({ ...base, NODE_ENV: 'production', DATABASE_SSL: 'true', CORS_ORIGINS: 'https://test.example', AUTH_MODE: 'google', AUTH_SESSION_SECRET: 'a'.repeat(64), GOOGLE_CLIENT_IDS: 'local.apps.googleusercontent.com', AUTH_OTP_MODE: 'fake' }), /AUTH_OTP_MODE/);
});
test('identity management is opt-in and cannot enable unfinished local integration in production', () => {
  assert.equal(parseEnvironment(base).auth.identityManagement, false);
  assert.throws(() => parseEnvironment({ ...base, NODE_ENV: 'production', DATABASE_SSL: 'true', CORS_ORIGINS: 'https://test.example', AUTH_MODE: 'google', AUTH_SESSION_SECRET: 'a'.repeat(64), GOOGLE_CLIENT_IDS: 'local.apps.googleusercontent.com', AUTH_IDENTITY_MANAGEMENT_ENABLED: 'true' }), /AUTH_IDENTITY_MANAGEMENT_ENABLED/);
});
