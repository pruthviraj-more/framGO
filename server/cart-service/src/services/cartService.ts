import type { CartWithItems, ICartRepository } from '../repositories/cartRepository.js';
import type { AddCartItemInput } from '../validators/cartValidators.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

const FREE_SHIPPING_AND_GIFT_THRESHOLD_CENTS = 8000;

export interface CartSummary {
  cartId: string;
  userId: string;
  items: CartWithItems['items'];
  promoCode: string | null;
  discountPercent: number;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  freeShippingThresholdCents: number;
  amountRemainingForFreeShippingCents: number;
  freeGiftUnlocked: boolean;
}

function buildCartSummary(cart: CartWithItems): CartSummary {
  const subtotalCents = cart.items.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0
  );
  const discountCents = Math.round((subtotalCents * cart.discountPercent) / 100);
  const totalCents = Math.max(0, subtotalCents - discountCents);
  const amountRemainingForFreeShippingCents = Math.max(
    0,
    FREE_SHIPPING_AND_GIFT_THRESHOLD_CENTS - totalCents
  );

  return {
    cartId: cart.id,
    userId: cart.userId,
    items: cart.items,
    promoCode: cart.promoCode,
    discountPercent: cart.discountPercent,
    subtotalCents,
    discountCents,
    totalCents,
    freeShippingThresholdCents: FREE_SHIPPING_AND_GIFT_THRESHOLD_CENTS,
    amountRemainingForFreeShippingCents,
    freeGiftUnlocked: totalCents >= FREE_SHIPPING_AND_GIFT_THRESHOLD_CENTS,
  };
}

export class CartService {
  private readonly repo: ICartRepository;

  constructor(repo: ICartRepository) {
    this.repo = repo;
  }

  async getCart(userId: string): Promise<CartSummary> {
    const cart = await this.repo.getOrCreateCart(userId);
    return buildCartSummary(cart);
  }

  async addItem(userId: string, input: AddCartItemInput): Promise<CartSummary> {
    const cart = await this.repo.getOrCreateCart(userId);
    await this.repo.upsertItem(cart.id, {
      sku: input.sku,
      productName: input.productName,
      unitPriceCents: input.unitPriceCents,
      quantity: input.quantity,
      isSubscription: input.isSubscription,
      refillCadenceDays: input.isSubscription ? input.refillCadenceDays ?? 30 : null,
    });
    const updated = await this.repo.getOrCreateCart(userId);
    return buildCartSummary(updated);
  }

  async updateItemQuantity(userId: string, sku: string, quantity: number): Promise<CartSummary> {
    const cart = await this.repo.getOrCreateCart(userId);
    const updated = await this.repo.updateItemQuantity(cart.id, sku, quantity);
    if (!updated) {
      throw new NotFoundError(`Item with SKU '${sku}' not found in cart`);
    }
    const refreshed = await this.repo.getOrCreateCart(userId);
    return buildCartSummary(refreshed);
  }

  async removeItem(userId: string, sku: string): Promise<CartSummary> {
    const cart = await this.repo.getOrCreateCart(userId);
    const removed = await this.repo.removeItem(cart.id, sku);
    if (!removed) {
      throw new NotFoundError(`Item with SKU '${sku}' not found in cart`);
    }
    const refreshed = await this.repo.getOrCreateCart(userId);
    return buildCartSummary(refreshed);
  }

  async applyPromoCode(userId: string, code: string): Promise<CartSummary> {
    const cart = await this.repo.getOrCreateCart(userId);
    const promo = await this.repo.findPromoByCode(code);
    if (!promo) {
      throw new ValidationError(`Promo code '${code}' is invalid or inactive`);
    }
    if (promo.expiresAt && promo.expiresAt.getTime() <= Date.now()) {
      throw new ValidationError(`Promo code '${code}' has expired`);
    }

    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.unitPriceCents * item.quantity,
      0
    );
    if (subtotal < promo.minSubtotalCents) {
      throw new ValidationError(
        `Promo code '${code}' requires a minimum subtotal of ${promo.minSubtotalCents} cents`
      );
    }

    await this.repo.applyPromo(cart.id, promo.code, promo.discountPercent);
    const refreshed = await this.repo.getOrCreateCart(userId);
    return buildCartSummary(refreshed);
  }

  async clearCart(userId: string): Promise<void> {
    const cart = await this.repo.getOrCreateCart(userId);
    await this.repo.clearCart(cart.id);
  }
}
