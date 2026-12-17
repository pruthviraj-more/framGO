import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { CatalogService } from '../services/catalogService.js';
import {
  createProductSchema,
  listProductsQuerySchema,
  stockMutationSchema,
} from '../validators/catalogValidators.js';
import { ValidationError } from '../utils/errors.js';

function parseOrThrow<T>(schema: z.ZodSchema<T>, data: Request['body'] | Request['query']): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details: Record<string, string[]> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'input';
      if (!details[key]) {
        details[key] = [];
      }
      details[key].push(issue.message);
    }
    throw new ValidationError('Request validation failed', details);
  }
  return result.data;
}

export class CatalogController {
  private readonly catalogService: CatalogService;

  constructor(catalogService: CatalogService) {
    this.catalogService = catalogService;
  }

  listProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = parseOrThrow(listProductsQuerySchema, req.query);
      const result = await this.catalogService.listProducts(query);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  getBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const slug = req.params['slug'];
      if (!slug || slug.trim().length === 0) {
        throw new ValidationError('Product slug is required');
      }
      const product = await this.catalogService.getProductBySlug(slug);
      res.status(200).json({ product });
    } catch (err) {
      next(err);
    }
  };

  createProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = parseOrThrow(createProductSchema, req.body);
      const product = await this.catalogService.createProduct(payload);
      res.status(201).json({ product });
    } catch (err) {
      next(err);
    }
  };

  reserveStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = parseOrThrow(stockMutationSchema, req.body);
      const variant = await this.catalogService.reserveStock(payload.sku, payload.quantity);
      res.status(200).json({ variant });
    } catch (err) {
      next(err);
    }
  };

  releaseStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = parseOrThrow(stockMutationSchema, req.body);
      const variant = await this.catalogService.releaseStock(payload.sku, payload.quantity);
      res.status(200).json({ variant });
    } catch (err) {
      next(err);
    }
  };
}
