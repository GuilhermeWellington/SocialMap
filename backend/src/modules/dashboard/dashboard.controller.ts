import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as dashboardService from './dashboard.service';

export async function stats(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await dashboardService.getStats();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function analytics(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await dashboardService.getAnalytics();
    res.json(data);
  } catch (err) {
    next(err);
  }
}
