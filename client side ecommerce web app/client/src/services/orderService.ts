import { Order, OrderStatus, TrackingMilestone } from '../types/order';
import { CartItem, DispatchTier } from '../types/cart';
import { ShippingAddressFormData, PaymentFormData } from '../utils/validation';
import { storage } from '../utils/storage';
import { logger } from '../utils/logger';
import { productService } from './productService';
import { VALID_PROMO_CODES, DISPATCH_TIERS, FREE_SHIPPING_THRESHOLD } from './cartService';
import { sanitizeString } from '../utils/formatters';

const ORDERS_STORAGE_KEY = 'kinetic_placed_orders';

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-94021',
    orderNumber: 'KL-94021',
    createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    customer: {
      name: 'Marcus Vance',
      email: 'marcus.vance@kineticlab.io',
      phone: '+1 (512) 890-4412',
      tier: 'Elite Member',
    },
    items: [
      {
        id: 'cart-item-sample-1',
        product: {
          id: 'prod-supp-01',
          slug: 'cold-filtered-whey-isolate',
          name: 'Cold-Filtered Whey Isolate',
          subtitle: 'Pure Filtered Whey Isolate',
          category: 'supplements',
          subcategory: 'Protein Powder',
          discipline: ['crossfit'],
          formFactor: 'powder',
          description: '',
          editorialBlurb: '',
          price: 92.00,
          rating: 4.95,
          reviewCount: 348,
          images: ['https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&w=600&q=80'],
          variants: [],
          inStock: true,
          featured: true,
          trending: true,
          purityScore: 99.8,
          keyBenefits: [],
          tags: [],
        },
        variant: {
          id: 'var-iso-vanilla-22',
          sku: 'KL-ISO-VAN-22K',
          title: 'Alpine Vanilla Bean — 2.2kg / 4.85 lbs',
          price: 92.00,
          inStock: true,
          inventoryCount: 42,
          attributes: { flavor: 'Alpine Vanilla Bean' },
        },
        quantity: 1,
        isSubscription: true,
        subscriptionIntervalMonths: 1,
        unitPrice: 78.20,
        totalPrice: 78.20,
      },
    ],
    shippingAddress: {
      fullName: 'Marcus Vance',
      email: 'marcus.vance@kineticlab.io',
      phone: '+1 (512) 890-4412',
      addressLine1: '401 Colorado Street, Suite 1900',
      city: 'Austin',
      state: 'TX',
      postalCode: '78701',
      country: 'United States',
      facilityType: 'residential',
    },
    shippingTier: {
      id: 'express-priority',
      name: 'Priority Air Express',
      description: 'Fast air delivery, packed quickly at our warehouse',
      price: 9.00,
      estimatedDelivery: 'Tomorrow by 2:00 PM CST',
      isCarbonNeutral: true,
      isColdChain: true,
    },
    payment: {
      method: 'credit_card',
      cardLastFour: '4242',
      cardBrand: 'Visa Signature',
      transactionId: 'TXN-994021-STRIPE',
      paidAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    },
    subtotal: 108.20,
    discountTotal: 0,
    shippingFee: 9.00,
    taxAmount: 8.93,
    total: 126.13,
    status: 'out_for_delivery',
    estimatedDeliveryDate: 'Tomorrow at 2:00 PM CST',
    trackingNumber: 'FX-889102-KL',
    trackingCarrier: 'FedEx Carbon-Neutral',
    coaBatchLotNumber: '29-KL-9-VERIFIED',
    invoicePdfUrl: '/documents/invoice-kl-94021.pdf',
    trackingMilestones: [
      {
        status: 'confirmed',
        title: 'Order Confirmed & Payment Captured',
        location: 'Kinetic Lab Central API',
        timestamp: new Date(Date.now() - 36 * 3600 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        completed: true,
        telemetryNote: 'PCI-DSS Verified Auth token #994021',
      },
    ],
  },
];

class OrderService {
  private orders: Order[] = [];

  constructor() {
    this.initOrders();
  }

  private initOrders(): void {
    const saved = storage.get<Order[] | null>(ORDERS_STORAGE_KEY, null);
    if (saved && Array.isArray(saved) && saved.length > 0) {
      this.orders = saved;
    } else {
      this.orders = [...INITIAL_ORDERS];
      storage.set(ORDERS_STORAGE_KEY, this.orders);
    }
  }

  public async getOrderById(orderId: string): Promise<Order | null> {
    const match = this.orders.find(
      (o) => o.id === orderId || o.orderNumber.toLowerCase() === orderId.toLowerCase()
    );
    return match ? { ...match } : null;
  }

  public async getCustomerOrders(email?: string): Promise<Order[]> {
    if (!email) return [...this.orders];
    return this.orders.filter((o) => o.customer.email.toLowerCase() === email.toLowerCase());
  }

  /**
   * Enterprise-Grade Zero-Trust Order Execution Engine.
   * NEVER TRUST CLIENT-SIDE PRICES, DISCOUNTS, OR TOTALS.
   * Completely reconciles prices against authoritative database/productService.
   */
  public async placeOrder(
    clientItems: CartItem[],
    shippingAddress: ShippingAddressFormData,
    clientShippingTier: DispatchTier,
    paymentData: PaymentFormData,
    _clientSubtotal?: number, // Ignored for security
    _clientDiscountTotal?: number, // Ignored for security
    clientPromoCode?: string
  ): Promise<Order> {
    const correlationId = logger.createCorrelationId();
    logger.info('OrderService', 'Beginning secure zero-trust order execution', {
      itemCount: clientItems.length,
      correlationId,
    });

    if (!clientItems || clientItems.length === 0) {
      throw new Error('SECURITY_VIOLATION: Cannot process empty order');
    }

    // 1. SERVER-SIDE RECONCILIATION OF ITEMS & PRICES
    let authoritativeSubtotal = 0;
    const validatedItems: CartItem[] = [];

    for (const item of clientItems) {
      // Validate Quantity Bounds (Anti-Negative Quantity / Overflow Attacks)
      if (!Number.isInteger(item.quantity) || item.quantity <= 0 || item.quantity > 99) {
        logger.error('OrderService', `SECURITY_ATTACK_DETECTED: Invalid quantity ${item.quantity}`, null, {
          item,
          correlationId,
        });
        throw new Error(`SECURITY_VIOLATION: Invalid quantity parameter: ${item.quantity}`);
      }

      // Authoritative Product Lookup
      const authProduct = await productService.getProductById(item.product.id);
      if (!authProduct) {
        logger.error('OrderService', `SECURITY_ATTACK_DETECTED: Unknown product ID ${item.product.id}`, null, {
          productId: item.product.id,
          correlationId,
        });
        throw new Error(`SECURITY_VIOLATION: Unrecognized product ID: ${item.product.id}`);
      }

      // Authoritative Variant Lookup
      const authVariant = authProduct.variants.find((v) => v.id === item.variant.id);
      if (!authVariant) {
        logger.error('OrderService', `SECURITY_ATTACK_DETECTED: Unknown variant ID ${item.variant.id}`, null, {
          variantId: item.variant.id,
          correlationId,
        });
        throw new Error(`SECURITY_VIOLATION: Unrecognized variant ID: ${item.variant.id}`);
      }

      // Stock Check
      if (!authVariant.inStock || authVariant.inventoryCount < item.quantity) {
        throw new Error(`OUT_OF_STOCK: ${authProduct.name} (${authVariant.title}) has insufficient inventory`);
      }

      // Compute Authoritative Unit Price (15% discount if subscription)
      const expectedUnitPrice = item.isSubscription
        ? Number((authVariant.price * 0.85).toFixed(2))
        : authVariant.price;

      // Price Tampering Detection & Telemetry Alert
      if (Math.abs(item.unitPrice - expectedUnitPrice) > 0.01) {
        logger.warn(
          'OrderService',
          `SECURITY_TAMPERING_INTERCEPTED: Client submitted price ${item.unitPrice}, server resolved ${expectedUnitPrice}`,
          {
            productId: authProduct.id,
            variantId: authVariant.id,
            clientPrice: item.unitPrice,
            authoritativePrice: expectedUnitPrice,
            correlationId,
          }
        );
      }

      const authoritativeItemTotal = Number((item.quantity * expectedUnitPrice).toFixed(2));
      authoritativeSubtotal += authoritativeItemTotal;

      validatedItems.push({
        id: `${authProduct.id}-${authVariant.id}-${item.isSubscription ? 'sub' : 'one'}`,
        product: authProduct,
        variant: authVariant,
        quantity: item.quantity,
        isSubscription: Boolean(item.isSubscription),
        subscriptionIntervalMonths: item.subscriptionIntervalMonths,
        unitPrice: expectedUnitPrice, // Overridden with server price!
        totalPrice: authoritativeItemTotal, // Overridden with server price!
      });
    }

    authoritativeSubtotal = Number(authoritativeSubtotal.toFixed(2));

    // 2. SERVER-SIDE PROMO CODE VALIDATION
    let authoritativeDiscountTotal = 0;
    let validatedPromoCode: string | undefined = undefined;

    if (clientPromoCode && clientPromoCode.trim()) {
      const cleanCode = clientPromoCode.trim().toUpperCase();
      const validPromo = VALID_PROMO_CODES[cleanCode];

      if (validPromo) {
        authoritativeDiscountTotal = Number(
          ((authoritativeSubtotal * validPromo.discountPercentage) / 100).toFixed(2)
        );
        validatedPromoCode = validPromo.code;
        logger.info('OrderService', `Server validated promo code: ${cleanCode}`, {
          discountPercentage: validPromo.discountPercentage,
          discountAmount: authoritativeDiscountTotal,
        });
      } else {
        logger.warn('OrderService', `SECURITY_ALERT: Invalid or forged promo code ${cleanCode} ignored`);
      }
    }

    // 3. SERVER-SIDE SHIPPING TIER VALIDATION
    const matchedTier =
      DISPATCH_TIERS.find((t) => t.id === clientShippingTier.id) || DISPATCH_TIERS[0];

    let authoritativeShippingFee = matchedTier.price;
    if (matchedTier.id === 'standard-carbon') {
      // Only free if authoritative subtotal >= $80.00
      authoritativeShippingFee = authoritativeSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 6.50;
    }

    // 4. SERVER-SIDE TAX & GRAND TOTAL RECALCULATION
    const taxableBase = Math.max(0, authoritativeSubtotal - authoritativeDiscountTotal);
    const authoritativeTax = Number((taxableBase * 0.0825).toFixed(2));
    const authoritativeGrandTotal = Number(
      (taxableBase + authoritativeShippingFee + authoritativeTax).toFixed(2)
    );

    // 5. INPUT SANITIZATION (XSS & Injection Defense)
    const sanitizedAddress = {
      fullName: sanitizeString(shippingAddress.fullName),
      email: sanitizeString(shippingAddress.email),
      phone: sanitizeString(shippingAddress.phone),
      addressLine1: sanitizeString(shippingAddress.addressLine1),
      addressLine2: shippingAddress.addressLine2 ? sanitizeString(shippingAddress.addressLine2) : undefined,
      city: sanitizeString(shippingAddress.city),
      state: sanitizeString(shippingAddress.state),
      postalCode: sanitizeString(shippingAddress.postalCode),
      country: sanitizeString(shippingAddress.country),
      facilityType: shippingAddress.facilityType,
      deliveryGateCode: shippingAddress.deliveryGateCode
        ? sanitizeString(shippingAddress.deliveryGateCode)
        : undefined,
    };

    // 6. CREATION OF CONSIGNMENT RECORD
    await new Promise((resolve) => setTimeout(resolve, 500));

    const orderSeq = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `KL-${orderSeq}`;
    const orderId = `ord-${orderSeq}`;

    const initialMilestones: TrackingMilestone[] = [
      {
        status: 'confirmed',
        title: 'Order Confirmed & Payment Received',
        location: 'Kinetic Lab',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        completed: true,
        telemetryNote: `Payment confirmed • Ref: ${correlationId}`,
      },
      {
        status: 'lab_qa_verified',
        title: 'Lab Check & Batch Sealed',
        location: 'Austin Shipping Center',
        timestamp: 'In Progress',
        completed: false,
        telemetryNote: 'Batch lab test matched',
      },
      {
        status: 'dispatched_hub',
        title: 'Sent to Delivery Carrier',
        location: 'Austin Shipping Station',
        timestamp: 'Waiting for lab seal',
        completed: false,
      },
      {
        status: 'out_for_delivery',
        title: 'Out for Delivery',
        location: `${sanitizedAddress.city}, ${sanitizedAddress.state}`,
        timestamp: 'Estimated ' + matchedTier.estimatedDelivery,
        completed: false,
      },
      {
        status: 'delivered',
        title: 'Delivered',
        location: sanitizedAddress.addressLine1,
        timestamp: 'Waiting for dispatch',
        completed: false,
      },
    ];

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      createdAt: new Date().toISOString(),
      customer: {
        name: sanitizedAddress.fullName,
        email: sanitizedAddress.email,
        phone: sanitizedAddress.phone,
        tier: 'Athlete Member',
      },
      items: validatedItems,
      shippingAddress: sanitizedAddress,
      shippingTier: {
        ...matchedTier,
        price: authoritativeShippingFee,
      },
      payment: {
        method: 'credit_card',
        cardLastFour: paymentData.cardNumber.slice(-4),
        cardBrand: 'Mastercard / Visa (Tokenized)',
        transactionId: `TXN-${orderSeq}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
        paidAt: new Date().toISOString(),
      },
      subtotal: authoritativeSubtotal,
      discountTotal: authoritativeDiscountTotal,
      promoCode: validatedPromoCode,
      shippingFee: authoritativeShippingFee,
      taxAmount: authoritativeTax,
      total: authoritativeGrandTotal,
      status: 'confirmed' as OrderStatus,
      estimatedDeliveryDate: matchedTier.estimatedDelivery,
      trackingNumber: `FX-${orderSeq}-KL`,
      trackingCarrier: matchedTier.name,
      coaBatchLotNumber: `BATCH-KL-${orderSeq.toString().substring(0, 4)}`,
      invoicePdfUrl: `/documents/invoice-${orderNumber.toLowerCase()}.pdf`,
      trackingMilestones: initialMilestones,
    };

    this.orders.unshift(newOrder);
    storage.set(ORDERS_STORAGE_KEY, this.orders);

    logger.info('OrderService', `Order successfully placed: #${orderNumber} for total $${authoritativeGrandTotal}`, {
      orderId,
      correlationId,
    });

    return newOrder;
  }
}

export const orderService = new OrderService();
