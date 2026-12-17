import { test, describe } from 'node:test';
import assert from 'node:assert';
import { productService } from '../src/services/productService';
import type { ProductFilterState } from '../src/types/product';

describe('Dynamic Product Architecture & Service Provider Integration Tests', () => {
  test('Catalog initializes with all 4 distinct categories (Supplements, Apparel, Hardware, Accessories)', async () => {
    const products = await productService.getAllProducts();
    assert.strictEqual(products.length >= 8, true);

    const categories = new Set(products.map((p) => p.category));
    assert.strictEqual(categories.has('supplements'), true);
    assert.strictEqual(categories.has('apparel'), true);
    assert.strictEqual(categories.has('hardware'), true);
    assert.strictEqual(categories.has('accessories'), true);
  });

  test('Filtering by category returns only products belonging to that category', async () => {
    const filter: ProductFilterState = {
      category: 'supplements',
      disciplines: [],
      formFactors: [],
      minPrice: 0,
      maxPrice: 500,
      inStockOnly: false,
      sortBy: 'featured',
    };
    const result = await productService.filterAndSortProducts(filter);
    assert.strictEqual(result.items.length > 0, true);
    result.items.forEach((item) => {
      assert.strictEqual(item.category, 'supplements');
    });
  });

  test('Filtering by discipline correctly queries cross-discipline metadata', async () => {
    const filter: ProductFilterState = {
      category: 'all',
      disciplines: ['powerlifting'],
      formFactors: [],
      minPrice: 0,
      maxPrice: 500,
      inStockOnly: false,
      sortBy: 'featured',
    };
    const result = await productService.filterAndSortProducts(filter);
    assert.strictEqual(result.items.length > 0, true);
    result.items.forEach((item) => {
      const matches = item.discipline.includes('powerlifting') || item.discipline.includes('all');
      assert.strictEqual(matches, true);
    });
  });

  test('Search queries match names, subcategories, active ingredients, and batch numbers', async () => {
    const results = await productService.searchProducts('Creapure');
    assert.strictEqual(results.length > 0, true);
    assert.strictEqual(results[0].slug, 'creapure-micronized-monohydrate');

    const batchResults = await productService.searchProducts('KL-8849');
    assert.strictEqual(batchResults.length > 0, true);
    assert.strictEqual(batchResults[0].slug, 'cold-filtered-whey-isolate');
  });

  test('Service Provider update API seamlessly updates the catalog without application rebuild', async () => {
    const initial = await productService.getAllProducts();
    const mockServiceProviderProduct = {
      ...initial[0],
      id: 'sp-new-formula-99',
      slug: 'ultra-leucine-peptide',
      name: 'Ultra Leucine Peptide Complex',
    };

    productService.updateCatalogFromServiceProvider([mockServiceProviderProduct, ...initial]);

    const updated = await productService.getAllProducts();
    assert.strictEqual(updated.length, initial.length + 1);

    const found = await productService.getProductBySlug('ultra-leucine-peptide');
    assert.strictEqual(found !== null, true);
    assert.strictEqual(found?.name, 'Ultra Leucine Peptide Complex');
  });
});
