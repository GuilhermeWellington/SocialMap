import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as feedService from './feed.service';

export async function feed(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { limit, offset } = req.query as Record<string, string | undefined>;
    const result = await feedService.getFeed(Number(limit) || 20, Number(offset) || 0);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
