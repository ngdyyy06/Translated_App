import { BadRequestException } from '@nestjs/common';
import { uuid } from './session.service.js';

export function bodyFields(body: unknown, fields: readonly string[]): Record<string, string> {
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length !== fields.length || fields.some(key => !Object.hasOwn(body, key))) throw new BadRequestException();
  return body as Record<string, string>;
}
export function text(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max || /[\u0000-\u001f\u007f]/.test(value)) throw new BadRequestException();
  return value;
}
export function challengeId(value: unknown): string {
  if (typeof value !== 'string' || value.length !== 36 || !uuid.test(value)) throw new BadRequestException();
  return value;
}
export function otpCode(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{6}$/.test(value)) throw new BadRequestException();
  return value;
}
