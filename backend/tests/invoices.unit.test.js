import { describe, expect, it } from 'vitest';
import { computeInvoiceTotals } from '../src/modules/invoices/invoices.service.js';
import { formatInvoiceNumber } from '../src/modules/invoices/invoiceNumber.service.js';
import { buildInvoiceHtml } from '../src/modules/invoices/pdfHtmlBuilder.js';
import { buildFallbackInvoicePdf } from '../src/modules/invoices/pdfFallbackWriter.js';
import { validatePdfBuffer } from '../src/shared/pdfUtils.js';

describe('invoice domain calculations & PDF rendering', () => {
  it('computes subtotal, taxTotal, total, and ordered lineTotals server-side', () => {
    const result = computeInvoiceTotals([
      { description: 'Design', qty: 2, rate: 1500, tax: 18 },
      { description: 'Hosting', qty: 1, rate: 500, tax: 0 },
    ]);

    expect(result.subtotal).toBe(3500);
    expect(result.taxTotal).toBe(540);
    expect(result.total).toBe(4040);
    expect(result.normalizedItems).toEqual([
      { description: 'Design', qty: 2, rate: 1500, tax: 18, lineTotal: 3540, sortOrder: 0 },
      { description: 'Hosting', qty: 1, rate: 500, tax: 0, lineTotal: 500, sortOrder: 1 },
    ]);
  });

  it('formats invoice numbers with YYMM and 4-digit zero-padded sequence', () => {
    const date = new Date('2026-04-09T00:00:00Z');
    expect(formatInvoiceNumber('VOI', 7, date)).toBe('VOI-2604-0007');
    expect(formatInvoiceNumber('', 1042, date)).toBe('INV-2604-1042');
  });

  it('escapes HTML injection payloads in invoice HTML and respects includeBankDetails + demo watermark', () => {
    const html = buildInvoiceHtml(
      {
        number: 'INV-2611-0001',
        clientName: '<script>alert(1)</script>',
        subtotal: 100,
        taxTotal: 18,
        total: 118,
        items: [{ description: '<b>Audit</b>', qty: 1, rate: 100, tax: 18 }],
      },
      {
        businessName: 'VoicedIn & Co',
        includeBankDetails: true,
        bankName: 'HDFC',
        bankUpi: 'test@upi',
      },
      'modern',
      true
    );

    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('&lt;b&gt;Audit&lt;/b&gt;');
    expect(html).toContain('VoicedIn &amp; Co');
    expect(html).toContain('Payment Info');
    expect(html).toContain('test@upi');
    expect(html).toContain('DEMO COPY');
  });

  it('generates multi-page fallback PDF buffers when line items exceed one A4 page', () => {
    const manyItems = Array.from({ length: 45 }, (_, idx) => ({
      description: `Line item service ${idx + 1} with extended description for wrapping check`,
      qty: 1,
      rate: 100,
      tax: 18,
    }));

    const pdf = buildFallbackInvoicePdf(
      {
        number: 'INV-2611-0099',
        clientName: 'Big Client',
        date: '2026-11-30',
        subtotal: 4500,
        taxTotal: 810,
        total: 5310,
        items: manyItems,
      },
      { businessName: 'VoicedIn Studio' },
      'bold',
      true
    );

    expect(() => validatePdfBuffer(pdf, 'Fallback Invoice')).not.toThrow();
    const raw = pdf.toString('latin1');
    const pageMatches = raw.match(/\/Type \/Page\b/g) || [];
    expect(pageMatches.length).toBeGreaterThan(1);
    expect(raw).toContain('DEMO COPY');
  });
});
