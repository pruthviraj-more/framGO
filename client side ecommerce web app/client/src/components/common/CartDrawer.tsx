import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ArrowRight, Gift, ShieldAlert, Sparkles, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    items,
    isDrawerOpen,
    summary,
    appliedPromo,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    applyPromoCode,
    removePromoCode,
  } = useCart();

  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ text: string; isError: boolean } | null>(null);

  if (!isDrawerOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;

    const res = applyPromoCode(promoInput);
    setPromoMessage({ text: res.message, isError: !res.success });
    if (res.success) {
      setPromoInput('');
    }
  };

  const handleCheckoutClick = () => {
    closeDrawer();
    navigate('/checkout');
  };

  const shippingPercent = Math.min(100, Math.round((summary.subtotal / summary.freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-onyx/75 backdrop-blur-sm transition-opacity"
        onClick={closeDrawer}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md md:max-w-lg bg-surface-card shadow-2xl flex flex-col justify-between">
          {/* Drawer Header */}
          <div className="p-6 border-b border-surface-border flex items-center justify-between bg-surface-light">
            <div>
              <h2 className="font-sans font-black text-lg uppercase tracking-tight text-onyx">
                Your bag
              </h2>
              <p className="font-mono text-xs text-surface-textMuted uppercase">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </p>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              className="p-2 text-onyx hover:bg-surface-dim rounded transition-colors"
              aria-label="Close cart drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping & Gift Progress Bar */}
          <div className="bg-onyx text-white p-4 border-b border-onyx-border">
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="flex items-center gap-1.5 text-lime-primary">
                <Gift className="w-4 h-4" />
                {summary.amountNeededForFreeShipping === 0 ? (
                  <span className="font-bold">YOU GOT FREE SHIPPING</span>
                ) : (
                  <span>
                    ADD {formatCurrency(summary.amountNeededForFreeShipping)} FOR FREE SHIPPING
                  </span>
                )}
              </span>
              <span className="text-surface-border font-bold">{shippingPercent}%</span>
            </div>

            <div className="w-full h-2 bg-onyx-card rounded-full overflow-hidden border border-onyx-border">
              <div
                className="h-full bg-lime-primary transition-all duration-300"
                style={{ width: `${shippingPercent}%` }}
              />
            </div>

            {summary.unlockedFreeGift && (
              <div className="mt-2 text-[11px] font-mono text-lime-primary flex items-center gap-1 bg-onyx-card/80 px-2.5 py-1 rounded border border-lime-primary/30">
                <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                <span>You reached the goal: Free Stainless Shaker Pro included</span>
              </div>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-surface-dim mx-auto flex items-center justify-center text-surface-textMuted">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h3 className="font-sans font-bold text-base uppercase text-onyx">
                  Your bag is empty
                </h3>
                <p className="font-sans text-xs text-surface-textMuted max-w-xs mx-auto">
                  Browse our supplements, training tights, and lifting plates.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    navigate('/shop');
                  }}
                  className="bg-onyx text-lime-primary hover:bg-onyx-card px-6 py-2.5 rounded font-mono text-xs uppercase font-bold transition-colors inline-block"
                >
                  Shop products
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-4 rounded-lg bg-surface-light border border-surface-border hover:border-surface-textMuted/40 transition-colors"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-20 h-20 object-cover rounded bg-white border border-surface-border flex-shrink-0"
                  />

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="font-sans font-bold text-sm text-onyx leading-tight">
                          {item.product.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-surface-textMuted hover:text-red-600 p-1 rounded transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="font-mono text-xs text-surface-textMuted mt-0.5">
                        {item.variant.title}
                      </p>

                      {item.isSubscription && (
                        <span className="inline-block mt-1 font-mono text-[10px] uppercase font-bold bg-lime-light text-lime-dim px-2 py-0.5 rounded border border-lime-primary/50">
                          Auto-refill every {item.subscriptionIntervalMonths || 1} months (save 15%)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity stepper */}
                      <div className="flex items-center border border-surface-border bg-white rounded">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-surface-dim text-onyx"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 font-mono text-xs font-bold text-onyx">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 hover:bg-surface-dim text-onyx"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="font-mono text-sm font-bold text-onyx">
                          {formatCurrency(item.totalPrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer with calculations & Checkout CTA */}
          {items.length > 0 && (
            <div className="p-6 border-t border-surface-border bg-surface-light space-y-4">
              {/* Promo Code Input */}
              <div>
                {appliedPromo ? (
                  <div className="flex items-center justify-between p-2.5 rounded bg-lime-light border border-lime-primary/40 font-mono text-xs text-lime-dim">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Tag className="w-4 h-4" />
                      <span>{appliedPromo.code} Applied (-{appliedPromo.discountPercentage}%)</span>
                    </div>
                    <button
                      type="button"
                      onClick={removePromoCode}
                      className="text-onyx underline text-[11px] font-bold"
                    >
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
                        placeholder="PROMO CODE (e.g. TRAIN20)"
                        className="flex-1 bg-white border border-surface-border text-onyx font-mono text-xs px-3 py-2 rounded focus:outline-none focus:border-onyx uppercase"
                      />
                      <button
                        type="submit"
                        className="bg-onyx text-white hover:bg-onyx-card px-3.5 py-2 rounded font-mono text-xs uppercase font-bold"
                      >
                        Apply
                      </button>
                    </div>
                    {promoMessage && (
                      <p
                        className={`text-[11px] font-mono ${
                          promoMessage.isError ? 'text-red-600' : 'text-emerald-700 font-bold'
                        }`}
                      >
                        {promoMessage.text}
                      </p>
                    )}
                  </form>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-1.5 font-mono text-xs text-surface-textMuted border-t border-surface-border pt-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-onyx font-bold">{formatCurrency(summary.subtotal)}</span>
                </div>
                {summary.discountTotal > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Discount</span>
                    <span>-{formatCurrency(summary.discountTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Standard shipping</span>
                  <span className="text-onyx font-bold">
                    {summary.shippingTotal === 0 ? 'FREE' : formatCurrency(summary.shippingTotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated tax</span>
                  <span className="text-onyx">{formatCurrency(summary.estimatedTax)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-onyx border-t border-surface-border pt-2">
                  <span>Total</span>
                  <span className="text-onyx font-black">{formatCurrency(summary.total)}</span>
                </div>
              </div>

              {/* Express Checkout 1-Click Simulation */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCheckoutClick}
                  className="bg-black text-white hover:bg-neutral-800 py-2.5 rounded text-xs font-bold tracking-tight uppercase flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Apple Pay</span>
                </button>
                <button
                  type="button"
                  onClick={handleCheckoutClick}
                  className="bg-[#5c4fff] text-white hover:bg-[#4b3fed] py-2.5 rounded text-xs font-bold tracking-tight uppercase flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Shop Pay</span>
                </button>
              </div>

              {/* Primary Direct Checkout Trigger */}
              <button
                type="button"
                onClick={handleCheckoutClick}
                className="w-full bg-lime-primary text-onyx hover:bg-lime-hover py-3.5 rounded font-mono text-xs uppercase font-black tracking-wider flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <span>CHECK OUT</span>
                <span>•</span>
                <span>{formatCurrency(summary.total)}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

