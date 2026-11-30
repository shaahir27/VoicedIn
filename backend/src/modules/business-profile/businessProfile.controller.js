import multer from 'multer';
import * as businessProfileService from './businessProfile.service.js';

export const logoUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
    fileFilter: (req, file, cb) => {
        const allowed = ['.png', '.jpg', '.jpeg', '.svg', '.webp'];
        const dotIndex = file.originalname.lastIndexOf('.');
        const ext = dotIndex >= 0 ? file.originalname.slice(dotIndex).toLowerCase() : '';
        cb(null, allowed.includes(ext));
    },
}).single('logo');

export async function getBusinessProfile(req, res, next) {
    try {
        const profile = await businessProfileService.getBusinessProfile(req.user.id);
        res.json({ success: true, profile });
    } catch (err) { next(err); }
}

export async function updateBusinessProfile(req, res, next) {
    try {
        const profile = await businessProfileService.updateBusinessProfile(req.user.id, req.body);
        res.json({ success: true, profile });
    } catch (err) { next(err); }
}

export async function uploadLogo(req, res, next) {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
        const result = await businessProfileService.updateBusinessLogo(req.user.id, req.file);
        res.json({ success: true, ...result });
    } catch (err) { next(err); }
}

export async function getSettings(req, res, next) {
    try {
        const settings = await businessProfileService.getSettings(req.user.id);
        res.json({ success: true, settings });
    } catch (err) { next(err); }
}

export async function updateTaxSettings(req, res, next) {
    try {
        await businessProfileService.updateTaxSettings(req.user.id, req.body);
        res.json({ success: true, message: 'Tax settings updated' });
    } catch (err) { next(err); }
}

export async function updateInvoiceSettings(req, res, next) {
    try {
        await businessProfileService.updateInvoiceSettings(req.user.id, req.body);
        res.json({ success: true, message: 'Invoice settings updated' });
    } catch (err) { next(err); }
}
