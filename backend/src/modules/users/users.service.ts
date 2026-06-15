import bcrypt from 'bcryptjs';
import prisma from '../../config/prisma';
import { authConfig } from '../../config/auth';
import { AppError } from '../../middlewares/error.middleware';

export async function updateProfile(userId: string, data: { name?: string; phone?: string }) {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, name: true, email: true, avatar: true, phone: true },
  });
}

export async function updatePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  if (!user.password) {
    throw new AppError('Usuário não possui senha definida', 400);
  }
  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) {
    throw new AppError('Senha atual incorreta', 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, authConfig.bcryptSaltRounds);
  return prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
    select: { id: true },
  });
}

export async function updateAvatar(userId: string, avatarUrl: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { avatar: avatarUrl },
    select: { id: true, avatar: true },
  });
}

export async function updateSettings(userId: string, data: Record<string, unknown>) {
  return prisma.userSettings.upsert({
    where: { userId },
    update: data,
    create: { userId, ...data },
  });
}

export async function markOnboardingSeen(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { onboardingSeen: true },
  });
}

export async function updatePushToken(userId: string, pushToken: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { pushToken },
  });
}
