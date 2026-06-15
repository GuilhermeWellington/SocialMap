import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as userService from './users.service';
import { updateProfileSchema, updatePasswordSchema, updateSettingsSchema } from './users.schema';
import { ZodError } from 'zod';

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = updateProfileSchema.parse(req.body);
    const result = await userService.updateProfile(req.userId!, data);
    res.json(result);
  } catch (err) {
    if (err instanceof ZodError) return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    next(err);
  }
}

export async function updatePassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { currentPassword, newPassword } = updatePasswordSchema.parse(req.body);
    await userService.updatePassword(req.userId!, currentPassword, newPassword);
    res.json({ message: 'Senha alterada com sucesso' });
  } catch (err) {
    if (err instanceof ZodError) return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    next(err);
  }
}

export async function updateAvatar(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem enviada' });
    }
    const avatarUrl = `/uploads/${req.file.filename}`;
    const result = await userService.updateAvatar(req.userId!, avatarUrl);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = updateSettingsSchema.parse(req.body);
    const result = await userService.updateSettings(req.userId!, data);
    res.json(result);
  } catch (err) {
    if (err instanceof ZodError) return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    next(err);
  }
}

export async function markOnboarding(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await userService.markOnboardingSeen(req.userId!);
    res.json({ message: 'Onboarding marcado como visto' });
  } catch (err) {
    next(err);
  }
}

export async function updatePushToken(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { pushToken } = req.body;
    await userService.updatePushToken(req.userId!, pushToken);
    res.json({ message: 'Token atualizado' });
  } catch (err) {
    next(err);
  }
}
