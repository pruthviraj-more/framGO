import { randomInt } from 'node:crypto';
import type { IOrderRepository, OrderWithItems } from '../repositories/orderRepository.js';
import type { DispatchTier, OrderStatus } from '../models/Order.js';
import type { SubscriptionAttributes } from '../models/Subscription.js';
import type {
  CreateOrderInput,
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
} from '../validators/orderValidators.js';
import { AuthorizationError, NotFoundError } from '../utils/errors.js';

const DISPATCH_TIER_FEE_CENTS: Record<DispatchTier, number> = {
  CARBON_NEUTRAL_GROUND: 0,
  EXPRESS_PRIORITY_AIR: 900,
  OVERNIGHT_RED_LINE: 1800,
};

function generateOrderNumber(): string {
  const num = randomInt(10000, 99999);
  return `KL-${num}`;
}

function generateBatchLot(): string {
  const num = randomInt(10, 99);
  return `Lot #${num}-KL-9`;
}

export class OrderService {
  private readonly repo: IOrderRepository;

  constructor(repo: IOrderRepository) {
    this.repo = repo;
  }

  async createOrder(userId: string, input: CreateOrderInput): Promise<OrderWithItems> {
    const existing = await this.repo.findByIdempotencyKey(input.idempotencyKey);
    if (existing) {
      if (existing.userId !== userId) {
        throw new AuthorizationError('Idempotency key belongs to another account');
      }
      return existing;
    }

    const subtotalCents = input.items.reduce(
      (sum, item) => sum + item.unitPriceCents * item.quantity,
      0
    );
    const shippingCostCents = DISPATCH_TIER_FEE_CENTS[input.dispatchTier];
    const effectiveDiscount = Math.min(input.discountCents, subtotalCents);
    const totalCents = subtotalCents - effectiveDiscount + shippingCostCents;

    return this.repo.createOrder(
      {
        orderNumber: generateOrderNumber(),
        userId,
        idempotencyKey: input.idempotencyKey,
        status: 'ORDER_CONFIRMED',
        dispatchTier: input.dispatchTier,
        shippingCostCents,
        subtotalCents,
        discountCents: effectiveDiscount,
        totalCents,
        shippingAddress: input.shippingAddress,
        coldChainSmsOptIn: input.coldChainSmsOptIn,
        batchLotNumber: generateBatchLot(),
      },
      input.items
    );
  }

  async listUserOrders(userId: string): Promise<OrderWithItems[]> {
    return this.repo.findByUserId(userId);
  }

  async getOrderById(userId: string, orderId: string, isAdmin: boolean): Promise<OrderWithItems> {
    const order = await this.repo.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    if (!isAdmin && order.userId !== userId) {
      throw new AuthorizationError('You do not have access to this order');
    }
    return order;
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<OrderWithItems> {
    const updated = await this.repo.updateOrderStatus(orderId, status);
    if (!updated) {
      throw new NotFoundError('Order not found');
    }
    return updated;
  }

  async listSubscriptions(userId: string): Promise<SubscriptionAttributes[]> {
    return this.repo.listSubscriptions(userId);
  }

  async createSubscription(
    userId: string,
    input: CreateSubscriptionInput
  ): Promise<SubscriptionAttributes> {
    const nextDispatchAt = new Date(Date.now() + input.cadenceDays * 24 * 60 * 60 * 1000);
    return this.repo.createSubscription({
      userId,
      sku: input.sku,
      productName: input.productName,
      unitPriceCents: input.unitPriceCents,
      cadenceDays: input.cadenceDays,
      status: 'ACTIVE',
      nextDispatchAt,
    });
  }

  async updateSubscription(
    userId: string,
    subscriptionId: string,
    input: UpdateSubscriptionInput
  ): Promise<SubscriptionAttributes> {
    const sub = await this.repo.findSubscriptionById(subscriptionId);
    if (!sub) {
      throw new NotFoundError('Subscription not found');
    }
    if (sub.userId !== userId) {
      throw new AuthorizationError('You do not have access to this subscription');
    }

    const cadence = input.cadenceDays ?? sub.cadenceDays;
    let nextDispatchAt = sub.nextDispatchAt;
    if (input.skipCycle) {
      nextDispatchAt = new Date(sub.nextDispatchAt.getTime() + cadence * 24 * 60 * 60 * 1000);
    }

    const updated = await this.repo.updateSubscription(subscriptionId, {
      cadenceDays: cadence,
      status: input.status ?? sub.status,
      nextDispatchAt,
    });

    if (!updated) {
      throw new NotFoundError('Subscription not found');
    }
    return updated;
  }
}
