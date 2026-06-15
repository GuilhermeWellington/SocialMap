import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as checkinService from './checkins.service';
import { createCheckinSchema } from './checkins.schema';
import { ZodError } from 'zod';

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { establishmentId } = createCheckinSchema.parse(req.body);
    const result = await checkinService.create(establishmentId, req.userId!);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof ZodError) return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    next(err);
  }
}

export async function history(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { limit, offset } = req.query as Record<string, string | undefined>;
    const result = await checkinService.getHistory(req.userId!, Number(limit) || 20, Number(offset) || 0);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function userCheckin(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await checkinService.findByUserEstablishment(req.userId!, req.params.establishmentId);
    res.json({ checkedIn: !!result, checkin: result });
  } catch (err) {
    next(err);
  }
}

export async function establishmentStats(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await checkinService.getEstablishmentCheckins(req.params.establishmentId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
