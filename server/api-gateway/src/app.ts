import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { correlationIdMiddleware } from './middleware/correlationId.js';
import { SlidingWindowRateLimiter } from './middleware/rateLimiter.js';
import { forwardRequest, type RouteTarget } from './services/proxyService.js';

export function createApp(): express.Application {
  const app = express();

  const routes: RouteTarget[] = [
    { prefix: '/api/v1/auth', baseUrl: env.AUTH_SERVICE_URL, stripPrefix: '/api/v1' },
    { prefix: '/api/v1/catalog', baseUrl: env.CATALOG_SERVICE_URL, stripPrefix: '/api/v1' },
    { prefix: '/api/v1/cart', baseUrl: env.CART_SERVICE_URL, stripPrefix: '/api/v1' },
    { prefix: '/api/v1/orders', baseUrl: env.ORDER_SERVICE_URL, stripPrefix: '/api/v1' },
    { prefix: '/api/v1/payments', baseUrl: env.PAYMENT_SERVICE_URL, stripPrefix: '/api/v1' },
  ];

  const rateLimiter = new SlidingWindowRateLimiter(
    env.RATE_LIMIT_WINDOW_MS,
    env.RATE_LIMIT_MAX_REQUESTS
  );

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '500kb' }));
  app.use(correlationIdMiddleware);
  app.use(rateLimiter.middleware);

  app.get('/healthz', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/readyz', async (_req, res) => {
    const targets = [
      { name: 'auth-service', url: `${env.AUTH_SERVICE_URL}/healthz` },
      { name: 'catalog-service', url: `${env.CATALOG_SERVICE_URL}/healthz` },
      { name: 'cart-service', url: `${env.CART_SERVICE_URL}/healthz` },
      { name: 'order-service', url: `${env.ORDER_SERVICE_URL}/healthz` },
      { name: 'payment-service', url: `${env.PAYMENT_SERVICE_URL}/healthz` },
    ];

    const checks = await Promise.all(
      targets.map(async (target) => {
        try {
          const resp = await fetch(target.url, { signal: AbortSignal.timeout(2000) });
          return { service: target.name, healthy: resp.ok };
        } catch {
          return { service: target.name, healthy: false };
        }
      })
    );

    const allHealthy = checks.every((c) => c.healthy);
    res.status(allHealthy ? 200 : 503).json({
      status: allHealthy ? 'ready' : 'degraded',
      service: 'api-gateway',
      downstream: checks,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/v1', (req, res) => {
    void forwardRequest(req, res, routes);
  });

  return app;
}
