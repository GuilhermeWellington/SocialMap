import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as controller from './events.controller';

const router = Router();

router.get('/', controller.list);
router.get('/:id', controller.getById);
router.post('/', authenticate, controller.create);
router.post('/:id/join', authenticate, controller.join);
router.get('/establishment/:establishmentId', controller.byEstablishment);

export default router;
