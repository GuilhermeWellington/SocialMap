import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as controller from './plans.controller';

const router = Router();

router.get('/', controller.list);
router.post('/subscribe', authenticate, controller.subscribe);
router.get('/current', authenticate, controller.currentSubscription);
router.get('/billing', authenticate, controller.billingHistory);

export default router;
