import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_ACCESS_SECRET = 'test-access-secret-minimum-32-characters-long';

import { CatalogService } from '../src/services/catalogService.js';
import type {
  ICatalogRepository,
  PaginatedProducts,
  ProductFilterQuery,
  ProductWithVariants,
} from '../src/repositories/productRepository.js';
import type { ProductCreationAttributes } from '../src/models/Product.js';
import type {
  ProductVariantAttributes,
  ProductVariantCreationAttributes,
} from '../src/models/ProductVariant.js';
import { ConflictError, NotFoundError } from '../src/utils/errors.js';

class InMemoryCatalogRepo implements ICatalogRepository {
  private products: ProductWithVariants[] = [];

  async findMany(query: ProductFilterQuery): Promise<PaginatedProducts> {
    const filtered = this.products.filter((p) => {
      if (query.category && p.category !== query.category) return false;
      if (query.discipline && p.discipline !== query.discipline) return false;
      return true;
    });
    return { items: filtered, total: filtered.length, page: query.page, limit: query.limit };
  }

  async findBySlug(slug: string): Promise<ProductWithVariants | null> {
    return this.products.find((p) => p.slug === slug) ?? null;
  }

  async findById(id: string): Promise<ProductWithVariants | null> {
    return this.products.find((p) => p.id === id) ?? null;
  }

  async createProductWithVariants(
    productData: ProductCreationAttributes,
    variantsData: Omit<ProductVariantCreationAttributes, 'productId'>[]
  ): Promise<ProductWithVariants> {
    const id = `prod-${this.products.length + 1}`;
    const created: ProductWithVariants = {
      id,
      slug: productData.slug,
      name: productData.name,
      category: productData.category,
      discipline: productData.discipline ?? 'ALL',
      formFactor: productData.formFactor,
      description: productData.description,
      purityRating: productData.purityRating ?? 5.0,
      batchNumber: productData.batchNumber,
      coaUrl: productData.coaUrl ?? null,
      isActive: true,
      variants: variantsData.map((v, idx) => ({
        id: `var-${idx + 1}`,
        productId: id,
        sku: v.sku,
        flavorOrColor: v.flavorOrColor,
        sizeWeight: v.sizeWeight,
        priceCents: v.priceCents,
        subscriptionPriceCents: v.subscriptionPriceCents ?? null,
        stockQuantity: v.stockQuantity,
        reservedQuantity: 0,
      })),
    };
    this.products.push(created);
    return created;
  }

  async reserveStock(sku: string, quantity: number): Promise<ProductVariantAttributes> {
    for (const p of this.products) {
      const variant = p.variants.find((v) => v.sku === sku);
      if (variant) {
        if (variant.stockQuantity - variant.reservedQuantity < quantity) {
          throw new ConflictError(`Insufficient stock for SKU ${sku}`);
        }
        variant.reservedQuantity += quantity;
        return variant;
      }
    }
    throw new NotFoundError(`SKU ${sku} not found`);
  }

  async releaseStock(sku: string, quantity: number): Promise<ProductVariantAttributes> {
    for (const p of this.products) {
      const variant = p.variants.find((v) => v.sku === sku);
      if (variant) {
        variant.reservedQuantity = Math.max(0, variant.reservedQuantity - quantity);
        return variant;
      }
    }
    throw new NotFoundError(`SKU ${sku} not found`);
  }
}

describe('CatalogService', () => {
  it('creates a product with variants and retrieves it by slug', async () => {
    const service = new CatalogService(new InMemoryCatalogRepo());
    const created = await service.createProduct({
      slug: 'cold-filtered-whey-isolate',
      name: 'Cold-Filtered Whey Isolate 2.2kg',
      category: 'SUPPLEMENTS',
      discipline: 'CROSSFIT',
      formFactor: 'Powder',
      description: 'Clinical grade cold-filtered whey isolate batch tested.',
      purityRating: 4.95,
      batchNumber: 'KL-8849',
      variants: [
        {
          sku: 'KL-WHEY-VAN-22',
          flavorOrColor: 'Alpine Vanilla Bean',
          sizeWeight: '2.2kg',
          priceCents: 9200,
          subscriptionPriceCents: 7820,
          stockQuantity: 10,
        },
      ],
    });

    assert.equal(created.slug, 'cold-filtered-whey-isolate');
    const fetched = await service.getProductBySlug('cold-filtered-whey-isolate');
    assert.equal(fetched.variants.length, 1);
  });

  it('reserves stock and throws ConflictError when exceeding available inventory', async () => {
    const service = new CatalogService(new InMemoryCatalogRepo());
    await service.createProduct({
      slug: 'creapure-monohydrate',
      name: 'Creapure Monohydrate',
      category: 'SUPPLEMENTS',
      discipline: 'POWERLIFTING',
      formFactor: 'Powder',
      description: 'Micronized 99.9% pure creatine monohydrate.',
      purityRating: 5.0,
      batchNumber: 'KL-9001',
      variants: [
        {
          sku: 'KL-CRE-500',
          flavorOrColor: 'Unflavored',
          sizeWeight: '500g',
          priceCents: 3800,
          stockQuantity: 3,
        },
      ],
    });

    const reserved = await service.reserveStock('KL-CRE-500', 2);
    assert.equal(reserved.reservedQuantity, 2);

    await assert.rejects(() => service.reserveStock('KL-CRE-500', 2), ConflictError);
  });
});
