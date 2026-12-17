import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, Gift, Sparkles, ShieldCheck, Tag, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { formatCurrency } from '../utils/formatters';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    items,
    summary,
    appliedPromo,
    updateQuantity,
    removeFromCart,
    applyPromoCode,
    removePromoCode,
  } = useCart();

  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;

    const res = applyPromoCode(promoInput);
    setPromoMessage({ text: res.message, isError: !res.success });
    if (res.success) setPromoInput('');
  };

  const shippingPercent = Math.min(100, Math.round((summary.subtotal / summary.freeShippingThreshold) * 100));

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-surface-dim rounded-full mx-auto flex items-center justify-center text-surface-textMuted">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="font-sans font-black text-3xl uppercase tracking-tight text-onyx">
          Your Shopping Bag is Empty
        </h1>
        <p className="font-sans text-sm text-surface-textMuted max-w-md mx-auto">
          Explore our HPLC-tested protein powders, training tights, or competition weight plates.
        </p>
        <Link
          to="/shop"
          className="inline-block bg-onyx text-lime-primary hover:bg-onyx-card px-8 py-3.5 rounded font-mono text-xs uppercase font-bold transition-colors"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />

      <div className="border-b border-surface-border pb-4">
        <h1 className="font-sans font-black text-3xl uppercase tracking-tight text-onyx">
          Your Shopping Bag
        </h1>
        <p className="font-mono text-xs text-surface-textMuted mt-1">
          Check your items, shipping options, and promo codes.
        </p>
      </div>

      {/* Free Shipping & Gift Progress Bar */}
      <div className="bg-onyx text-white p-5 rounded-lg border border-onyx-border space-y-2">
        <div className="flex justify-between items-center text-xs font-mono">
          <span className="flex items-center gap-1.5 text-lime-primary font-bold">
            <Gift className="w-4 h-4" />
            {summary.amountNeededForFreeShipping === 0 ? (
              <span>YOU UNLOCKED FREE CARBON-NEUTRAL SHIPPING</span>
            ) : (
              <span>ADD {formatCurrency(summary.amountNeededForFreeShipping)} FOR FREE SHIPPING</span>
            )}
          </span>
          <span className="text-surface-border font-bold">{shippingPercent}% COMPLETE</span>
        </div>
        <div className="w-full h-2.5 bg-onyx-card rounded-full overflow-hidden border border-onyx-border">
          <div className="h-full bg-lime-primary transition-all duration-300" style={{ width: `${shippingPercent}%` }} />
        </div>
        {summary.unlockedFreeGift && (
          <div className="text-xs font-mono text-lime-primary flex items-center gap-1.5 pt-1">
            <Sparkles className="w-4 h-4" />
            <span>You unlocked a free Stainless Shaker Pro with your order!</span>
          </div>
        )}
      </div>

      {/* Main Grid: Items vs Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-surface-card rounded-lg border border-surface-border divide-y divide-surface-border">
            {items.map((item) => (
              <div key={item.id} className="p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
                <div className="flex gap-4 items-center">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-24 h-24 object-cover rounded bg-surface-light border border-surface-border flex-shrink-0"
                  />
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] uppercase font-bold text-lime-dim bg-lime-light px-2 py-0.5 rounded border border-lime-primary/40 inline-block">
                      {item.product.category}
                    </span>
                    <h3 className="font-sans font-bold text-base text-onyx">
                      <Link to={`/product/${item.product.slug}`} className="hover:underline">
                        {item.product.name}
                      </Link>
                    </h3>
                    <p className="font-mono text-xs text-surface-textMuted">{item.variant.title}</p>
                    {item.isSubscription && (
                      <span className="inline-block font-mono text-[10px] uppercase font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                        Auto-Refill Every {item.subscriptionIntervalMonths} Months (-15%)
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4">
                  <span className="font-mono text-base font-black text-onyx">
                    {formatCurrency(item.totalPrice)}
                  </span>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-surface-border rounded bg-surface-light">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-2.5 py-1 text-onyx hover:bg-surface-dim"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 font-mono text-xs font-bold text-onyx">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2.5 py-1 text-onyx hover:bg-surface-dim"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-surface-textMuted hover:text-red-600 p-1.5 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-2">
            <Link
              to="/shop"
              className="font-mono text-xs uppercase font-bold text-onyx hover:underline flex items-center gap-1"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-6 sticky top-28 shadow-sm">
            <h3 className="font-sans font-black text-lg uppercase tracking-tight text-onyx border-b border-surface-border pb-3">
              Order Summary
            </h3>

            {/* Promo Code Input */}
            <div>
              {appliedPromo ? (
                <div className="flex items-center justify-between p-3 rounded bg-lime-light border border-lime-primary/40 font-mono text-xs text-lime-dim">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Tag className="w-4 h-4" />
                    <span>{appliedPromo.code} (-{appliedPromo.discountPercentage}%)</span>
                  </div>
                  <button type="button" onClick={removePromoCode} className="underline text-onyx font-bold">
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="space-y-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      placeholder="Promo code (TRAIN20)"
                      className="flex-1 bg-surface-light border border-surface-border text-onyx font-mono text-xs px-3 py-2.5 rounded focus:outline-none uppercase"
                    />
                    <button
                      type="submit"
                      className="bg-onyx text-white hover:bg-onyx-card px-4 py-2.5 rounded font-mono text-xs uppercase font-bold"
                    >
                      Apply
                    </button>
                  </div>
                  {promoMessage && (
                    <p className={`text-[11px] font-mono ${promoMessage.isError ? 'text-red-600' : 'text-emerald-700 font-bold'}`}>
                      {promoMessage.text}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Financial Calculations */}
            <div className="space-y-2 font-mono text-xs text-surface-textMuted border-t border-surface-border pt-4">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="text-onyx font-bold">{formatCurrency(summary.subtotal)}</span>
              </div>
              {summary.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Discount:</span>
                  <span>-{formatCurrency(summary.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping:</span>
                <span className="text-onyx font-bold">
                  {summary.shippingTotal === 0 ? 'FREE' : formatCurrency(summary.shippingTotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax (8.25%):</span>
                <span className="text-onyx">{formatCurrency(summary.estimatedTax)}</span>
              </div>
              <div className="flex justify-between text-lg font-black text-onyx border-t border-surface-border pt-3">
                <span>Order Total:</span>
                <span>{formatCurrency(summary.total)}</span>
              </div>
            </div>

            {/* Conversion CTA */}
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full bg-lime-primary text-onyx hover:bg-lime-hover py-4 rounded font-mono text-xs uppercase font-black tracking-wider flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>PROCEED TO SECURE CHECKOUT</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center font-mono text-[11px] text-surface-textMuted flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>PCI-DSS Level 1 Encrypted Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

