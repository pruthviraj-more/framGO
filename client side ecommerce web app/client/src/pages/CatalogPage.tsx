import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Filter, SlidersHorizontal, RotateCcw, X, Check, Search } from 'lucide-react';
import { Product, ProductCategory, TrainingDiscipline, FormFactor, ProductFilterState } from '../types/product';
import { productService } from '../services/productService';
import { ProductCard } from '../components/common/ProductCard';
import { QuickViewModal } from '../components/common/QuickViewModal';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { CatalogSkeletonGrid } from '../components/common/LoadingSkeleton';

const CATEGORIES: { label: string; value: ProductCategory | 'all' }[] = [
  { label: 'All Products', value: 'all' },
  { label: 'Supplements', value: 'supplements' },
  { label: 'Gym & Compression Wear', value: 'apparel' },
  { label: 'Training Gear', value: 'hardware' },
  { label: 'Accessories & Bottles', value: 'accessories' },
];

const DISCIPLINES: { label: string; value: TrainingDiscipline }[] = [
  { label: 'CrossFit', value: 'crossfit' },
  { label: 'Powerlifting', value: 'powerlifting' },
  { label: 'Running', value: 'running' },
  { label: 'HYROX', value: 'hyrox' },
  { label: 'Bodybuilding', value: 'bodybuilding' },
];

const FORM_FACTORS: { label: string; value: FormFactor }[] = [
  { label: 'Powders', value: 'powder' },
  { label: 'Workout Clothes', value: 'apparel' },
  { label: 'Competition Gear', value: 'hardware' },
  { label: 'Accessories', value: 'accessory' },
];

export const CatalogPage: React.FC = () => {
  const { category: routeCategory } = useParams<{ category?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filters State
  const initialCategory: ProductCategory | 'all' =
    routeCategory && ['supplements', 'apparel', 'hardware', 'accessories'].includes(routeCategory)
      ? (routeCategory as ProductCategory)
      : 'all';

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>(initialCategory);
  const [selectedDisciplines, setSelectedDisciplines] = useState<TrainingDiscipline[]>([]);
  const [selectedFormFactors, setSelectedFormFactors] = useState<FormFactor[]>([]);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [minPurity, setMinPurity] = useState<number>(0);
  const [sortBy, setSortBy] = useState<ProductFilterState['sortBy']>('featured');

  // Sync category param if route changes
  useEffect(() => {
    if (routeCategory && ['supplements', 'apparel', 'hardware', 'accessories'].includes(routeCategory)) {
      setSelectedCategory(routeCategory as ProductCategory);
    } else {
      setSelectedCategory('all');
    }
  }, [routeCategory]);

  useEffect(() => {
    const fetchCatalog = async () => {
      setIsLoading(true);
      const filterState: ProductFilterState = {
        category: selectedCategory,
        disciplines: selectedDisciplines,
        formFactors: selectedFormFactors,
        minPrice,
        maxPrice,
        inStockOnly,
        minPurityScore: minPurity > 0 ? minPurity : undefined,
        sortBy,
      };

      const result = await productService.filterAndSortProducts(filterState, 1, 50);
      setProducts(result.items);
      setIsLoading(false);
    };

    fetchCatalog();
  }, [selectedCategory, selectedDisciplines, selectedFormFactors, minPrice, maxPrice, inStockOnly, minPurity, sortBy]);

  const toggleDiscipline = (d: TrainingDiscipline) => {
    setSelectedDisciplines((prev) =>
      prev.includes(d) ? prev.filter((item) => item !== d) : [...prev, d]
    );
  };

  const toggleFormFactor = (f: FormFactor) => {
    setSelectedFormFactors((prev) =>
      prev.includes(f) ? prev.filter((item) => item !== f) : [...prev, f]
    );
  };

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setSelectedDisciplines([]);
    setSelectedFormFactors([]);
    setMinPrice(0);
    setMaxPrice(500);
    setInStockOnly(false);
    setMinPurity(0);
    setSortBy('featured');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedDisciplines.length > 0 ||
    selectedFormFactors.length > 0 ||
    minPrice > 0 ||
    maxPrice < 500 ||
    inStockOnly ||
    minPurity > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Breadcrumb Path */}
      <Breadcrumbs
        items={[
          { label: 'Catalog', href: '/shop' },
          ...(selectedCategory !== 'all'
            ? [{ label: selectedCategory.toUpperCase() }]
            : [{ label: 'All Products' }]),
        ]}
      />

      {/* Header and Telemetry */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-surface-border pb-6">
        <div>
          <span className="font-mono text-xs uppercase font-bold tracking-widest text-lime-dim bg-lime-light px-2.5 py-1 rounded border border-lime-primary/40 inline-block mb-2">
            BATCH-TESTED PRODUCTS
          </span>
          <h1 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight text-onyx">
            {selectedCategory === 'all'
              ? 'All Products'
              : CATEGORIES.find((c) => c.value === selectedCategory)?.label}
          </h1>
          <p className="font-sans text-xs text-surface-textMuted mt-1">
            Product list updated from the Kinetic Lab catalog.
          </p>
        </div>

        {/* Sort & Mobile Filter Trigger */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 bg-surface-dim border border-surface-border px-3.5 py-2 rounded text-xs font-mono uppercase font-bold text-onyx"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2">
            <label className="font-mono text-xs uppercase text-surface-textMuted font-bold hidden sm:inline">
              Sort:
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProductFilterState['sortBy'])}
              className="bg-surface-card border border-surface-border font-mono text-xs text-onyx rounded px-3 py-2 focus:outline-none focus:border-onyx uppercase"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="purity">Highest Purity</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 pt-1 pb-2">
          <span className="font-mono text-xs uppercase text-surface-textMuted font-bold mr-1">
            Active Filters:
          </span>

          {selectedCategory !== 'all' && (
            <span className="inline-flex items-center gap-1 bg-onyx text-white text-xs font-mono px-2.5 py-1 rounded">
              <span>Category: {selectedCategory}</span>
              <button type="button" onClick={() => setSelectedCategory('all')}>
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {selectedDisciplines.map((d) => (
            <span
              key={d}
              className="inline-flex items-center gap-1 bg-surface-dim border border-surface-border text-onyx text-xs font-mono px-2.5 py-1 rounded"
            >
              <span className="capitalize">{d}</span>
              <button type="button" onClick={() => toggleDiscipline(d)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}

          {selectedFormFactors.map((f) => (
            <span
              key={f}
              className="inline-flex items-center gap-1 bg-surface-dim border border-surface-border text-onyx text-xs font-mono px-2.5 py-1 rounded"
            >
              <span className="capitalize">{f}</span>
              <button type="button" onClick={() => toggleFormFactor(f)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}

          {inStockOnly && (
            <span className="inline-flex items-center gap-1 bg-lime-light border border-lime-primary/50 text-lime-dim text-xs font-mono px-2.5 py-1 rounded font-bold">
              <span>In-Stock Only</span>
              <button type="button" onClick={() => setInStockOnly(false)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {minPurity > 0 && (
            <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-mono px-2.5 py-1 rounded font-bold">
              <span>Purity ≥ {minPurity}%</span>
              <button type="button" onClick={() => setMinPurity(0)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={resetAllFilters}
            className="text-xs font-mono text-red-600 hover:underline uppercase font-bold ml-2 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear All</span>
          </button>
        </div>
      )}

      {/* Main Grid & Desktop Filter Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block space-y-6 bg-surface-card p-6 rounded-lg border border-surface-border h-fit sticky top-28">
          <div className="flex justify-between items-center pb-4 border-b border-surface-border">
            <h3 className="font-mono text-xs uppercase font-black text-onyx tracking-wider flex items-center gap-2">
              <Filter className="w-4 h-4 text-lime-dim" />
              <span>Filters</span>
            </h3>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-[11px] font-mono text-surface-textMuted hover:text-onyx underline"
              >
                Reset
              </button>
            )}
          </div>

          {/* 1. Category */}
          <div className="space-y-2">
            <h4 className="font-mono text-xs uppercase font-bold text-onyx">Category</h4>
            <div className="space-y-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`w-full text-left font-mono text-xs px-2.5 py-1.5 rounded transition-colors flex items-center justify-between ${
                    selectedCategory === cat.value
                      ? 'bg-onyx text-white font-bold'
                      : 'text-surface-textMuted hover:bg-surface-dim hover:text-onyx'
                  }`}
                >
                  <span>{cat.label}</span>
                  {selectedCategory === cat.value && <Check className="w-3.5 h-3.5 text-lime-primary" />}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Discipline */}
          <div className="space-y-2 pt-4 border-t border-surface-border">
            <h4 className="font-mono text-xs uppercase font-bold text-onyx">Discipline</h4>
            <div className="space-y-1.5">
              {DISCIPLINES.map((d) => {
                const checked = selectedDisciplines.includes(d.value);
                return (
                  <label
                    key={d.value}
                    className="flex items-center gap-2.5 cursor-pointer font-mono text-xs text-onyx hover:text-lime-dim"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDiscipline(d.value)}
                      className="rounded border-surface-border text-onyx focus:ring-lime-primary h-4 w-4"
                    />
                    <span>{d.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 3. Form Factor */}
          <div className="space-y-2 pt-4 border-t border-surface-border">
            <h4 className="font-mono text-xs uppercase font-bold text-onyx">Product Type</h4>
            <div className="space-y-1.5">
              {FORM_FACTORS.map((f) => {
                const checked = selectedFormFactors.includes(f.value);
                return (
                  <label
                    key={f.value}
                    className="flex items-center gap-2.5 cursor-pointer font-mono text-xs text-onyx hover:text-lime-dim"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFormFactor(f.value)}
                      className="rounded border-surface-border text-onyx focus:ring-lime-primary h-4 w-4"
                    />
                    <span>{f.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 4. Price Slider */}
          <div className="space-y-2 pt-4 border-t border-surface-border">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="font-bold text-onyx uppercase">Max Price:</span>
              <span className="font-bold text-lime-dim">${maxPrice}</span>
            </div>
            <input
              type="range"
              min="20"
              max="500"
              step="10"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-onyx"
            />
          </div>

          {/* 5. In-Stock Toggle */}
          <div className="pt-4 border-t border-surface-border">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-mono text-xs uppercase font-bold text-onyx">
                In-Stock Only
              </span>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-surface-border text-onyx focus:ring-lime-primary h-4 w-4"
              />
            </label>
          </div>

          {/* 6. Purity Rating Filter */}
          <div className="space-y-2 pt-4 border-t border-surface-border">
            <h4 className="font-mono text-xs uppercase font-bold text-onyx">Minimum Purity (HPLC)</h4>
            <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px]">
              {[0, 99.5, 99.9].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setMinPurity(val)}
                  className={`py-1 rounded border text-center ${
                    minPurity === val
                      ? 'bg-onyx text-white font-bold border-onyx'
                      : 'bg-surface-dim border-surface-border text-onyx hover:border-onyx'
                  }`}
                >
                  {val === 0 ? 'Any' : `${val}%`}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Products Grid */}
        <main className="lg:col-span-3 space-y-6">
          {isLoading ? (
            <CatalogSkeletonGrid count={6} />
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onQuickView={(prod) => setQuickViewProduct(prod)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-surface-card rounded-lg border border-surface-border p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-surface-dim mx-auto flex items-center justify-center text-surface-textMuted">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="font-sans font-black text-xl uppercase tracking-tight text-onyx">
                No Products Match Your Filters
              </h3>
              <p className="font-sans text-xs text-surface-textMuted max-w-md mx-auto">
                No products match your chosen category, price, or discipline. Try changing your filters.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="bg-onyx text-lime-primary hover:bg-onyx-card px-6 py-2.5 rounded font-mono text-xs uppercase font-bold transition-colors inline-block"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};

