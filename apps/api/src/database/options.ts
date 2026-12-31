import type { DataSourceOptions } from 'typeorm';
import type { AppConfig } from '../config/environment.js';
import { fileURLToPath } from 'node:url';

export function databaseOptions(config: AppConfig): DataSourceOptions {
  return {
    type: 'postgres',
    url: config.database.url,
    ssl: config.database.ssl ? { rejectUnauthorized: true } : false,
    synchronize: false,
    migrationsRun: false,
    dropSchema: false,
    logging: false,
    entities: [],
    migrations: [fileURLToPath(new URL('./migrations/*.js', import.meta.url)).replaceAll('\\', '/')],
    migrationsTableName: 'app_migrations',
    migrationsTransactionMode: 'all',
    connectTimeoutMS: config.database.timeoutMs,
    extra: {
      application_name: 'translated-app-api',
      max: config.database.poolSize,
      connectionTimeoutMillis: config.database.timeoutMs,
      statement_timeout: config.database.timeoutMs,
      query_timeout: config.database.timeoutMs,
      options: '-c timezone=UTC',
    },
  };
}
