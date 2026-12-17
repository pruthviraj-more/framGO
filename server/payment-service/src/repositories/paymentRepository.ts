import {
  PaymentTransaction,
  type PaymentStatus,
  type PaymentTransactionAttributes,
  type PaymentTransactionCreationAttributes,
} from '../models/PaymentTransaction.js';
import {
  PaymentWebhookEvent,
  type PaymentWebhookEventAttributes,
  type PaymentWebhookEventCreationAttributes,
} from '../models/PaymentWebhookEvent.js';

export interface IPaymentRepository {
  findByIdempotencyKey(key: string): Promise<PaymentTransactionAttributes | null>;
  findById(id: string): Promise<PaymentTransactionAttributes | null>;
  findByProviderTransactionId(providerTxId: string): Promise<PaymentTransactionAttributes | null>;
  createTransaction(
    data: PaymentTransactionCreationAttributes
  ): Promise<PaymentTransactionAttributes>;
  updateStatus(id: string, status: PaymentStatus): Promise<PaymentTransactionAttributes | null>;
  findWebhookEventByEventId(eventId: string): Promise<PaymentWebhookEventAttributes | null>;
  recordWebhookEvent(
    data: PaymentWebhookEventCreationAttributes
  ): Promise<PaymentWebhookEventAttributes>;
}

export class SequelizePaymentRepository implements IPaymentRepository {
  async findByIdempotencyKey(key: string): Promise<PaymentTransactionAttributes | null> {
    const record = await PaymentTransaction.findOne({ where: { idempotencyKey: key } });
    return record ? record.get({ plain: true }) : null;
  }

  async findById(id: string): Promise<PaymentTransactionAttributes | null> {
    const record = await PaymentTransaction.findByPk(id);
    return record ? record.get({ plain: true }) : null;
  }

  async findByProviderTransactionId(
    providerTxId: string
  ): Promise<PaymentTransactionAttributes | null> {
    const record = await PaymentTransaction.findOne({
      where: { providerTransactionId: providerTxId },
    });
    return record ? record.get({ plain: true }) : null;
  }

  async createTransaction(
    data: PaymentTransactionCreationAttributes
  ): Promise<PaymentTransactionAttributes> {
    const created = await PaymentTransaction.create(data);
    return created.get({ plain: true });
  }

  async updateStatus(
    id: string,
    status: PaymentStatus
  ): Promise<PaymentTransactionAttributes | null> {
    await PaymentTransaction.update({ status }, { where: { id } });
    return this.findById(id);
  }

  async findWebhookEventByEventId(
    eventId: string
  ): Promise<PaymentWebhookEventAttributes | null> {
    const record = await PaymentWebhookEvent.findOne({ where: { eventId } });
    return record ? record.get({ plain: true }) : null;
  }

  async recordWebhookEvent(
    data: PaymentWebhookEventCreationAttributes
  ): Promise<PaymentWebhookEventAttributes> {
    const created = await PaymentWebhookEvent.create(data);
    return created.get({ plain: true });
  }
}
