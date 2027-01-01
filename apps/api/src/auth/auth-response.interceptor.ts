import { Injectable } from '@nestjs/common';
import type { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import type { ServerResponse } from 'node:http';
import { map } from 'rxjs';

@Injectable()
export class AuthResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const response = context.switchToHttp().getResponse<ServerResponse>();
    return next.handle().pipe(map(data => ({ success: true, data,
      requestId: String(response.getHeader('X-Request-Id')), timestamp: new Date().toISOString() })));
  }
}
