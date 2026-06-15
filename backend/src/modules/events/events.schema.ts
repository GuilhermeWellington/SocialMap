import { z } from 'zod';

export const createEventSchema = z.object({
  title: z.string().min(3, 'Título deve ter no mínimo 3 caracteres'),
  description: z.string().optional(),
  image: z.string().optional(),
  date: z.string().transform(str => new Date(str)),
  endDate: z.string().transform(str => new Date(str)).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  address: z.string().optional(),
  establishmentId: z.string().uuid(),
  maxParticipants: z.number().optional(),
});

export const updateEventSchema = createEventSchema.partial();
