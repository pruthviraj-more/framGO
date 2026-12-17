import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { correlationIdMiddleware } from './middleware/correlationId.js';
import { errorHandler } from './middleware/errorHandler.js';
import { livenessCheck, readinessCheck } from './controllers/healthController.js';
import { SequelizePaymentRepository } from './repositories/paymentRepository.js';
import { PaymentService } from './services/paymentService.js';
import { PaymentController } from './controllers/paymentController.js';
import { createPaymentRouter } from './routes/paymentRoutes.js';

export function createApp(): express.Application {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(correlationIdMiddleware);

  app.get('/healthz', livenessCheck);
  app.get('/readyz', readinessCheck);

  const paymentRepo = new SequelizePaymentRepository();
  const paymentService = new PaymentService(paymentRepo);
  const paymentController = new PaymentController(paymentService);

  app.use('/payments', createPaymentRouter(paymentController));
  app.use(errorHandler);

  return app;
}
