// auth.service.ts
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../config/prisma';
import { authConfig } from '../../config/auth';
import { AppError } from '../../middlewares/error.middleware';
import { firebaseAuth } from '../../config/firebase';
import { logger } from '../../config/logger';
import { RegisterInput, LoginInput } from './auth.schema';

function generateTokens(userId: string, role: string) {
  const accessToken = jwt.sign(
    { userId, role },
    authConfig.jwtSecret,
    { expiresIn: authConfig.jwtExpiresIn } as jwt.SignOptions
  );

  const refreshToken = jwt.sign(
    { userId, role },
    authConfig.jwtRefreshSecret,
    { expiresIn: authConfig.jwtRefreshExpiresIn } as jwt.SignOptions
  );

  return { accessToken, refreshToken };
}

export async function register(data: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new AppError('Email já cadastrado', 409);
  }

  const hashedPassword = await bcrypt.hash(data.password, authConfig.bcryptSaltRounds);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      settings: { create: {} },
    },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      role: true,
      createdAt: true,
    },
  });

  const tokens = generateTokens(user.id, user.role);

  return { user, ...tokens };
}

export async function login(data: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !user.password) {
    throw new AppError('Email ou senha inválidos', 401);
  }

  const validPassword = await bcrypt.compare(data.password, user.password);
  if (!validPassword) {
    throw new AppError('Email ou senha inválidos', 401);
  }

  const tokens = generateTokens(user.id, user.role);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      points: user.points,
    },
    ...tokens,
  };
}

export async function loginWithGoogle(idToken: string) {
  try {
    const decoded = await firebaseAuth().verifyIdToken(idToken);

    if (!decoded.email) {
      throw new AppError('O email é obrigatório para fazer login com Google', 400);
    }

    let user = await prisma.user.findUnique({ where: { email: decoded.email } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: decoded.name || decoded.email.split('@')[0],
          email: decoded.email,
          avatar: decoded.picture || null,
          googleId: decoded.uid,
          settings: { create: {} },
        },
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId: decoded.uid, avatar: user.avatar || decoded.picture || null },
      });
    }

    const tokens = generateTokens(user.id, user.role);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
        points: user.points,
      },
      ...tokens,
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('Token do Google inválido ou expirado', 401);
  }
}

export async function refreshToken(token: string) {
  try {
    const decoded = jwt.verify(token, authConfig.jwtRefreshSecret) as {
      userId: string;
      role: string;
    };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true },
    });

    if (!user) {
      throw new AppError('Usuário não encontrado', 404);
    }

    const tokens = generateTokens(user.id, user.role);
    return tokens;
  } catch {
    throw new AppError('Refresh token inválido ou expirado', 401);
  }
}

export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { message: 'Se o email existir, você receberá um link de recuperação' };
  }

  const resetToken = jwt.sign(
    { userId: user.id, type: 'password-reset' },
    authConfig.jwtSecret,
    { expiresIn: '15m' } as jwt.SignOptions
  );

  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:8082'}/reset-password?token=${resetToken}`;

  try {
    const { sendResetPasswordEmail } = await import('../../config/mail');
    await sendResetPasswordEmail(email, resetLink);
  } catch {
    logger.warn({ email }, 'Falha ao enviar email de recuperação (SMTP não configurado)');
  }

  return { message: 'Se o email existir, você receberá um link de recuperação' };
}

export async function resetPassword(token: string, newPassword: string) {
  let decoded: { userId: string; type?: string };
  try {
    decoded = jwt.verify(token, authConfig.jwtSecret) as { userId: string; type?: string };
  } catch {
    throw new AppError('Token inválido ou expirado', 401);
  }

  if (decoded.type !== 'password-reset') {
    throw new AppError('Token inválido', 401);
  }

  const hashedPassword = await bcrypt.hash(newPassword, authConfig.bcryptSaltRounds);

  await prisma.user.update({
    where: { id: decoded.userId },
    data: { password: hashedPassword },
  });

  return { message: 'Senha redefinida com sucesso' };
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      phone: true,
      role: true,
      points: true,
      settings: true,
      _count: {
        select: {
          reviews: true,
          favorites: true,
          checkins: true,
        },
      },
      createdAt: true,
    },
  });

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  return user;
}
