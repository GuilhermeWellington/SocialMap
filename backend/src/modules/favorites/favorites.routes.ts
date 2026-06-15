import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as controller from './favorites.controller';

const router = Router();

router.get('/', authenticate, controller.list);
router.get('/:establishmentId/check', authenticate, controller.check);
router.post('/', authenticate, controller.add);
router.delete('/:establishmentId', authenticate, controller.remove);

export default router;
