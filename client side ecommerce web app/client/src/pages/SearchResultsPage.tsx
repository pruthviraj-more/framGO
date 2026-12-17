import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Sparkles, Filter } from 'lucide-react';
import { Product } from '../types/product';
import { productService } from '../services/productService';
import { ProductCard } from '../components/common/ProductCard';
import { QuickViewModal } from '../components/common/QuickViewModal';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const SearchResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [results, setResults] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    const executeSearch = async () => {
      setIsLoading(true);
      const searchResults = await productService.searchProducts(query);
      const catalog = await productService.getAllProducts();
      setResults(searchResults);
      setAllProducts(catalog);
      setIsLoading(false);
    };
    executeSearch();
  }, [query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Search Results' }, { label: `"${query}"` }]} />

      <div className="border-b border-surface-border pb-6">
        <span className="font-mono text-xs uppercase font-bold tracking-widest text-surface-textMuted">
          SEARCH RESULTS
        </span>
        <h1 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight text-onyx mt-1">
          Results for "{query}"
        </h1>
        <p className="font-mono text-xs text-surface-textMuted mt-1">
          Found {results.length} products in our Austin catalog.
        </p>
      </div>

      {isLoading ? (
        <div className="py-20 text-center font-mono text-xs text-surface-textMuted">
          Searching products...
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {results.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={(p) => setQuickViewProduct(p)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          <div className="bg-surface-card rounded-lg border border-surface-border p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-surface-dim mx-auto flex items-center justify-center text-surface-textMuted">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="font-sans font-black text-xl uppercase tracking-tight text-onyx">
              No Matches Found
            </h3>
            <p className="font-sans text-xs text-surface-textMuted max-w-md mx-auto">
              We couldn't find any products, clothes, or gear matching "{query}". Try simpler words like "Whey", "Tights", "Creapure", or "Plates".
            </p>
            <Link
              to="/shop"
              className="inline-block bg-onyx text-lime-primary hover:bg-onyx-card px-6 py-2.5 rounded font-mono text-xs uppercase font-bold"
            >
              Browse All Products
            </Link>
          </div>

          {/* Recommended Alternatives */}
          <div className="space-y-6">
            <h3 className="font-sans font-black text-xl uppercase tracking-tight text-onyx border-b border-surface-border pb-3">
              You Might Also Like
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {allProducts.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={(prod) => setQuickViewProduct(prod)} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};

