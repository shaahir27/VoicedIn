import { Router } from 'express';
import { optionalAuth } from '../../middleware/auth.js';
import * as ctrl from './templates.controller.js';

const router = Router();

router.get('/', optionalAuth, ctrl.listTemplates);
router.get('/:id', optionalAuth, ctrl.getTemplate);

export default router;
