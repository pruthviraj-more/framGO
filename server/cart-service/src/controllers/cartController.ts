import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { CartService } from '../services/cartService.js';
import {
  addCartItemSchema,
  applyPromoSchema,
  updateItemQuantitySchema,
} from '../validators/cartValidators.js';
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

export class CartController {
  private readonly cartService: CartService;

  constructor(cartService: CartService) {
    this.cartService = cartService;
  }

  getCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const cart = await this.cartService.getCart(req.user.userId);
      res.status(200).json({ cart });
    } catch (err) {
      next(err);
    }
  };

  addItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const payload = parseOrThrow(addCartItemSchema, req.body);
      const cart = await this.cartService.addItem(req.user.userId, payload);
      res.status(200).json({ cart });
    } catch (err) {
      next(err);
    }
  };

  updateItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const sku = req.params['sku'];
      if (!sku) throw new ValidationError('SKU parameter is required');
      const payload = parseOrThrow(updateItemQuantitySchema, req.body);
      const cart = await this.cartService.updateItemQuantity(req.user.userId, sku, payload.quantity);
      res.status(200).json({ cart });
    } catch (err) {
      next(err);
    }
  };

  removeItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const sku = req.params['sku'];
      if (!sku) throw new ValidationError('SKU parameter is required');
      const cart = await this.cartService.removeItem(req.user.userId, sku);
      res.status(200).json({ cart });
    } catch (err) {
      next(err);
    }
  };

  applyPromo = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      const payload = parseOrThrow(applyPromoSchema, req.body);
      const cart = await this.cartService.applyPromoCode(req.user.userId, payload.code);
      res.status(200).json({ cart });
    } catch (err) {
      next(err);
    }
  };

  clearCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw new AuthenticationError();
      await this.cartService.clearCart(req.user.userId);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };
}
