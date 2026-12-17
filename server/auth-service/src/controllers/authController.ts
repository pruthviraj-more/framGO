import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthService } from '../services/authService.js';
import {
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from '../validators/authValidators.js';
import { AuthenticationError, ValidationError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

function parseOrThrow<T>(schema: z.ZodSchema<T>, data: Request['body']): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details: Record<string, string[]> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'body';
      if (!details[key]) {
        details[key] = [];
      }
      details[key].push(issue.message);
    }
    throw new ValidationError('Request validation failed', details);
  }
  return result.data;
}

export class AuthController {
  private readonly authService: AuthService;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = parseOrThrow(registerSchema, req.body);
      const result = await this.authService.register(payload);
      logger.info('Athlete registered', {
        component: 'AuthController',
        correlationId: req.correlationId,
        userId: result.user.id,
      });
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = parseOrThrow(loginSchema, req.body);
      const result = await this.authService.login(payload);
      logger.info('Athlete logged in', {
        component: 'AuthController',
        correlationId: req.correlationId,
        userId: result.user.id,
      });
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = parseOrThrow(refreshTokenSchema, req.body);
      const tokens = await this.authService.refresh(payload.refreshToken);
      res.status(200).json({ tokens });
    } catch (err) {
      next(err);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = parseOrThrow(refreshTokenSchema, req.body);
      await this.authService.logout(payload.refreshToken);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };

  me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AuthenticationError('Authentication required');
      }
      const profile = await this.authService.getProfile(req.user.userId);
      res.status(200).json({ user: profile });
    } catch (err) {
      next(err);
    }
  };
}
