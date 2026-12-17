import { DataTypes, Model, type Optional } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Order } from './Order.js';

export interface OrderItemAttributes {
  id: string;
  orderId: string;
  sku: string;
  productName: string;
  unitPriceCents: number;
  quantity: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type OrderItemCreationAttributes = Optional<
  OrderItemAttributes,
  'id' | 'createdAt' | 'updatedAt'
>;

export class OrderItem
  extends Model<OrderItemAttributes, OrderItemCreationAttributes>
  implements OrderItemAttributes
{
  declare id: string;
  declare orderId: string;
  declare sku: string;
  declare productName: string;
  declare unitPriceCents: number;
  declare quantity: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

OrderItem.init(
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
      references: { model: Order, key: 'id' },
      onDelete: 'CASCADE',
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
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'order_items',
    indexes: [{ fields: ['order_id'], name: 'idx_order_items_order_id' }],
  }
);

Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
