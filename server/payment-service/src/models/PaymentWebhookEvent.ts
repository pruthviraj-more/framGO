import { DataTypes, Model, type Optional } from 'sequelize';
import { sequelize } from '../config/database.js';
import type { PaymentProvider } from './PaymentTransaction.js';

export interface PaymentWebhookEventAttributes {
  id: string;
  eventId: string;
  provider: PaymentProvider;
  eventType: string;
  payloadJson: string;
  processedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export type PaymentWebhookEventCreationAttributes = Optional<
  PaymentWebhookEventAttributes,
  'id' | 'createdAt' | 'updatedAt'
>;

export class PaymentWebhookEvent
  extends Model<PaymentWebhookEventAttributes, PaymentWebhookEventCreationAttributes>
  implements PaymentWebhookEventAttributes
{
  declare id: string;
  declare eventId: string;
  declare provider: PaymentProvider;
  declare eventType: string;
  declare payloadJson: string;
  declare processedAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

PaymentWebhookEvent.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    eventId: {
      type: DataTypes.STRING(128),
      allowNull: false,
      unique: true,
      field: 'event_id',
    },
    provider: {
      type: DataTypes.ENUM('STRIPE_CARD', 'KLARNA_INSTALLMENTS', 'BANK_WIRE_UPI'),
      allowNull: false,
    },
    eventType: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: 'event_type',
    },
    payloadJson: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'payload_json',
    },
    processedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'processed_at',
    },
  },
  {
    sequelize,
    tableName: 'payment_webhook_events',
    indexes: [{ unique: true, fields: ['event_id'], name: 'idx_webhook_event_id' }],
  }
);
