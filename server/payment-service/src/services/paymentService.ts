import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';
import type { IPaymentRepository } from '../repositories/paymentRepository.js';
import type {
  PaymentStatus,
  PaymentTransactionAttributes,
} from '../models/PaymentTransaction.js';
import type {
  CreatePaymentIntentInput,
  WebhookPayloadInput,
} from '../validators/paymentValidators.js';
import { AuthenticationError, AuthorizationError, ConflictError, NotFoundError } from '../utils/errors.js';

export class PaymentService {
  private readonly repo: IPaymentRepository;

  constructor(repo: IPaymentRepository) {
    this.repo = repo;
  }

  async createIntent(
    userId: string,
    input: CreatePaymentIntentInput
  ): Promise<PaymentTransactionAttributes> {
    const existing = await this.repo.findByIdempotencyKey(input.idempotencyKey);
    if (existing) {
      if (existing.userId !== userId) {
        throw new AuthorizationError('Idempotency key belongs to another account');
      }
      return existing;
    }

    const providerTransactionId = `ptx_${randomUUID().replace(/-/g, '')}`;
    return this.repo.createTransaction({
      orderId: input.orderId,
      userId,
      idempotencyKey: input.idempotencyKey,
      provider: input.provider,
      amountCents: input.amountCents,
      currency: input.currency,
      status: 'AUTHORIZED',
      paymentTokenId: input.paymentTokenId,
      providerTransactionId,
    });
  }

  async capturePayment(
    userId: string,
    paymentId: string,
    isAdmin: boolean
  ): Promise<PaymentTransactionAttributes> {
    const tx = await this.repo.findById(paymentId);
    if (!tx) {
      throw new NotFoundError('Payment transaction not found');
    }
    if (!isAdmin && tx.userId !== userId) {
      throw new AuthorizationError('You do not have permission to capture this payment');
    }
    if (tx.status !== 'AUTHORIZED' && tx.status !== 'PENDING') {
      throw new ConflictError(`Cannot capture payment in '${tx.status}' status`);
    }

    const updated = await this.repo.updateStatus(paymentId, 'CAPTURED');
    if (!updated) {
      throw new NotFoundError('Payment transaction not found');
    }
    return updated;
  }

  async refundPayment(paymentId: string): Promise<PaymentTransactionAttributes> {
    const tx = await this.repo.findById(paymentId);
    if (!tx) {
      throw new NotFoundError('Payment transaction not found');
    }
    if (tx.status !== 'CAPTURED') {
      throw new ConflictError(`Cannot refund payment in '${tx.status}' status`);
    }

    const updated = await this.repo.updateStatus(paymentId, 'REFUNDED');
    if (!updated) {
      throw new NotFoundError('Payment transaction not found');
    }
    return updated;
  }

  verifyWebhookSignature(rawPayload: string, signatureHeader: string): void {
    const expected = createHmac('sha256', env.PAYMENT_WEBHOOK_SECRET)
      .update(rawPayload)
      .digest('hex');

    const expectedBuf = Buffer.from(expected, 'utf8');
    const actualBuf = Buffer.from(signatureHeader.trim(), 'utf8');

    if (expectedBuf.length !== actualBuf.length || !timingSafeEqual(expectedBuf, actualBuf)) {
      throw new AuthenticationError('Invalid webhook signature');
    }
  }

  async handleWebhook(
    rawPayload: string,
    signatureHeader: string,
    payload: WebhookPayloadInput
  ): Promise<{ deduplicated: boolean; status: PaymentStatus | null }> {
    this.verifyWebhookSignature(rawPayload, signatureHeader);

    const alreadyProcessed = await this.repo.findWebhookEventByEventId(payload.eventId);
    if (alreadyProcessed) {
      return { deduplicated: true, status: null };
    }

    const tx = await this.repo.findByProviderTransactionId(payload.providerTransactionId);
    if (!tx) {
      throw new NotFoundError(`Transaction '${payload.providerTransactionId}' not found`);
    }

    const statusMap: Record<WebhookPayloadInput['eventType'], PaymentStatus> = {
      'payment.captured': 'CAPTURED',
      'payment.failed': 'FAILED',
      'payment.refunded': 'REFUNDED',
    };
    const nextStatus = statusMap[payload.eventType];

    await this.repo.updateStatus(tx.id, nextStatus);
    await this.repo.recordWebhookEvent({
      eventId: payload.eventId,
      provider: payload.provider,
      eventType: payload.eventType,
      payloadJson: rawPayload,
      processedAt: new Date(),
    });

    return { deduplicated: false, status: nextStatus };
  }
}
