import prisma from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';

export async function create(establishmentId: string, userId: string) {
  const existing = await prisma.checkin.findFirst({
    where: { establishmentId, userId },
  });

  if (existing) {
    await prisma.checkin.delete({ where: { id: existing.id } });
    await prisma.user.update({
      where: { id: userId },
      data: { points: { decrement: existing.pointsEarned } },
    });
    return { removed: true, message: 'Check-in removido' };
  }

  const pointsEarned = 10;

  const checkin = await prisma.checkin.create({
    data: { establishmentId, userId, pointsEarned },
    include: {
      establishment: { select: { id: true, name: true } },
    },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { points: { increment: pointsEarned } },
  });

  return checkin;
}

export async function getHistory(userId: string, limit: number = 20, offset: number = 0) {
  const [checkins, total] = await Promise.all([
    prisma.checkin.findMany({
      where: { userId },
      include: {
        establishment: {
          select: { id: true, name: true, category: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.checkin.count({ where: { userId } }),
  ]);

  return { checkins, total, limit, offset };
}

export async function findByUserEstablishment(userId: string, establishmentId: string) {
  const checkin = await prisma.checkin.findFirst({
    where: { userId, establishmentId },
  });
  return checkin;
}

export async function getEstablishmentCheckins(establishmentId: string) {
  const [total, today] = await Promise.all([
    prisma.checkin.count({ where: { establishmentId } }),
    prisma.checkin.count({
      where: {
        establishmentId,
        createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
    }),
  ]);

  return { total, today };
}
