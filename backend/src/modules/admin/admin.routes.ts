import { Router } from 'express';
import { authenticate, requireRole } from '../../middlewares/auth.middleware';
import * as controller from './admin.controller';

const router = Router();

router.get('/users', authenticate, requireRole('ADMIN'), controller.listUsers);
router.put('/users/:id/role', authenticate, requireRole('ADMIN'), controller.updateUserRole);
router.delete('/users/:id', authenticate, requireRole('ADMIN'), controller.deleteUser);
router.get('/establishments', authenticate, requireRole('ADMIN'), controller.listEstablishments);
router.put('/establishments/:id/approve', authenticate, requireRole('ADMIN'), controller.approveEstablishment);
router.put('/establishments/:id/reject', authenticate, requireRole('ADMIN'), controller.rejectEstablishment);
router.delete('/reviews/:id', authenticate, requireRole('ADMIN'), controller.deleteReview);
router.get('/reports', authenticate, requireRole('ADMIN'), controller.reports);

router.get('/plans', authenticate, requireRole('ADMIN'), controller.listPlans);
router.get('/plans/:id', authenticate, requireRole('ADMIN'), controller.getPlan);
router.post('/plans', authenticate, requireRole('ADMIN'), controller.createPlan);
router.put('/plans/:id', authenticate, requireRole('ADMIN'), controller.updatePlan);
router.delete('/plans/:id', authenticate, requireRole('ADMIN'), controller.deletePlan);

export default router;
