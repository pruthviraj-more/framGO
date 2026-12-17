import { Product, ProductVariant } from './product';

export interface CartItem {
  id: string; // unique item id in cart (product.id + variant.id + subscription)
  product: Product;
  variant: ProductVariant;
  quantity: number;
  isSubscription: boolean;
  subscriptionIntervalMonths?: number; // e.g. 1 month (30 days), 2 months (60 days)
  unitPrice: number;
  totalPrice: number;
}

export interface PromoCode {
  code: string;
  discountPercentage: number;
  discountAmount?: number;
  description: string;
  minimumOrderValue?: number;
}

export type DispatchTierId = 'standard-carbon' | 'express-priority' | 'overnight-redline';

export interface DispatchTier {
  id: DispatchTierId;
  name: string;
  description: string;
  price: number;
  estimatedDelivery: string;
  isCarbonNeutral: boolean;
  isColdChain: boolean;
}

export interface CartSummary {
  subtotal: number;
  discountTotal: number;
  appliedPromo?: PromoCode;
  shippingTotal: number;
  estimatedTax: number;
  total: number;
  freeShippingThreshold: number;
  amountNeededForFreeShipping: number;
  unlockedFreeGift: boolean;
  freeGiftName: string;
}

