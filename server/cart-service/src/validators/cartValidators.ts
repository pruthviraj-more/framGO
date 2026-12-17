import { z } from 'zod';

export const addCartItemSchema = z.object({
  sku: z.string().trim().min(2).max(64),
  productName: z.string().trim().min(2).max(200),
  unitPriceCents: z.number().int().min(1),
  quantity: z.number().int().min(1).max(99).default(1),
  isSubscription: z.boolean().default(false),
  refillCadenceDays: z
    .union([z.literal(30), z.literal(60), z.literal(90)])
    .nullable()
    .default(null),
});

export const updateItemQuantitySchema = z.object({
  quantity: z.number().int().min(1).max(99),
});

export const applyPromoSchema = z.object({
  code: z.string().trim().min(2).max(40),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateItemQuantityInput = z.infer<typeof updateItemQuantitySchema>;
export type ApplyPromoInput = z.infer<typeof applyPromoSchema>;
