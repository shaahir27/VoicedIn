import { describe, expect, it } from 'vitest';
import { computeInvoiceTotals, getLineSubtotal, getLineTotal } from './invoiceMath';

describe('invoiceMath', () => {
  it('computes line subtotal and line total including GST rate', () => {
    expect(getLineSubtotal({ qty: 3, rate: 400 })).toBe(1200);
    expect(getLineTotal({ qty: 3, rate: 400, tax: 18 })).toBe(1416);
    expect(getLineTotal({ qty: '2', rate: '250', tax: '' })).toBe(500);
  });

  it('computes invoice subtotal, taxTotal, and total across multiple items', () => {
    const totals = computeInvoiceTotals([
      { qty: 2, rate: 1000, tax: 18 },
      { qty: 1, rate: 500, tax: 5 },
      { qty: 0, rate: 999, tax: 18 },
    ]);

    expect(totals.subtotal).toBe(2500);
    expect(totals.taxTotal).toBe(385);
    expect(totals.total).toBe(2885);
  });
});
