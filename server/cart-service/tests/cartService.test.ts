import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_ACCESS_SECRET = 'test-access-secret-minimum-32-characters-long';

import { CartService } from '../src/services/cartService.js';
import type {
  CartWithItems,
  ICartRepository,
  UpsertCartItemPayload,
} from '../src/repositories/cartRepository.js';
import type { PromoCodeAttributes } from '../src/models/PromoCode.js';
import { ValidationError } from '../src/utils/errors.js';

class InMemoryCartRepo implements ICartRepository {
  private carts = new Map<string, CartWithItems>();
  private promos: PromoCodeAttributes[] = [
    {
      id: 'promo-1',
      code: 'TRAIN20',
      discountPercent: 20,
      minSubtotalCents: 5000,
      isActive: true,
      expiresAt: null,
    },
  ];

  async getOrCreateCart(userId: string): Promise<CartWithItems> {
    const existing = this.carts.get(userId);
    if (existing) return existing;
    const created: CartWithItems = {
      id: `cart-${this.carts.size + 1}`,
      userId,
      promoCode: null,
      discountPercent: 0,
      items: [],
    };
    this.carts.set(userId, created);
    return created;
  }

  async upsertItem(cartId: string, item: UpsertCartItemPayload): Promise<void> {
    for (const cart of this.carts.values()) {
      if (cart.id === cartId) {
        const existing = cart.items.find((i) => i.sku === item.sku);
        if (existing) {
          existing.quantity += item.quantity;
        } else {
          cart.items.push({ id: `ci-${cart.items.length + 1}`, cartId, ...item });
        }
      }
    }
  }

  async updateItemQuantity(cartId: string, sku: string, quantity: number): Promise<boolean> {
    for (const cart of this.carts.values()) {
      if (cart.id === cartId) {
        const found = cart.items.find((i) => i.sku === sku);
        if (!found) return false;
        found.quantity = quantity;
        return true;
      }
    }
    return false;
  }

  async removeItem(cartId: string, sku: string): Promise<boolean> {
    for (const cart of this.carts.values()) {
      if (cart.id === cartId) {
        const idx = cart.items.findIndex((i) => i.sku === sku);
        if (idx === -1) return false;
        cart.items.splice(idx, 1);
        return true;
      }
    }
    return false;
  }

  async clearCart(cartId: string): Promise<void> {
    for (const cart of this.carts.values()) {
      if (cart.id === cartId) {
        cart.items = [];
        cart.promoCode = null;
        cart.discountPercent = 0;
      }
    }
  }

  async applyPromo(cartId: string, promoCode: string | null, discountPercent: number): Promise<void> {
    for (const cart of this.carts.values()) {
      if (cart.id === cartId) {
        cart.promoCode = promoCode;
        cart.discountPercent = discountPercent;
      }
    }
  }

  async findPromoByCode(code: string): Promise<PromoCodeAttributes | null> {
    return this.promos.find((p) => p.code === code.toUpperCase() && p.isActive) ?? null;
  }
}

describe('CartService', () => {
  it('calculates free shipping threshold and unlocks free gift over $80', async () => {
    const service = new CartService(new InMemoryCartRepo());
    const summary = await service.addItem('user-1', {
      sku: 'KL-WHEY-VAN-22',
      productName: 'Cold-Filtered Whey Isolate 2.2kg',
      unitPriceCents: 9200,
      quantity: 1,
      isSubscription: false,
      refillCadenceDays: null,
    });

    assert.equal(summary.subtotalCents, 9200);
    assert.equal(summary.freeGiftUnlocked, true);
    assert.equal(summary.amountRemainingForFreeShippingCents, 0);
  });

  it('applies valid TRAIN20 promo code and rejects invalid code', async () => {
    const service = new CartService(new InMemoryCartRepo());
    await service.addItem('user-2', {
      sku: 'KL-WHEY-VAN-22',
      productName: 'Cold-Filtered Whey Isolate 2.2kg',
      unitPriceCents: 10000,
      quantity: 1,
      isSubscription: false,
      refillCadenceDays: null,
    });

    const discounted = await service.applyPromoCode('user-2', 'TRAIN20');
    assert.equal(discounted.discountCents, 2000);
    assert.equal(discounted.totalCents, 8000);

    await assert.rejects(() => service.applyPromoCode('user-2', 'INVALID'), ValidationError);
  });
});
