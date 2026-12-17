import { Sequelize } from 'sequelize';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export const sequelize = new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
  host: env.DB_HOST,
  port: env.DB_PORT,
  dialect: 'postgres',
  logging: (sql: string): void => {
    if (env.NODE_ENV === 'development') {
      logger.debug('Sequelize query executed', { component: 'database', sql });
    }
  },
  pool: {
    max: env.DB_POOL_MAX,
    min: env.DB_POOL_MIN,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    underscored: true,
    timestamps: true,
  },
});

export async function connectDatabase(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: env.NODE_ENV === 'development' });
  logger.info('Database connection established', { component: 'database', db: env.DB_NAME });
}

export async function closeDatabase(): Promise<void> {
  await sequelize.close();
  logger.info('Database connection pool closed', { component: 'database' });
}
