import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info('API Gateway listening', {
    component: 'server',
    port: env.PORT,
    env: env.NODE_ENV,
  });
});

const shutdown = (signal: string): void => {
  logger.info('Shutdown signal received', { component: 'server', signal });
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
