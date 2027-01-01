import { Controller, Inject, Get, Put, Post, Patch, Body, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { SessionGuard } from '../auth/session.guard.js';
import type { AuthRequest } from '../auth/session.guard.js';
import { AuthResponseInterceptor } from '../auth/auth-response.interceptor.js';
import { bodyFields } from '../auth/request-validation.js';
import { language, settingsVersion } from './settings-validation.js';
import { AccountService } from './account.service.js';
import { username, displayName, profilePatch } from './profile-validation.js';

@Controller('v1/me')
@UseGuards(SessionGuard)
@UseInterceptors(AuthResponseInterceptor)
export class AccountController {
  constructor(@Inject(AccountService) private readonly accounts: AccountService) {}
  @Get()
  me(@Req() request: AuthRequest) { return this.accounts.me(request.actor); }
  @Post('onboarding')
  onboard(@Req() request: AuthRequest,@Body() input: unknown) {
    const body=bodyFields(input,['username','displayName','receiveLanguage','interfaceLanguage']);
    return this.accounts.onboard(request.actor,username(body.username),displayName(body.displayName),language(body.receiveLanguage),language(body.interfaceLanguage));
  }
  @Patch('profile')
  updateProfile(@Req() request: AuthRequest,@Body() input: unknown) {
    return this.accounts.updateProfile(request.actor,profilePatch(input));
  }
  @Get('settings')
  settings(@Req() request: AuthRequest) { return this.accounts.settings(request.actor); }
  @Put('settings')
  updateSettings(@Req() request: AuthRequest,@Body() input: unknown) {
    const body = bodyFields(input,['receiveLanguage','interfaceLanguage','expectedSettingsVersion']);
    return this.accounts.updateSettings(request.actor,language(body.receiveLanguage),language(body.interfaceLanguage),settingsVersion(body.expectedSettingsVersion));
  }
}
