import prisma from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';

export async function add(userId: string, establishmentId: string) {
  const existing = await prisma.favorite.findUnique({
    where: { userId_establishmentId: { userId, establishmentId } },
  });

  if (existing) {
    await prisma.favorite.delete({
      where: { userId_establishmentId: { userId, establishmentId } },
    });
    return { removed: true, message: 'Favorito removido' };
  }

  return prisma.favorite.create({
    data: { userId, establishmentId },
    include: {
      establishment: {
        include: {
          category: true,
          photos: { take: 1, orderBy: { order: 'asc' } },
        },
      },
    },
  });
}

export async function remove(userId: string, establishmentId: string) {
  const existing = await prisma.favorite.findUnique({
    where: { userId_establishmentId: { userId, establishmentId } },
  });

  if (!existing) {
    throw new AppError('Favorito não encontrado', 404);
  }

  await prisma.favorite.delete({
    where: { userId_establishmentId: { userId, establishmentId } },
  });
}

export async function list(userId: string, limit: number = 20, offset: number = 0) {
  const [favorites, total] = await Promise.all([
    prisma.favorite.findMany({
      where: { userId },
      include: {
        establishment: {
          include: {
            category: true,
            photos: { take: 1, orderBy: { order: 'asc' } },
            _count: { select: { reviews: true, favorites: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.favorite.count({ where: { userId } }),
  ]);

  return { favorites, total, limit, offset };
}

export async function check(userId: string, establishmentId: string) {
  const existing = await prisma.favorite.findUnique({
    where: { userId_establishmentId: { userId, establishmentId } },
  });
  return { favorited: !!existing };
}
