import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../../config/index.js';
import { escapeHtml, formatCurrencyText } from '../../shared/pdfUtils.js';
import { getTemplateTheme } from '../../shared/templateThemes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function hasBankDetails(profile = {}) {
    return Boolean(
        profile?.includeBankDetails &&
        (profile.bankAccountName || profile.bankName || profile.bankAccountNumber || profile.bankIfsc || profile.bankUpi)
    );
}

function resolveLogoSource(logoUrl) {
    if (!logoUrl) return '';
    if (/^https?:\/\//i.test(logoUrl) || logoUrl.startsWith('data:')) {
        return logoUrl;
    }
    if (!logoUrl.startsWith('/uploads/')) {
        return '';
    }

    const relativePath = logoUrl.replace(/^\/uploads\//, '');
    const logoPath = path.join(__dirname, '..', '..', '..', config.uploadDir, relativePath);
    if (!fs.existsSync(logoPath)) {
        return '';
    }

    const ext = path.extname(logoPath).toLowerCase();
    const mime = ext === '.svg'
        ? 'image/svg+xml'
        : ext === '.webp'
            ? 'image/webp'
            : ext === '.jpg' || ext === '.jpeg'
                ? 'image/jpeg'
                : 'image/png';

    return `data:${mime};base64,${fs.readFileSync(logoPath).toString('base64')}`;
}

function buildLogoMarkup(logoUrl) {
    const src = resolveLogoSource(logoUrl);
    return src ? `<img class="brand-logo" src="${escapeHtml(src)}" alt="Company logo" />` : '';
}

function buildBankDetailsRows(profile = {}) {
    if (!hasBankDetails(profile)) return '';

    return [
        profile.bankAccountName ? `<p><strong>Account:</strong> ${escapeHtml(profile.bankAccountName)}</p>` : '',
        profile.bankName ? `<p><strong>Bank:</strong> ${escapeHtml(profile.bankName)}</p>` : '',
        profile.bankAccountNumber ? `<p><strong>A/C No:</strong> ${escapeHtml(profile.bankAccountNumber)}</p>` : '',
        profile.bankIfsc ? `<p><strong>IFSC:</strong> ${escapeHtml(profile.bankIfsc)}</p>` : '',
        profile.bankUpi ? `<p><strong>UPI:</strong> ${escapeHtml(profile.bankUpi)}</p>` : '',
    ].filter(Boolean).join('');
}

export function buildInvoiceHtml(invoiceData, businessProfile = {}, templateId = 'modern', isDemo = false) {
    const theme = getTemplateTheme(templateId);
    const currency = invoiceData.currency || businessProfile.currency || 'INR';
    const businessName = businessProfile.businessName || businessProfile.name || '';
    const clientCompany = invoiceData.clientCompanyName || invoiceData.company || invoiceData.clientDetails?.companyName || '';
    const clientGst = invoiceData.clientGstNumber || invoiceData.clientDetails?.gstNumber || '';
    const clientAddress = invoiceData.clientAddress || invoiceData.clientDetails?.address || '';
    const terms = invoiceData.terms || businessProfile.defaultTerms || '';
    const notes = invoiceData.notes || '';
    const hasSidebarContent = Boolean(notes || terms);
    const businessContact = [businessProfile.email, businessProfile.phone].filter(Boolean).join(' | ');
    const businessTax = [
        businessProfile.gst ? `GST: ${businessProfile.gst}` : '',
        businessProfile.panNumber ? `PAN: ${businessProfile.panNumber}` : '',
    ].filter(Boolean).join(' | ');
    const bankRows = buildBankDetailsRows(businessProfile);

    const itemRows = (invoiceData.items || []).map((item, i) => {
        const qty = Number(item.qty || 0);
        const rate = Number(item.rate || 0);
        const tax = Number(item.tax || 0);
        const amount = qty * rate * (1 + tax / 100);
        return `
          <tr>
            <td>${i + 1}</td>
            <td class="description">${escapeHtml(item.description || '')}</td>
            <td>${qty}</td>
            <td>${formatCurrencyText(rate, currency)}</td>
            <td>${tax}</td>
            <td>${formatCurrencyText(amount, currency)}</td>
          </tr>
        `;
    }).join('');

    const demoWatermark = isDemo
        ? `<div style="position:fixed;top:16px;right:18px;padding:4px 9px;border:1px solid rgba(220,38,38,0.18);border-radius:999px;background:rgba(248,113,113,0.08);color:#dc2626;font-size:12px;font-weight:700;letter-spacing:.08em;z-index:9999;pointer-events:none;">DEMO COPY</div>`
        : '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: ${theme.page}; color: ${theme.text}; font-family: ${theme.font}; font-size: 12px; line-height: 1.45; }
    .page { padding: 32px 38px; background: ${theme.page}; }
    .topbar { display: grid; grid-template-columns: 1fr auto; gap: 28px; align-items: start; margin-bottom: 22px; border-bottom: 2px solid ${theme.primary}; padding-bottom: 18px; }
    .brand-logo { max-width: 112px; max-height: 68px; object-fit: contain; display: block; margin-bottom: 10px; }
    .business-name { font-size: 24px; font-weight: 800; letter-spacing: 0; margin: 0 0 6px; color: ${theme.primary}; }
    .muted { color: ${theme.muted}; margin: 2px 0; }
    .invoice-title { text-align: right; }
    .invoice-title h2 { margin: 0 0 8px; font-size: 34px; letter-spacing: 2px; color: ${theme.primary}; }
    .invoice-title p { margin: 3px 0; color: ${theme.muted}; }
    .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; margin-bottom: 24px; }
    .section-label { margin: 0 0 8px; font-size: 10px; text-transform: uppercase; letter-spacing: 1.2px; color: ${theme.muted}; font-weight: 800; }
    .detail-card { border-left: 3px solid ${theme.primary}; padding-left: 12px; min-height: 82px; background: ${theme.card}; padding-top: 8px; padding-bottom: 8px; }
    .detail-card strong { display: block; font-size: 15px; color: ${theme.text}; margin-bottom: 4px; }
    .detail-card p { margin: 2px 0; color: ${theme.muted}; }
    table { width: 100%; border-collapse: collapse; margin: 0 0 28px; }
    thead { background: ${theme.primary}; color: #ffffff; }
    th { padding: 11px 10px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: .7px; }
    td { padding: 11px 10px; border-bottom: 1px solid ${theme.line}; vertical-align: top; }
    th:nth-child(1), td:nth-child(1), th:nth-child(3), td:nth-child(3), th:nth-child(5), td:nth-child(5) { text-align: center; }
    th:nth-child(4), td:nth-child(4), th:nth-child(6), td:nth-child(6) { text-align: right; }
    .description { width: 42%; }
    .bottom { display: grid; grid-template-columns: ${hasSidebarContent ? '210px 1fr' : '1fr'}; gap: 30px; align-items: stretch; margin-top: 18px; }
    .dark-panel { background: ${theme.primary}; color: #f9fafb; min-height: 190px; padding: 24px 22px; }
    .dark-panel h3 { margin: 0 0 9px; font-size: 12px; letter-spacing: .8px; text-transform: uppercase; }
    .dark-panel p { margin: 2px 0; color: #e5e7eb; font-size: 11px; }
    .dark-panel .rule { height: 1px; background: rgba(255,255,255,.55); margin: 18px 0; }
    .summary { padding-top: 2px; }
    .payment { min-height: 72px; margin-bottom: 16px; }
    .payment h3 { margin: 0 0 8px; font-size: 12px; letter-spacing: .8px; text-transform: uppercase; color: ${theme.text}; }
    .payment p { margin: 2px 0; color: ${theme.muted}; font-size: 11px; }
    .total-row { display: flex; justify-content: space-between; gap: 16px; padding: 8px 0; border-bottom: 1px solid ${theme.line}; color: ${theme.muted}; font-weight: 700; }
    .grand-total { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0 26px; font-size: 17px; color: ${theme.text}; font-weight: 900; }
    .signature { margin-top: 18px; width: 210px; border-top: 1px solid ${theme.text}; padding-top: 9px; font-weight: 800; letter-spacing: .4px; }
  </style>
</head>
<body>
  ${demoWatermark}
  <main class="page">
    <section class="topbar">
      <div>
        ${buildLogoMarkup(businessProfile.logoUrl)}
        ${businessName ? `<h1 class="business-name">${escapeHtml(businessName)}</h1>` : ''}
      </div>
      <div class="invoice-title">
        <h2>INVOICE</h2>
        ${invoiceData.number ? `<p><strong>${escapeHtml(invoiceData.number)}</strong></p>` : ''}
        ${invoiceData.date ? `<p>Date: ${escapeHtml(invoiceData.date)}</p>` : ''}
        ${invoiceData.dueDate ? `<p>Due: ${escapeHtml(invoiceData.dueDate)}</p>` : ''}
        ${invoiceData.status ? `<p>Status: ${escapeHtml(invoiceData.status)}</p>` : ''}
        <p>Currency: ${escapeHtml(currency)}</p>
      </div>
    </section>

    <section class="details-grid">
      <div class="detail-card">
        <p class="section-label">From</p>
        ${businessName ? `<strong>${escapeHtml(businessName)}</strong>` : ''}
        ${businessProfile.address ? `<p>${escapeHtml(businessProfile.address)}</p>` : ''}
        ${businessContact ? `<p>${escapeHtml(businessContact)}</p>` : ''}
        ${businessTax ? `<p>${escapeHtml(businessTax)}</p>` : ''}
      </div>
      <div class="detail-card">
        <p class="section-label">Billed To</p>
        ${invoiceData.clientName ? `<strong>${escapeHtml(invoiceData.clientName)}</strong>` : ''}
        ${clientCompany ? `<p>${escapeHtml(clientCompany)}</p>` : ''}
        ${clientGst ? `<p>GST: ${escapeHtml(clientGst)}</p>` : ''}
        ${clientAddress ? `<p>${escapeHtml(clientAddress)}</p>` : ''}
      </div>
    </section>

    <table>
      <thead>
        <tr><th>#</th><th>Description</th><th>Qty</th><th>Rate</th><th>Tax</th><th>Amount</th></tr>
      </thead>
      <tbody>${itemRows || '<tr><td colspan="6"></td></tr>'}</tbody>
    </table>

    <section class="bottom">
      ${hasSidebarContent ? `<aside class="dark-panel">
        ${notes ? `<h3>Notes</h3><p>${escapeHtml(notes)}</p>` : ''}
        ${notes && terms ? '<div class="rule"></div>' : ''}
        ${terms ? `<h3>Terms &amp; Conditions</h3><p>${escapeHtml(terms)}</p>` : ''}
      </aside>` : ''}
      <section class="summary">
        ${bankRows ? `<div class="payment">
          <h3>Payment Info</h3>
          ${bankRows}
        </div>` : ''}
        <div class="total-row"><span>Subtotal:</span><span>${formatCurrencyText(invoiceData.subtotal, currency)}</span></div>
        <div class="total-row"><span>Tax:</span><span>${formatCurrencyText(invoiceData.taxTotal, currency)}</span></div>
        <div class="grand-total"><span>Total (${escapeHtml(currency)}):</span><span>${formatCurrencyText(invoiceData.total, currency)}</span></div>
        <div class="signature">Authorized Signatory</div>
      </section>
    </section>
  </main>
</body>
</html>`;
}
