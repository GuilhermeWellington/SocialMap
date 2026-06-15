import { Router } from 'express';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';
import * as controller from './dashboard.controller';

const router = Router();

router.get('/stats', authenticate, controller.stats);
router.get('/analytics', authenticate, controller.analytics);

export default router;
