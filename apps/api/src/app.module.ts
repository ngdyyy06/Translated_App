import { Module } from '@nestjs/common';
import type { DynamicModule } from '@nestjs/common';
import { APP_CONFIG } from './config/environment.js';
import type { AppConfig } from './config/environment.js';
import { DatabaseService } from './database/database.service.js';
import { HealthController } from './health/health.controller.js';
import { AuthController } from './auth/auth.controller.js';
import { SessionService } from './auth/session.service.js';
import { IdentityVerifier } from './auth/identity-verifier.js';
import { SessionGuard } from './auth/session.guard.js';
import { SessionGateway, SocketSessionGuard } from './auth/session.gateway.js';
import { OtpController } from './auth/otp.controller.js';
import { OtpService } from './auth/otp.service.js';
import { IdentityService } from './auth/identity.service.js';
import { OTP_PROVIDER, DevelopmentOtpProvider, DisabledOtpProvider } from './auth/otp-provider.js';
import { AccountController } from './accounts/account.controller.js';
import { AccountService } from './accounts/account.service.js';
import { ContactController } from './contacts/contact.controller.js';
import { ContactService } from './contacts/contact.service.js';
import { ContactPolicyService } from './contacts/contact-policy.service.js';
import { ContactCursorService } from './contacts/contact-cursor.service.js';
import { MessageController } from './messages/message.controller.js';
import { MessageService } from './messages/message.service.js';

@Module({})
export class AppModule {
  static register(config: AppConfig): DynamicModule {
    return {
      module: AppModule,
      controllers: [HealthController, AuthController, OtpController, AccountController, ContactController, MessageController],
      providers: [{ provide: APP_CONFIG, useValue: config }, DatabaseService, MessageService, IdentityVerifier, SessionService, SessionGuard, SocketSessionGuard, SessionGateway,
        IdentityService, OtpService, AccountService, ContactService, ContactPolicyService, ContactCursorService, { provide: OTP_PROVIDER, useFactory: () => config.auth.otp?.mode === 'fake' ? new DevelopmentOtpProvider(config.auth) : new DisabledOtpProvider() }],
    };
  }
}
