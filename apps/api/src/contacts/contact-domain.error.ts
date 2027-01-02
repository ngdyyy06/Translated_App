import { HttpException } from '@nestjs/common';
export type ContactErrorCode = 'CONTACT_SELF' | 'REQUEST_NOT_ALLOWED' | 'PENDING_LIMIT_REACHED' | 'REQUEST_VERSION_CONFLICT' | 'INVALID_STATE' | 'ONBOARDING_REQUIRED';
export class ContactDomainError extends HttpException {
  constructor(readonly code: ContactErrorCode,status: number) { super('Contact request failed',status); }
}
