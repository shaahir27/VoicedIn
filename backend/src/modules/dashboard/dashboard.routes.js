import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as ctrl from './dashboard.controller.js';

const router = Router();

router.get('/', authenticate, ctrl.getDashboard);

export default router;
