import { Router } from 'express';
import { CatalogController } from '../controllers/catalogController.js';
import { authenticateJwt, requireRole } from '../middleware/authMiddleware.js';

export function createCatalogRouter(controller: CatalogController): Router {
  const router = Router();

  router.get('/products', controller.listProducts);
  router.get('/products/:slug', controller.getBySlug);
  router.post('/products', authenticateJwt, requireRole(['ADMIN']), controller.createProduct);
  router.post('/inventory/reserve', authenticateJwt, controller.reserveStock);
  router.post('/inventory/release', authenticateJwt, controller.releaseStock);

  return router;
}
