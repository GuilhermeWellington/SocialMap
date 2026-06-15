import { Router } from 'express';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';
import * as controller from './establishments.controller';

const router = Router();

router.get('/nearby', controller.nearby);
router.get('/search', controller.search);
router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', authenticate, requireRole('ADMIN', 'ESTABLISHMENT_OWNER'), controller.create);
router.put('/:id', authenticate, requireRole('ADMIN', 'ESTABLISHMENT_OWNER'), controller.update);

export default router;
