import { test } from 'node:test';
import assert from 'node:assert/strict';
import { internationalPhone } from '../../dist/auth/phone.js';

test('international phone normalization does not guess a local region or extract from text', () => {
  assert.deepEqual(internationalPhone('+1 (202) 555-0123'), { number: '+12025550123', country: 'US' });
  for (const value of ['2025550123', 'call +12025550123', '+123', '+12025550123 ext 4', '+1\n2025550123', 123, null]) {
    assert.throws(() => internationalPhone(value), error => error.getStatus() === 400);
  }
});
