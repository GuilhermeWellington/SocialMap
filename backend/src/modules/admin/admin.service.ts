import prisma from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { Prisma } from '@prisma/client';

export async function listUsers(limit: number, offset: number, search?: string) {
  const where: Prisma.UserWhereInput = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' as const } },
      { email: { contains: search, mode: 'insensitive' as const } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true, name: true, email: true, role: true, avatar: true,
        points: true, createdAt: true,
        _count: { select: { reviews: true, checkins: true } },
      },
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total };
}

export async function listEstablishments(limit: number, offset: number, status?: string) {
  const where: Prisma.EstablishmentWhereInput = {};
  if (status) where.status = status as any;

  const [establishments, total] = await Promise.all([
    prisma.establishment.findMany({
      where,
      include: {
        category: true,
        owner: { select: { id: true, name: true, email: true } },
        _count: { select: { reviews: true, checkins: true } },
      },
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.establishment.count({ where }),
  ]);

  return { establishments, total };
}

export async function approveEstablishment(id: string) {
  return prisma.establishment.update({ where: { id }, data: { status: 'APPROVED' } });
}

export async function rejectEstablishment(id: string) {
  return prisma.establishment.update({ where: { id }, data: { status: 'REJECTED' } });
}

export async function updateUserRole(id: string, role: string) {
  const validRoles = ['USER', 'ADMIN', 'ESTABLISHMENT_OWNER'];
  if (!validRoles.includes(role)) throw new AppError('Cargo inválido', 400);
  return prisma.user.update({ where: { id }, data: { role: role as any } });
}

export async function deleteUser(id: string) {
  await prisma.user.delete({ where: { id } });
}

export async function deleteReview(id: string) {
  await prisma.review.delete({ where: { id } });
}

export async function listPlans() {
  return prisma.plan.findMany({
    orderBy: { order: 'asc' },
    include: { _count: { select: { subscriptions: true } } },
  });
}

export async function getPlan(id: string) {
  const plan = await prisma.plan.findUnique({ where: { id } });
  if (!plan) throw new AppError('Plano não encontrado', 404);
  return plan;
}

export async function createPlan(data: {
  name: string; slug: string; price: number; description?: string;
  features?: any; highlighted?: boolean; order?: number; active?: boolean;
}) {
  const existing = await prisma.plan.findUnique({ where: { slug: data.slug } });
  if (existing) throw new AppError('Slug já está em uso', 400);
  return prisma.plan.create({ data: { ...data, features: data.features ?? [] } });
}

export async function updatePlan(id: string, data: {
  name?: string; slug?: string; price?: number; description?: string;
  features?: any; highlighted?: boolean; order?: number; active?: boolean;
}) {
  const plan = await prisma.plan.findUnique({ where: { id } });
  if (!plan) throw new AppError('Plano não encontrado', 404);
  if (data.slug && data.slug !== plan.slug) {
    const existing = await prisma.plan.findUnique({ where: { slug: data.slug } });
    if (existing) throw new AppError('Slug já está em uso', 400);
  }
  return prisma.plan.update({ where: { id }, data });
}

export async function deletePlan(id: string) {
  const plan = await prisma.plan.findUnique({ where: { id } });
  if (!plan) throw new AppError('Plano não encontrado', 404);
  const subs = await prisma.subscription.count({ where: { planId: id } });
  if (subs > 0) throw new AppError('Plano possui assinaturas ativas. Remova-as primeiro.', 400);
  return prisma.plan.delete({ where: { id } });
}

export async function getReports() {
  const [totalUsers, totalEstablishments, totalCheckins, totalReviews, pendingEstablishments] =
    await Promise.all([
      prisma.user.count(),
      prisma.establishment.count(),
      prisma.checkin.count(),
      prisma.review.count(),
      prisma.establishment.count({ where: { status: 'PENDING' } }),
    ]);

  const usersByMonth = await prisma.$queryRaw`
    SELECT DATE_TRUNC('month', "createdAt") as month, COUNT(*)::int as count
    FROM users
    GROUP BY month
    ORDER BY month DESC
    LIMIT 12
  `;

  return { totalUsers, totalEstablishments, totalCheckins, totalReviews, pendingEstablishments, usersByMonth };
}
