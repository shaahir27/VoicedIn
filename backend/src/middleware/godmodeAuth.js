import crypto from 'crypto';
import config from '../config/index.js';
import { UnauthorizedError } from '../utils/errors.js';

export function godmodeAuth(req, _res, next) {
    const expectedKey = config.godmode.adminKey;
    const providedKey = req.headers['x-godmode-key'];

    if (!expectedKey || typeof providedKey !== 'string' || !providedKey) {
        return next(new UnauthorizedError('Invalid godmode key'));
    }

    const expectedBuf = Buffer.from(expectedKey, 'utf8');
    const providedBuf = Buffer.from(providedKey, 'utf8');
    if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
        return next(new UnauthorizedError('Invalid godmode key'));
    }

    next();
}
