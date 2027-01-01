import 'reflect-metadata';
import { NestFactory, HttpAdapterHost } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import { AppModule } from './app.module.js';
import type { AppConfig } from './config/environment.js';
import { corsOptions } from './config/cors.js';
import { HttpExceptionFilter } from './common/http-exception.filter.js';
import { AuthSocketAdapter } from './auth/socket-adapter.js';

export async function createApplication(config: AppConfig, log = true) {
  const app = await NestFactory.create(AppModule.register(config), new ExpressAdapter(), {
    logger: log ? ['error', 'warn', 'log'] : false,
    abortOnError: false,
    bodyParser: false,
  });
  app.use((_request: IncomingMessage, response: ServerResponse, next: () => void) => {
    response.setHeader('X-Request-Id', randomUUID());
    response.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.useBodyParser('json', { limit: '64kb' });
  app.enableCors(corsOptions(config));
  app.useWebSocketAdapter(new AuthSocketAdapter(app, config.corsOrigins));
  app.useGlobalFilters(new HttpExceptionFilter(app.get(HttpAdapterHost)));
  return app;
}
