import { describe, expect, it } from 'vitest';
import {
  isValidEmail,
  isValidGst,
  isValidPhone,
  normalizeClientForm,
  validateClientForm,
} from './validation';

describe('frontend validation helpers', () => {
  it('validates GST, email, and 10+ digit phone formats', () => {
    expect(isValidGst('27AABCU9603R1ZM')).toBe(true);
    expect(isValidGst('bad')).toBe(false);
    expect(isValidEmail('founder@voicedin.lat')).toBe(true);
    expect(isValidEmail('invalid')).toBe(false);
    expect(isValidPhone('+91 98765 43210')).toBe(true);
    expect(isValidPhone('12345')).toBe(false);
  });

  it('normalizes client form fields and throws clear errors on missing/invalid inputs', () => {
    const normalized = normalizeClientForm({
      name: '  Asha  ',
      companyName: ' Asha Labs ',
      gstNumber: ' 27aabcu9603r1zm ',
      address: ' Pune ',
      email: ' asha@labs.io ',
      phone: ' +91 9876543210 ',
    });

    expect(normalized).toEqual({
      name: 'Asha',
      companyName: 'Asha Labs',
      gstNumber: '27AABCU9603R1ZM',
      address: 'Pune',
      email: 'asha@labs.io',
      phone: '+91 9876543210',
    });
    expect(() => validateClientForm(normalized)).not.toThrow();

    expect(() => validateClientForm({ ...normalized, gstNumber: 'BAD' })).toThrow(/valid GST/i);
    expect(() => validateClientForm({ ...normalized, email: 'bad-email' })).toThrow(/valid email/i);
    expect(() => validateClientForm({ ...normalized, address: '' })).toThrow(/Address is required/i);
  });
});
