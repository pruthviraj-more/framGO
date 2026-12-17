import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { correlationIdMiddleware } from './middleware/correlationId.js';
import { errorHandler } from './middleware/errorHandler.js';
import { livenessCheck, readinessCheck } from './controllers/healthController.js';
import { SequelizeCartRepository } from './repositories/cartRepository.js';
import { CartService } from './services/cartService.js';
import { CartController } from './controllers/cartController.js';
import { createCartRouter } from './routes/cartRoutes.js';

export function createApp(): express.Application {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(correlationIdMiddleware);

  app.get('/healthz', livenessCheck);
  app.get('/readyz', readinessCheck);

  const cartRepo = new SequelizeCartRepository();
  const cartService = new CartService(cartRepo);
  const cartController = new CartController(cartService);

  app.use('/cart', createCartRouter(cartController));
  app.use(errorHandler);

  return app;
}
