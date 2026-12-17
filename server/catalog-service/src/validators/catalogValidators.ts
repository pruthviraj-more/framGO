import { z } from 'zod';

export const listProductsQuerySchema = z.object({
  category: z.enum(['GYM_WEAR', 'SUPPLEMENTS', 'EQUIPMENT', 'ACCESSORIES']).optional(),
  discipline: z.enum(['CROSSFIT', 'POWERLIFTING', 'RUNNING', 'HYROX', 'ALL']).optional(),
  inStock: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  search: z.string().trim().max(100).optional(),
  sort: z
    .enum(['featured', 'newest', 'price_asc', 'price_desc', 'purity_desc'])
    .default('featured'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
});

export const createProductSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  name: z.string().trim().min(2).max(200),
  category: z.enum(['GYM_WEAR', 'SUPPLEMENTS', 'EQUIPMENT', 'ACCESSORIES']),
  discipline: z.enum(['CROSSFIT', 'POWERLIFTING', 'RUNNING', 'HYROX', 'ALL']).default('ALL'),
  formFactor: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(5000),
  purityRating: z.number().min(0).max(5).default(5.0),
  batchNumber: z.string().trim().min(2).max(64),
  coaUrl: z.string().url().max(512).nullable().optional(),
  variants: z
    .array(
      z.object({
        sku: z.string().trim().min(2).max(64),
        flavorOrColor: z.string().trim().min(1).max(100),
        sizeWeight: z.string().trim().min(1).max(80),
        priceCents: z.number().int().min(1),
        subscriptionPriceCents: z.number().int().min(1).nullable().optional(),
        stockQuantity: z.number().int().min(0),
      })
    )
    .min(1, 'At least one variant is required'),
});

export const stockMutationSchema = z.object({
  sku: z.string().trim().min(2).max(64),
  quantity: z.number().int().min(1).max(1000),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type StockMutationInput = z.infer<typeof stockMutationSchema>;
