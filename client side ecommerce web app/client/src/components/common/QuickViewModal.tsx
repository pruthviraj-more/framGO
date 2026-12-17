import React, { useState } from 'react';
import { X, Star, ShieldCheck, Check, ShoppingBag, ArrowRight } from 'lucide-react';
import { Product, ProductVariant } from '../../types/product';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  if (!product) return null;

  const currentVariant = selectedVariant || product.variants[0];

  const handleAdd = () => {
    if (!currentVariant) return;
    addToCart(product, currentVariant, quantity, false);
    addToast('success', 'Added to bag', `${product.name} — ${currentVariant.title}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-10 flex items-center justify-center">
      <div className="fixed inset-0 bg-onyx/80 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="relative bg-surface-card rounded-lg shadow-2xl max-w-3xl w-full overflow-hidden border border-surface-border">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 text-onyx hover:bg-surface-dim rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Gallery Preview */}
          <div className="p-6 bg-surface-light border-r border-surface-border flex flex-col justify-between">
            <div className="aspect-square w-full rounded overflow-hidden bg-white border border-surface-border">
              <img
                src={product.images[selectedImageIndex] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedImageIndex(i)}
                    className={`w-14 h-14 rounded overflow-hidden border-2 flex-shrink-0 ${
                      selectedImageIndex === i ? 'border-onyx' : 'border-surface-border'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details & Configurator */}
          <div className="p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase font-bold text-lime-dim bg-lime-light px-2 py-0.5 rounded border border-lime-primary/40">
                  {product.category}
                </span>
                {product.batchDetails && (
                  <span className="font-mono text-[10px] uppercase font-bold text-surface-textMuted">
                    {product.batchDetails.batchNumber}
                  </span>
                )}
              </div>

              <h2 className="font-sans font-black text-xl text-onyx mt-2 leading-tight">
                {product.name}
              </h2>
              <p className="font-mono text-xs text-surface-textMuted mt-0.5">{product.subtitle}</p>

              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span className="font-mono text-xs font-bold text-onyx ml-1">{product.rating}</span>
                </div>
                <span className="text-surface-textMuted text-xs">•</span>
                <span className="font-mono text-xs text-surface-textMuted">{product.reviewCount} verified reviews</span>
              </div>

              <div className="mt-3">
                <span className="font-mono text-xl font-black text-onyx">
                  {formatCurrency(currentVariant.price)}
                </span>
              </div>

              <p className="font-sans text-xs text-surface-textMuted mt-3 leading-relaxed">
                {product.description}
              </p>

              {/* Variant Picker */}
              {product.variants.length > 1 && (
                <div className="mt-4 space-y-2">
                  <label className="block font-mono text-xs uppercase font-bold text-onyx">
                    Choose an option:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`p-2 rounded text-left font-mono text-xs border transition-colors ${
                          currentVariant.id === v.id
                            ? 'bg-onyx text-white border-onyx font-bold'
                            : 'bg-surface-light border-surface-border text-onyx hover:border-onyx'
                        }`}
                      >
                        <div className="truncate">{v.title}</div>
                        <div className="text-[10px] text-surface-border font-normal">
                          {formatCurrency(v.price)}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t border-surface-border">
              <div className="flex gap-3">
                <div className="flex items-center border border-surface-border rounded bg-surface-light">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 text-onyx hover:bg-surface-dim text-sm"
                  >
                    -
                  </button>
                  <span className="px-3 font-mono text-xs font-bold text-onyx">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-2 text-onyx hover:bg-surface-dim text-sm"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 bg-lime-primary text-onyx hover:bg-lime-hover font-mono text-xs uppercase font-black py-3 rounded flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag • {formatCurrency(currentVariant.price * quantity)}</span>
                </button>
              </div>

              <div className="text-center">
                <a
                  href={`/product/${product.slug}`}
                  className="font-mono text-xs uppercase text-onyx font-bold hover:underline inline-flex items-center gap-1"
                >
                  <span>View full details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

