import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag, Star, ShieldCheck } from 'lucide-react';
import { Product, ProductVariant } from '../../types/product';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToast } = useToast();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0] || {
      id: 'default',
      sku: 'SKU-DEF',
      title: 'Standard',
      price: product.price,
      inStock: true,
      inventoryCount: 10,
      attributes: {},
    }
  );

  const [isHovered, setIsHovered] = useState(false);
  const isWishlisted = isInWishlist(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addToCart(product, selectedVariant, 1, false);
    addToast('success', 'Added to bag', `${product.name} (${selectedVariant.title})`);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    toggleWishlist(product);
    if (!isWishlisted) {
      addToast('info', 'Saved items updated', `${product.name} saved to your list.`);
    }
  };

  const currentPrice = selectedVariant.price;
  const originalPrice = selectedVariant.originalPrice || product.originalPrice;
  const hasDiscount = originalPrice && originalPrice > currentPrice;

  return (
    <div
      className="group relative bg-surface-card rounded-lg border border-surface-border hover:border-onyx transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div>
        {/* Image Container with Badges */}
        <div className="relative aspect-square w-full overflow-hidden bg-surface-light border-b border-surface-border">
          <Link to={`/product/${product.slug}`} className="block w-full h-full">
            <img
              src={
                isHovered && product.images[1]
                  ? product.images[1]
                  : product.images[0]
              }
              alt={product.name}
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          </Link>

          {/* Top Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
            {product.badge && (
              <span className="font-mono text-[10px] uppercase font-black px-2 py-0.5 rounded tracking-wider bg-onyx text-lime-primary border border-onyx-border">
                {product.badge}
              </span>
            )}
            {product.purityScore && (
              <span className="font-mono text-[9px] uppercase font-bold px-1.5 py-0.5 rounded tracking-tight bg-white/90 text-onyx border border-surface-border flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                {product.purityScore}% pure
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={handleWishlistToggle}
            className={`absolute top-3 right-3 p-2 rounded-full border transition-all ${
              isWishlisted
                ? 'bg-red-50 text-red-600 border-red-200 shadow-sm'
                : 'bg-white/90 text-onyx border-surface-border hover:bg-white hover:text-red-500'
            }`}
            aria-label="Save to wishlist"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-600' : ''}`} />
          </button>

          {/* Quick View Button Hover Overlay */}
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="absolute bottom-3 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-onyx/90 text-white hover:bg-onyx text-xs font-mono uppercase px-3.5 py-1.5 rounded flex items-center gap-1.5 backdrop-blur-sm"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Quick View</span>
            </button>
          )}
        </div>

        {/* Content Details */}
        <div className="p-4 space-y-2">
          {/* Rating & Discipline */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 font-mono text-[11px] text-onyx font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(2)}</span>
              <span className="text-surface-textMuted font-normal">({product.reviewCount})</span>
            </div>
            <span className="font-mono text-[10px] uppercase font-bold text-surface-textMuted">
              {product.category}
            </span>
          </div>

          {/* Product Title */}
          <Link to={`/product/${product.slug}`} className="block group-hover:text-lime-dim transition-colors">
            <h3 className="font-sans font-bold text-sm text-onyx leading-snug line-clamp-1">
              {product.name}
            </h3>
            <p className="font-mono text-xs text-surface-textMuted line-clamp-1 mt-0.5">
              {product.subtitle}
            </p>
          </Link>

          {/* Variant Swatch Selector if available */}
          {product.variants.length > 1 && (
            <div className="pt-1 flex flex-wrap gap-1">
              {product.variants.slice(0, 3).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariant(v)}
                  className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
                    selectedVariant.id === v.id
                      ? 'bg-onyx text-white border-onyx font-bold'
                      : 'bg-surface-dim text-onyx border-surface-border hover:border-onyx'
                  }`}
                >
                  {v.attributes.flavor || v.attributes.size || v.attributes.weight || v.title.split('—')[0]}
                </button>
              ))}
              {product.variants.length > 3 && (
                <span className="text-[10px] font-mono text-surface-textMuted self-center">
                  +{product.variants.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer / Price & 1-Tap Quick Add */}
      <div className="p-4 pt-0 mt-2 border-t border-surface-border/50 flex items-center justify-between">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-sm font-black text-onyx">
              {formatCurrency(currentPrice)}
            </span>
            {hasDiscount && (
              <span className="font-mono text-xs text-surface-textMuted line-through">
                {formatCurrency(originalPrice!)}
              </span>
            )}
          </div>
          {product.subscribeDiscountPercentage && (
            <span className="block font-mono text-[10px] text-emerald-700 font-semibold">
              Or {formatCurrency(currentPrice * 0.85)}/mo with auto-refill
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          className="bg-lime-primary hover:bg-lime-hover text-onyx p-2 rounded transition-colors flex items-center justify-center font-mono text-xs font-bold"
          title="Quick add to bag"
          aria-label="Quick add"
        >
          <ShoppingBag className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

