import { Router } from 'express';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';
import * as controller from './finance.controller';

const router = Router();

router.get('/overview', authenticate, requireRole('ADMIN'), controller.overview);
router.get('/monthly', authenticate, requireRole('ADMIN'), controller.monthly);
router.get('/transactions', authenticate, requireRole('ADMIN'), controller.transactions);

export default router;
