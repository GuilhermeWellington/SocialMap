import prisma from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';

export async function listRewards() {
  return prisma.reward.findMany({
    where: { active: true },
    orderBy: { points: 'asc' },
  });
}

export async function listUserRedemptions(userId: string) {
  return prisma.redemption.findMany({
    where: { userId },
    include: { reward: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function claimReward(userId: string, rewardId: string) {
  const reward = await prisma.reward.findUnique({ where: { id: rewardId } });
  if (!reward || !reward.active) {
    throw new AppError('Recompensa não encontrada ou indisponível', 404);
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  if (user.points < reward.points) {
    throw new AppError('Pontos insuficientes', 400);
  }

  const [redemption] = await prisma.$transaction([
    prisma.redemption.create({
      data: { userId, rewardId, pointsSpent: reward.points },
    }),
    prisma.user.update({
      where: { id: userId },
      data: { points: { decrement: reward.points } },
    }),
  ]);

  return prisma.redemption.findUnique({
    where: { id: redemption.id },
    include: { reward: true },
  });
}

export async function getUserPoints(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { points: true },
  });
  return user?.points || 0;
}
