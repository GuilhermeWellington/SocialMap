import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as planService from './plans.service';
import { subscribeSchema } from './plans.schema';
import { ZodError } from 'zod';

export async function list(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await planService.list();
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function subscribe(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { planId, paymentMethod } = subscribeSchema.parse(req.body);
    const result = await planService.subscribe(req.userId!, planId, paymentMethod);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof ZodError) return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    next(err);
  }
}

export async function currentSubscription(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await planService.getSubscription(req.userId!);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function billingHistory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await planService.billingHistory(req.userId!);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
