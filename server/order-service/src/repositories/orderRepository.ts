import { sequelize } from '../config/database.js';
import {
  Order,
  type OrderAttributes,
  type OrderCreationAttributes,
  type OrderStatus,
} from '../models/Order.js';
import {
  OrderItem,
  type OrderItemAttributes,
  type OrderItemCreationAttributes,
} from '../models/OrderItem.js';
import {
  Subscription,
  type SubscriptionAttributes,
  type SubscriptionCreationAttributes,
} from '../models/Subscription.js';

export interface OrderWithItems extends OrderAttributes {
  items: OrderItemAttributes[];
}

export interface IOrderRepository {
  findByIdempotencyKey(key: string): Promise<OrderWithItems | null>;
  findById(orderId: string): Promise<OrderWithItems | null>;
  findByUserId(userId: string): Promise<OrderWithItems[]>;
  createOrder(
    orderData: OrderCreationAttributes,
    itemsData: Omit<OrderItemCreationAttributes, 'orderId'>[]
  ): Promise<OrderWithItems>;
  updateOrderStatus(orderId: string, status: OrderStatus): Promise<OrderWithItems | null>;
  listSubscriptions(userId: string): Promise<SubscriptionAttributes[]>;
  createSubscription(data: SubscriptionCreationAttributes): Promise<SubscriptionAttributes>;
  findSubscriptionById(id: string): Promise<SubscriptionAttributes | null>;
  updateSubscription(
    id: string,
    updates: Partial<Pick<SubscriptionAttributes, 'cadenceDays' | 'status' | 'nextDispatchAt'>>
  ): Promise<SubscriptionAttributes | null>;
}

export class SequelizeOrderRepository implements IOrderRepository {
  async findByIdempotencyKey(key: string): Promise<OrderWithItems | null> {
    const order = await Order.findOne({
      where: { idempotencyKey: key },
      include: [{ model: OrderItem, as: 'items' }],
    });
    return order ? (order.get({ plain: true }) as OrderWithItems) : null;
  }

  async findById(orderId: string): Promise<OrderWithItems | null> {
    const order = await Order.findByPk(orderId, {
      include: [{ model: OrderItem, as: 'items' }],
    });
    return order ? (order.get({ plain: true }) as OrderWithItems) : null;
  }

  async findByUserId(userId: string): Promise<OrderWithItems[]> {
    const orders = await Order.findAll({
      where: { userId },
      include: [{ model: OrderItem, as: 'items' }],
      order: [['createdAt', 'DESC']],
    });
    return orders.map((o) => o.get({ plain: true }) as OrderWithItems);
  }

  async createOrder(
    orderData: OrderCreationAttributes,
    itemsData: Omit<OrderItemCreationAttributes, 'orderId'>[]
  ): Promise<OrderWithItems> {
    return sequelize.transaction(async (tx) => {
      const order = await Order.create(orderData, { transaction: tx });
      const createdItems: OrderItemAttributes[] = [];
      for (const item of itemsData) {
        const created = await OrderItem.create(
          { ...item, orderId: order.id },
          { transaction: tx }
        );
        createdItems.push(created.get({ plain: true }));
      }
      return {
        ...order.get({ plain: true }),
        items: createdItems,
      };
    });
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<OrderWithItems | null> {
    await Order.update({ status }, { where: { id: orderId } });
    return this.findById(orderId);
  }

  async listSubscriptions(userId: string): Promise<SubscriptionAttributes[]> {
    const subs = await Subscription.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });
    return subs.map((s) => s.get({ plain: true }));
  }

  async createSubscription(data: SubscriptionCreationAttributes): Promise<SubscriptionAttributes> {
    const sub = await Subscription.create(data);
    return sub.get({ plain: true });
  }

  async findSubscriptionById(id: string): Promise<SubscriptionAttributes | null> {
    const sub = await Subscription.findByPk(id);
    return sub ? sub.get({ plain: true }) : null;
  }

  async updateSubscription(
    id: string,
    updates: Partial<Pick<SubscriptionAttributes, 'cadenceDays' | 'status' | 'nextDispatchAt'>>
  ): Promise<SubscriptionAttributes | null> {
    await Subscription.update(updates, { where: { id } });
    return this.findSubscriptionById(id);
  }
}
