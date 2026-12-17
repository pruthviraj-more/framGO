import type { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  const correlationId = req.correlationId || 'unknown';

  if (err instanceof ValidationError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        correlationId,
        details: err.details,
      },
    });
    return;
  }

  if (err instanceof AppError) {
    logger.warn(err.message, {
      component: 'errorHandler',
      correlationId,
      code: err.code,
      statusCode: err.statusCode,
    });
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        correlationId,
      },
    });
    return;
  }

  logger.error(
    'Unhandled internal error',
    { component: 'errorHandler', correlationId, path: req.originalUrl, method: req.method },
    err
  );

  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected internal error occurred',
      correlationId,
    },
  });
}
