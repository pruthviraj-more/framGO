import { Router } from 'express';
import { OrderController } from '../controllers/orderController.js';
import { authenticateJwt, requireRole } from '../middleware/authMiddleware.js';

export function createOrderRouter(controller: OrderController): Router {
  const router = Router();

  router.use(authenticateJwt);
  router.post('/', controller.createOrder);
  router.get('/', controller.listOrders);
  router.get('/subscriptions', controller.listSubscriptions);
  router.post('/subscriptions', controller.createSubscription);
  router.patch('/subscriptions/:subscriptionId', controller.updateSubscription);
  router.get('/:orderId', controller.getOrder);
  router.patch('/:orderId/status', requireRole(['ADMIN']), controller.updateStatus);

  return router;
}
