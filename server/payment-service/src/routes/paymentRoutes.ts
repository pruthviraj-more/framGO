import { Router } from 'express';
import { PaymentController } from '../controllers/paymentController.js';
import { authenticateJwt, requireRole } from '../middleware/authMiddleware.js';

export function createPaymentRouter(controller: PaymentController): Router {
  const router = Router();

  router.post('/webhooks', controller.handleWebhook);
  router.post('/intents', authenticateJwt, controller.createIntent);
  router.post('/:paymentId/capture', authenticateJwt, controller.capturePayment);
  router.post('/:paymentId/refund', authenticateJwt, requireRole(['ADMIN']), controller.refundPayment);

  return router;
}
