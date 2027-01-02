import { Catch, HttpException, Inject } from '@nestjs/common';
import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { ServerResponse } from 'node:http';
import { errorResponse } from './error-response.js';
import { AuthDomainError } from '../auth/auth-domain.error.js';
import { AccountDomainError } from '../accounts/account-domain.error.js';
import { ContactDomainError } from '../contacts/contact-domain.error.js';
import { MessageDomainError } from '../messages/message-domain.error.js';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(@Inject(HttpAdapterHost) private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<ServerResponse>();
    if (response.headersSent) return;
    const status = exception instanceof HttpException ? exception.getStatus() : 500;
    const requestId = String(response.getHeader('X-Request-Id') ?? 'unavailable');
    for (const header of ['Content-Length', 'Content-Encoding', 'Content-Disposition']) response.removeHeader(header);
    const body = errorResponse(status, requestId);
    if (exception instanceof AuthDomainError || exception instanceof AccountDomainError || exception instanceof ContactDomainError || exception instanceof MessageDomainError) body.error.code = exception.code;
    this.adapterHost.httpAdapter.reply(response, body, body.error.statusCode);
  }
}
