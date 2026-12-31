import type { AppConfig } from './environment.js';

export function corsOptions(config: AppConfig) {
  return {
    origin: [...config.corsOrigins],
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['X-Request-Id'],
    credentials: false,
    maxAge: 600,
  };
}
