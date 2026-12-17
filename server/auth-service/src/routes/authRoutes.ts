import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { authenticateJwt, requireRole } from '../middleware/authMiddleware.js';

export function createAuthRouter(controller: AuthController): Router {
  const router = Router();

  router.post('/register', controller.register);
  router.post('/login', controller.login);
  router.post('/refresh', controller.refresh);
  router.post('/logout', controller.logout);
  router.get('/me', authenticateJwt, controller.me);
  router.get('/admin/ping', authenticateJwt, requireRole(['ADMIN']), (_req, res) => {
    res.status(200).json({ status: 'authorized', role: 'ADMIN' });
  });

  return router;
}
