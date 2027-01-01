import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { SessionService } from './session.service.js';
import type { SessionActor } from './session.service.js';

export interface AuthRequest { headers: { authorization?: string }; actor: SessionActor }

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(@Inject(SessionService) private readonly sessions: SessionService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ') || header.includes(',')) throw new UnauthorizedException();
    request.actor = await this.sessions.authenticate(header.slice(7));
    return true;
  }
}
