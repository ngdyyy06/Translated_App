import { Controller, Inject, Post, Get, Delete, Body, Req, Param, Query, UseGuards, UseInterceptors, BadRequestException } from '@nestjs/common';
import { SessionService, uuid } from './session.service.js';
import { SessionGuard } from './session.guard.js';
import type { AuthRequest } from './session.guard.js';
import { AuthResponseInterceptor } from './auth-response.interceptor.js';
import { bodyFields, text } from './request-validation.js';

@Controller('v1')
@UseInterceptors(AuthResponseInterceptor)
export class AuthController {
  constructor(@Inject(SessionService) private readonly sessions: SessionService) {}

  @Post('auth/google/exchange')
  exchange(@Body() input: unknown) {
    const body = bodyFields(input, ['proof', 'deviceId']);
    return this.sessions.exchange(text(body.proof, 16384), text(body.deviceId, 256));
  }

  @Post('auth/refresh')
  refresh(@Body() input: unknown) {
    const body = bodyFields(input, ['refreshToken']);
    if (typeof body.refreshToken !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(body.refreshToken)) throw new BadRequestException();
    return this.sessions.refresh(body.refreshToken);
  }

  @Post('auth/logout')
  @UseGuards(SessionGuard)
  async logout(@Req() request: AuthRequest, @Body() input: unknown) {
    bodyFields(input, []);
    await this.sessions.revoke(request.actor, request.actor.sessionId);
    return { revoked: true };
  }

  @Get('me/sessions')
  @UseGuards(SessionGuard)
  list(@Req() request: AuthRequest, @Query() query: Record<string, unknown>) {
    if (Object.keys(query).some(k => !['cursor', 'limit'].includes(k))) throw new BadRequestException();
    if (query.cursor !== undefined && (typeof query.cursor !== 'string' || !uuid.test(query.cursor))) throw new BadRequestException();
    const raw = query.limit ?? '20';
    if (typeof raw !== 'string' || !/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 100) throw new BadRequestException();
    return this.sessions.list(request.actor, Number(raw), query.cursor as string | undefined);
  }

  @Delete('me/sessions/:sessionId')
  @UseGuards(SessionGuard)
  revoke(@Req() request: AuthRequest, @Param('sessionId') id: string) {
    if (!uuid.test(id)) throw new BadRequestException();
    return this.sessions.revoke(request.actor, id);
  }
}
