import { Op, type OrderItem, type WhereOptions } from 'sequelize';
import { sequelize } from '../config/database.js';
import {
  Product,
  type ProductAttributes,
  type ProductCategory,
  type ProductCreationAttributes,
  type TrainingDiscipline,
} from '../models/Product.js';
import {
  ProductVariant,
  type ProductVariantAttributes,
  type ProductVariantCreationAttributes,
} from '../models/ProductVariant.js';
import { ConflictError, NotFoundError } from '../utils/errors.js';

export interface ProductWithVariants extends ProductAttributes {
  variants: ProductVariantAttributes[];
}

export interface ProductFilterQuery {
  category?: ProductCategory;
  discipline?: TrainingDiscipline;
  inStock?: boolean;
  search?: string;
  sort: 'featured' | 'newest' | 'price_asc' | 'price_desc' | 'purity_desc';
  page: number;
  limit: number;
}

export interface PaginatedProducts {
  items: ProductWithVariants[];
  total: number;
  page: number;
  limit: number;
}

export interface ICatalogRepository {
  findMany(query: ProductFilterQuery): Promise<PaginatedProducts>;
  findBySlug(slug: string): Promise<ProductWithVariants | null>;
  findById(id: string): Promise<ProductWithVariants | null>;
  createProductWithVariants(
    product: ProductCreationAttributes,
    variants: Omit<ProductVariantCreationAttributes, 'productId'>[]
  ): Promise<ProductWithVariants>;
  reserveStock(sku: string, quantity: number): Promise<ProductVariantAttributes>;
  releaseStock(sku: string, quantity: number): Promise<ProductVariantAttributes>;
}

export class SequelizeCatalogRepository implements ICatalogRepository {
  async findMany(query: ProductFilterQuery): Promise<PaginatedProducts> {
    const where: WhereOptions<ProductAttributes> = { isActive: true };
    if (query.category) {
      where.category = query.category;
    }
    if (query.discipline) {
      where.discipline = query.discipline;
    }
    if (query.search) {
      where.name = { [Op.iLike]: `%${query.search}%` };
    }

    const variantWhere: WhereOptions<ProductVariantAttributes> = {};
    if (query.inStock) {
      variantWhere.stockQuantity = { [Op.gt]: 0 };
    }

    const orderMap: Record<ProductFilterQuery['sort'], OrderItem[]> = {
      featured: [['createdAt', 'DESC']],
      newest: [['createdAt', 'DESC']],
      purity_desc: [['purityRating', 'DESC']],
      price_asc: [[{ model: ProductVariant, as: 'variants' }, 'priceCents', 'ASC']],
      price_desc: [[{ model: ProductVariant, as: 'variants' }, 'priceCents', 'DESC']],
    };

    const offset = (query.page - 1) * query.limit;
    const { rows, count } = await Product.findAndCountAll({
      where,
      include: [
        {
          model: ProductVariant,
          as: 'variants',
          where: Object.keys(variantWhere).length > 0 ? variantWhere : undefined,
          required: query.inStock === true,
        },
      ],
      order: orderMap[query.sort],
      limit: query.limit,
      offset,
      distinct: true,
    });

    const items = rows.map((row) => row.get({ plain: true }) as ProductWithVariants);
    return {
      items,
      total: count,
      page: query.page,
      limit: query.limit,
    };
  }

  async findBySlug(slug: string): Promise<ProductWithVariants | null> {
    const product = await Product.findOne({
      where: { slug, isActive: true },
      include: [{ model: ProductVariant, as: 'variants' }],
    });
    return product ? (product.get({ plain: true }) as ProductWithVariants) : null;
  }

  async findById(id: string): Promise<ProductWithVariants | null> {
    const product = await Product.findByPk(id, {
      include: [{ model: ProductVariant, as: 'variants' }],
    });
    return product ? (product.get({ plain: true }) as ProductWithVariants) : null;
  }

  async createProductWithVariants(
    productData: ProductCreationAttributes,
    variantsData: Omit<ProductVariantCreationAttributes, 'productId'>[]
  ): Promise<ProductWithVariants> {
    return sequelize.transaction(async (tx) => {
      const product = await Product.create(productData, { transaction: tx });
      const createdVariants: ProductVariantAttributes[] = [];
      for (const v of variantsData) {
        const variant = await ProductVariant.create(
          { ...v, productId: product.id },
          { transaction: tx }
        );
        createdVariants.push(variant.get({ plain: true }));
      }
      return {
        ...product.get({ plain: true }),
        variants: createdVariants,
      };
    });
  }

  async reserveStock(sku: string, quantity: number): Promise<ProductVariantAttributes> {
    return sequelize.transaction(async (tx) => {
      const variant = await ProductVariant.findOne({
        where: { sku },
        lock: tx.LOCK.UPDATE,
        transaction: tx,
      });
      if (!variant) {
        throw new NotFoundError(`SKU ${sku} not found`);
      }
      const available = variant.stockQuantity - variant.reservedQuantity;
      if (available < quantity) {
        throw new ConflictError(`Insufficient stock for SKU ${sku}`);
      }
      variant.reservedQuantity += quantity;
      await variant.save({ transaction: tx });
      return variant.get({ plain: true });
    });
  }

  async releaseStock(sku: string, quantity: number): Promise<ProductVariantAttributes> {
    return sequelize.transaction(async (tx) => {
      const variant = await ProductVariant.findOne({
        where: { sku },
        lock: tx.LOCK.UPDATE,
        transaction: tx,
      });
      if (!variant) {
        throw new NotFoundError(`SKU ${sku} not found`);
      }
      variant.reservedQuantity = Math.max(0, variant.reservedQuantity - quantity);
      await variant.save({ transaction: tx });
      return variant.get({ plain: true });
    });
  }
}
