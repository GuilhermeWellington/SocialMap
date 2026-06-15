import { z } from 'zod';

export const createCheckinSchema = z.object({
  establishmentId: z.string().uuid(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});
