import prisma from '../../config/prisma';

export async function getOverview() {
  const now = new Date();
  const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  const [subscriptions, plans, lastMonthSubscriptions] = await Promise.all([
    prisma.subscription.findMany({
      include: { plan: true, user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.plan.findMany({ where: { active: true }, orderBy: { order: 'asc' } }),
    prisma.subscription.findMany({
      where: { createdAt: { lt: firstDayThisMonth, gte: firstDayLastMonth } },
    }),
  ]);

  const activeSubscriptions = subscriptions.filter((s) => s.status === 'ACTIVE');
  const activeSubscribers = activeSubscriptions.length;

  const mrr = activeSubscriptions.reduce((sum, s) => sum + s.plan.price, 0);

  const newSubscribersThisMonth = subscriptions.filter(
    (s) => s.createdAt >= firstDayThisMonth && s.status === 'ACTIVE',
  ).length;

  const canceledLastMonth = lastMonthSubscriptions.filter((s) => s.status === 'CANCELED').length;
  const totalLastMonthStart = subscriptions.filter(
    (s) => s.createdAt < firstDayThisMonth && s.status !== 'CANCELED',
  ).length;
  const churnRate = totalLastMonthStart > 0
    ? Number(((canceledLastMonth / totalLastMonthStart) * 100).toFixed(1))
    : 0;

  const totalRevenue = subscriptions
    .filter((s) => s.status === 'ACTIVE' || s.status === 'EXPIRED')
    .reduce((sum, s) => sum + s.plan.price, 0);

  const avgRevenuePerUser = activeSubscribers > 0
    ? Number((mrr / activeSubscribers).toFixed(2))
    : 0;

  const revenueByPlan = plans.map((plan) => {
    const subs = activeSubscriptions.filter((s) => s.planId === plan.id);
    return {
      plan: plan.name,
      slug: plan.slug,
      price: plan.price,
      subscribers: subs.length,
      revenue: Number((subs.length * plan.price).toFixed(2)),
    };
  });

  return {
    mrr: Number(mrr.toFixed(2)),
    activeSubscribers,
    newSubscribersThisMonth,
    churnRate,
    totalRevenue: Number(totalRevenue.toFixed(2)),
    avgRevenuePerUser,
    revenueByPlan,
  };
}

export async function getMonthlySeries() {
  const subscriptions = await prisma.subscription.findMany({
    include: { plan: true },
    orderBy: { createdAt: 'asc' },
  });

  if (subscriptions.length === 0) return [];

  const monthMap = new Map<string, { revenue: number; count: number }>();

  for (const sub of subscriptions) {
    const key = sub.createdAt.toISOString().slice(0, 7);
    const existing = monthMap.get(key) || { revenue: 0, count: 0 };
    existing.revenue += sub.plan.price;
    existing.count += 1;
    monthMap.set(key, existing);
  }

  return Array.from(monthMap.entries())
    .map(([month, data]) => ({
      month,
      revenue: Number(data.revenue.toFixed(2)),
      subscriptions: data.count,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

export async function getTransactions(take = 20, skip = 0) {
  const [items, total] = await Promise.all([
    prisma.subscription.findMany({
      take,
      skip,
      include: {
        plan: { select: { id: true, name: true, price: true } },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.subscription.count(),
  ]);

  return {
    items: items.map((s) => ({
      id: s.id,
      user: s.user,
      plan: s.plan,
      status: s.status,
      value: s.plan.price,
      startDate: s.startDate,
      endDate: s.endDate,
      paymentMethod: s.paymentMethod,
      autoRenew: s.autoRenew,
      createdAt: s.createdAt,
    })),
    total,
    take,
    skip,
  };
}
