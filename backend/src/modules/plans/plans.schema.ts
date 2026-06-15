import { z } from 'zod';

export const subscribeSchema = z.object({
  planId: z.string().uuid(),
  paymentMethod: z.string().optional(),
});
