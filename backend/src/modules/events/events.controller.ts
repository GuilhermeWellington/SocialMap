import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as eventService from './events.service';
import { createEventSchema } from './events.schema';
import { ZodError } from 'zod';

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = createEventSchema.parse(req.body);
    const result = await eventService.create(data);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof ZodError) return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    next(err);
  }
}

export async function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { limit, offset } = req.query as Record<string, string | undefined>;
    const result = await eventService.list(Number(limit) || 20, Number(offset) || 0);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await eventService.findById(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function join(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await eventService.join(req.params.id, req.userId!);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function byEstablishment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await eventService.listByEstablishment(req.params.establishmentId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
