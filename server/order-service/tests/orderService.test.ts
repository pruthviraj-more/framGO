import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_ACCESS_SECRET = 'test-access-secret-minimum-32-characters-long';

import { OrderService } from '../src/services/orderService.js';
import type { IOrderRepository, OrderWithItems } from '../src/repositories/orderRepository.js';
import type { OrderCreationAttributes, OrderStatus } from '../src/models/Order.js';
import type { OrderItemCreationAttributes } from '../src/models/OrderItem.js';
import type {
  SubscriptionAttributes,
  SubscriptionCreationAttributes,
} from '../src/models/Subscription.js';
import { AuthorizationError } from '../src/utils/errors.js';

class InMemoryOrderRepo implements IOrderRepository {
  private orders: OrderWithItems[] = [];
  private subs: SubscriptionAttributes[] = [];

  async findByIdempotencyKey(key: string): Promise<OrderWithItems | null> {
    return this.orders.find((o) => o.idempotencyKey === key) ?? null;
  }

  async findById(orderId: string): Promise<OrderWithItems | null> {
    return this.orders.find((o) => o.id === orderId) ?? null;
  }

  async findByUserId(userId: string): Promise<OrderWithItems[]> {
    return this.orders.filter((o) => o.userId === userId);
  }

  async createOrder(
    orderData: OrderCreationAttributes,
    itemsData: Omit<OrderItemCreationAttributes, 'orderId'>[]
  ): Promise<OrderWithItems> {
    const id = `ord-${this.orders.length + 1}`;
    const order: OrderWithItems = {
      id,
      orderNumber: orderData.orderNumber,
      userId: orderData.userId,
      idempotencyKey: orderData.idempotencyKey,
      status: orderData.status ?? 'ORDER_CONFIRMED',
      dispatchTier: orderData.dispatchTier,
      shippingCostCents: orderData.shippingCostCents,
      subtotalCents: orderData.subtotalCents,
      discountCents: orderData.discountCents,
      totalCents: orderData.totalCents,
      shippingAddress: orderData.shippingAddress,
      coldChainSmsOptIn: orderData.coldChainSmsOptIn ?? false,
      batchLotNumber: orderData.batchLotNumber,
      items: itemsData.map((item, idx) => ({
        id: `oi-${idx + 1}`,
        orderId: id,
        ...item,
      })),
    };
    this.orders.push(order);
    return order;
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<OrderWithItems | null> {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) return null;
    order.status = status;
    return order;
  }

  async listSubscriptions(userId: string): Promise<SubscriptionAttributes[]> {
    return this.subs.filter((s) => s.userId === userId);
  }

  async createSubscription(data: SubscriptionCreationAttributes): Promise<SubscriptionAttributes> {
    const sub: SubscriptionAttributes = {
      id: `sub-${this.subs.length + 1}`,
      userId: data.userId,
      sku: data.sku,
      productName: data.productName,
      unitPriceCents: data.unitPriceCents,
      cadenceDays: data.cadenceDays,
      status: data.status ?? 'ACTIVE',
      nextDispatchAt: data.nextDispatchAt,
    };
    this.subs.push(sub);
    return sub;
  }

  async findSubscriptionById(id: string): Promise<SubscriptionAttributes | null> {
    return this.subs.find((s) => s.id === id) ?? null;
  }

  async updateSubscription(
    id: string,
    updates: Partial<Pick<SubscriptionAttributes, 'cadenceDays' | 'status' | 'nextDispatchAt'>>
  ): Promise<SubscriptionAttributes | null> {
    const sub = this.subs.find((s) => s.id === id);
    if (!sub) return null;
    Object.assign(sub, updates);
    return sub;
  }
}

describe('OrderService', () => {
  it('creates an order idempotently with dispatch tier shipping calculation', async () => {
    const service = new OrderService(new InMemoryOrderRepo());
    const payload = {
      idempotencyKey: 'idem-key-12345678',
      dispatchTier: 'EXPRESS_PRIORITY_AIR' as const,
      discountCents: 1000,
      coldChainSmsOptIn: true,
      shippingAddress: {
        recipientName: 'Alex Mercer',
        line1: '100 Congress Ave',
        city: 'Austin',
        state: 'TX',
        postalCode: '78701',
        country: 'US',
        facilityType: 'RESIDENCE' as const,
      },
      items: [
        {
          sku: 'KL-WHEY-VAN-22',
          productName: 'Cold-Filtered Whey Isolate 2.2kg',
          unitPriceCents: 9200,
          quantity: 1,
        },
      ],
    };

    const first = await service.createOrder('user-1', payload);
    const second = await service.createOrder('user-1', payload);

    assert.equal(first.id, second.id);
    assert.equal(first.shippingCostCents, 900);
    assert.equal(first.totalCents, 9100);
  });

  it('prevents unauthorized user from viewing another user order', async () => {
    const service = new OrderService(new InMemoryOrderRepo());
    const order = await service.createOrder('user-1', {
      idempotencyKey: 'idem-key-87654321',
      dispatchTier: 'CARBON_NEUTRAL_GROUND',
      discountCents: 0,
      coldChainSmsOptIn: false,
      shippingAddress: {
        recipientName: 'Alex Mercer',
        line1: '100 Congress Ave',
        city: 'Austin',
        state: 'TX',
        postalCode: '78701',
        country: 'US',
        facilityType: 'RESIDENCE',
      },
      items: [
        {
          sku: 'KL-CRE-500',
          productName: 'Creapure Monohydrate',
          unitPriceCents: 3800,
          quantity: 1,
        },
      ],
    });

    await assert.rejects(() => service.getOrderById('user-2', order.id, false), AuthorizationError);
  });
});
