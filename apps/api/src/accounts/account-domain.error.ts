import { HttpException } from '@nestjs/common';

export type AccountErrorCode = 'USERNAME_TAKEN' | 'SETTINGS_VERSION_CONFLICT' | 'ONBOARDING_REQUIRED' | 'INVALID_STATE';
export class AccountDomainError extends HttpException {
  constructor(readonly code: AccountErrorCode, status: number) { super('Account request failed', status); }
}
