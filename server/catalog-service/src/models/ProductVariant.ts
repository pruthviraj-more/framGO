import { DataTypes, Model, type Optional } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Product } from './Product.js';

export interface ProductVariantAttributes {
  id: string;
  productId: string;
  sku: string;
  flavorOrColor: string;
  sizeWeight: string;
  priceCents: number;
  subscriptionPriceCents: number | null;
  stockQuantity: number;
  reservedQuantity: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ProductVariantCreationAttributes = Optional<
  ProductVariantAttributes,
  'id' | 'subscriptionPriceCents' | 'reservedQuantity' | 'createdAt' | 'updatedAt'
>;

export class ProductVariant
  extends Model<ProductVariantAttributes, ProductVariantCreationAttributes>
  implements ProductVariantAttributes
{
  declare id: string;
  declare productId: string;
  declare sku: string;
  declare flavorOrColor: string;
  declare sizeWeight: string;
  declare priceCents: number;
  declare subscriptionPriceCents: number | null;
  declare stockQuantity: number;
  declare reservedQuantity: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ProductVariant.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'product_id',
      references: { model: Product, key: 'id' },
      onDelete: 'CASCADE',
    },
    sku: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
    },
    flavorOrColor: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'flavor_or_color',
    },
    sizeWeight: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: 'size_weight',
    },
    priceCents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'price_cents',
    },
    subscriptionPriceCents: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'subscription_price_cents',
    },
    stockQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'stock_quantity',
    },
    reservedQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'reserved_quantity',
    },
  },
  {
    sequelize,
    tableName: 'product_variants',
    indexes: [
      { unique: true, fields: ['sku'], name: 'idx_variants_sku' },
      { fields: ['product_id'], name: 'idx_variants_product_id' },
    ],
  }
);

Product.hasMany(ProductVariant, { foreignKey: 'productId', as: 'variants' });
ProductVariant.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
