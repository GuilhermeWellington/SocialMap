import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as reviewService from './reviews.service';
import { createReviewSchema, updateReviewSchema } from './reviews.schema';
import { ZodError } from 'zod';

function handleZodError(err: ZodError) {
  return err.errors.map(e => e.message).join(', ');
}

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = createReviewSchema.parse(req.body);
    const result = await reviewService.create(data, req.userId!);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof ZodError) return res.status(400).json({ error: handleZodError(err) });
    next(err);
  }
}

export async function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { establishmentId, limit, offset } = req.query as Record<string, string | undefined>;
    const result = await reviewService.findByEstablishment(
      establishmentId || '',
      Number(limit) || 20,
      Number(offset) || 0
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function myReviews(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { limit, offset } = req.query as Record<string, string | undefined>;
    const result = await reviewService.findByUser(
      req.userId!,
      Number(limit) || 20,
      Number(offset) || 0
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = updateReviewSchema.parse(req.body);
    const result = await reviewService.update(req.params.id, req.userId!, data);
    res.json(result);
  } catch (err) {
    if (err instanceof ZodError) return res.status(400).json({ error: handleZodError(err) });
    next(err);
  }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await reviewService.remove(req.params.id, req.userId!);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
