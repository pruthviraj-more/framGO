import { test, describe } from 'node:test';
import assert from 'node:assert';
import { calculateCartSummary, VALID_PROMO_CODES, FREE_SHIPPING_THRESHOLD, FREE_GIFT_THRESHOLD, FREE_GIFT_NAME } from '../src/services/cartService';
import type { CartItem } from '../src/types/cart';
import type { Product } from '../src/types/product';

const mockProduct: Product = {
  id: 'test-p1',
  slug: 'cold-filtered-whey-isolate',
  name: 'Cold-Filtered Whey Isolate',
  subtitle: 'Bioactive Matrix',
  category: 'supplements',
  subcategory: 'Protein',
  discipline: ['crossfit'],
  formFactor: 'powder',
  description: 'Test description',
  editorialBlurb: 'Test blurb',
  price: 92.00,
  rating: 4.95,
  reviewCount: 300,
  images: ['https://example.com/img.jpg'],
  variants: [
    {
      id: 'v1',
      sku: 'SKU-1',
      title: 'Vanilla 2.2kg',
      price: 92.00,
      inStock: true,
      inventoryCount: 10,
      attributes: {},
    },
  ],
  inStock: true,
  featured: true,
  trending: true,
  purityScore: 99.8,
  keyBenefits: ['Fast absorption'],
  tags: ['protein'],
};

describe('Cart Calculation Engine Tests (MNC Standards)', () => {
  test('Empty cart returns 0 values and correct free shipping target', () => {
    const summary = calculateCartSummary([]);
    assert.strictEqual(summary.subtotal, 0);
    assert.strictEqual(summary.discountTotal, 0);
    assert.strictEqual(summary.amountNeededForFreeShipping, FREE_SHIPPING_THRESHOLD);
    assert.strictEqual(summary.unlockedFreeGift, false);
  });

  test('Subtotal over $80 unlocks complimentary carbon-neutral shipping', () => {
    const items: CartItem[] = [
      {
        id: 'cart-1',
        product: mockProduct,
        variant: mockProduct.variants[0],
        quantity: 1,
        isSubscription: false,
        unitPrice: 92.00,
        totalPrice: 92.00,
      },
    ];

    const summary = calculateCartSummary(items, null, 'standard-carbon');
    assert.strictEqual(summary.subtotal, 92.00);
    assert.strictEqual(summary.shippingTotal, 0);
    assert.strictEqual(summary.amountNeededForFreeShipping, 0);
  });

  test('Subtotal under $80 incurs standard shipping fee', () => {
    const items: CartItem[] = [
      {
        id: 'cart-1',
        product: mockProduct,
        variant: mockProduct.variants[0],
        quantity: 1,
        isSubscription: false,
        unitPrice: 40.00,
        totalPrice: 40.00,
      },
    ];

    const summary = calculateCartSummary(items, null, 'standard-carbon');
    assert.strictEqual(summary.shippingTotal, 6.50);
    assert.strictEqual(summary.amountNeededForFreeShipping, 40.00);
  });

  test('Subtotal over $120 unlocks free gift (Stainless Shaker Pro)', () => {
    const items: CartItem[] = [
      {
        id: 'cart-1',
        product: mockProduct,
        variant: mockProduct.variants[0],
        quantity: 2,
        isSubscription: false,
        unitPrice: 92.00,
        totalPrice: 184.00,
      },
    ];

    const summary = calculateCartSummary(items);
    assert.strictEqual(summary.unlockedFreeGift, true);
    assert.strictEqual(summary.freeGiftName, FREE_GIFT_NAME);
  });

  test('TRAIN20 voucher accurately applies 20% discount across items', () => {
    const items: CartItem[] = [
      {
        id: 'cart-1',
        product: mockProduct,
        variant: mockProduct.variants[0],
        quantity: 1,
        isSubscription: false,
        unitPrice: 100.00,
        totalPrice: 100.00,
      },
    ];

    const promo = VALID_PROMO_CODES['TRAIN20'];
    const summary = calculateCartSummary(items, promo);
    assert.strictEqual(summary.discountTotal, 20.00);
    assert.strictEqual(summary.total, 80.00 + summary.shippingTotal + summary.estimatedTax);
  });
});
