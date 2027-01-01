import { ServiceUnavailableException } from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import type { AuthConfig } from '../config/auth.js';
import type { VerifiedIdentity } from './identity-verifier.js';

export const OTP_PROVIDER = Symbol('OTP_PROVIDER');
export interface OtpProvider {
  readonly name: string;
  start(phoneNumber: string, challengeId: string, expiresAt: Date): Promise<string>;
  verify(reference: string, challengeId: string, code: string): Promise<VerifiedIdentity | null>;
}

export class DisabledOtpProvider implements OtpProvider {
  readonly name = 'disabled';
  async start(): Promise<string> { throw new ServiceUnavailableException(); }
  async verify(): Promise<null> { throw new ServiceUnavailableException(); }
}

// Explicit development fixture only. Does not send SMS or create real OTPs.
// Fixed per-number codes come exclusively from private test configuration.
export class DevelopmentOtpProvider implements OtpProvider {
  readonly name = 'development:phone';
  constructor(private readonly auth: AuthConfig) {}
  async start(phoneNumber: string, challengeId: string, expiresAt: Date): Promise<string> {
    if (!Object.hasOwn(this.auth.otp.testNumbers, phoneNumber)) throw new ServiceUnavailableException();
    return new SignJWT({}).setProtectedHeader({ alg: 'HS256' }).setSubject(phoneNumber).setJti(challengeId)
      .setIssuer('translated-app-development-otp').setAudience('translated-app-development-phone')
      .setIssuedAt().setExpirationTime(Math.floor(expiresAt.getTime()/1000)).sign(Buffer.from(this.auth.fakeSecret, 'hex'));
  }
  async verify(reference: string, challengeId: string, code: string): Promise<VerifiedIdentity | null> {
    try {
      const { payload } = await jwtVerify(reference, Buffer.from(this.auth.fakeSecret, 'hex'), {
        algorithms: ['HS256'], issuer: 'translated-app-development-otp', audience: 'translated-app-development-phone',
        requiredClaims: ['sub', 'jti', 'exp', 'iat'],
      });
      if (!payload.sub || payload.jti !== challengeId) return null;
      const expected = this.auth.otp.testNumbers[payload.sub];
      if (!expected || !/^\d{6}$/.test(code) || !timingSafeEqual(Buffer.from(expected), Buffer.from(code))) return null;
      return { provider: this.name, subject: payload.sub };
    } catch { return null; }
  }
}
