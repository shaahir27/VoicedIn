import * as invoiceService from './invoices.service.js';
import { previewNextNumber } from './invoiceNumber.service.js';
import { generatePDF } from './pdf.service.js';
import { getBusinessProfile } from '../business-profile/businessProfile.service.js';
import { AppError } from '../../utils/errors.js';
import { safeFilePart, toBuffer, validatePdfBuffer } from '../../shared/pdfUtils.js';

export async function createInvoice(req, res, next) {
    try {
        const invoice = await invoiceService.createInvoice(req.user.id, req.body, req.isDemo);
        res.status(201).json({ success: true, invoice });
    } catch (err) { next(err); }
}

export async function updateInvoice(req, res, next) {
    try {
        const invoice = await invoiceService.updateInvoice(req.user.id, req.params.id, req.body);
        res.json({ success: true, invoice });
    } catch (err) { next(err); }
}

export async function getInvoice(req, res, next) {
    try {
        const invoice = await invoiceService.getInvoice(req.user.id, req.params.id);
        res.json({ success: true, invoice });
    } catch (err) { next(err); }
}

export async function listInvoices(req, res, next) {
    try {
        await invoiceService.markOverdueInvoices();
        const result = await invoiceService.listInvoices(req.user.id, req.query);
        res.json({ success: true, ...result });
    } catch (err) { next(err); }
}

export async function deleteInvoice(req, res, next) {
    try {
        await invoiceService.deleteInvoice(req.user.id, req.params.id);
        res.json({ success: true, message: 'Invoice deleted' });
    } catch (err) { next(err); }
}

export async function updateStatus(req, res, next) {
    try {
        const invoice = await invoiceService.updateInvoiceStatus(req.user.id, req.params.id, req.body.status);
        res.json({ success: true, invoice });
    } catch (err) { next(err); }
}

export async function duplicateInvoice(req, res, next) {
    try {
        const invoice = await invoiceService.duplicateInvoice(req.user.id, req.params.id);
        res.status(201).json({ success: true, invoice });
    } catch (err) { next(err); }
}

export async function getLastForClient(req, res, next) {
    try {
        const invoice = await invoiceService.getLastInvoiceForClient(req.user.id, req.params.clientId);
        res.json({ success: true, invoice });
    } catch (err) { next(err); }
}

export async function getNextNumber(req, res, next) {
    try {
        const number = await previewNextNumber(req.user.id);
        res.json({ success: true, number });
    } catch (err) { next(err); }
}

export async function generateInvoicePDF(req, res, next) {
    try {
        const invoice = await invoiceService.getInvoice(req.user.id, req.params.id);
        const profile = (await getBusinessProfile(req.user.id)) || {};

        if (req.isDemo) {
            const totalInvoices = await invoiceService.getUserInvoiceCount(req.user.id);
            if (totalInvoices > 3) {
                throw new AppError('Demo is limited to 3 invoices. Upgrade to Premium for more downloads.', 403);
            }
        }

        const result = await generatePDF(req.user.id, invoice, profile, invoice.template, req.isDemo);

        if (result.pdfUrl || result.storageKey) {
            await invoiceService.setInvoicePdfArtifact(req.user.id, req.params.id, {
                pdfUrl: result.pdfUrl,
                storageKey: result.storageKey,
            });
        }

        if (!result.buffer) {
            throw new AppError('PDF generation did not return a file buffer', 500);
        }

        const pdfBuffer = toBuffer(result.buffer);
        validatePdfBuffer(pdfBuffer, `Invoice ${invoice.number}`);
        const fileName = `invoice-${safeFilePart(invoice.number || req.params.id)}.pdf`;

        res.status(200);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        res.setHeader('Content-Length', String(pdfBuffer.length));
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Invoice-PDF-Renderer', result.renderer || (result.fallback ? 'fallback' : 'browser'));

        return res.end(pdfBuffer);
    } catch (err) { next(err); }
}
