import type {
  ICatalogRepository,
  PaginatedProducts,
  ProductFilterQuery,
  ProductWithVariants,
} from '../repositories/productRepository.js';
import type { ProductVariantAttributes } from '../models/ProductVariant.js';
import type { CreateProductInput } from '../validators/catalogValidators.js';
import { ConflictError, NotFoundError } from '../utils/errors.js';

export class CatalogService {
  private readonly repo: ICatalogRepository;

  constructor(repo: ICatalogRepository) {
    this.repo = repo;
  }

  async listProducts(query: ProductFilterQuery): Promise<PaginatedProducts> {
    return this.repo.findMany(query);
  }

  async getProductBySlug(slug: string): Promise<ProductWithVariants> {
    const product = await this.repo.findBySlug(slug);
    if (!product) {
      throw new NotFoundError(`Product '${slug}' not found`);
    }
    return product;
  }

  async createProduct(input: CreateProductInput): Promise<ProductWithVariants> {
    const existing = await this.repo.findBySlug(input.slug);
    if (existing) {
      throw new ConflictError(`Product with slug '${input.slug}' already exists`);
    }

    return this.repo.createProductWithVariants(
      {
        slug: input.slug,
        name: input.name,
        category: input.category,
        discipline: input.discipline,
        formFactor: input.formFactor,
        description: input.description,
        purityRating: input.purityRating,
        batchNumber: input.batchNumber,
        coaUrl: input.coaUrl ?? null,
      },
      input.variants.map((v) => ({
        sku: v.sku,
        flavorOrColor: v.flavorOrColor,
        sizeWeight: v.sizeWeight,
        priceCents: v.priceCents,
        subscriptionPriceCents: v.subscriptionPriceCents ?? null,
        stockQuantity: v.stockQuantity,
      }))
    );
  }

  async reserveStock(sku: string, quantity: number): Promise<ProductVariantAttributes> {
    return this.repo.reserveStock(sku, quantity);
  }

  async releaseStock(sku: string, quantity: number): Promise<ProductVariantAttributes> {
    return this.repo.releaseStock(sku, quantity);
  }
}
