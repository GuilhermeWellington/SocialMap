import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as controller from './reviews.controller';

const router = Router();

router.get('/', controller.list);
router.get('/my', authenticate, controller.myReviews);
router.post('/', authenticate, controller.create);
router.put('/:id', authenticate, controller.update);
router.delete('/:id', authenticate, controller.remove);

export default router;
