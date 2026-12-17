import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { Product } from '../../types/product';
import { productService } from '../../services/productService';
import { formatCurrency } from '../../utils/formatters';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        // Toggle or open
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      const searchResults = await productService.searchProducts(query);
      setResults(searchResults);
      setIsSearching(false);
    }, 150);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleSelectProduct = (slug: string) => {
    onClose();
    navigate(`/product/${slug}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onClose();
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const popularSearches = ['Whey Isolate', 'Creapure', 'Compression Tights', 'Stainless Shaker', 'Cerakote Barbell'];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20">
      <div className="fixed inset-0 bg-onyx/80 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="relative mx-auto max-w-2xl bg-surface-card rounded-lg shadow-2xl overflow-hidden border border-surface-border">
        {/* Search Input Bar */}
        <form onSubmit={handleSearchSubmit} className="relative border-b border-surface-border">
          <Search className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-surface-textMuted" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search supplements, clothes, and gear..."
            className="h-14 w-full bg-transparent pl-12 pr-12 text-onyx placeholder:text-surface-textMuted focus:outline-none font-sans text-sm"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 text-surface-textMuted hover:text-onyx"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        {/* Results / Quick Suggestions */}
        <div className="max-h-96 overflow-y-auto p-4">
          {query.trim() === '' ? (
            <div className="space-y-4 py-2">
              <span className="font-mono text-xs uppercase tracking-wider text-surface-textMuted font-bold">
                Popular searches
              </span>
              <div className="flex flex-wrap gap-2">
                {popularSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="font-mono text-xs bg-surface-dim hover:bg-surface-borderLight text-onyx px-3 py-1.5 rounded border border-surface-border transition-colors flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3 h-3 text-lime-dim" />
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-mono text-surface-textMuted">
                <span>FOUND {results.length} MATCHES</span>
                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="text-onyx font-bold hover:underline flex items-center gap-1"
                >
                  <span>View All Results</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {results.slice(0, 5).map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectProduct(p.slug)}
                  className="flex items-center gap-3 p-2.5 rounded hover:bg-surface-light border border-transparent hover:border-surface-border cursor-pointer transition-colors"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="w-12 h-12 rounded object-cover border border-surface-border bg-white"
                  />
                  <div className="flex-1 min-w-0">
                    <h5 className="font-sans font-bold text-sm text-onyx truncate">{p.name}</h5>
                    <p className="font-mono text-xs text-surface-textMuted truncate">{p.subtitle}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xs font-bold text-onyx">{formatCurrency(p.price)}</span>
                    <span className="block font-mono text-[10px] text-lime-dim font-semibold uppercase">
                      {p.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : !isSearching ? (
            <div className="py-8 text-center text-surface-textMuted space-y-2">
              <p className="font-sans text-sm font-semibold">No products found matching "{query}"</p>
              <p className="font-mono text-xs">Try a category, ingredient, or type of training.</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

