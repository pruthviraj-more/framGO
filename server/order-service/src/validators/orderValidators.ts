import { z } from 'zod';

export const createOrderSchema = z.object({
  idempotencyKey: z.string().trim().min(8).max(128),
  dispatchTier: z.enum(['CARBON_NEUTRAL_GROUND', 'EXPRESS_PRIORITY_AIR', 'OVERNIGHT_RED_LINE']),
  discountCents: z.number().int().min(0).default(0),
  coldChainSmsOptIn: z.boolean().default(false),
  shippingAddress: z.object({
    recipientName: z.string().trim().min(2).max(120),
    line1: z.string().trim().min(3).max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    postalCode: z.string().trim().min(3).max(20),
    country: z.string().trim().min(2).max(64),
    facilityType: z.enum(['RESIDENCE', 'TRAINING_FACILITY']).default('RESIDENCE'),
  }),
  items: z
    .array(
      z.object({
        sku: z.string().trim().min(2).max(64),
        productName: z.string().trim().min(2).max(200),
        unitPriceCents: z.number().int().min(1),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1, 'Order must contain at least one item'),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'ORDER_CONFIRMED',
    'LAB_QA_VERIFIED',
    'DISPATCHED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
  ]),
});

export const createSubscriptionSchema = z.object({
  sku: z.string().trim().min(2).max(64),
  productName: z.string().trim().min(2).max(200),
  unitPriceCents: z.number().int().min(1),
  cadenceDays: z.union([z.literal(30), z.literal(60), z.literal(90)]),
});

export const updateSubscriptionSchema = z.object({
  cadenceDays: z.union([z.literal(30), z.literal(60), z.literal(90)]).optional(),
  status: z.enum(['ACTIVE', 'PAUSED', 'CANCELLED']).optional(),
  skipCycle: z.boolean().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
