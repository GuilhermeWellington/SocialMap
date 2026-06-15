import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as rewardsService from './rewards.service';
import { claimRewardSchema } from './rewards.schema';
import { ZodError } from 'zod';

export async function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const rewards = await rewardsService.listRewards();
    res.json(rewards);
  } catch (err) {
    next(err);
  }
}

export async function myRedemptions(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const redemptions = await rewardsService.listUserRedemptions(req.userId!);
    res.json(redemptions);
  } catch (err) {
    next(err);
  }
}

export async function claim(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { rewardId } = claimRewardSchema.parse(req.body);
    const result = await rewardsService.claimReward(req.userId!, rewardId);
    res.json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    }
    next(err);
  }
}

export async function myPoints(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const points = await rewardsService.getUserPoints(req.userId!);
    res.json({ points });
  } catch (err) {
    next(err);
  }
}
