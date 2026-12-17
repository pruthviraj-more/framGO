import { DataTypes, Model, type Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface PromoCodeAttributes {
  id: string;
  code: string;
  discountPercent: number;
  minSubtotalCents: number;
  isActive: boolean;
  expiresAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type PromoCodeCreationAttributes = Optional<
  PromoCodeAttributes,
  'id' | 'minSubtotalCents' | 'isActive' | 'expiresAt' | 'createdAt' | 'updatedAt'
>;

export class PromoCode
  extends Model<PromoCodeAttributes, PromoCodeCreationAttributes>
  implements PromoCodeAttributes
{
  declare id: string;
  declare code: string;
  declare discountPercent: number;
  declare minSubtotalCents: number;
  declare isActive: boolean;
  declare expiresAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

PromoCode.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    code: {
      type: DataTypes.STRING(40),
      allowNull: false,
      unique: true,
    },
    discountPercent: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'discount_percent',
    },
    minSubtotalCents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'min_subtotal_cents',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'expires_at',
    },
  },
  {
    sequelize,
    tableName: 'promo_codes',
    indexes: [{ unique: true, fields: ['code'], name: 'idx_promo_codes_code' }],
  }
);
