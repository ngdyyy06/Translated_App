import { parsePhoneNumberWithError } from 'libphonenumber-js/max';
import { BadRequestException } from '@nestjs/common';

export function internationalPhone(input: unknown) {
  if (typeof input !== 'string' || input.length > 64 || !/^\s*\+[\d\s().-]+\s*$/.test(input)) throw new BadRequestException();
  try {
    const phone = parsePhoneNumberWithError(input.trim(), { extract: false });
    if (!phone.isValid() || !phone.country || phone.ext) throw new Error();
    return { number: String(phone.number), country: phone.country };
  } catch { throw new BadRequestException(); }
}
