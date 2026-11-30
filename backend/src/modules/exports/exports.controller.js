import path from 'path';
import * as exportService from './exports.service.js';
import { AppError } from '../../utils/errors.js';
import { contentTypeForExtension, getExportArtifactBuffer } from '../storage/storage.service.js';
import { validatePdfBuffer } from '../../shared/pdfUtils.js';

export async function exportCSV(req, res, next) {
    try {
        const result = await exportService.exportCSV(req.user.id, req.body);
        res.json({ success: true, ...result });
    } catch (err) { next(err); }
}

export async function exportExcel(req, res, next) {
    try {
        const result = await exportService.exportExcel(req.user.id, req.body);
        res.json({ success: true, ...result });
    } catch (err) { next(err); }
}

export async function exportPDF(req, res, next) {
    try {
        const result = await exportService.exportPDF(req.user.id, req.body);
        res.json({
            success: true,
            ...result,
            downloadUrl: result.url,
            filename: result.fileName,
        });
    } catch (err) { next(err); }
}

export async function downloadExport(req, res, next) {
    try {
        const fileName = path.basename(req.params.filename);
        if (fileName !== req.params.filename) {
            throw new AppError('Invalid export filename', 400);
        }

        const fileBuffer = await getExportArtifactBuffer(req.user.id, fileName);
        const contentType = contentTypeForExtension(fileName);
        validateExportBuffer(fileBuffer, fileName);

        res.status(200);
        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        res.setHeader('Content-Length', String(fileBuffer.length));
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.setHeader('X-Content-Type-Options', 'nosniff');

        return res.end(fileBuffer);
    } catch (err) { next(err); }
}

function validateExportBuffer(buffer, fileName) {
    if (!buffer.length) {
        throw new AppError('Export file is empty', 500);
    }

    const extension = path.extname(fileName).toLowerCase();
    if (extension === '.pdf') {
        validatePdfBuffer(buffer, 'Export PDF');
        return;
    }
    if (extension === '.xlsx' && buffer.subarray(0, 2).toString('ascii') !== 'PK') {
        throw new AppError('Export Excel file is invalid', 500);
    }
    if (extension === '.csv') {
        const csvText = buffer.toString('utf8').replace(/^\uFEFF/, '');
        if (!csvText.startsWith('"Invoice Number"')) {
            throw new AppError('Export CSV file is invalid', 500);
        }
    }
}
