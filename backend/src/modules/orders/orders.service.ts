import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { CartsService } from '../carts/carts.service';
import { KafkaProducerService } from '../kafka/kafka-producer.service';
import { RedisService } from '../redis/redis.service';
import { EventType, OrderEvent } from '../../common/events/event.types';
import { OrderStatus } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemsRepository: Repository<OrderItem>,
    private cartsService: CartsService,
    @Inject(forwardRef(() => KafkaProducerService))
    private kafkaProducerService: KafkaProducerService,
    private redisService: RedisService,
  ) {}

  generateOrderNumber(): string {
    return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }

  async create(userId: string, createOrderDto: CreateOrderDto): Promise<Order> {
    const cart = await this.cartsService.getCart(userId);
    
    if (!cart.items || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Group items by seller
    const itemsBySeller = new Map<string, typeof cart.items>();
    for (const item of cart.items) {
      const sellerId = item.product.sellerId;
      if (!itemsBySeller.has(sellerId)) {
        itemsBySeller.set(sellerId, []);
      }
      itemsBySeller.get(sellerId).push(item);
    }

    // Create orders for each seller
    const orders: Order[] = [];
    for (const [sellerId, items] of itemsBySeller.entries()) {
      const subtotal = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );

      const order = this.ordersRepository.create({
        orderNumber: this.generateOrderNumber(),
        userId,
        sellerId,
        subtotal,
        shippingFee: createOrderDto.shippingFee || 0,
        discount: createOrderDto.discount || 0,
        total: subtotal + (createOrderDto.shippingFee || 0) - (createOrderDto.discount || 0),
        status: OrderStatus.PENDING,
        shippingAddress: createOrderDto.shippingAddress,
        notes: createOrderDto.notes,
      });

      const savedOrder = await this.ordersRepository.save(order);

      // Create order items
      const orderItems = items.map((item) =>
        this.orderItemsRepository.create({
          orderId: savedOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity,
        }),
      );

      await this.orderItemsRepository.save(orderItems);
      orders.push(savedOrder);
      
      // Publish order created event via Kafka (async)
      const orderCreatedEvent: Omit<OrderEvent, 'id' | 'timestamp'> = {
        type: EventType.ORDER_CREATED,
        userId,
        orderId: savedOrder.id,
        orderNumber: savedOrder.orderNumber,
        total: parseFloat(savedOrder.total.toString()),
        status: savedOrder.status,
      };
      this.kafkaProducerService.publishEvent(orderCreatedEvent).catch((error) => {
        console.error('Failed to publish order created event:', error);
      });
    }

    // Invalidate caches
    await this.redisService.delPattern(`orders:user:${userId}:*`);
    await this.redisService.delPattern(`orders:seller:*`);

    // Clear cart after order creation
    await this.cartsService.clearCart(userId);

    return orders[0]; // Return first order (in real app, might return all)
  }

  async findAll(userId?: string, sellerId?: string) {
    const cacheKey = userId 
      ? `orders:user:${userId}:all`
      : sellerId 
        ? `orders:seller:${sellerId}:all`
        : 'orders:all';
    
    // Try cache first
    const cached = await this.redisService.get<Order[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const where: any = {};
    if (userId) where.userId = userId;
    if (sellerId) where.sellerId = sellerId;

    const orders = await this.ordersRepository.find({
      where,
      relations: ['user', 'seller', 'items', 'items.product'],
      order: { createdAt: 'DESC' },
    });

    // Cache for 2 minutes
    await this.redisService.set(cacheKey, orders, 120);

    return orders;
  }

  async findOne(id: string) {
    const cacheKey = `orders:detail:${id}`;
    
    // Try cache first
    const cached = await this.redisService.get<Order>(cacheKey);
    if (cached) {
      return cached;
    }

    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['user', 'seller', 'items', 'items.product', 'payments'],
    });
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    // Cache for 5 minutes
    await this.redisService.set(cacheKey, order, 300);

    return order;
  }

  async updateStatus(
    id: string,
    updateOrderStatusDto: UpdateOrderStatusDto,
    sellerId?: string,
  ) {
    const order = await this.findOne(id);
    
    if (sellerId && order.sellerId !== sellerId) {
      throw new NotFoundException('Order not found');
    }

    order.status = updateOrderStatusDto.status;
    if (updateOrderStatusDto.trackingNumber) {
      order.trackingNumber = updateOrderStatusDto.trackingNumber;
    }

    const updatedOrder = await this.ordersRepository.save(order);
    
    // Invalidate caches
    await this.redisService.del(`orders:detail:${id}`);
    await this.redisService.delPattern(`orders:user:${order.userId}:*`);
    await this.redisService.delPattern(`orders:seller:${order.sellerId}:*`);
    
    // Publish order updated event via Kafka (async)
    const orderUpdatedEvent: Omit<OrderEvent, 'id' | 'timestamp'> = {
      type: EventType.ORDER_UPDATED,
      userId: order.userId,
      orderId: order.id,
      orderNumber: order.orderNumber,
      total: parseFloat(order.total.toString()),
      status: order.status,
    };
    this.kafkaProducerService.publishEvent(orderUpdatedEvent).catch((error) => {
      console.error('Failed to publish order updated event:', error);
    });
    
    // Publish order completed event if status is DELIVERED via Kafka (async)
    if (order.status === OrderStatus.DELIVERED) {
      const orderCompletedEvent: Omit<OrderEvent, 'id' | 'timestamp'> = {
        type: EventType.ORDER_COMPLETED,
        userId: order.userId,
        orderId: order.id,
        orderNumber: order.orderNumber,
        total: parseFloat(order.total.toString()),
        status: order.status,
      };
      this.kafkaProducerService.publishEvent(orderCompletedEvent).catch((error) => {
        console.error('Failed to publish order completed event:', error);
      });
    }
    
    return updatedOrder;
  }

  async cancel(id: string, userId: string) {
    const order = await this.findOne(id);
    
    if (order.userId !== userId) {
      throw new NotFoundException('Order not found');
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Cannot cancel order in current status');
    }

    order.status = OrderStatus.CANCELLED;
    const cancelledOrder = await this.ordersRepository.save(order);
    
    // Invalidate caches
    await this.redisService.del(`orders:detail:${id}`);
    await this.redisService.delPattern(`orders:user:${userId}:*`);
    await this.redisService.delPattern(`orders:seller:${order.sellerId}:*`);
    
    // Publish order cancelled event via Kafka (async)
    const orderCancelledEvent: Omit<OrderEvent, 'id' | 'timestamp'> = {
      type: EventType.ORDER_CANCELLED,
      userId,
      orderId: order.id,
      orderNumber: order.orderNumber,
      total: parseFloat(order.total.toString()),
      status: order.status,
    };
    this.kafkaProducerService.publishEvent(orderCancelledEvent).catch((error) => {
      console.error('Failed to publish order cancelled event:', error);
    });
    
    return cancelledOrder;
  }
}

