import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as ctrl from './shareLinks.controller.js';

const router = Router();

router.get('/:token', ctrl.getShareLinkData);
router.get('/', authenticate, ctrl.listShareLinks);
router.post('/', authenticate, ctrl.createShareLink);
router.delete('/:id', authenticate, ctrl.revokeShareLink);

export default router;
