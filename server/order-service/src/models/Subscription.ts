import { DataTypes, Model, type Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export type SubscriptionStatus = 'ACTIVE' | 'PAUSED' | 'CANCELLED';

export interface SubscriptionAttributes {
  id: string;
  userId: string;
  sku: string;
  productName: string;
  unitPriceCents: number;
  cadenceDays: 30 | 60 | 90;
  status: SubscriptionStatus;
  nextDispatchAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export type SubscriptionCreationAttributes = Optional<
  SubscriptionAttributes,
  'id' | 'status' | 'createdAt' | 'updatedAt'
>;

export class Subscription
  extends Model<SubscriptionAttributes, SubscriptionCreationAttributes>
  implements SubscriptionAttributes
{
  declare id: string;
  declare userId: string;
  declare sku: string;
  declare productName: string;
  declare unitPriceCents: number;
  declare cadenceDays: 30 | 60 | 90;
  declare status: SubscriptionStatus;
  declare nextDispatchAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Subscription.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    sku: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    productName: {
      type: DataTypes.STRING(200),
      allowNull: false,
      field: 'product_name',
    },
    unitPriceCents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'unit_price_cents',
    },
    cadenceDays: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'cadence_days',
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'PAUSED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'ACTIVE',
    },
    nextDispatchAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'next_dispatch_at',
    },
  },
  {
    sequelize,
    tableName: 'subscriptions',
    indexes: [{ fields: ['user_id', 'status'], name: 'idx_subscriptions_user_status' }],
  }
);
