import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { OrderService } from '../services/orderService.js';
import {
  createOrderSchema,
  createSubscriptionSchema,
  updateOrderStatusSchema,
  updateSubscriptionSchema,
} from '../validators/orderValidators.js';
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

export class OrderController {
  private readonly orderService: OrderService;

  constructor(orderService: OrderService) {
    this.orderService = orderService;
  }

  createOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const payload = parseOrThrow(createOrderSchema, req.body);
      const order = await this.orderService.createOrder(req.user.userId, payload);
      res.status(201).json({ order });
    } catch (err) {
      next(err);
    }
  };

  listOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const orders = await this.orderService.listUserOrders(req.user.userId);
      res.status(200).json({ orders });
    } catch (err) {
      next(err);
    }
  };

  getOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const orderId = req.params['orderId'];
      if (!orderId) throw new ValidationError('orderId is required');
      const isAdmin = req.user.role === 'ADMIN';
      const order = await this.orderService.getOrderById(req.user.userId, orderId, isAdmin);
      res.status(200).json({ order });
    } catch (err) {
      next(err);
    }
  };

  updateStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const orderId = req.params['orderId'];
      if (!orderId) throw new ValidationError('orderId is required');
      const payload = parseOrThrow(updateOrderStatusSchema, req.body);
      const order = await this.orderService.updateOrderStatus(orderId, payload.status);
      res.status(200).json({ order });
    } catch (err) {
      next(err);
    }
  };

  listSubscriptions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const subscriptions = await this.orderService.listSubscriptions(req.user.userId);
      res.status(200).json({ subscriptions });
    } catch (err) {
      next(err);
    }
  };

  createSubscription = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const payload = parseOrThrow(createSubscriptionSchema, req.body);
      const subscription = await this.orderService.createSubscription(req.user.userId, payload);
      res.status(201).json({ subscription });
    } catch (err) {
      next(err);
    }
  };

  updateSubscription = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const subscriptionId = req.params['subscriptionId'];
      if (!subscriptionId) throw new ValidationError('subscriptionId is required');
      const payload = parseOrThrow(updateSubscriptionSchema, req.body);
      const subscription = await this.orderService.updateSubscription(
        req.user.userId,
        subscriptionId,
        payload
      );
      res.status(200).json({ subscription });
    } catch (err) {
      next(err);
    }
  };
}
