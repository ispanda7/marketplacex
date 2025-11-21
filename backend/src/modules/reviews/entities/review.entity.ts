import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Product } from '../../products/entities/product.entity';
import { Order } from '../../orders/entities/order.entity';

@Entity('reviews')
export class Review extends BaseEntity {
  @Column()
  userId: string;

  @Column()
  productId: string;

  @Column({ nullable: true })
  orderId: string;

  @Column()
  rating: number;

  @Column('text', { nullable: true })
  comment: string;

  @Column('simple-array', { nullable: true })
  images: string[];

  @Column({ default: false })
  isVerified: boolean;

  @ManyToOne(() => User, (user) => user.reviews)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Product, (product) => product.reviews)
  @JoinColumn({ name: 'productId' })
  product: Product;

  @ManyToOne(() => Order, { nullable: true })
  @JoinColumn({ name: 'orderId' })
  order: Order;
}

