import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { upload } from '../../middlewares/upload.middleware';
import * as controller from './users.controller';

const router = Router();

router.put('/profile', authenticate, controller.updateProfile);
router.put('/password', authenticate, controller.updatePassword);
router.post('/avatar', authenticate, upload.single('avatar'), controller.updateAvatar);
router.put('/settings', authenticate, controller.updateSettings);
router.post('/onboarding', authenticate, controller.markOnboarding);
router.put('/push-token', authenticate, controller.updatePushToken);

export default router;
