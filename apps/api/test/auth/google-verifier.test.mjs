import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPair, exportSPKI, SignJWT } from 'jose';
import { OAuth2Client } from 'google-auth-library';
import { IdentityVerifier } from '../../dist/auth/identity-verifier.js';
import { parseEnvironment } from '../../dist/config/environment.js';

test('Google adapter uses real SDK signature/issuer/audience/expiry checks with local certificates', async () => {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const another = await generateKeyPair('RS256');
  const certificate = await exportSPKI(publicKey);
  const certMock = mock.method(OAuth2Client.prototype, 'getFederatedSignonCertsAsync', async () => ({ certs: { local: certificate }, format: 'PEM' }));
  const config = parseEnvironment({ NODE_ENV: 'test', DATABASE_URL: 'postgresql://test:test@localhost/test', AUTH_MODE: 'google', AUTH_SESSION_SECRET: 'a'.repeat(64), GOOGLE_CLIENT_IDS: 'local.apps.googleusercontent.com' });
  const verifier = new IdentityVerifier(config);
  const sign = (changes = {}, key = privateKey) => new SignJWT({ sub: 'verified-subject', email: 'ignored@example.test', iss: 'https://accounts.google.com', aud: 'local.apps.googleusercontent.com', iat: Math.floor(Date.now()/1000), exp: Math.floor(Date.now()/1000)+300, ...changes }).setProtectedHeader({ alg: 'RS256', kid: 'local' }).sign(key);
  try {
    assert.deepEqual(await verifier.verify(await sign()), { provider: 'google', subject: 'verified-subject' });
    for (const token of ['malformed', await sign({ iss: 'https://forged.invalid' }), await sign({ aud: 'other.apps.googleusercontent.com' }), await sign({ exp: Math.floor(Date.now()/1000)-1 }), await sign({}, another.privateKey), await sign({ sub: '' })]) {
      await assert.rejects(verifier.verify(token), error => error.getStatus() === 401 && !error.message.includes(token));
    }
  } finally { certMock.mock.restore(); }
});

test('real Google smoke is opt-in and needs proof/config from private environment', { skip: process.env.RUN_GOOGLE_AUTH_SMOKE !== '1' }, async () => {
  const config = parseEnvironment({ ...process.env, AUTH_MODE: 'google' });
  assert.ok(process.env.GOOGLE_SMOKE_ID_TOKEN, 'Provide proof in the private process environment, never in chat or Git');
  try {
    const identity = await new IdentityVerifier(config).verify(process.env.GOOGLE_SMOKE_ID_TOKEN);
    assert.equal(identity.provider, 'google');
  } catch { assert.fail('Google smoke failed; credentials/proof details withheld'); }
});
