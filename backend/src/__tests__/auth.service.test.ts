import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as authService from '../modules/auth/auth.service';

jest.mock('../config/prisma', () => ({
  user: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
}));

jest.mock('../config/firebase', () => ({
  firebaseAuth: jest.fn(() => ({ verifyIdToken: jest.fn() })),
}));

jest.mock('../config/mail', () => ({
  sendResetPasswordEmail: jest.fn(),
}));

jest.mock('../config/logger', () => ({
  logger: { warn: jest.fn() },
}));

import prisma from '../config/prisma';
const User = prisma.user as unknown as {
  findUnique: jest.Mock;
  create: jest.Mock;
  update: jest.Mock;
};

const mockUser = {
  id: 'user-1',
  name: 'Test User',
  email: 'test@example.com',
  password: '$2a$12$hashedpassword',
  avatar: null,
  role: 'USER',
  points: 0,
  googleId: null,
  phone: null,
  onboardingSeen: false,
  pushToken: null,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const input = { name: 'New User', email: 'new@example.com', password: '123456' };

    it('should register a new user and return tokens', async () => {
      User.findUnique.mockResolvedValue(null);
      User.create.mockResolvedValue({ ...mockUser, email: input.email, name: input.name });
      jest.spyOn(bcrypt, 'hash').mockResolvedValue('$2a$12$hashed' as never);

      const result = await authService.register(input);

      expect(result.user.email).toBe('new@example.com');
      expect(result.accessToken).toBeTruthy();
      expect(result.refreshToken).toBeTruthy();
    });

    it('should throw 409 if email already exists', async () => {
      User.findUnique.mockResolvedValue(mockUser);

      await expect(authService.register(input)).rejects.toMatchObject({
        statusCode: 409,
        message: 'Email já cadastrado',
      });
    });
  });

  describe('login', () => {
    const input = { email: 'test@example.com', password: 'correct-password' };

    it('should login with valid credentials', async () => {
      User.findUnique.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const result = await authService.login(input);

      expect(result.user.email).toBe('test@example.com');
      expect(result.accessToken).toBeTruthy();
    });

    it('should throw 401 if user not found', async () => {
      User.findUnique.mockResolvedValue(null);

      await expect(authService.login(input)).rejects.toMatchObject({ statusCode: 401 });
    });

    it('should throw 401 if password is wrong', async () => {
      User.findUnique.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      await expect(authService.login(input)).rejects.toMatchObject({ statusCode: 401 });
    });

    it('should throw 401 if user has no password', async () => {
      User.findUnique.mockResolvedValue({ ...mockUser, password: null });

      await expect(authService.login(input)).rejects.toMatchObject({ statusCode: 401 });
    });
  });

  describe('forgotPassword', () => {
    it('should return message even if email missing', async () => {
      User.findUnique.mockResolvedValue(null);

      const result = await authService.forgotPassword('x@x.com');

      expect(result.message).toContain('Se o email existir');
    });

    it('should generate reset token for existing user', async () => {
      User.findUnique.mockResolvedValue(mockUser);

      const result = await authService.forgotPassword('test@example.com');

      expect(result.message).toContain('Se o email existir');
    });
  });

  describe('resetPassword', () => {
    it('should reset with valid token', async () => {
      const token = jwt.sign({ userId: 'user-1', type: 'password-reset' }, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: '15m' });
      User.update.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'hash').mockResolvedValue('$2a$12$h' as never);

      const result = await authService.resetPassword(token, 'new-password');

      expect(result.message).toBe('Senha redefinida com sucesso');
    });

    it('should throw 401 with invalid token', async () => {
      await expect(authService.resetPassword('bad', 'new-pw')).rejects.toMatchObject({ statusCode: 401 });
    });
  });

  describe('refreshToken', () => {
    it('should refresh with valid token', async () => {
      const token = jwt.sign({ userId: 'user-1', role: 'USER' }, process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret', { expiresIn: '7d' });
      User.findUnique.mockResolvedValue({ id: 'user-1', role: 'USER' });

      const result = await authService.refreshToken(token);

      expect(result.accessToken).toBeTruthy();
      expect(result.refreshToken).toBeTruthy();
    });

    it('should throw 401 with invalid token', async () => {
      await expect(authService.refreshToken('bad')).rejects.toMatchObject({ statusCode: 401 });
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      User.findUnique.mockResolvedValue(mockUser);

      const result = await authService.getProfile('user-1');

      expect(result.id).toBe('user-1');
    });

    it('should throw 404 if not found', async () => {
      User.findUnique.mockResolvedValue(null);

      await expect(authService.getProfile('x')).rejects.toMatchObject({ statusCode: 404 });
    });
  });
});
