import { z } from 'zod';

export const claimRewardSchema = z.object({
  rewardId: z.string().uuid('ID da recompensa inválido'),
});
