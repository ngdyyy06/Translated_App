import { BadRequestException } from '@nestjs/common';

export type Language = 'vi' | 'en' | 'ja';
export function language(value: unknown): Language {
  if (typeof value !== 'string' || !['vi','en','ja'].includes(value)) throw new BadRequestException();
  return value as Language;
}
export function settingsVersion(value: unknown): string {
  if (typeof value !== 'string' || !/^[1-9][0-9]{0,18}$/.test(value) || BigInt(value)>9223372036854775807n) throw new BadRequestException();
  return value;
}
