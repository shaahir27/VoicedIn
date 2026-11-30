import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as ctrl from './users.controller.js';

const router = Router();

router.get('/me', authenticate, ctrl.getProfile);
router.put('/me', authenticate, ctrl.updateProfile);

export default router;
