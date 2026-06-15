import { z } from 'zod';

export const createEstablishmentSchema = z.object({
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  description: z.string().min(10, 'Descrição deve ter no mínimo 10 caracteres'),
  latitude: z.number(),
  longitude: z.number(),
  address: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  whatsapp: z.string().optional(),
  instagram: z.string().optional(),
  categoryId: z.string().uuid(),
  priceRange: z.number().min(1).max(4).optional(),
  openTime: z.string().optional(),
  closeTime: z.string().optional(),
  openOnWeekends: z.boolean().optional(),
});

export const updateEstablishmentSchema = createEstablishmentSchema.partial();

export const nearbyQuerySchema = z.object({
  latitude: z.string().transform(Number),
  longitude: z.string().transform(Number),
  radius: z.string().transform(Number).optional(),
  categoryId: z.string().optional(),
  limit: z.string().transform(Number).optional(),
  offset: z.string().transform(Number).optional(),
  priceRange: z.string().transform(Number).optional(),
  minRating: z.string().transform(Number).optional(),
});

export const searchQuerySchema = z.object({
  q: z.string().optional(),
  categoryId: z.string().optional(),
  sort: z.enum(['rating', 'distance', 'name']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
  limit: z.string().transform(Number).optional(),
  offset: z.string().transform(Number).optional(),
  latitude: z.string().transform(Number).optional(),
  longitude: z.string().transform(Number).optional(),
  priceRange: z.string().transform(Number).optional(),
  minRating: z.string().transform(Number).optional(),
});
