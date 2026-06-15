import prisma from '../../config/prisma';

export async function getStats() {
  const [totalUsers, totalEstablishments, totalCheckins, totalReviews, pendingEstablishments, totalSubscriptions] = await Promise.all([
    prisma.user.count(),
    prisma.establishment.count({ where: { status: 'APPROVED' } }),
    prisma.checkin.count(),
    prisma.review.count(),
    prisma.establishment.count({ where: { status: 'PENDING' } }),
    prisma.subscription.count({ where: { status: 'ACTIVE' } }),
  ]);

  const activeSubs = await prisma.subscription.findMany({
    where: { status: 'ACTIVE' },
    include: { plan: { select: { price: true } } },
  });
  const monthlyRevenue = activeSubs.reduce((sum, s) => sum + s.plan.price, 0);

  const recentCheckins = await prisma.checkin.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, name: true, avatar: true } },
      establishment: { select: { id: true, name: true } },
    },
  });

  const topEstablishments = await prisma.establishment.findMany({
    take: 10,
    orderBy: { rating: 'desc' },
    select: { id: true, name: true, rating: true, reviewCount: true, category: { select: { name: true } } },
  });

  return { totalUsers, totalEstablishments, totalCheckins, totalReviews, pendingEstablishments, totalSubscriptions, monthlyRevenue, recentCheckins, topEstablishments };
}

export async function getAnalytics() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [checkinsByDay, usersByDay] = await Promise.all([
    prisma.checkin.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true },
    }),
    prisma.user.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true },
    }),
  ]);

  const checkinSeries = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(thirtyDaysAgo);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    return {
      date: dateStr,
      count: checkinsByDay.filter(c => c.createdAt.toISOString().split('T')[0] === dateStr).length,
    };
  });

  const userSeries = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(thirtyDaysAgo);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    return {
      date: dateStr,
      count: usersByDay.filter(u => u.createdAt.toISOString().split('T')[0] === dateStr).length,
    };
  });

  const categoryDistribution = await prisma.category.findMany({
    include: { _count: { select: { establishments: true } } },
  });

  return {
    checkinSeries,
    userSeries,
    categoryDistribution: categoryDistribution.map(c => ({ name: c.name, count: c._count.establishments })),
  };
}
