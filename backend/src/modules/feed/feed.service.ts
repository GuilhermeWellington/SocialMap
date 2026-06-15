import prisma from '../../config/prisma';

const EST_INCLUDE = {
  category: true,
  photos: { take: 1, orderBy: { order: 'asc' as const } },
  _count: { select: { reviews: true, favorites: true, checkins: true } },
};

export async function getFeed(limit: number = 10, offset: number = 0) {
  const [events, newPlaces, trending, reviews] = await Promise.all([
    prisma.event.findMany({
      where: { date: { gte: new Date() } },
      include: {
        establishment: { select: { id: true, name: true, category: { select: { name: true } } } },
        _count: { select: { participants: true } },
      },
      orderBy: { date: 'asc' },
      take: limit,
      skip: offset,
    }),
    prisma.establishment.findMany({
      where: { status: 'APPROVED' },
      include: EST_INCLUDE,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.establishment.findMany({
      where: { status: 'APPROVED' },
      include: EST_INCLUDE,
      orderBy: [{ reviewCount: 'desc' }, { rating: 'desc' }],
      take: limit,
      skip: offset,
    }),
    prisma.review.findMany({
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        establishment: { select: { id: true, name: true } },
        photos: { take: 1 },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
  ]);

  return { events, newPlaces, trending, reviews };
}
