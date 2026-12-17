import { DataTypes, Model, type Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export type OrderStatus =
  | 'ORDER_CONFIRMED'
  | 'LAB_QA_VERIFIED'
  | 'DISPATCHED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type DispatchTier =
  | 'CARBON_NEUTRAL_GROUND'
  | 'EXPRESS_PRIORITY_AIR'
  | 'OVERNIGHT_RED_LINE';

export interface ShippingAddress {
  recipientName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  facilityType: 'RESIDENCE' | 'TRAINING_FACILITY';
}

export interface OrderAttributes {
  id: string;
  orderNumber: string;
  userId: string;
  idempotencyKey: string;
  status: OrderStatus;
  dispatchTier: DispatchTier;
  shippingCostCents: number;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  shippingAddress: ShippingAddress;
  coldChainSmsOptIn: boolean;
  batchLotNumber: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type OrderCreationAttributes = Optional<
  OrderAttributes,
  'id' | 'status' | 'coldChainSmsOptIn' | 'createdAt' | 'updatedAt'
>;

export class Order extends Model<OrderAttributes, OrderCreationAttributes> implements OrderAttributes {
  declare id: string;
  declare orderNumber: string;
  declare userId: string;
  declare idempotencyKey: string;
  declare status: OrderStatus;
  declare dispatchTier: DispatchTier;
  declare shippingCostCents: number;
  declare subtotalCents: number;
  declare discountCents: number;
  declare totalCents: number;
  declare shippingAddress: ShippingAddress;
  declare coldChainSmsOptIn: boolean;
  declare batchLotNumber: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Order.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderNumber: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true,
      field: 'order_number',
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
    status: {
      type: DataTypes.ENUM(
        'ORDER_CONFIRMED',
        'LAB_QA_VERIFIED',
        'DISPATCHED',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'CANCELLED'
      ),
      allowNull: false,
      defaultValue: 'ORDER_CONFIRMED',
    },
    dispatchTier: {
      type: DataTypes.ENUM('CARBON_NEUTRAL_GROUND', 'EXPRESS_PRIORITY_AIR', 'OVERNIGHT_RED_LINE'),
      allowNull: false,
      field: 'dispatch_tier',
    },
    shippingCostCents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'shipping_cost_cents',
    },
    subtotalCents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'subtotal_cents',
    },
    discountCents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'discount_cents',
    },
    totalCents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'total_cents',
    },
    shippingAddress: {
      type: DataTypes.JSONB,
      allowNull: false,
      field: 'shipping_address',
    },
    coldChainSmsOptIn: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'cold_chain_sms_opt_in',
    },
    batchLotNumber: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'batch_lot_number',
    },
  },
  {
    sequelize,
    tableName: 'orders',
    indexes: [
      { unique: true, fields: ['order_number'], name: 'idx_orders_number' },
      { unique: true, fields: ['idempotency_key'], name: 'idx_orders_idempotency' },
      { fields: ['user_id', 'created_at'], name: 'idx_orders_user_created' },
    ],
  }
);
