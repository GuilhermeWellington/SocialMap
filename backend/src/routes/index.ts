import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import userRoutes from '../modules/users/users.routes';
import establishmentRoutes from '../modules/establishments/establishments.routes';
import categoryRoutes from '../modules/categories/categories.routes';
import reviewRoutes from '../modules/reviews/reviews.routes';
import checkinRoutes from '../modules/checkins/checkins.routes';
import favoriteRoutes from '../modules/favorites/favorites.routes';
import eventRoutes from '../modules/events/events.routes';
import notificationRoutes from '../modules/notifications/notifications.routes';
import planRoutes from '../modules/plans/plans.routes';
import uploadRoutes from '../modules/uploads/uploads.routes';
import dashboardRoutes from '../modules/dashboard/dashboard.routes';
import adminRoutes from '../modules/admin/admin.routes';
import feedRoutes from '../modules/feed/feed.routes';
import rewardRoutes from '../modules/rewards/rewards.routes';
import financeRoutes from '../modules/finance/finance.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/establishments', establishmentRoutes);
router.use('/categories', categoryRoutes);
router.use('/reviews', reviewRoutes);
router.use('/checkins', checkinRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/events', eventRoutes);
router.use('/notifications', notificationRoutes);
router.use('/plans', planRoutes);
router.use('/uploads', uploadRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/admin', adminRoutes);
router.use('/feed', feedRoutes);
router.use('/rewards', rewardRoutes);
router.use('/finance', financeRoutes);

export default router;
