import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { correlationIdMiddleware } from './middleware/correlationId.js';
import { errorHandler } from './middleware/errorHandler.js';
import { livenessCheck, readinessCheck } from './controllers/healthController.js';
import { SequelizeCatalogRepository } from './repositories/productRepository.js';
import { CatalogService } from './services/catalogService.js';
import { CatalogController } from './controllers/catalogController.js';
import { createCatalogRouter } from './routes/catalogRoutes.js';

export function createApp(): express.Application {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '250kb' }));
  app.use(correlationIdMiddleware);

  app.get('/healthz', livenessCheck);
  app.get('/readyz', readinessCheck);

  const catalogRepo = new SequelizeCatalogRepository();
  const catalogService = new CatalogService(catalogRepo);
  const catalogController = new CatalogController(catalogService);

  app.use('/catalog', createCatalogRouter(catalogController));
  app.use(errorHandler);

  return app;
}
