import { z } from 'zod';

export const createPaymentIntentSchema = z.object({
  orderId: z.string().uuid('Valid orderId UUID is required'),
  idempotencyKey: z.string().trim().min(8).max(128),
  provider: z.enum(['STRIPE_CARD', 'KLARNA_INSTALLMENTS', 'BANK_WIRE_UPI']),
  amountCents: z.number().int().min(50, 'Minimum charge is 50 cents'),
  currency: z.string().trim().length(3).toUpperCase().default('USD'),
  paymentTokenId: z
    .string()
    .trim()
    .min(6, 'Tokenized payment method ID is required')
    .max(128),
});

export const webhookPayloadSchema = z.object({
  eventId: z.string().trim().min(4).max(128),
  provider: z.enum(['STRIPE_CARD', 'KLARNA_INSTALLMENTS', 'BANK_WIRE_UPI']),
  eventType: z.enum(['payment.captured', 'payment.failed', 'payment.refunded']),
  providerTransactionId: z.string().trim().min(4).max(128),
});

export type CreatePaymentIntentInput = z.infer<typeof createPaymentIntentSchema>;
export type WebhookPayloadInput = z.infer<typeof webhookPayloadSchema>;
