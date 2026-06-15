import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import path from 'path';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { env } from './config/env';
import { logger } from './config/logger';
import { errorHandler } from './middlewares/error.middleware';
import routes from './routes';

const app = express();

app.use(pinoHttp({ logger }));
app.use(helmet());

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:8081',
  'http://localhost:8082',
  'http://localhost:8083',
];
if (env.nodeEnv === 'production') {
  allowedOrigins.push('https://admin.bgt.app', 'https://api.bgt.app');
}
app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Muitas requisições, tente novamente mais tarde' },
  validate: { xForwardedForHeader: false },
});
app.use('/api/', limiter);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.use('/api/v1', routes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.listen(env.port, () => {
  logger.info(`🚀 SocialMAP API rodando em http://localhost:${env.port}`);
  logger.info(`📝 Ambiente: ${env.nodeEnv}`);
});
