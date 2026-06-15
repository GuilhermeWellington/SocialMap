import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as controller from './rewards.controller';

const router = Router();

router.get('/', authenticate, controller.list);
router.get('/my-redemptions', authenticate, controller.myRedemptions);
router.post('/claim', authenticate, controller.claim);
router.get('/my-points', authenticate, controller.myPoints);

export default router;
