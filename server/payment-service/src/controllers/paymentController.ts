import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { PaymentService } from '../services/paymentService.js';
import {
  createPaymentIntentSchema,
  webhookPayloadSchema,
} from '../validators/paymentValidators.js';
import { AuthenticationError, ValidationError } from '../utils/errors.js';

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

export class PaymentController {
  private readonly paymentService: PaymentService;

  constructor(paymentService: PaymentService) {
    this.paymentService = paymentService;
  }

  createIntent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const payload = parseOrThrow(createPaymentIntentSchema, req.body);
      const payment = await this.paymentService.createIntent(req.user.userId, payload);
      res.status(201).json({ payment });
    } catch (err) {
      next(err);
    }
  };

  capturePayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const paymentId = req.params['paymentId'];
      if (!paymentId) throw new ValidationError('paymentId is required');
      const isAdmin = req.user.role === 'ADMIN';
      const payment = await this.paymentService.capturePayment(req.user.userId, paymentId, isAdmin);
      res.status(200).json({ payment });
    } catch (err) {
      next(err);
    }
  };

  refundPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const paymentId = req.params['paymentId'];
      if (!paymentId) throw new ValidationError('paymentId is required');
      const payment = await this.paymentService.refundPayment(paymentId);
      res.status(200).json({ payment });
    } catch (err) {
      next(err);
    }
  };

  handleWebhook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const signature = req.header('x-kinetic-signature');
      if (!signature) {
        throw new AuthenticationError('Missing x-kinetic-signature header');
      }
      const rawPayload = JSON.stringify(req.body);
      const payload = parseOrThrow(webhookPayloadSchema, req.body);
      const result = await this.paymentService.handleWebhook(rawPayload, signature, payload);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };
}
