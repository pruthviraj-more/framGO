import type { Product, ProductCategory, ProductFilterState } from '../types/product';
import type { PaginatedResult } from '../types/api';
import { INITIAL_PRODUCTS } from './mockData/products';
import { logger } from '../utils/logger';
import { storage } from '../utils/storage';

const PRODUCTS_STORAGE_KEY = 'kinetic_products_catalog';

class ProductService {
  private products: Product[] = [];

  constructor() {
    this.initCatalog();
  }

  private initCatalog(): void {
    const stored = storage.get<Product[] | null>(PRODUCTS_STORAGE_KEY, null);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      this.products = stored;
    } else {
      this.products = [...INITIAL_PRODUCTS];
      storage.set(PRODUCTS_STORAGE_KEY, this.products);
    }
  }

  public async getAllProducts(): Promise<Product[]> {
    logger.info('ProductService', 'Fetching all products from dynamic store');
    return [...this.products];
  }

  public async getProductBySlug(slug: string): Promise<Product | null> {
    logger.info('ProductService', `Fetching product by slug: ${slug}`, { slug });
    const product = this.products.find((p) => p.slug.toLowerCase() === slug.toLowerCase());
    return product ? { ...product } : null;
  }

  public async getProductById(id: string): Promise<Product | null> {
    const product = this.products.find((p) => p.id === id);
    return product ? { ...product } : null;
  }

  public async getFeaturedProducts(): Promise<Product[]> {
    return this.products.filter((p) => p.featured);
  }

  public async getTrendingProducts(): Promise<Product[]> {
    return this.products.filter((p) => p.trending);
  }

  public async getProductsByCategory(category: ProductCategory): Promise<Product[]> {
    return this.products.filter((p) => p.category === category);
  }

  public async getRelatedProducts(productId: string, limit: number = 4): Promise<Product[]> {
    const current = this.products.find((p) => p.id === productId);
    if (!current) return this.products.slice(0, limit);

    const related = this.products.filter(
      (p) => p.id !== productId && (p.category === current.category || p.discipline.some((d) => current.discipline.includes(d)))
    );

    return related.slice(0, limit);
  }

  public async searchProducts(query: string): Promise<Product[]> {
    const clean = query.trim().toLowerCase();
    if (!clean) return [];

    return this.products.filter((p) => {
      const matchName = p.name.toLowerCase().includes(clean);
      const matchSubtitle = p.subtitle.toLowerCase().includes(clean);
      const matchCategory = p.category.toLowerCase().includes(clean);
      const matchSubcategory = p.subcategory.toLowerCase().includes(clean);
      const matchTags = p.tags.some((t) => t.toLowerCase().includes(clean));
      const matchBatch = p.batchDetails?.batchNumber.toLowerCase().includes(clean);
      return matchName || matchSubtitle || matchCategory || matchSubcategory || matchTags || Boolean(matchBatch);
    });
  }

  public async filterAndSortProducts(
    filterState: ProductFilterState,
    page: number = 1,
    pageSize: number = 12
  ): Promise<PaginatedResult<Product>> {
    let result = [...this.products];

    // Filter by Category
    if (filterState.category && filterState.category !== 'all') {
      result = result.filter((p) => p.category === filterState.category);
    }

    // Filter by Subcategory
    if (filterState.subcategory) {
      result = result.filter((p) => p.subcategory.toLowerCase() === filterState.subcategory?.toLowerCase());
    }

    // Filter by Disciplines
    if (filterState.disciplines && filterState.disciplines.length > 0) {
      result = result.filter((p) =>
        p.discipline.some((d) => filterState.disciplines.includes(d) || d === 'all')
      );
    }

    // Filter by Form Factors
    if (filterState.formFactors && filterState.formFactors.length > 0) {
      result = result.filter((p) => filterState.formFactors.includes(p.formFactor));
    }

    // Filter by Price
    result = result.filter((p) => p.price >= filterState.minPrice && p.price <= filterState.maxPrice);

    // Filter by Stock
    if (filterState.inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    // Filter by Purity
    if (filterState.minPurityScore) {
      result = result.filter((p) => p.purityScore >= (filterState.minPurityScore || 0));
    }

    // Filter by Search Query
    if (filterState.searchQuery && filterState.searchQuery.trim()) {
      const q = filterState.searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Sorting
    switch (filterState.sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'purity':
        result.sort((a, b) => b.purityScore - a.purityScore);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        result.sort((a, b) => (b.badge === 'NEW DROP' ? 1 : 0) - (a.badge === 'NEW DROP' ? 1 : 0));
        break;
      case 'featured':
      default:
        result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        break;
    }

    // Pagination
    const total = result.length;
    const totalPages = Math.ceil(total / pageSize) || 1;
    const startIndex = (page - 1) * pageSize;
    const items = result.slice(startIndex, startIndex + pageSize);

    return {
      items,
      total,
      page,
      limit: pageSize,
      totalPages,
    };
  }

  // Method called when Service Provider Application sends fresh catalog data
  public updateCatalogFromServiceProvider(incomingProducts: Product[]): void {
    logger.info('ProductService', 'Dynamic sync from Service Provider API', { count: incomingProducts.length });
    this.products = [...incomingProducts];
    storage.set(PRODUCTS_STORAGE_KEY, this.products);
  }
}

export const productService = new ProductService();
