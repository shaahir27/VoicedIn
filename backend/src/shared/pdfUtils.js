import { AppError } from '../utils/errors.js';

export const A4_WIDTH = 595;
export const A4_HEIGHT = 842;
export const PAGE_MARGIN = 42;

export function toBuffer(value, errorMessage = 'Unsupported binary payload') {
    if (Buffer.isBuffer(value)) {
        return value;
    }
    if (value instanceof Uint8Array || ArrayBuffer.isView(value)) {
        return Buffer.from(value.buffer, value.byteOffset, value.byteLength);
    }
    if (value instanceof ArrayBuffer) {
        return Buffer.from(value);
    }
    throw new AppError(errorMessage, 500);
}

export function validatePdfBuffer(buffer, label = 'PDF') {
    const pdfBuffer = toBuffer(buffer, `${label} generator returned an unsupported binary type`);
    if (pdfBuffer.length === 0) {
        throw new AppError(`${label} is empty`, 500);
    }
    const header = pdfBuffer.subarray(0, 5).toString('ascii');
    if (header !== '%PDF-') {
        throw new AppError(`${label} is not a valid PDF buffer`, 500);
    }
    return pdfBuffer;
}

export function safeFilePart(value) {
    return String(value || Date.now()).replace(/[^a-zA-Z0-9._-]/g, '-');
}

export function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatCurrencyText(amount, currency = 'INR') {
    const safeCurrency = ['INR', 'USD', 'EUR'].includes(currency) ? currency : 'INR';
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: safeCurrency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(Number(amount || 0));
}

export function formatAsciiMoney(amount, currency = 'INR') {
    const formatted = new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(Number(amount || 0));
    return `${currency === 'INR' ? 'Rs.' : currency} ${formatted}`;
}

export function createPdfPage() {
    return {
        content: [],
        cursorY: A4_HEIGHT - PAGE_MARGIN,
    };
}

export function escapePdfText(value) {
    return String(value ?? '')
        .replace(/\r?\n/g, ' ')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\u20B9/g, 'Rs.')
        .replace(/[\u2013\u2014]/g, '-')
        .replace(/\u2022/g, '*')
        .replace(/[^\x20-\x7E]/g, '?')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)');
}

export function wrapPdfText(text, maxChars) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (words.length === 0) return [''];

    const lines = [];
    let current = '';

    for (const word of words) {
        const next = current ? `${current} ${word}` : word;
        if (next.length <= maxChars) {
            current = next;
            continue;
        }

        if (current) lines.push(current);

        if (word.length > maxChars) {
            const chunks = word.match(new RegExp(`.{1,${maxChars}}`, 'g')) || [word];
            lines.push(...chunks.slice(0, -1));
            current = chunks[chunks.length - 1];
        } else {
            current = word;
        }
    }

    if (current) lines.push(current);
    return lines.length ? lines : [''];
}

function formatPdfNumber(value) {
    return Number(value || 0).toFixed(3).replace(/0+$/, '').replace(/\.$/, '') || '0';
}

function parseHexColor(color = '#111827') {
    const hex = String(color).trim().replace(/^#/, '');
    const normalized = hex.length === 3
        ? hex.split('').map(char => `${char}${char}`).join('')
        : hex.padEnd(6, '0').slice(0, 6);

    return {
        r: parseInt(normalized.slice(0, 2), 16) / 255,
        g: parseInt(normalized.slice(2, 4), 16) / 255,
        b: parseInt(normalized.slice(4, 6), 16) / 255,
    };
}

export function pdfColor(color, operator) {
    const { r, g, b } = parseHexColor(color);
    return `${formatPdfNumber(r)} ${formatPdfNumber(g)} ${formatPdfNumber(b)} ${operator}`;
}

export function drawPdfTextAt(page, text, x, y, size, font = 'F1', options = {}) {
    const color = options.color ? `${pdfColor(options.color, 'rg')} ` : '';
    page.content.push(`BT ${color}/${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfText(text)}) Tj ET`);
}

export function drawPdfText(page, text, x, y, size, font = 'F1', options = {}) {
    drawPdfTextAt(page, text, x, y, size, font, options);
    return y - Math.max(12, size + 4);
}

export function drawPdfRule(page, x1, y, x2, color = '#111827', lineWidth = 0.5) {
    page.content.push(`q ${pdfColor(color, 'RG')} ${lineWidth} w ${x1} ${y} m ${x2} ${y} l S Q`);
}

export function drawPdfFilledRect(page, x, y, width, height, color) {
    page.content.push(`q ${pdfColor(color, 'rg')} ${x} ${y} ${width} ${height} re f Q`);
}

export function drawPdfParagraph(page, text, x, y, size, font, maxWidth, options = {}) {
    const lines = wrapPdfText(String(text ?? '').replace(/\r?\n/g, ' '), Math.max(18, Math.floor(maxWidth / 5.5)));
    lines.forEach(line => {
        y = drawPdfText(page, line, x, y, size, font, options);
    });
    return y - 2;
}

export function assemblePdf(pages) {
    const objects = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        `<< /Type /Pages /Kids [${pages.map((_, index) => `${6 + index * 2} 0 R`).join(' ')}] /Count ${pages.length} >>`,
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
    ];

    pages.forEach((page, index) => {
        const content = `${page.content.join('\n')}\n`;
        const contentLength = Buffer.byteLength(content, 'latin1');
        objects.push(`<< /Length ${contentLength} >>\nstream\n${content}endstream`);
        objects.push(
            `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4_WIDTH} ${A4_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${5 + index * 2} 0 R >>`
        );
    });

    const header = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const objectStrings = objects.map((body, index) => `${index + 1} 0 obj\n${body}\nendobj\n`);
    let offset = Buffer.byteLength(header, 'latin1');
    const offsets = [0];

    for (const objectString of objectStrings) {
        offsets.push(offset);
        offset += Buffer.byteLength(objectString, 'latin1');
    }

    const xrefStart = offset;
    const xrefLines = ['xref', `0 ${objects.length + 1}`, '0000000000 65535 f '];
    for (let i = 1; i < offsets.length; i += 1) {
        xrefLines.push(`${String(offsets[i]).padStart(10, '0')} 00000 n `);
    }

    const trailer = [
        'trailer',
        `<< /Size ${objects.length + 1} /Root 1 0 R >>`,
        'startxref',
        String(xrefStart),
        '%%EOF',
    ].join('\n');

    return Buffer.from([header, ...objectStrings, `${xrefLines.join('\n')}\n`, `${trailer}\n`].join(''), 'latin1');
}
