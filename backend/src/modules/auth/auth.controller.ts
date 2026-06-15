// auth.controller.ts
import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import * as authService from './auth.service';
import { registerSchema, loginSchema, refreshTokenSchema, forgotPasswordSchema, googleLoginSchema } from './auth.schema';
import { AppError } from '../../middlewares/error.middleware';
import { ZodError } from 'zod';

function handleZodError(err: ZodError) {
  return err.errors.map(e => e.message).join(', ');
}

export async function register(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = registerSchema.parse(req.body);
    const result = await authService.register(data);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: handleZodError(err) });
    }
    next(err);
  }
}

export async function login(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = loginSchema.parse(req.body);
    const result = await authService.login(data);
    res.json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: handleZodError(err) });
    }
    next(err);
  }
}

export async function refresh(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    const result = await authService.refreshToken(refreshToken);
    res.json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: handleZodError(err) });
    }
    next(err);
  }
}

export async function forgotPassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = forgotPasswordSchema.parse(req.body);
    const result = await authService.forgotPassword(data.email);
    res.json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: handleZodError(err) });
    }
    next(err);
  }
}

export async function resetPassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { token, password } = req.body;
    const result = await authService.resetPassword(token, password);
    res.json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: handleZodError(err) });
    }
    next(err);
  }
}

export async function loginWithGoogle(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { idToken } = googleLoginSchema.parse(req.body);
    const result = await authService.loginWithGoogle(idToken);
    res.json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: handleZodError(err) });
    }
    next(err);
  }
}

export async function profile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await authService.getProfile(req.userId!);
    res.json(user);
  } catch (err) {
    next(err);
  }
}
