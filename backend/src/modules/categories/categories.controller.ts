import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as categoryService from './categories.service';

export async function list(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await categoryService.list();
    res.json(result);
  } catch (err) {
    next(err);
  }
}
