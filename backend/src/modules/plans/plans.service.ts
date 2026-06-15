import prisma from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';

export async function list() {
  return prisma.plan.findMany({
    where: { active: true },
    orderBy: { order: 'asc' },
  });
}

export async function subscribe(userId: string, planId: string, paymentMethod?: string) {
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) {
    throw new AppError('Plano não encontrado', 404);
  }

  const existing = await prisma.subscription.findUnique({ where: { userId } });
  if (existing) {
    return prisma.subscription.update({
      where: { userId },
      data: {
        planId,
        status: 'ACTIVE',
        paymentMethod,
        startDate: new Date(),
      },
      include: { plan: true },
    });
  }

  return prisma.subscription.create({
    data: {
      userId,
      planId,
      paymentMethod,
      startDate: new Date(),
    },
    include: { plan: true },
  });
}

export async function getSubscription(userId: string) {
  return prisma.subscription.findUnique({
    where: { userId },
    include: { plan: true },
  });
}

export async function billingHistory(userId: string) {
  return prisma.subscription.findMany({
    where: { userId },
    include: { plan: true },
    orderBy: { createdAt: 'desc' },
  });
}
