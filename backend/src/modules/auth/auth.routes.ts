import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as authController from './auth.controller';

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refresh);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.post('/google', authController.loginWithGoogle);
router.get('/profile', authenticate, authController.profile);

export default router;
