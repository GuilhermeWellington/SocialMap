import prisma from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import type { Prisma } from '@prisma/client';

export async function create(data: Prisma.EventUncheckedCreateInput) {
  return prisma.event.create({
    data,
    include: {
      establishment: { select: { id: true, name: true } },
    },
  });
}

export async function list(limit: number = 20, offset: number = 0) {
  const [events, total] = await Promise.all([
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
    prisma.event.count({ where: { date: { gte: new Date() } } }),
  ]);

  return { events, total, limit, offset };
}

export async function findById(id: string) {
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      establishment: {
        select: { id: true, name: true, address: true, category: { select: { name: true } } },
      },
      _count: { select: { participants: true } },
    },
  });

  if (!event) {
    throw new AppError('Evento não encontrado', 404);
  }

  return event;
}

export async function join(eventId: string, userId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: { _count: { select: { participants: true } } },
  });

  if (!event) {
    throw new AppError('Evento não encontrado', 404);
  }

  if (event.maxParticipants && event._count.participants >= event.maxParticipants) {
    throw new AppError('Evento lotado', 400);
  }

  const existing = await prisma.eventParticipant.findUnique({
    where: { userId_eventId: { userId, eventId } },
  });

  if (existing) {
    throw new AppError('Você já está participando deste evento', 409);
  }

  return prisma.eventParticipant.create({
    data: { userId, eventId },
    include: { event: true },
  });
}

export async function listByEstablishment(establishmentId: string) {
  return prisma.event.findMany({
    where: { establishmentId, date: { gte: new Date() } },
    orderBy: { date: 'asc' },
    include: { _count: { select: { participants: true } } },
  });
}
