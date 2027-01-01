import type { Environment } from './environment.js';
import { parseOtpConfig } from './otp.ts';
import type { OtpConfig } from './otp.ts';

export interface AuthConfig {
  readonly mode: 'disabled' | 'google' | 'fake';
  readonly sessionSecret: string;
  readonly fakeSecret: string;
  readonly googleClientIds: readonly string[];
  readonly allowRegistration: boolean;
  readonly accessTtl: number;
  readonly refreshTtl: number;
  readonly otp: OtpConfig;
  readonly identityManagement: boolean;
}

export function parseAuthConfig(env: Environment, production: boolean): AuthConfig {
  const invalid = (key: string): never => { throw new Error(`Invalid configuration: ${key}`); };
  const mode = env.AUTH_MODE ?? 'disabled';
  if (!['disabled', 'google', 'fake'].includes(mode) || (production && mode !== 'google')) invalid('AUTH_MODE');
  const sessionSecret = env.AUTH_SESSION_SECRET ?? '';
  const fakeSecret = env.AUTH_FAKE_SECRET ?? '';
  if (mode !== 'disabled' && !/^[a-f0-9]{64}$/.test(sessionSecret)) invalid('AUTH_SESSION_SECRET');
  if (mode === 'fake' && (!/^[a-f0-9]{64}$/.test(fakeSecret) || fakeSecret === sessionSecret)) invalid('AUTH_FAKE_SECRET');
  const googleClientIds = (env.GOOGLE_CLIENT_IDS ?? '').split(',').map(x => x.trim()).filter(Boolean);
  if (mode === 'google' && (!googleClientIds.length || googleClientIds.some(x => !/^[a-zA-Z0-9-]+\.apps\.googleusercontent\.com$/.test(x)))) invalid('GOOGLE_CLIENT_IDS');
  const registration = env.AUTH_ALLOW_REGISTRATION ?? 'false';
  if (!['true', 'false'].includes(registration)) invalid('AUTH_ALLOW_REGISTRATION');
  const identityManagement = env.AUTH_IDENTITY_MANAGEMENT_ENABLED ?? 'false';
  if (!['true','false'].includes(identityManagement) || (production && identityManagement === 'true')) invalid('AUTH_IDENTITY_MANAGEMENT_ENABLED');
  const seconds = (key: string, fallback: number, min: number, max: number) => {
    const raw = env[key] ?? String(fallback);
    const n = Number(raw);
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(n) || n < min || n > max) invalid(key);
    return n;
  };
  return Object.freeze({ mode: mode as AuthConfig['mode'], sessionSecret, fakeSecret,
    googleClientIds: Object.freeze(googleClientIds), allowRegistration: registration === 'true',
    accessTtl: seconds('AUTH_ACCESS_TTL_SECONDS', 900, 1, 3600),
    refreshTtl: seconds('AUTH_REFRESH_TTL_SECONDS', 2592000, 60, 7776000),
    otp: parseOtpConfig(env, production, fakeSecret, mode !== 'disabled'),
    identityManagement: identityManagement === 'true',
  });
}
