import type { CartItem, CartSummary, DispatchTier, PromoCode } from '../types/cart';

export const VALID_PROMO_CODES: Record<string, PromoCode> = {
  TRAIN20: {
    code: 'TRAIN20',
    discountPercentage: 20,
    description: 'Kinetic Launch Promo — 20% Off',
  },
  KINETIC10: {
    code: 'KINETIC10',
    discountPercentage: 10,
    description: 'Athlete Welcome Code — 10% Off',
  },
  ELITE15: {
    code: 'ELITE15',
    discountPercentage: 15,
    description: 'Tier 2 Member Pass — 15% Off',
  },
};

export const DISPATCH_TIERS: DispatchTier[] = [
  {
    id: 'standard-carbon',
    name: 'FedEx Carbon-Neutral Ground',
    description: 'Ships from our Austin center with carbon offsets. Temperature is monitored.',
    price: 0.00, // free over $80, calculated dynamically
    estimatedDelivery: '3-4 Business Days',
    isCarbonNeutral: true,
    isColdChain: false,
  },
  {
    id: 'express-priority',
    name: 'Priority Air Express',
    description: 'Fast air delivery, packed at our warehouse within 2 hours.',
    price: 9.00,
    estimatedDelivery: '1-2 Business Days',
    isCarbonNeutral: true,
    isColdChain: true,
  },
  {
    id: 'overnight-redline',
    name: 'Overnight Red-Line Guaranteed',
    description: 'Guaranteed next morning delivery with temperature tracking the whole way.',
    price: 18.00,
    estimatedDelivery: 'Next Business Day by 10:30 AM',
    isCarbonNeutral: false,
    isColdChain: true,
  },
];

export const FREE_SHIPPING_THRESHOLD = 80.00;
export const FREE_GIFT_THRESHOLD = 120.00;
export const FREE_GIFT_NAME = 'Medical-Grade Stainless Shaker Pro (750ml)';

export const calculateCartSummary = (
  items: CartItem[],
  appliedPromo?: PromoCode | null,
  selectedTierId: string = 'standard-carbon'
): CartSummary => {
  const subtotal = items.reduce((acc, item) => acc + item.totalPrice, 0);

  let discountTotal = 0;
  if (appliedPromo) {
    discountTotal = (subtotal * appliedPromo.discountPercentage) / 100;
  }

  const freeShippingThreshold = FREE_SHIPPING_THRESHOLD;
  const isFreeStandardShipping = subtotal >= freeShippingThreshold;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const unlockedFreeGift = subtotal >= FREE_GIFT_THRESHOLD;

  const selectedTier = DISPATCH_TIERS.find((t) => t.id === selectedTierId) || DISPATCH_TIERS[0];
  let shippingTotal = selectedTier.price;

  if (selectedTier.id === 'standard-carbon') {
    shippingTotal = isFreeStandardShipping ? 0 : 6.50;
  }

  // Estimated Tax (approx 8.25% state sales tax)
  const taxableBase = Math.max(0, subtotal - discountTotal);
  const estimatedTax = taxableBase * 0.0825;

  const total = Math.max(0, taxableBase + shippingTotal + estimatedTax);

  return {
    subtotal,
    discountTotal,
    appliedPromo: appliedPromo || undefined,
    shippingTotal,
    estimatedTax,
    total,
    freeShippingThreshold,
    amountNeededForFreeShipping,
    unlockedFreeGift,
    freeGiftName: FREE_GIFT_NAME,
  };
};
