import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, CartSummary, DispatchTierId, PromoCode } from '../types/cart';
import { Product, ProductVariant } from '../types/product';
import { calculateCartSummary, VALID_PROMO_CODES } from '../services/cartService';
import { storage } from '../utils/storage';

const CART_STORAGE_KEY = 'kinetic_cart_items';
const PROMO_STORAGE_KEY = 'kinetic_active_promo';

interface CartContextType {
  items: CartItem[];
  isDrawerOpen: boolean;
  summary: CartSummary;
  appliedPromo: PromoCode | null;
  selectedDispatchTier: DispatchTierId;
  totalQuantity: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (
    product: Product,
    variant: ProductVariant,
    quantity?: number,
    isSubscription?: boolean,
    subscriptionMonths?: number
  ) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  removePromoCode: () => void;
  selectDispatchTier: (tierId: DispatchTierId) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    return storage.get<CartItem[]>(CART_STORAGE_KEY, []);
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(() => {
    return storage.get<PromoCode | null>(PROMO_STORAGE_KEY, null);
  });
  const [selectedDispatchTier, setSelectedDispatchTier] = useState<DispatchTierId>('standard-carbon');

  useEffect(() => {
    storage.set(CART_STORAGE_KEY, items);
  }, [items]);

  useEffect(() => {
    storage.set(PROMO_STORAGE_KEY, appliedPromo);
  }, [appliedPromo]);

  const summary = calculateCartSummary(items, appliedPromo, selectedDispatchTier);

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  const openDrawer = (): void => setIsDrawerOpen(true);
  const closeDrawer = (): void => setIsDrawerOpen(false);

  const addToCart = (
    product: Product,
    variant: ProductVariant,
    quantity: number = 1,
    isSubscription: boolean = false,
    subscriptionMonths: number = 1
  ): void => {
    const unitPrice = isSubscription
      ? Number((variant.price * 0.85).toFixed(2)) // 15% discount
      : variant.price;

    const itemId = `${product.id}-${variant.id}-${isSubscription ? 'sub' : 'one'}`;

    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.id === itemId);
      if (existingIndex > -1) {
        const next = [...prevItems];
        const existing = next[existingIndex];
        const newQty = existing.quantity + quantity;
        next[existingIndex] = {
          ...existing,
          quantity: newQty,
          totalPrice: Number((newQty * unitPrice).toFixed(2)),
        };
        return next;
      }

      const newItem: CartItem = {
        id: itemId,
        product,
        variant,
        quantity,
        isSubscription,
        subscriptionIntervalMonths: isSubscription ? subscriptionMonths : undefined,
        unitPrice,
        totalPrice: Number((quantity * unitPrice).toFixed(2)),
      };

      return [...prevItems, newItem];
    });

    setIsDrawerOpen(true);
  };

  const removeFromCart = (itemId: string): void => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number): void => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            quantity,
            totalPrice: Number((quantity * item.unitPrice).toFixed(2)),
          };
        }
        return item;
      })
    );
  };

  const applyPromoCode = (code: string): { success: boolean; message: string } => {
    const clean = code.trim().toUpperCase();
    const promo = VALID_PROMO_CODES[clean];
    if (promo) {
      setAppliedPromo(promo);
      return { success: true, message: `Promo code ${clean} applied: ${promo.discountPercentage}% off.` };
    }
    return { success: false, message: 'That promo code is invalid or expired.' };
  };

  const removePromoCode = (): void => {
    setAppliedPromo(null);
  };

  const selectDispatchTier = (tierId: DispatchTierId): void => {
    setSelectedDispatchTier(tierId);
  };

  const clearCart = (): void => {
    setItems([]);
    setAppliedPromo(null);
    storage.remove(CART_STORAGE_KEY);
    storage.remove(PROMO_STORAGE_KEY);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        summary,
        appliedPromo,
        selectedDispatchTier,
        totalQuantity,
        openDrawer,
        closeDrawer,
        addToCart,
        removeFromCart,
        updateQuantity,
        applyPromoCode,
        removePromoCode,
        selectDispatchTier,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

