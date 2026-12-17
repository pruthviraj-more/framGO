import { DataTypes, Model, type Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface CartAttributes {
  id: string;
  userId: string;
  promoCode: string | null;
  discountPercent: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CartCreationAttributes = Optional<
  CartAttributes,
  'id' | 'promoCode' | 'discountPercent' | 'createdAt' | 'updatedAt'
>;

export class Cart extends Model<CartAttributes, CartCreationAttributes> implements CartAttributes {
  declare id: string;
  declare userId: string;
  declare promoCode: string | null;
  declare discountPercent: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Cart.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'user_id',
    },
    promoCode: {
      type: DataTypes.STRING(40),
      allowNull: true,
      defaultValue: null,
      field: 'promo_code',
    },
    discountPercent: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'discount_percent',
    },
  },
  {
    sequelize,
    tableName: 'carts',
    indexes: [{ unique: true, fields: ['user_id'], name: 'idx_carts_user_id' }],
  }
);
