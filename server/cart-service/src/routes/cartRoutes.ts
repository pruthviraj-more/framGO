import { Router } from 'express';
import { CartController } from '../controllers/cartController.js';
import { authenticateJwt } from '../middleware/authMiddleware.js';

export function createCartRouter(controller: CartController): Router {
  const router = Router();

  router.use(authenticateJwt);
  router.get('/', controller.getCart);
  router.post('/items', controller.addItem);
  router.patch('/items/:sku', controller.updateItem);
  router.delete('/items/:sku', controller.removeItem);
  router.post('/promo', controller.applyPromo);
  router.delete('/', controller.clearCart);

  return router;
}
