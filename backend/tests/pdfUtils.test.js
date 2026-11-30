import { describe, expect, it } from 'vitest';
import {
  assemblePdf,
  createPdfPage,
  drawPdfText,
  escapeHtml,
  escapePdfText,
  safeFilePart,
  toBuffer,
  validatePdfBuffer,
} from '../src/shared/pdfUtils.js';

describe('pdfUtils', () => {
  it('converts Uint8Array and ArrayBuffer into Node Buffers and rejects unsupported types', () => {
    const fromUint8 = toBuffer(new Uint8Array([37, 80, 68, 70, 45]));
    expect(Buffer.isBuffer(fromUint8)).toBe(true);
    expect(fromUint8.toString('ascii')).toBe('%PDF-');

    const ab = new Uint8Array([65, 66]).buffer;
    expect(toBuffer(ab).toString('ascii')).toBe('AB');

    expect(() => toBuffer('not-binary')).toThrow(/unsupported/i);
  });

  it('validates %PDF- header and rejects empty or non-PDF buffers', () => {
    expect(() => validatePdfBuffer(Buffer.alloc(0), 'Invoice')).toThrow(/empty/i);
    expect(() => validatePdfBuffer(Buffer.from('<html>not a pdf</html>'), 'Invoice')).toThrow(/not a valid PDF/i);
    expect(() => validatePdfBuffer(Buffer.from('%PDF-1.4 mock'), 'Invoice')).not.toThrow();
  });

  it('sanitizes filenames and escapes HTML special characters', () => {
    expect(safeFilePart('../INV/2026 01?')).toBe('..-INV-2026-01-');
    expect(escapeHtml(`<script>"a'&</script>`)).toBe('&lt;script&gt;&quot;a&#39;&amp;&lt;/script&gt;');
  });

  it('assembles a valid single-page PDF document with %PDF-1.4 header and %%EOF trailer', () => {
    const page = createPdfPage();
    drawPdfText(page, 'Invoice #INV-001 (₹500)', 42, page.cursorY, 12, 'F2');
    const pdf = assemblePdf([page]);

    expect(() => validatePdfBuffer(pdf, 'Assembled PDF')).not.toThrow();
    const ascii = pdf.toString('latin1');
    expect(ascii).toContain('Invoice #INV-001 \\(Rs.500\\)');
    expect(ascii.trimEnd().endsWith('%%EOF')).toBe(true);
  });

  it('escapes PDF literal parentheses and backslashes', () => {
    expect(escapePdfText('A\\B (test)')).toBe('A\\\\B \\(test\\)');
  });
});
