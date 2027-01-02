import { parseAuthConfig } from './auth.ts';
import type { AuthConfig } from './auth.ts';
export type Environment = Record<string, string | undefined>;

export interface AppConfig {
  readonly nodeEnv: 'development' | 'test' | 'production';
  readonly host: string;
  readonly port: number;
  readonly corsOrigins: readonly string[];
  readonly auth: AuthConfig;
  readonly contacts: { readonly pendingTextLimit:number };
  readonly database: {
    readonly url: string;
    readonly ssl: boolean;
    readonly timeoutMs: number;
    readonly poolSize: number;
  };
}

export const APP_CONFIG = Symbol('APP_CONFIG');

function invalid(key: string): never {
  throw new Error(`Invalid configuration: ${key}`);
}

function integer(env: Environment, key: string, fallback: number, min: number, max: number): number {
  const raw = env[key] ?? String(fallback);
  if (!/^\d+$/.test(raw)) return invalid(key);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) return invalid(key);
  return value;
}

export function parseEnvironment(env: Environment): AppConfig {
  const nodeEnv = env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(nodeEnv)) return invalid('NODE_ENV');
  const host = env.APP_HOST ?? '127.0.0.1';
  if (!host || !/^[a-zA-Z0-9.:[\]-]+$/.test(host)) return invalid('APP_HOST');
  const url = env.DATABASE_URL;
  if (!url) return invalid('DATABASE_URL');
  try {
    const parsed = new URL(url);
    if (!['postgres:', 'postgresql:'].includes(parsed.protocol) || !parsed.hostname ||
        !parsed.username || parsed.pathname.length < 2 || parsed.hash || parsed.search) {
      return invalid('DATABASE_URL');
    }
    if (nodeEnv === 'production' && (!parsed.password || /replace_me|change_me|example/i.test(url))) {
      return invalid('DATABASE_URL');
    }
  } catch {
    return invalid('DATABASE_URL');
  }
  const ssl = env.DATABASE_SSL ?? 'false';
  if (!['true', 'false'].includes(ssl)) return invalid('DATABASE_SSL');
  if (nodeEnv === 'production' && ssl !== 'true') return invalid('DATABASE_SSL');
  const rawOrigins = env.CORS_ORIGINS;
  if (nodeEnv === 'production' && !rawOrigins?.trim()) return invalid('CORS_ORIGINS');
  const origins = (rawOrigins ?? 'http://localhost:5173,http://localhost:8080').split(',').map(v => v.trim());
  for (const origin of origins) {
    try {
      const parsed = new URL(origin);
      if (!['http:', 'https:'].includes(parsed.protocol) || parsed.origin !== origin ||
          parsed.username || parsed.password || (nodeEnv === 'production' && parsed.protocol !== 'https:')) {
        return invalid('CORS_ORIGINS');
      }
    } catch {
      return invalid('CORS_ORIGINS');
    }
  }
  return Object.freeze({
    nodeEnv: nodeEnv as AppConfig['nodeEnv'],
    host,
    port: integer(env, 'PORT', 3000, 1, 65535),
    corsOrigins: Object.freeze([...new Set(origins)]),
    auth: parseAuthConfig(env, nodeEnv === 'production'),
    contacts: Object.freeze({pendingTextLimit:integer(env,'CONTACT_PENDING_TEXT_LIMIT',1,1,1)}),
    database: Object.freeze({
      url,
      ssl: ssl === 'true',
      timeoutMs: integer(env, 'DATABASE_TIMEOUT_MS', 3000, 100, 10000),
      poolSize: integer(env, 'DATABASE_POOL_SIZE', 5, 1, 50),
    }),
  });
}
