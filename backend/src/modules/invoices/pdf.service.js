import { storeInvoicePdf } from '../storage/storage.service.js';
import { renderHtmlToPdfBuffer } from '../../shared/browserLauncher.js';
import { validatePdfBuffer } from '../../shared/pdfUtils.js';
import { buildInvoiceHtml } from './pdfHtmlBuilder.js';
import { buildFallbackInvoicePdf } from './pdfFallbackWriter.js';

export async function generatePDF(userId, invoiceData, businessProfile, templateId = 'modern', isDemo = false) {
    const resolvedProfile = {
        ...businessProfile,
        includeBankDetails: invoiceData.includeBankDetails ?? businessProfile?.includeBankDetails,
    };

    const html = buildInvoiceHtml(invoiceData, resolvedProfile, templateId, isDemo);

    try {
        const pdfBuffer = await renderHtmlToPdfBuffer(html, {
            margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
        });
        validatePdfBuffer(pdfBuffer, 'Invoice PDF');
        const stored = await storeInvoicePdf(userId, invoiceData.id, invoiceData.number, pdfBuffer);

        console.log(`[invoice-pdf] saved invoice=${invoiceData.number} (${pdfBuffer.length} bytes, browser)`);

        return {
            pdfUrl: stored.url,
            storageKey: stored.storageKey,
            buffer: pdfBuffer,
            renderer: 'browser',
        };
    } catch (browserErr) {
        const pdfBuffer = buildFallbackInvoicePdf(invoiceData, resolvedProfile, templateId, isDemo);
        validatePdfBuffer(pdfBuffer, 'Invoice PDF fallback');
        const stored = await storeInvoicePdf(userId, invoiceData.id, invoiceData.number, pdfBuffer);

        console.warn(`[invoice-pdf] browser renderer failed; saved fallback invoice=${invoiceData.number} (${pdfBuffer.length} bytes): ${browserErr.message}`);

        return {
            pdfUrl: stored.url,
            storageKey: stored.storageKey,
            buffer: pdfBuffer,
            renderer: 'fallback',
            fallback: true,
            fallbackReason: browserErr.message,
        };
    }
}
