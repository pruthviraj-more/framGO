import { DataTypes, Model, type Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export type PaymentProvider = 'STRIPE_CARD' | 'KLARNA_INSTALLMENTS' | 'BANK_WIRE_UPI';
export type PaymentStatus = 'PENDING' | 'AUTHORIZED' | 'CAPTURED' | 'FAILED' | 'REFUNDED';

export interface PaymentTransactionAttributes {
  id: string;
  orderId: string;
  userId: string;
  idempotencyKey: string;
  provider: PaymentProvider;
  amountCents: number;
  currency: string;
  status: PaymentStatus;
  paymentTokenId: string;
  providerTransactionId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type PaymentTransactionCreationAttributes = Optional<
  PaymentTransactionAttributes,
  'id' | 'status' | 'createdAt' | 'updatedAt'
>;

export class PaymentTransaction
  extends Model<PaymentTransactionAttributes, PaymentTransactionCreationAttributes>
  implements PaymentTransactionAttributes
{
  declare id: string;
  declare orderId: string;
  declare userId: string;
  declare idempotencyKey: string;
  declare provider: PaymentProvider;
  declare amountCents: number;
  declare currency: string;
  declare status: PaymentStatus;
  declare paymentTokenId: string;
  declare providerTransactionId: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

PaymentTransaction.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'order_id',
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    idempotencyKey: {
      type: DataTypes.STRING(128),
      allowNull: false,
      unique: true,
      field: 'idempotency_key',
    },
    provider: {
      type: DataTypes.ENUM('STRIPE_CARD', 'KLARNA_INSTALLMENTS', 'BANK_WIRE_UPI'),
      allowNull: false,
    },
    amountCents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'amount_cents',
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'USD',
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },
    paymentTokenId: {
      type: DataTypes.STRING(128),
      allowNull: false,
      field: 'payment_token_id',
    },
    providerTransactionId: {
      type: DataTypes.STRING(128),
      allowNull: false,
      unique: true,
      field: 'provider_transaction_id',
    },
  },
  {
    sequelize,
    tableName: 'payment_transactions',
    indexes: [
      { unique: true, fields: ['idempotency_key'], name: 'idx_payments_idempotency' },
      { fields: ['order_id'], name: 'idx_payments_order_id' },
      { fields: ['user_id'], name: 'idx_payments_user_id' },
    ],
  }
);
