import type { Request, Response } from 'express';
import { sequelize } from '../config/database.js';

export function livenessCheck(_req: Request, res: Response): void {
  res.status(200).json({
    status: 'ok',
    service: 'payment-service',
    timestamp: new Date().toISOString(),
  });
}

export async function readinessCheck(_req: Request, res: Response): Promise<void> {
  try {
    await sequelize.authenticate();
    res.status(200).json({
      status: 'ready',
      service: 'payment-service',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      status: 'not_ready',
      service: 'payment-service',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
}
