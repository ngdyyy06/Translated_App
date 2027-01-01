import { Controller, Inject, Post, Get, Delete, Body, Req, Param, UseGuards, UseInterceptors } from '@nestjs/common';
import { OtpService } from './otp.service.js';
import { IdentityService } from './identity.service.js';
import { SessionGuard } from './session.guard.js';
import type { AuthRequest } from './session.guard.js';
import { AuthResponseInterceptor } from './auth-response.interceptor.js';
import { bodyFields, text, challengeId, otpCode } from './request-validation.js';

interface OtpRequest extends AuthRequest { socket: { remoteAddress?: string } }

@Controller('v1')
@UseInterceptors(AuthResponseInterceptor)
export class OtpController {
  constructor(@Inject(OtpService) private readonly otp: OtpService,
    @Inject(IdentityService) private readonly identities: IdentityService) {}

  @Post('auth/otp/challenges')
  start(@Body() input: unknown, @Req() request: OtpRequest) {
    const body = bodyFields(input, ['phoneNumber', 'deviceId']);
    return this.otp.start(text(body.phoneNumber, 64), text(body.deviceId, 256), request.socket.remoteAddress ?? 'unknown');
  }

  @Post('auth/otp/verify')
  verify(@Body() input: unknown) {
    const body = bodyFields(input, ['challengeId', 'code', 'deviceId']);
    return this.otp.verify(challengeId(body.challengeId), otpCode(body.code), text(body.deviceId, 256));
  }

  @Get('me/identities')
  @UseGuards(SessionGuard)
  list(@Req() request: AuthRequest) { return this.identities.list(request.actor); }

  @Post('me/identities/google')
  @UseGuards(SessionGuard)
  linkGoogle(@Req() request: AuthRequest, @Body() input: unknown) {
    const body = bodyFields(input, ['proof']);
    return this.identities.linkGoogle(request.actor, text(body.proof, 16384));
  }

  @Post('me/identities/phone/challenges')
  @UseGuards(SessionGuard)
  startLink(@Req() request: OtpRequest, @Body() input: unknown) {
    const body = bodyFields(input, ['phoneNumber']);
    return this.otp.start(text(body.phoneNumber, 64), undefined, request.socket.remoteAddress ?? 'unknown', request.actor);
  }

  @Post('me/identities/phone/verify')
  @UseGuards(SessionGuard)
  verifyLink(@Req() request: AuthRequest, @Body() input: unknown) {
    const body = bodyFields(input, ['challengeId', 'code']);
    return this.otp.verify(challengeId(body.challengeId), otpCode(body.code), undefined, request.actor);
  }

  @Delete('me/identities/:identityId')
  @UseGuards(SessionGuard)
  unlink(@Req() request: AuthRequest, @Param('identityId') id: string) { return this.identities.unlink(request.actor, challengeId(id)); }
}
