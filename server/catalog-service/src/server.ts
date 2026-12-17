import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDatabase, connectDatabase } from './config/database.js';
import { logger } from './utils/logger.js';

async function bootstrap(): Promise<void> {
  await connectDatabase();
  const app = createApp();

  const server = app.listen(env.PORT, () => {
    logger.info('Catalog service listening', {
      component: 'server',
      port: env.PORT,
      env: env.NODE_ENV,
    });
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info('Shutdown signal received', { component: 'server', signal });
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

bootstrap().catch((err: Error) => {
  logger.fatal('Failed to start catalog-service', { component: 'server' }, err);
  process.exit(1);
});
