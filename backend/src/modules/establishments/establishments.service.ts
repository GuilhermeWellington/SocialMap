import prisma from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { Prisma, EstablishmentStatus } from '@prisma/client';

const ESTABLISHMENT_INCLUDE = {
  category: true,
  photos: { take: 5, orderBy: { order: 'asc' as const } },
  _count: { select: { reviews: true, favorites: true, checkins: true } },
};

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function findNearby(
  latitude: number,
  longitude: number,
  radius: number = 10,
  categoryId?: string,
  limit: number = 20,
  offset: number = 0,
  priceRange?: number,
  minRating?: number
) {
  const where: Prisma.EstablishmentWhereInput = {
    status: 'APPROVED',
  };

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (priceRange) {
    where.priceRange = priceRange;
  }

  if (minRating) {
    where.rating = { gte: minRating };
  }

  const establishments = await prisma.establishment.findMany({
    where,
    include: ESTABLISHMENT_INCLUDE,
    take: limit,
    skip: offset,
  });

  const withDistance = establishments
    .map(est => ({
      ...est,
      distance: calculateDistance(latitude, longitude, est.latitude, est.longitude),
    }))
    .filter(est => est.distance <= radius)
    .sort((a, b) => a.distance - b.distance);

  return withDistance;
}

export async function search(
  query: string,
  categoryId?: string,
  sort?: string,
  order: 'asc' | 'desc' = 'asc',
  limit: number = 20,
  offset: number = 0,
  userLat?: number,
  userLng?: number,
  priceRange?: number,
  minRating?: number
) {
  const where: Prisma.EstablishmentWhereInput = {
    status: 'APPROVED',
  };

  if (query) {
    where.OR = [
      { name: { contains: query, mode: 'insensitive' } },
      { description: { contains: query, mode: 'insensitive' } },
    ];
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (priceRange) {
    where.priceRange = priceRange;
  }

  if (minRating) {
    where.rating = { gte: minRating };
  }

  let orderBy: Prisma.EstablishmentOrderByWithRelationInput = {};
  if (sort === 'rating') {
    orderBy = { rating: order };
  } else if (sort === 'name') {
    orderBy = { name: order };
  }

  const establishments = await prisma.establishment.findMany({
    where,
    include: ESTABLISHMENT_INCLUDE,
    orderBy: Object.keys(orderBy).length ? orderBy : undefined,
    take: limit,
    skip: offset,
  });

  if (userLat && userLng) {
    return establishments
      .map(est => ({
        ...est,
        distance: calculateDistance(userLat, userLng, est.latitude, est.longitude),
      }))
      .sort((a, b) => a.distance - b.distance);
  }

  return establishments;
}

export async function findById(id: string) {
  const establishment = await prisma.establishment.findUnique({
    where: { id },
    include: {
      ...ESTABLISHMENT_INCLUDE,
      reviews: {
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
          photos: true,
        },
      },
      events: {
        where: { date: { gte: new Date() } },
        orderBy: { date: 'asc' },
        take: 5,
      },
    },
  });

  if (!establishment) {
    throw new AppError('Estabelecimento não encontrado', 404);
  }

  return establishment;
}

export async function create(data: Prisma.EstablishmentUncheckedCreateInput, ownerId: string) {
  return prisma.establishment.create({
    data: { ...data, ownerId },
    include: ESTABLISHMENT_INCLUDE,
  });
}

export async function update(id: string, data: Prisma.EstablishmentUncheckedUpdateInput, userId: string) {
  const existing = await prisma.establishment.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Estabelecimento não encontrado', 404);
  }

  if (existing.ownerId && existing.ownerId !== userId) {
    throw new AppError('Você não tem permissão para editar este estabelecimento', 403);
  }

  return prisma.establishment.update({
    where: { id },
    data,
    include: ESTABLISHMENT_INCLUDE,
  });
}

export async function getAll(
  limit: number = 20,
  offset: number = 0,
  status?: string
) {
  const where: Prisma.EstablishmentWhereInput = {};
  if (status) {
    where.status = status as EstablishmentStatus;
  }

  const [establishments, total] = await Promise.all([
    prisma.establishment.findMany({
      where,
      include: ESTABLISHMENT_INCLUDE,
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.establishment.count({ where }),
  ]);

  return { establishments, total, limit, offset };
}
