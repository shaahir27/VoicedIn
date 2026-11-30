import { describe, expect, it } from 'vitest';
import {
  validateEmail,
  validateGST,
  validateInvoiceItems,
  validatePhone,
  validateRequired,
} from '../src/utils/validators.js';

describe('validators', () => {
  it('normalizes valid emails and rejects invalid formats', () => {
    expect(validateEmail('  Alex@Freelance.IO ')).toBe('alex@freelance.io');
    expect(() => validateEmail('not-an-email')).toThrow(/Invalid email/);
  });

  it('validates Indian GSTIN format case-insensitively and handles empty input', () => {
    expect(validateGST('')).toBeNull();
    expect(validateGST('27aabcu9603r1zm')).toBe('27AABCU9603R1ZM');
    expect(() => validateGST('INVALID-GST')).toThrow(/Invalid GST/);
  });

  it('accepts formatted 10+ digit phones and rejects short numbers', () => {
    expect(validatePhone('')).toBeNull();
    expect(validatePhone(' +91 (987) 654-3210 ')).toBe('+91 (987) 654-3210');
    expect(() => validatePhone('12345')).toThrow(/Invalid phone/);
  });

  it('checks required fields while allowing numeric 0 and boolean false', () => {
    expect(() => validateRequired(['qty', 'draft'], { qty: 0, draft: false })).not.toThrow();
    expect(() => validateRequired(['clientName'], { clientName: '' })).toThrow(/clientName is required/);
  });

  it('enforces non-empty invoice line items with description, positive qty, non-negative rate, and tax', () => {
    expect(() => validateInvoiceItems([])).toThrow(/At least one line item/);
    expect(() => validateInvoiceItems([{ description: 'Design', qty: 0, rate: 100, tax: 18 }])).toThrow(/Quantity/);
    expect(() => validateInvoiceItems([{ description: 'Design', qty: 1, rate: -5, tax: 18 }])).toThrow(/Rate/);
    expect(() => validateInvoiceItems([{ description: 'Design', qty: 1, rate: 100, tax: '' }])).toThrow(/GST rate/);
    expect(() => validateInvoiceItems([{ description: 'Design', qty: 2, rate: 0, tax: 0 }])).not.toThrow();
  });
});
