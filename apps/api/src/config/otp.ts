import type { Environment } from './environment.js';
import { isSupportedCountry } from 'libphonenumber-js/max';

export interface OtpConfig {
  readonly mode: 'disabled' | 'fake';
  readonly ttl: number;
  readonly resend: number;
  readonly attempts: number;
  readonly phoneLimit: number;
  readonly deviceLimit: number;
  readonly ipLimit: number;
  readonly dailyLimit: number;
  readonly countries: readonly string[];
  readonly testNumbers: Readonly<Record<string, string>>;
}

export function parseOtpConfig(env: Environment, production: boolean, key: string, authEnabled: boolean): OtpConfig {
  const invalid = (field: string): never => { throw new Error(`Invalid configuration: ${field}`); };
  const mode = env.AUTH_OTP_MODE ?? 'disabled';
  if (!['disabled', 'fake'].includes(mode) || (production && mode === 'fake')) invalid('AUTH_OTP_MODE');
  const defaults = { ttl: 0, resend: 0, attempts: 0, phoneLimit: 0, deviceLimit: 0, ipLimit: 0, dailyLimit: 0, countries: Object.freeze([]) as readonly string[], testNumbers: Object.freeze({}) };
  if (mode === 'disabled') return Object.freeze({ mode, ...defaults });
  if (!authEnabled) invalid('AUTH_OTP_MODE');
  if (!/^[0-9a-f]{64}$/.test(key)) invalid('AUTH_OTP_TEST_NUMBERS');
  const integer = (field: string, max: number) => {
    const raw = env[field] ?? '';
    const value = Number(raw);
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(value) || value < 1 || value > max) invalid(field);
    return value;
  };
  const ttl = integer('AUTH_OTP_TTL_SECONDS', 600);
  const resend = integer('AUTH_OTP_RESEND_SECONDS', 600);
  if (resend > ttl) invalid('AUTH_OTP_RESEND_SECONDS');
  const countries = (env.AUTH_OTP_ALLOWED_COUNTRIES ?? '').split(',').map(x => x.trim());
  if (!countries.length || countries.some(x => !isSupportedCountry(x as never))) invalid('AUTH_OTP_ALLOWED_COUNTRIES');
  let testNumbers: Record<string, string>;
  try {
    const raw = env.AUTH_OTP_TEST_NUMBERS ?? '';
    if (raw.length > 16384) throw new Error();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !Object.keys(parsed).length || Object.entries(parsed).some(([phone, code]) => !/^\+[1-9]\d{6,14}$/.test(phone) || typeof code !== 'string' || !/^\d{6}$/.test(code))) throw new Error();
    testNumbers = parsed as Record<string, string>;
  } catch { return invalid('AUTH_OTP_TEST_NUMBERS'); }
  return Object.freeze({ mode: 'fake', ttl, resend, countries: Object.freeze([...new Set(countries)]), testNumbers: Object.freeze(testNumbers),
    attempts: integer('AUTH_OTP_MAX_ATTEMPTS', 10), phoneLimit: integer('AUTH_OTP_PHONE_HOURLY_LIMIT', 100),
    deviceLimit: integer('AUTH_OTP_DEVICE_HOURLY_LIMIT', 1000), ipLimit: integer('AUTH_OTP_IP_HOURLY_LIMIT', 10000),
    dailyLimit: integer('AUTH_OTP_DAILY_SEND_LIMIT', 100000),
  });
}
