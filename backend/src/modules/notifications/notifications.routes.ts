import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as controller from './notifications.controller';

const router = Router();

router.get('/', authenticate, controller.list);
router.post('/', authenticate, controller.create);
router.put('/read-all', authenticate, controller.markAllAsRead);
router.put('/:id/read', authenticate, controller.markAsRead);

export default router;
