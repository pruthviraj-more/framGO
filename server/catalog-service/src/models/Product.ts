import { DataTypes, Model, type Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export type ProductCategory = 'GYM_WEAR' | 'SUPPLEMENTS' | 'EQUIPMENT' | 'ACCESSORIES';
export type TrainingDiscipline = 'CROSSFIT' | 'POWERLIFTING' | 'RUNNING' | 'HYROX' | 'ALL';

export interface ProductAttributes {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  discipline: TrainingDiscipline;
  formFactor: string;
  description: string;
  purityRating: number;
  batchNumber: string;
  coaUrl: string | null;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ProductCreationAttributes = Optional<
  ProductAttributes,
  'id' | 'purityRating' | 'coaUrl' | 'isActive' | 'createdAt' | 'updatedAt'
>;

export class Product
  extends Model<ProductAttributes, ProductCreationAttributes>
  implements ProductAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare category: ProductCategory;
  declare discipline: TrainingDiscipline;
  declare formFactor: string;
  declare description: string;
  declare purityRating: number;
  declare batchNumber: string;
  declare coaUrl: string | null;
  declare isActive: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Product.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING(160),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('GYM_WEAR', 'SUPPLEMENTS', 'EQUIPMENT', 'ACCESSORIES'),
      allowNull: false,
    },
    discipline: {
      type: DataTypes.ENUM('CROSSFIT', 'POWERLIFTING', 'RUNNING', 'HYROX', 'ALL'),
      allowNull: false,
      defaultValue: 'ALL',
    },
    formFactor: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: 'form_factor',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    purityRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      defaultValue: 5.0,
      field: 'purity_rating',
    },
    batchNumber: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'batch_number',
    },
    coaUrl: {
      type: DataTypes.STRING(512),
      allowNull: true,
      field: 'coa_url',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    sequelize,
    tableName: 'products',
    indexes: [
      { unique: true, fields: ['slug'], name: 'idx_products_slug' },
      { fields: ['category', 'discipline'], name: 'idx_products_category_discipline' },
      { fields: ['is_active'], name: 'idx_products_is_active' },
    ],
  }
);
