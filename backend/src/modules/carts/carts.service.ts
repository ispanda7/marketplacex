import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { ProductsService } from '../products/products.service';
import { KafkaProducerService } from '../kafka/kafka-producer.service';
import { RedisService } from '../redis/redis.service';
import { EventType, CartEvent } from '../../common/events/event.types';

@Injectable()
export class CartsService {
  constructor(
    @InjectRepository(Cart)
    private cartsRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private cartItemsRepository: Repository<CartItem>,
    private productsService: ProductsService,
    @Inject(forwardRef(() => KafkaProducerService))
    private kafkaProducerService: KafkaProducerService,
    private redisService: RedisService,
  ) {}

  async getOrCreateCart(userId: string): Promise<Cart> {
    let cart = await this.cartsRepository.findOne({
      where: { userId },
      relations: ['items', 'items.product'],
    });

    if (!cart) {
      cart = this.cartsRepository.create({ userId, total: 0 });
      cart = await this.cartsRepository.save(cart);
    }

    return cart;
  }

  async getCart(userId: string): Promise<Cart> {
    const cacheKey = `cart:${userId}`;
    
    // Try cache first
    const cached = await this.redisService.get<Cart>(cacheKey);
    if (cached) {
      return cached;
    }

    const cart = await this.getOrCreateCart(userId);
    this.calculateTotal(cart);
    
    // Cache for 2 minutes
    await this.redisService.set(cacheKey, cart, 120);
    
    return cart;
  }

  async addToCart(userId: string, addToCartDto: AddToCartDto): Promise<Cart> {
    const cart = await this.getOrCreateCart(userId);
    // Call findOne without user context for internal use (pass null to skip view tracking)
    const product = await this.productsService.findOne(addToCartDto.productId);

    if (product.stock < addToCartDto.quantity) {
      throw new NotFoundException('Insufficient stock');
    }

    let cartItem = await this.cartItemsRepository.findOne({
      where: { cartId: cart.id, productId: product.id },
    });

    if (cartItem) {
      cartItem.quantity += addToCartDto.quantity;
      cartItem.price = product.price;
    } else {
      cartItem = this.cartItemsRepository.create({
        cartId: cart.id,
        productId: product.id,
        quantity: addToCartDto.quantity,
        price: product.price,
      });
    }

    await this.cartItemsRepository.save(cartItem);
    
    // Invalidate cache
    await this.redisService.del(`cart:${userId}`);
    
    const updatedCart = await this.getCart(userId);
    
    // Publish cart item added event via Kafka (async)
    const cartItemAddedEvent: Omit<CartEvent, 'id' | 'timestamp'> = {
      type: EventType.CART_ITEM_ADDED,
      userId,
      productId: product.id,
      quantity: addToCartDto.quantity,
      cartTotal: updatedCart.total,
    };
    this.kafkaProducerService.publishEvent(cartItemAddedEvent).catch((error) => {
      console.error('Failed to publish cart item added event:', error);
    });
    
    return updatedCart;
  }

  async updateCartItem(
    userId: string,
    itemId: string,
    updateCartItemDto: UpdateCartItemDto,
  ): Promise<Cart> {
    const cart = await this.getOrCreateCart(userId);
    const cartItem = await this.cartItemsRepository.findOne({
      where: { id: itemId, cartId: cart.id },
      relations: ['product'],
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    if (updateCartItemDto.quantity <= 0) {
      await this.cartItemsRepository.remove(cartItem);
    } else {
      if (cartItem.product.stock < updateCartItemDto.quantity) {
        throw new NotFoundException('Insufficient stock');
      }
      cartItem.quantity = updateCartItemDto.quantity;
      await this.cartItemsRepository.save(cartItem);
    }

    // Invalidate cache
    await this.redisService.del(`cart:${userId}`);
    
    return this.getCart(userId);
  }

  async removeCartItem(userId: string, itemId: string): Promise<Cart> {
    const cart = await this.getOrCreateCart(userId);
    const cartItem = await this.cartItemsRepository.findOne({
      where: { id: itemId, cartId: cart.id },
      relations: ['product'],
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    const productId = cartItem.productId;
    await this.cartItemsRepository.remove(cartItem);
    
    // Invalidate cache
    await this.redisService.del(`cart:${userId}`);
    
    const updatedCart = await this.getCart(userId);
    
    // Publish cart item removed event via Kafka (async)
    const cartItemRemovedEvent: Omit<CartEvent, 'id' | 'timestamp'> = {
      type: EventType.CART_ITEM_REMOVED,
      userId,
      productId,
      cartTotal: updatedCart.total,
    };
    this.kafkaProducerService.publishEvent(cartItemRemovedEvent).catch((error) => {
      console.error('Failed to publish cart item removed event:', error);
    });
    
    return updatedCart;
  }

  async clearCart(userId: string): Promise<void> {
    const cart = await this.getOrCreateCart(userId);
    await this.cartItemsRepository.delete({ cartId: cart.id });
    
    // Invalidate cache
    await this.redisService.del(`cart:${userId}`);
    
    // Publish cart checkout event via Kafka (async)
    const cartCheckoutEvent: Omit<CartEvent, 'id' | 'timestamp'> = {
      type: EventType.CART_CHECKOUT,
      userId,
      cartTotal: cart.total,
    };
    this.kafkaProducerService.publishEvent(cartCheckoutEvent).catch((error) => {
      console.error('Failed to publish cart checkout event:', error);
    });
  }

  private calculateTotal(cart: Cart): void {
    cart.total = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    this.cartsRepository.save(cart);
  }
}

