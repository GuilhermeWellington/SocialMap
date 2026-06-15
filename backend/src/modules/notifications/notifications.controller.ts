import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as notificationService from './notifications.service';

export async function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { limit, offset } = req.query as Record<string, string | undefined>;
    const result = await notificationService.list(req.userId!, Number(limit) || 20, Number(offset) || 0);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function markAsRead(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await notificationService.markAsRead(req.params.id, req.userId!);
    res.json({ message: 'Notificação marcada como lida' });
  } catch (err) {
    next(err);
  }
}

export async function markAllAsRead(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await notificationService.markAllAsRead(req.userId!);
    res.json({ message: 'Todas notificações marcadas como lidas' });
  } catch (err) {
    next(err);
  }
}

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { userId, title, body, type, data } = req.body;
    const notification = await notificationService.create({ userId, title, body, type, data });
    res.status(201).json(notification);
  } catch (err) {
    next(err);
  }
}
