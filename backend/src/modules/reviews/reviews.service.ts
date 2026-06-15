import prisma from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';

export async function create(data: { rating: number; comment?: string; establishmentId: string }, userId: string) {
  const existing = await prisma.review.findUnique({
    where: { userId_establishmentId: { userId, establishmentId: data.establishmentId } },
  });

  if (existing) {
    throw new AppError('Você já avaliou este estabelecimento', 409);
  }

  const review = await prisma.review.create({
    data: {
      rating: data.rating,
      comment: data.comment,
      userId,
      establishmentId: data.establishmentId,
    },
    include: {
      user: { select: { id: true, name: true, avatar: true } },
    },
  });

  await updateEstablishmentRating(data.establishmentId);

  return review;
}

export async function findByEstablishment(establishmentId: string, limit: number = 20, offset: number = 0) {
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { establishmentId },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        photos: true,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.review.count({ where: { establishmentId } }),
  ]);

  return { reviews, total, limit, offset };
}

export async function findByUser(userId: string, limit: number = 20, offset: number = 0) {
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { userId },
      include: {
        establishment: {
          select: { id: true, name: true, category: { select: { name: true } } },
        },
        photos: true,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.review.count({ where: { userId } }),
  ]);
  return { reviews, total, limit, offset };
}

export async function update(id: string, userId: string, data: { rating?: number; comment?: string }) {
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) {
    throw new AppError('Avaliação não encontrada', 404);
  }
  if (review.userId !== userId) {
    throw new AppError('Você não pode editar esta avaliação', 403);
  }

  const updated = await prisma.review.update({
    where: { id },
    data,
    include: {
      user: { select: { id: true, name: true, avatar: true } },
    },
  });

  await updateEstablishmentRating(review.establishmentId);

  return updated;
}

export async function remove(id: string, userId: string) {
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) {
    throw new AppError('Avaliação não encontrada', 404);
  }
  if (review.userId !== userId) {
    throw new AppError('Você não pode remover esta avaliação', 403);
  }

  await prisma.review.delete({ where: { id } });
  await updateEstablishmentRating(review.establishmentId);
}

async function updateEstablishmentRating(establishmentId: string) {
  const result = await prisma.review.aggregate({
    where: { establishmentId },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await prisma.establishment.update({
    where: { id: establishmentId },
    data: {
      rating: result._avg.rating || 0,
      reviewCount: result._count.rating,
    },
  });
}
