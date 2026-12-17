import { test, describe } from 'node:test';
import assert from 'node:assert';
import { orderService } from '../src/services/orderService';
import { CartItem, DispatchTier } from '../src/types/cart';
import { ShippingAddressFormData, PaymentFormData } from '../utils/validation';
import { productService } from '../src/services/productService';

const mockAddress: ShippingAddressFormData = {
  fullName: 'Marcus Vance',
  email: 'marcus.vance@kineticlab.io',
  phone: '+15128904412',
  addressLine1: '401 Colorado Street',
  city: 'Austin',
  state: 'TX',
  postalCode: '78701',
  country: 'United States',
  facilityType: 'residential',
};

const mockPayment: PaymentFormData = {
  cardNumber: '4242424242424242',
  cardHolder: 'Marcus Vance',
  expiry: '12/28',
  cvv: '884',
};

const standardTier: DispatchTier = {
  id: 'standard-carbon',
  name: 'Standard Carbon',
  description: 'Standard',
  price: 0,
  estimatedDelivery: '3 Days',
  isCarbonNeutral: true,
  isColdChain: false,
};

describe('Production Security & Price Tampering Defenses (Zero-Trust Model)', () => {
  test('Attack Scenario 1: DevTools Price Tampering is completely overridden by server authoritative price', async () => {
    const products = await productService.getAllProducts();
    const flagship = products.find((p) => p.slug === 'cold-filtered-whey-isolate')!;
    const variant = flagship.variants[0]; // Real price is $92.00

    // Attacker modifies unitPrice to $0.01 in browser devtools / network interception
    const maliciousItem: CartItem = {
      id: `${flagship.id}-${variant.id}-one`,
      product: flagship,
      variant: variant,
      quantity: 1,
      isSubscription: false,
      unitPrice: 0.01, // TAMPERED!
      totalPrice: 0.01, // TAMPERED!
    };

    // Client attempts to pass 0.01 as subtotal
    const order = await orderService.placeOrder(
      [maliciousItem],
      mockAddress,
      standardTier,
      mockPayment,
      0.01,
      0
    );

    // Assert that the order service refused the $0.01 and charged the real $92.00!
    assert.strictEqual(order.subtotal, 92.00);
    assert.strictEqual(order.items[0].unitPrice, 92.00);
    assert.strictEqual(order.items[0].totalPrice, 92.00);
    assert.strictEqual(order.total > 90.00, true);
  });

  test('Attack Scenario 2: Negative Quantity attack to reduce subtotal is blocked with Security Exception', async () => {
    const products = await productService.getAllProducts();
    const flagship = products.find((p) => p.slug === 'cold-filtered-whey-isolate')!;
    const variant = flagship.variants[0];

    const maliciousItem: CartItem = {
      id: `${flagship.id}-${variant.id}-one`,
      product: flagship,
      variant: variant,
      quantity: -5, // TAMPERED NEGATIVE QUANTITY!
      isSubscription: false,
      unitPrice: 92.00,
      totalPrice: -460.00,
    };

    await assert.rejects(
      async () => {
        await orderService.placeOrder([maliciousItem], mockAddress, standardTier, mockPayment);
      },
      {
        message: /SECURITY_VIOLATION: Invalid quantity parameter/,
      }
    );
  });

  test('Attack Scenario 3: Forged Promo Voucher Code is rejected and ignored', async () => {
    const products = await productService.getAllProducts();
    const flagship = products.find((p) => p.slug === 'cold-filtered-whey-isolate')!;
    const variant = flagship.variants[0];

    const normalItem: CartItem = {
      id: `${flagship.id}-${variant.id}-one`,
      product: flagship,
      variant: variant,
      quantity: 1,
      isSubscription: false,
      unitPrice: 92.00,
      totalPrice: 92.00,
    };

    // Attacker crafts a 99% off discount code 'HACK99'
    const order = await orderService.placeOrder(
      [normalItem],
      mockAddress,
      standardTier,
      mockPayment,
      undefined,
      undefined,
      'HACK99' // FAKE CODE
    );

    // Assert discount is 0
    assert.strictEqual(order.discountTotal, 0);
    assert.strictEqual(order.promoCode, undefined);
  });

  test('Attack Scenario 4: Unauthorized Fake Product ID Injection is blocked', async () => {
    const fakeProduct: any = {
      id: 'fake-injection-product-666',
      name: 'Free Gold Bar',
      variants: [{ id: 'v-fake', price: 0.00, inStock: true, inventoryCount: 999 }],
    };

    const maliciousItem: CartItem = {
      id: 'fake-item',
      product: fakeProduct,
      variant: fakeProduct.variants[0],
      quantity: 1,
      isSubscription: false,
      unitPrice: 0.00,
      totalPrice: 0.00,
    };

    await assert.rejects(
      async () => {
        await orderService.placeOrder([maliciousItem], mockAddress, standardTier, mockPayment);
      },
      {
        message: /SECURITY_VIOLATION: Unrecognized product ID/,
      }
    );
  });

  test('Attack Scenario 5: XSS script injection in delivery address is contextually HTML escaped', async () => {
    const products = await productService.getAllProducts();
    const flagship = products[0];

    const maliciousAddress: ShippingAddressFormData = {
      ...mockAddress,
      fullName: '<script>alert("XSS")</script> Marcus',
      addressLine1: '401 Colorado <img src=x onerror=alert(1)>',
    };

    const item: CartItem = {
      id: 'item-1',
      product: flagship,
      variant: flagship.variants[0],
      quantity: 1,
      isSubscription: false,
      unitPrice: flagship.variants[0].price,
      totalPrice: flagship.variants[0].price,
    };

    const order = await orderService.placeOrder([item], maliciousAddress, standardTier, mockPayment);

    // Check that <script> is escaped to &lt;script&gt;
    assert.strictEqual(order.shippingAddress.fullName.includes('<script>'), false);
    assert.strictEqual(order.shippingAddress.fullName.includes('&lt;script&gt;'), true);
    assert.strictEqual(order.shippingAddress.addressLine1.includes('<img'), false);
    assert.strictEqual(order.shippingAddress.addressLine1.includes('&lt;img'), true);
  });
});
