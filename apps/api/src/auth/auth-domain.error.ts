import { HttpException } from '@nestjs/common';

export type AuthErrorCode = 'IDENTITY_CONFLICT' | 'LAST_IDENTITY' | 'OTP_INVALID' | 'OTP_EXPIRED' | 'RATE_LIMITED';
export class AuthDomainError extends HttpException {
  constructor(readonly code: AuthErrorCode, status: number) { super('Authentication request failed', status); }
}
