import { DataTypes, Model, type Optional } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Cart } from './Cart.js';

export interface CartItemAttributes {
  id: string;
  cartId: string;
  sku: string;
  productName: string;
  unitPriceCents: number;
  quantity: number;
  isSubscription: boolean;
  refillCadenceDays: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CartItemCreationAttributes = Optional<
  CartItemAttributes,
  'id' | 'isSubscription' | 'refillCadenceDays' | 'createdAt' | 'updatedAt'
>;

export class CartItem
  extends Model<CartItemAttributes, CartItemCreationAttributes>
  implements CartItemAttributes
{
  declare id: string;
  declare cartId: string;
  declare sku: string;
  declare productName: string;
  declare unitPriceCents: number;
  declare quantity: number;
  declare isSubscription: boolean;
  declare refillCadenceDays: number | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CartItem.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    cartId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'cart_id',
      references: { model: Cart, key: 'id' },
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
      defaultValue: 1,
    },
    isSubscription: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_subscription',
    },
    refillCadenceDays: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
      field: 'refill_cadence_days',
    },
  },
  {
    sequelize,
    tableName: 'cart_items',
    indexes: [
      { fields: ['cart_id'], name: 'idx_cart_items_cart_id' },
      { unique: true, fields: ['cart_id', 'sku'], name: 'idx_cart_items_cart_sku' },
    ],
  }
);

Cart.hasMany(CartItem, { foreignKey: 'cartId', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cartId', as: 'cart' });
