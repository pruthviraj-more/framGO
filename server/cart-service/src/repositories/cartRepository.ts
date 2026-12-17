import { Cart, type CartAttributes } from '../models/Cart.js';
import { CartItem, type CartItemAttributes } from '../models/CartItem.js';
import { PromoCode, type PromoCodeAttributes } from '../models/PromoCode.js';

export interface CartWithItems extends CartAttributes {
  items: CartItemAttributes[];
}

export interface UpsertCartItemPayload {
  sku: string;
  productName: string;
  unitPriceCents: number;
  quantity: number;
  isSubscription: boolean;
  refillCadenceDays: number | null;
}

export interface ICartRepository {
  getOrCreateCart(userId: string): Promise<CartWithItems>;
  upsertItem(cartId: string, item: UpsertCartItemPayload): Promise<void>;
  updateItemQuantity(cartId: string, sku: string, quantity: number): Promise<boolean>;
  removeItem(cartId: string, sku: string): Promise<boolean>;
  clearCart(cartId: string): Promise<void>;
  applyPromo(cartId: string, promoCode: string | null, discountPercent: number): Promise<void>;
  findPromoByCode(code: string): Promise<PromoCodeAttributes | null>;
}

export class SequelizeCartRepository implements ICartRepository {
  async getOrCreateCart(userId: string): Promise<CartWithItems> {
    const [cart] = await Cart.findOrCreate({
      where: { userId },
      defaults: { userId, promoCode: null, discountPercent: 0 },
    });
    const items = await CartItem.findAll({
      where: { cartId: cart.id },
      order: [['createdAt', 'ASC']],
    });
    return {
      ...cart.get({ plain: true }),
      items: items.map((i) => i.get({ plain: true })),
    };
  }

  async upsertItem(cartId: string, item: UpsertCartItemPayload): Promise<void> {
    const existing = await CartItem.findOne({ where: { cartId, sku: item.sku } });
    if (existing) {
      existing.quantity += item.quantity;
      existing.unitPriceCents = item.unitPriceCents;
      existing.isSubscription = item.isSubscription;
      existing.refillCadenceDays = item.refillCadenceDays;
      await existing.save();
      return;
    }
    await CartItem.create({ cartId, ...item });
  }

  async updateItemQuantity(cartId: string, sku: string, quantity: number): Promise<boolean> {
    const [affected] = await CartItem.update({ quantity }, { where: { cartId, sku } });
    return affected > 0;
  }

  async removeItem(cartId: string, sku: string): Promise<boolean> {
    const deleted = await CartItem.destroy({ where: { cartId, sku } });
    return deleted > 0;
  }

  async clearCart(cartId: string): Promise<void> {
    await CartItem.destroy({ where: { cartId } });
    await Cart.update({ promoCode: null, discountPercent: 0 }, { where: { id: cartId } });
  }

  async applyPromo(cartId: string, promoCode: string | null, discountPercent: number): Promise<void> {
    await Cart.update({ promoCode, discountPercent }, { where: { id: cartId } });
  }

  async findPromoByCode(code: string): Promise<PromoCodeAttributes | null> {
    const promo = await PromoCode.findOne({ where: { code: code.toUpperCase(), isActive: true } });
    return promo ? promo.get({ plain: true }) : null;
  }
}
