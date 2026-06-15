import { env } from './env';

export const authConfig = {
  jwtSecret: env.jwt.secret,
  jwtRefreshSecret: env.jwt.refreshSecret,
  jwtExpiresIn: env.jwt.expiresIn,
  jwtRefreshExpiresIn: env.jwt.refreshExpiresIn,
  bcryptSaltRounds: 12,
};
