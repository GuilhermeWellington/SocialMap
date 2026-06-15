import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as controller from './checkins.controller';

const router = Router();

router.post('/', authenticate, controller.create);
router.get('/history', authenticate, controller.history);
router.get('/establishment/:establishmentId/user', authenticate, controller.userCheckin);
router.get('/establishment/:establishmentId/stats', controller.establishmentStats);

export default router;
