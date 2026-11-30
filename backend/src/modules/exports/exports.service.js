import pool from '../../db/pool.js';
import { transformInvoice } from '../../utils/transformers.js';
import { storeExportArtifact } from '../storage/storage.service.js';
import { renderHtmlToPdfBuffer } from '../../shared/browserLauncher.js';
import {
    A4_WIDTH,
    PAGE_MARGIN,
    assemblePdf,
    createPdfPage,
    drawPdfRule,
    drawPdfText,
    drawPdfTextAt,
    escapeHtml,
    formatAsciiMoney,
    formatCurrencyText,
    validatePdfBuffer,
} from '../../shared/pdfUtils.js';

export async function exportCSV(userId, filters = {}) {
    const invoices = await getFilteredInvoices(userId, filters);

    const headers = ['Invoice Number', 'Client', 'Company', 'GST Number', 'Address', 'Date', 'Due Date', 'Status', 'Subtotal', 'Tax', 'Total', 'Paid Date', 'Template', 'PDF URL'];
    const rows = invoices.map(inv => [
        inv.number,
        inv.clientName,
        inv.clientCompanyName || inv.company || '',
        inv.clientGstNumber || '',
        inv.clientAddress || '',
        inv.date,
        inv.dueDate || '',
        inv.status,
        inv.subtotal,
        inv.taxTotal,
        inv.total,
        inv.paidDate || '',
        inv.template,
        publicFileUrl(inv.pdfUrl),
    ]);

    const csv = [headers.map(escapeCsv).join(','), ...rows.map(r => r.map(v => escapeCsv(v)).join(','))].join('\r\n');
    const csvWithBom = `\ufeff${csv}\r\n`;

    const fileName = `invoices-export-${Date.now()}.csv`;
    const buffer = Buffer.from(csvWithBom, 'utf8');
    validateCsvBuffer(buffer, headers[0]);
    const stored = await storeExportArtifact(userId, fileName, buffer);

    logArtifact('CSV', stored.filePath || stored.storageKey, buffer.length);

    return { url: stored.url, fileName: stored.fileName, filePath: stored.filePath, storageKey: stored.storageKey };
}

export async function exportExcel(userId, filters = {}) {
    const invoices = await getFilteredInvoices(userId, filters);

    const ExcelJS = await import('exceljs');
    const workbook = new ExcelJS.default.Workbook();
    workbook.creator = 'VoicedIn';
    workbook.created = new Date();
    const worksheet = workbook.addWorksheet('Invoices');

    worksheet.columns = [
        { header: 'Invoice Number', key: 'number', width: 18 },
        { header: 'Client', key: 'clientName', width: 20 },
        { header: 'Company', key: 'company', width: 25 },
        { header: 'GST Number', key: 'gstNumber', width: 14 },
        { header: 'Address', key: 'address', width: 30 },
        { header: 'Date', key: 'date', width: 12 },
        { header: 'Due Date', key: 'dueDate', width: 12 },
        { header: 'Status', key: 'status', width: 10 },
        { header: 'Subtotal', key: 'subtotal', width: 12 },
        { header: 'Tax', key: 'taxTotal', width: 12 },
        { header: 'Total', key: 'total', width: 12 },
        { header: 'Paid Date', key: 'paidDate', width: 12 },
        { header: 'PDF URL', key: 'pdfUrl', width: 48 },
    ];

    worksheet.getRow(1).font = { bold: true };
    invoices.forEach(inv => {
        worksheet.addRow({
            number: inv.number,
            clientName: inv.clientName,
            company: inv.clientCompanyName || inv.company || '',
            gstNumber: inv.clientGstNumber || '',
            address: inv.clientAddress || '',
            date: inv.date,
            dueDate: inv.dueDate,
            status: inv.status,
            subtotal: inv.subtotal,
            taxTotal: inv.taxTotal,
            total: inv.total,
            paidDate: inv.paidDate,
            pdfUrl: publicFileUrl(inv.pdfUrl),
        });
    });

    const fileName = `invoices-export-${Date.now()}.xlsx`;
    const xlsxBuffer = Buffer.from(await workbook.xlsx.writeBuffer());
    const stored = await storeExportArtifact(userId, fileName, xlsxBuffer);

    logArtifact('XLSX', stored.filePath || stored.storageKey, xlsxBuffer.length);

    return { url: stored.url, fileName: stored.fileName, filePath: stored.filePath, storageKey: stored.storageKey };
}

export async function exportPDF(userId, filters = {}) {
    const invoices = await getFilteredInvoices(userId, filters);

    const rows = invoices.map((inv, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${escapeHtml(inv.number || '')}</td>
        <td>${escapeHtml(inv.clientName || '')}</td>
        <td>${escapeHtml(inv.clientCompanyName || inv.company || '')}</td>
        <td>${escapeHtml(inv.clientGstNumber || '')}</td>
        <td>${escapeHtml(inv.clientAddress || '')}</td>
        <td>${escapeHtml(fmtDate(inv.date))}</td>
        <td>${escapeHtml(fmtDate(inv.dueDate) || '')}</td>
        <td>${escapeHtml(inv.status || '')}</td>
        <td>${formatCurrencyText(inv.total, 'INR')}</td>
      </tr>
    `).join('');

    const totalAmount = invoices.reduce((sum, inv) => sum + Number(inv.total || 0), 0);
    const html = `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            body { font-family: Arial, sans-serif; margin: 32px; color: #1f2937; }
            h1 { margin: 0 0 8px; font-size: 24px; }
            p.meta { margin: 0 0 18px; color: #6b7280; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { text-align: left; border-bottom: 1px solid #e5e7eb; padding: 8px 6px; }
            th { background: #f8fafc; }
            .summary { display: flex; gap: 24px; margin: 16px 0 18px; font-size: 13px; }
            .summary div { padding: 10px 12px; background: #f8fafc; border: 1px solid #e5e7eb; border-radius: 8px; }
          </style>
        </head>
        <body>
          <h1>Invoice Export</h1>
          <p class="meta">Generated on ${new Date().toLocaleString('en-IN')}</p>
          <div class="summary">
            <div><strong>Invoices</strong><br>${invoices.length}</div>
            <div><strong>Total value</strong><br>${formatCurrencyText(totalAmount, 'INR')}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Invoice</th>
                <th>Client</th>
                <th>Company</th>
                <th>GST</th>
                <th>Address</th>
                <th>Date</th>
                <th>Due</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${rows || '<tr><td colspan="10">No invoices found</td></tr>'}
            </tbody>
          </table>
        </body>
      </html>
    `;

    let pdfBuffer;
    let fallbackReason = '';
    try {
        pdfBuffer = await renderHtmlToPdfBuffer(html, {
            margin: { top: '18mm', bottom: '18mm', left: '12mm', right: '12mm' },
        });
    } catch (err) {
        fallbackReason = err.message;
        pdfBuffer = buildExportFallbackPdf(invoices, totalAmount);
    }

    validatePdfBuffer(pdfBuffer, 'Export PDF');

    const fileName = `invoices-export-${Date.now()}.pdf`;
    const stored = await storeExportArtifact(userId, fileName, pdfBuffer);
    validatePdfBuffer(pdfBuffer, 'Saved export PDF');
    logArtifact('PDF', stored.filePath || stored.storageKey, pdfBuffer.length, fallbackReason);

    return { url: stored.url, fileName: stored.fileName, filePath: stored.filePath, storageKey: stored.storageKey, fallback: Boolean(fallbackReason) };
}

async function getFilteredInvoices(userId, filters = {}) {
    let query = `
      SELECT i.*,
        COALESCE(c.company_name, i.client_company_name) AS client_company_name,
        COALESCE(c.gst_number, i.client_gst_number) AS client_gst_number,
        COALESCE(c.address, i.client_address) AS client_address
      FROM invoices i
      LEFT JOIN clients c ON c.id = i.client_id
      WHERE i.user_id = $1
    `;
    const params = [userId];
    let idx = 2;

    if (filters.dateFrom) {
        query += ` AND i.date >= $${idx++}`;
        params.push(filters.dateFrom);
    }
    if (filters.dateTo) {
        query += ` AND i.date <= $${idx++}`;
        params.push(filters.dateTo);
    }
    if (filters.clientId) {
        query += ` AND i.client_id = $${idx++}`;
        params.push(filters.clientId);
    }
    if (filters.status) {
        query += ` AND i.status = $${idx++}`;
        params.push(filters.status);
    }

    query += ' ORDER BY i.date DESC';
    const { rows } = await pool.query(query, params);
    return rows.map(transformInvoice);
}

function fmtDate(value) {
    if (!value) return '';
    return String(value).split('T')[0];
}

function escapeCsv(value) {
    const text = String(value ?? '');
    return `"${text.replace(/"/g, '""')}"`;
}

function publicFileUrl(url) {
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;

    const baseUrl = (process.env.API_PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
    return baseUrl ? `${baseUrl}${url.startsWith('/') ? url : `/${url}`}` : url;
}

function validateCsvBuffer(buffer, firstHeader) {
    if (!buffer.length) {
        throw new Error('CSV export is empty');
    }
    const text = buffer.toString('utf8').replace(/^\uFEFF/, '');
    if (!text.startsWith(`"${firstHeader}"`)) {
        throw new Error('CSV export is missing headers');
    }
}

function buildExportFallbackPdf(invoices, totalAmount) {
    const pages = [];
    let page = createPdfPage();
    pages.push(page);

    page.cursorY = drawPdfText(page, 'Invoice Export', PAGE_MARGIN, page.cursorY, 18, 'F2');
    page.cursorY = drawPdfText(page, `Generated: ${new Date().toLocaleString('en-IN')}`, PAGE_MARGIN, page.cursorY, 10, 'F1');
    page.cursorY = drawPdfText(page, `Invoices: ${invoices.length} | Total: ${formatAsciiMoney(totalAmount, 'INR')}`, PAGE_MARGIN, page.cursorY, 10, 'F1');
    page.cursorY -= 10;
    page.cursorY = drawExportTableHeader(page, page.cursorY);

    invoices.forEach((inv, index) => {
        if (page.cursorY < PAGE_MARGIN + 30) {
            page = createPdfPage();
            pages.push(page);
            page.cursorY = drawPdfText(page, 'Invoice Export continued', PAGE_MARGIN, page.cursorY, 14, 'F2');
            page.cursorY -= 8;
            page.cursorY = drawExportTableHeader(page, page.cursorY);
        }

        drawPdfTextAt(page, String(index + 1), PAGE_MARGIN, page.cursorY, 8, 'F1');
        drawPdfTextAt(page, inv.number || '', PAGE_MARGIN + 25, page.cursorY, 8, 'F1');
        drawPdfTextAt(page, truncate(inv.clientName || '', 22), PAGE_MARGIN + 115, page.cursorY, 8, 'F1');
        drawPdfTextAt(page, fmtDate(inv.date), PAGE_MARGIN + 245, page.cursorY, 8, 'F1');
        drawPdfTextAt(page, inv.status || '', PAGE_MARGIN + 315, page.cursorY, 8, 'F1');
        drawPdfTextAt(page, formatAsciiMoney(inv.total, inv.currency || 'INR'), PAGE_MARGIN + 395, page.cursorY, 8, 'F1');
        drawPdfRule(page, PAGE_MARGIN, page.cursorY - 6, A4_WIDTH - PAGE_MARGIN);
        page.cursorY -= 18;
    });

    return assemblePdf(pages);
}

function drawExportTableHeader(page, y) {
    drawPdfRule(page, PAGE_MARGIN, y + 5, A4_WIDTH - PAGE_MARGIN);
    drawPdfTextAt(page, '#', PAGE_MARGIN, y, 9, 'F2');
    drawPdfTextAt(page, 'Invoice', PAGE_MARGIN + 25, y, 9, 'F2');
    drawPdfTextAt(page, 'Client', PAGE_MARGIN + 115, y, 9, 'F2');
    drawPdfTextAt(page, 'Date', PAGE_MARGIN + 245, y, 9, 'F2');
    drawPdfTextAt(page, 'Status', PAGE_MARGIN + 315, y, 9, 'F2');
    drawPdfTextAt(page, 'Total', PAGE_MARGIN + 395, y, 9, 'F2');
    drawPdfRule(page, PAGE_MARGIN, y - 7, A4_WIDTH - PAGE_MARGIN);
    return y - 22;
}

function truncate(value, maxLength) {
    const text = String(value || '');
    return text.length > maxLength ? `${text.slice(0, maxLength - 3)}...` : text;
}

function logArtifact(type, filePath, bytes, detail = '') {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`[export:${type}] saved ${filePath} (${bytes} bytes${detail ? `, fallback: ${detail}` : ''})`);
    }
}
