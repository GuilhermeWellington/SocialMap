import prisma from '../../config/prisma';

export async function list() {
  return prisma.category.findMany({
    orderBy: { order: 'asc' },
    include: { _count: { select: { establishments: { where: { status: 'APPROVED' } } } } },
  });
}
