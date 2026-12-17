import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { correlationIdMiddleware } from './middleware/correlationId.js';
import { errorHandler } from './middleware/errorHandler.js';
import { livenessCheck, readinessCheck } from './controllers/healthController.js';
import { SequelizeOrderRepository } from './repositories/orderRepository.js';
import { OrderService } from './services/orderService.js';
import { OrderController } from './controllers/orderController.js';
import { createOrderRouter } from './routes/orderRoutes.js';

export function createApp(): express.Application {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '250kb' }));
  app.use(correlationIdMiddleware);

  app.get('/healthz', livenessCheck);
  app.get('/readyz', readinessCheck);

  const orderRepo = new SequelizeOrderRepository();
  const orderService = new OrderService(orderRepo);
  const orderController = new OrderController(orderService);

  app.use('/orders', createOrderRouter(orderController));
  app.use(errorHandler);

  return app;
}
