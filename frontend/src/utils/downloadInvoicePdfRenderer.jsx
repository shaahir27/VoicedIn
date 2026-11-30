import { pdf } from '@react-pdf/renderer';
import { api } from './api';
import InvoicePdfDocument from '../features/invoices/InvoicePdfDocument';

function mergeProfile(profile = {}, settings = {}) {
  return {
    ...settings,
    ...profile,
    gst: profile?.gst || settings?.gst || '',
    panNumber: profile?.panNumber || settings?.panNumber || '',
    bankAccountName: profile?.bankAccountName || settings?.bankAccountName || '',
    bankName: profile?.bankName || settings?.bankName || '',
    bankAccountNumber: profile?.bankAccountNumber || settings?.bankAccountNumber || '',
    bankIfsc: profile?.bankIfsc || settings?.bankIfsc || '',
    bankUpi: profile?.bankUpi || settings?.bankUpi || '',
    includeBankDetails: profile?.includeBankDetails ?? settings?.includeBankDetails ?? false,
  };
}

function triggerDownload(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

async function assertValidPdfBlob(blob) {
  const header = await blob.slice(0, 5).text();
  if (header !== '%PDF-') {
    throw new Error('Generated file is not a valid PDF');
  }
}

function safeFilePart(value) {
  return String(value || Date.now()).replace(/[^a-zA-Z0-9._-]/g, '-');
}

export async function downloadInvoicePdf(invoiceOrId, invoiceNumber, options = {}) {
  const isInvoiceObject = invoiceOrId && typeof invoiceOrId === 'object' && !Array.isArray(invoiceOrId);
  const invoiceId = isInvoiceObject ? invoiceOrId?.id : invoiceOrId;
  const invoice = isInvoiceObject ? invoiceOrId : (await api.get(`/invoices/${invoiceOrId}`)).invoice;
  let businessProfile = options.businessProfile;
  if (!businessProfile) {
    const [profileRes, settingsRes] = await Promise.all([
      api.get('/business-profile'),
      api.get('/settings'),
    ]);
    businessProfile = mergeProfile(profileRes.profile, settingsRes.settings);
  }
  const blob = await pdf(
    <InvoicePdfDocument
      invoice={invoice}
      businessProfile={businessProfile}
      showDemoWatermark={Boolean(options.showDemoWatermark)}
    />
  ).toBlob();

  if (!blob || blob.size === 0) {
    throw new Error('Generated an empty PDF file');
  }

  await assertValidPdfBlob(blob);
  triggerDownload(blob, `invoice-${safeFilePart(invoice?.number || invoiceNumber || invoiceId)}.pdf`);
}
