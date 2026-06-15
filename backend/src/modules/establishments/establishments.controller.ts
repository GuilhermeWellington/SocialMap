import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as establishmentService from './establishments.service';
import { createEstablishmentSchema, updateEstablishmentSchema } from './establishments.schema';
import { ZodError } from 'zod';

function handleZodError(err: ZodError) {
  return err.errors.map(e => e.message).join(', ');
}

export async function nearby(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { latitude, longitude, radius, categoryId, limit, offset, priceRange, minRating } = req.query as Record<string, string | undefined>;
    const result = await establishmentService.findNearby(
      Number(latitude) || 0,
      Number(longitude) || 0,
      Number(radius) || 10,
      categoryId as string,
      Number(limit) || 20,
      Number(offset) || 0,
      priceRange ? Number(priceRange) : undefined,
      minRating ? Number(minRating) : undefined
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function search(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { q, categoryId, sort, order, limit, offset, latitude, longitude, priceRange, minRating } = req.query as Record<string, string | undefined>;
    const result = await establishmentService.search(
      q as string || '',
      categoryId as string,
      sort as string,
      (order as 'asc' | 'desc') || 'asc',
      Number(limit) || 20,
      Number(offset) || 0,
      latitude ? Number(latitude) : undefined,
      longitude ? Number(longitude) : undefined,
      priceRange ? Number(priceRange) : undefined,
      minRating ? Number(minRating) : undefined
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getAll(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { limit, offset, status } = req.query as Record<string, string | undefined>;
    const result = await establishmentService.getAll(
      Number(limit) || 20,
      Number(offset) || 0,
      status as string
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await establishmentService.findById(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = createEstablishmentSchema.parse(req.body);
    const result = await establishmentService.create(data, req.userId!);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: handleZodError(err) });
    }
    next(err);
  }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = updateEstablishmentSchema.parse(req.body);
    const result = await establishmentService.update(req.params.id, data, req.userId!);
    res.json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: handleZodError(err) });
    }
    next(err);
  }
}
