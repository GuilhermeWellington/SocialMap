import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as financeService from './finance.service';

export async function overview(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await financeService.getOverview();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function monthly(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await financeService.getMonthlySeries();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function transactions(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const take = Number(req.query.take) || 20;
    const skip = Number(req.query.skip) || 0;
    const data = await financeService.getTransactions(take, skip);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
