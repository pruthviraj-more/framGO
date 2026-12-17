import type { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

interface ErrorResponseBody {
  error: {
    code: string;
    message: string;
    correlationId: string;
    details?: Record<string, string[]>;
  };
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const correlationId = req.correlationId || 'unknown';

  if (err instanceof ValidationError) {
    const body: ErrorResponseBody = {
      error: {
        code: err.code,
        message: err.message,
        correlationId,
        details: err.details,
      },
    };
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof AppError) {
    logger.warn(err.message, {
      component: 'errorHandler',
      correlationId,
      code: err.code,
      statusCode: err.statusCode,
    });
    const body: ErrorResponseBody = {
      error: {
        code: err.code,
        message: err.message,
        correlationId,
      },
    };
    res.status(err.statusCode).json(body);
    return;
  }

  logger.error(
    'Unhandled internal error',
    {
      component: 'errorHandler',
      correlationId,
      path: req.originalUrl,
      method: req.method,
    },
    err
  );

  const body: ErrorResponseBody = {
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected internal error occurred',
      correlationId,
    },
  };
  res.status(500).json(body);
}
