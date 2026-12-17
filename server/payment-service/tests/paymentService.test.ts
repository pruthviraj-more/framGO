import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';

process.env.JWT_ACCESS_SECRET = 'test-access-secret-minimum-32-characters-long';
process.env.PAYMENT_WEBHOOK_SECRET = 'test-webhook-secret-minimum-32-characters-long';

import { PaymentService } from '../src/services/paymentService.js';
import type { IPaymentRepository } from '../src/repositories/paymentRepository.js';
import type {
  PaymentStatus,
  PaymentTransactionAttributes,
  PaymentTransactionCreationAttributes,
} from '../src/models/PaymentTransaction.js';
import type {
  PaymentWebhookEventAttributes,
  PaymentWebhookEventCreationAttributes,
} from '../src/models/PaymentWebhookEvent.js';
import { AuthenticationError, ConflictError } from '../src/utils/errors.js';

class InMemoryPaymentRepo implements IPaymentRepository {
  private txs: PaymentTransactionAttributes[] = [];
  private events: PaymentWebhookEventAttributes[] = [];

  async findByIdempotencyKey(key: string): Promise<PaymentTransactionAttributes | null> {
    return this.txs.find((t) => t.idempotencyKey === key) ?? null;
  }

  async findById(id: string): Promise<PaymentTransactionAttributes | null> {
    return this.txs.find((t) => t.id === id) ?? null;
  }

  async findByProviderTransactionId(
    providerTxId: string
  ): Promise<PaymentTransactionAttributes | null> {
    return this.txs.find((t) => t.providerTransactionId === providerTxId) ?? null;
  }

  async createTransaction(
    data: PaymentTransactionCreationAttributes
  ): Promise<PaymentTransactionAttributes> {
    const tx: PaymentTransactionAttributes = {
      id: `pay-${this.txs.length + 1}`,
      orderId: data.orderId,
      userId: data.userId,
      idempotencyKey: data.idempotencyKey,
      provider: data.provider,
      amountCents: data.amountCents,
      currency: data.currency,
      status: data.status ?? 'PENDING',
      paymentTokenId: data.paymentTokenId,
      providerTransactionId: data.providerTransactionId,
    };
    this.txs.push(tx);
    return tx;
  }

  async updateStatus(
    id: string,
    status: PaymentStatus
  ): Promise<PaymentTransactionAttributes | null> {
    const tx = this.txs.find((t) => t.id === id);
    if (!tx) return null;
    tx.status = status;
    return tx;
  }

  async findWebhookEventByEventId(
    eventId: string
  ): Promise<PaymentWebhookEventAttributes | null> {
    return this.events.find((e) => e.eventId === eventId) ?? null;
  }

  async recordWebhookEvent(
    data: PaymentWebhookEventCreationAttributes
  ): Promise<PaymentWebhookEventAttributes> {
    const ev: PaymentWebhookEventAttributes = {
      id: `ev-${this.events.length + 1}`,
      ...data,
    };
    this.events.push(ev);
    return ev;
  }
}

describe('PaymentService', () => {
  it('creates idempotent payment intent and captures it', async () => {
    const service = new PaymentService(new InMemoryPaymentRepo());
    const input = {
      orderId: '550e8400-e29b-41d4-a716-446655440000',
      idempotencyKey: 'pay-idem-12345678',
      provider: 'STRIPE_CARD' as const,
      amountCents: 13303,
      currency: 'USD',
      paymentTokenId: 'pm_tok_visa_4242',
    };

    const p1 = await service.createIntent('user-1', input);
    const p2 = await service.createIntent('user-1', input);
    assert.equal(p1.id, p2.id);
    assert.equal(p1.status, 'AUTHORIZED');

    const captured = await service.capturePayment('user-1', p1.id, false);
    assert.equal(captured.status, 'CAPTURED');

    await assert.rejects(() => service.capturePayment('user-1', p1.id, false), ConflictError);
  });

  it('verifies HMAC-SHA256 webhook signature and deduplicates replay events', async () => {
    const service = new PaymentService(new InMemoryPaymentRepo());
    const tx = await service.createIntent('user-1', {
      orderId: '550e8400-e29b-41d4-a716-446655440001',
      idempotencyKey: 'pay-idem-87654321',
      provider: 'STRIPE_CARD',
      amountCents: 9200,
      currency: 'USD',
      paymentTokenId: 'pm_tok_mastercard_4444',
    });

    const payloadObj = {
      eventId: 'evt_12345',
      provider: 'STRIPE_CARD' as const,
      eventType: 'payment.captured' as const,
      providerTransactionId: tx.providerTransactionId,
    };
    const raw = JSON.stringify(payloadObj);
    const sig = createHmac('sha256', process.env.PAYMENT_WEBHOOK_SECRET as string)
      .update(raw)
      .digest('hex');

    await assert.rejects(
      () => service.handleWebhook(raw, 'bad-signature', payloadObj),
      AuthenticationError
    );

    const first = await service.handleWebhook(raw, sig, payloadObj);
    assert.equal(first.deduplicated, false);
    assert.equal(first.status, 'CAPTURED');

    const replay = await service.handleWebhook(raw, sig, payloadObj);
    assert.equal(replay.deduplicated, true);
  });
});
