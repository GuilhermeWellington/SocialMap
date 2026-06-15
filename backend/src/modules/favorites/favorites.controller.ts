import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as favoriteService from './favorites.service';

export async function add(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { establishmentId } = req.body;
    const result = await favoriteService.add(req.userId!, establishmentId);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await favoriteService.remove(req.userId!, req.params.establishmentId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { limit, offset } = req.query as Record<string, string | undefined>;
    const result = await favoriteService.list(req.userId!, Number(limit) || 20, Number(offset) || 0);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function check(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await favoriteService.check(req.userId!, req.params.establishmentId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
