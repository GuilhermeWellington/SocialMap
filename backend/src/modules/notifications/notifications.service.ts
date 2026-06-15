import prisma from '../../config/prisma';
import type { Prisma } from '@prisma/client';

export async function list(userId: string, limit: number = 20, offset: number = 0) {
  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.notification.count({ where: { userId } }),
    prisma.notification.count({ where: { userId, read: false } }),
  ]);

  return { notifications, total, unreadCount, limit, offset };
}

export async function markAsRead(id: string, userId: string) {
  return prisma.notification.updateMany({
    where: { id, userId },
    data: { read: true },
  });
}

export async function markAllAsRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
}

export async function create(notification: {
  userId: string;
  title: string;
  body: string;
  type?: string;
  data?: Prisma.InputJsonValue;
}) {
  return prisma.notification.create({ data: notification });
}
