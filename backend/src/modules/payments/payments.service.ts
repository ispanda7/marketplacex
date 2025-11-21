import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentStatus, PaymentMethod } from './entities/payment.entity';
import { OrdersService } from '../orders/orders.service';
import { KafkaProducerService } from '../kafka/kafka-producer.service';
import { EventType, PaymentEvent } from '../../common/events/event.types';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentsRepository: Repository<Payment>,
    private ordersService: OrdersService,
    @Inject(forwardRef(() => KafkaProducerService))
    private kafkaProducerService: KafkaProducerService,
  ) {}

  generatePaymentNumber(): string {
    return `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }

  async create(createPaymentDto: CreatePaymentDto): Promise<Payment> {
    const order = await this.ordersService.findOne(createPaymentDto.orderId);

    const payment = this.paymentsRepository.create({
      paymentNumber: this.generatePaymentNumber(),
      orderId: order.id,
      amount: order.total,
      method: createPaymentDto.method,
      status: PaymentStatus.PENDING,
      metadata: createPaymentDto.metadata,
    });

    const savedPayment = await this.paymentsRepository.save(payment);
    
    // Publish payment initiated event
    const paymentInitiatedEvent: Omit<PaymentEvent, 'id' | 'timestamp'> = {
      type: EventType.PAYMENT_INITIATED,
      userId: order.userId,
      paymentId: savedPayment.id,
      orderId: order.id,
      amount: parseFloat(order.total.toString()),
      method: createPaymentDto.method,
      status: PaymentStatus.PENDING,
    };
    this.kafkaProducerService.publishEvent(paymentInitiatedEvent).catch((error) => {
      console.error('Failed to publish payment initiated event:', error);
    });
    
    return savedPayment;
  }

  async findAll(orderId?: string) {
    const where: any = {};
    if (orderId) where.orderId = orderId;

    return this.paymentsRepository.find({
      where,
      relations: ['order'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const payment = await this.paymentsRepository.findOne({
      where: { id },
      relations: ['order'],
    });
    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }
    return payment;
  }

  async updateStatus(id: string, status: PaymentStatus, transactionId?: string) {
    const payment = await this.findOne(id);
    payment.status = status;
    if (transactionId) {
      payment.transactionId = transactionId;
    }
    if (status === PaymentStatus.COMPLETED) {
      payment.paidAt = new Date();
    }
    const updatedPayment = await this.paymentsRepository.save(payment);
    
    // Publish payment events
    if (status === PaymentStatus.COMPLETED) {
      const paymentCompletedEvent: Omit<PaymentEvent, 'id' | 'timestamp'> = {
        type: EventType.PAYMENT_COMPLETED,
        userId: payment.order.userId,
        paymentId: payment.id,
        orderId: payment.orderId,
        amount: parseFloat(payment.amount.toString()),
        method: payment.method,
        status: PaymentStatus.COMPLETED,
      };
      this.kafkaProducerService.publishEvent(paymentCompletedEvent).catch((error) => {
        console.error('Failed to publish payment completed event:', error);
      });
    } else if (status === PaymentStatus.FAILED) {
      const paymentFailedEvent: Omit<PaymentEvent, 'id' | 'timestamp'> = {
        type: EventType.PAYMENT_FAILED,
        userId: payment.order.userId,
        paymentId: payment.id,
        orderId: payment.orderId,
        amount: parseFloat(payment.amount.toString()),
        method: payment.method,
        status: PaymentStatus.FAILED,
      };
      this.kafkaProducerService.publishEvent(paymentFailedEvent).catch((error) => {
        console.error('Failed to publish payment failed event:', error);
      });
    }
    
    return updatedPayment;
  }

  async processPayment(id: string, metadata?: any) {
    const payment = await this.findOne(id);
    
    // Simulate payment processing
    // In real app, integrate with payment gateway
    payment.status = PaymentStatus.COMPLETED;
    payment.paidAt = new Date();
    payment.metadata = { ...payment.metadata, ...metadata };

    const processedPayment = await this.paymentsRepository.save(payment);
    
    // Publish payment completed event
    const paymentCompletedEvent: Omit<PaymentEvent, 'id' | 'timestamp'> = {
      type: EventType.PAYMENT_COMPLETED,
      userId: payment.order.userId,
      paymentId: payment.id,
      orderId: payment.orderId,
      amount: parseFloat(payment.amount.toString()),
      method: payment.method,
      status: PaymentStatus.COMPLETED,
    };
    this.kafkaProducerService.publishEvent(paymentCompletedEvent).catch((error) => {
      console.error('Failed to publish payment completed event:', error);
    });
    
    return processedPayment;
  }
}

