import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { correlationIdMiddleware } from './middleware/correlationId.js';
import { errorHandler } from './middleware/errorHandler.js';
import { livenessCheck, readinessCheck } from './controllers/healthController.js';
import { SequelizeUserRepository } from './repositories/userRepository.js';
import { SequelizeRefreshTokenRepository } from './repositories/refreshTokenRepository.js';
import { AuthService } from './services/authService.js';
import { AuthController } from './controllers/authController.js';
import { createAuthRouter } from './routes/authRoutes.js';

export function createApp(): express.Application {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(correlationIdMiddleware);

  app.get('/healthz', livenessCheck);
  app.get('/readyz', readinessCheck);

  const userRepo = new SequelizeUserRepository();
  const refreshTokenRepo = new SequelizeRefreshTokenRepository();
  const authService = new AuthService(userRepo, refreshTokenRepo);
  const authController = new AuthController(authService);

  app.use('/auth', createAuthRouter(authController));
  app.use(errorHandler);

  return app;
}
