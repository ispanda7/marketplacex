import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Not } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductStatus } from './entities/product.entity';
import { KafkaProducerService } from '../kafka/kafka-producer.service';
import { RedisService } from '../redis/redis.service';
import { EventType, SearchEvent, ProductViewEvent, ProductEvent } from '../../common/events/event.types';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    @Inject(forwardRef(() => KafkaProducerService))
    private kafkaProducerService: KafkaProducerService,
    private redisService: RedisService,
  ) {}

  async create(createProductDto: CreateProductDto, sellerId: string) {
    const product = this.productsRepository.create({
      ...createProductDto,
      sellerId,
    });
    const savedProduct = await this.productsRepository.save(product);
    
    // Invalidate related caches
    await this.redisService.delPattern('products:list:*');
    await this.redisService.del('products:home-feed');
    await this.redisService.delPattern('products:recommendations:*');
    
    // Publish product created event via Kafka (async)
    const productCreatedEvent: Omit<ProductEvent, 'id' | 'timestamp'> = {
      type: EventType.PRODUCT_CREATED,
      productId: savedProduct.id,
      productName: savedProduct.name,
      sellerId: savedProduct.sellerId,
      price: parseFloat(savedProduct.price.toString()),
      category: savedProduct.categories?.[0],
      userId: sellerId,
    };
    this.kafkaProducerService.publishEvent(productCreatedEvent).catch((error) => {
      console.error('Failed to publish product created event:', error);
    });
    
    return savedProduct;
  }

  async findAll(query: any, userId?: string, ipAddress?: string, userAgent?: string) {
    const { page = 1, limit = 20, search, category, status, sellerId, sortBy } = query;
    const skip = (page - 1) * limit;

    // Create cache key
    const cacheKey = `products:list:${JSON.stringify({ page, limit, search, category, status, sellerId, sortBy })}`;
    
    // Try to get from cache (only for non-search queries to keep results fresh)
    if (!search) {
      const cached = await this.redisService.get<any>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    const where: any = {};
    if (search) {
      where.name = Like(`%${search}%`);
    }
    if (category) {
      where.categories = Like(`%${category}%`);
    }
    if (status) {
      where.status = status;
    }
    if (sellerId) {
      where.sellerId = sellerId;
    }

    // Determine sort order
    let order: any = { createdAt: 'DESC' };
    if (sortBy === 'price-low' || sortBy === 'price-asc') {
      order = { price: 'ASC' };
    } else if (sortBy === 'price-high' || sortBy === 'price-desc') {
      order = { price: 'DESC' };
    } else if (sortBy === 'rating') {
      order = { rating: 'DESC', reviewCount: 'DESC' };
    } else if (sortBy === 'newest') {
      order = { createdAt: 'DESC' };
    } else if (sortBy === 'popular') {
      order = { sales: 'DESC', rating: 'DESC' };
    }

    // Default to ACTIVE status if not specified
    if (!where.status) {
      where.status = ProductStatus.ACTIVE;
    }

    const [data, total] = await this.productsRepository.findAndCount({
      where,
      relations: ['seller'],
      skip,
      take: limit,
      order,
    });

    const result = {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    // Cache result for 5 minutes (only non-search queries)
    if (!search) {
      await this.redisService.set(cacheKey, result, 300);
    }

    // Publish search event to Kafka (async)
    if (search) {
      const searchEvent: Omit<SearchEvent, 'id' | 'timestamp'> = {
        type: EventType.SEARCH_PERFORMED,
        query: search,
        filters: {
          category,
          sortBy,
        },
        resultsCount: total,
        userId,
        ipAddress,
        userAgent,
      };
      this.kafkaProducerService.publishEvent(searchEvent).catch((error) => {
        console.error('Failed to publish search event:', error);
      });
    }

    return result;
  }

  async findOne(id: string, userId?: string, ipAddress?: string, userAgent?: string) {
    // Try cache first (only for non-user requests to avoid stale data)
    const cacheKey = `products:detail:${id}`;
    if (!userId && !ipAddress && !userAgent) {
      const cached = await this.redisService.get<Product>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['seller', 'reviews'],
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    
    // Only increment views and publish event if at least one user context is provided
    // This means it's a real user request, not an internal service call
    if (userId || ipAddress || userAgent) {
      // Increment views (async via Kafka for better performance)
      product.views += 1;
      // Save in background, don't wait
      this.productsRepository.save(product).catch((error) => {
        console.error('Failed to save product views:', error);
      });

      // Publish product view event to Kafka (async)
      const productViewEvent: Omit<ProductViewEvent, 'id' | 'timestamp'> = {
        type: EventType.PRODUCT_VIEWED,
        productId: product.id,
        productName: product.name,
        category: product.categories?.[0],
        userId,
        ipAddress,
        userAgent,
      };
      this.kafkaProducerService.publishEvent(productViewEvent).catch((error) => {
        console.error('Failed to publish product view event:', error);
      });
    } else {
      // Cache for internal service calls
      await this.redisService.set(cacheKey, product, 600); // 10 minutes
    }

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto, sellerId: string) {
    const product = await this.findOne(id);
    if (product.sellerId !== sellerId) {
      throw new NotFoundException('Product not found');
    }
    Object.assign(product, updateProductDto);
    const updatedProduct = await this.productsRepository.save(product);
    
    // Invalidate caches
    await this.redisService.del(`products:detail:${id}`);
    await this.redisService.delPattern('products:list:*');
    await this.redisService.del('products:home-feed');
    await this.redisService.delPattern('products:recommendations:*');
    
    // Publish product updated event via Kafka (async)
    const productUpdatedEvent: Omit<ProductEvent, 'id' | 'timestamp'> = {
      type: EventType.PRODUCT_UPDATED,
      productId: updatedProduct.id,
      productName: updatedProduct.name,
      sellerId: updatedProduct.sellerId,
      price: parseFloat(updatedProduct.price.toString()),
      category: updatedProduct.categories?.[0],
      userId: sellerId,
    };
    this.kafkaProducerService.publishEvent(productUpdatedEvent).catch((error) => {
      console.error('Failed to publish product updated event:', error);
    });
    
    return updatedProduct;
  }

  async remove(id: string, sellerId: string) {
    const product = await this.findOne(id);
    if (product.sellerId !== sellerId) {
      throw new NotFoundException('Product not found');
    }
    
    // Invalidate caches
    await this.redisService.del(`products:detail:${id}`);
    await this.redisService.delPattern('products:list:*');
    await this.redisService.del('products:home-feed');
    await this.redisService.delPattern('products:recommendations:*');
    
    // Publish product deleted event via Kafka (async)
    const productDeletedEvent: Omit<ProductEvent, 'id' | 'timestamp'> = {
      type: EventType.PRODUCT_DELETED,
      productId: product.id,
      productName: product.name,
      sellerId: product.sellerId,
      price: parseFloat(product.price.toString()),
      category: product.categories?.[0],
      userId: sellerId,
    };
    this.kafkaProducerService.publishEvent(productDeletedEvent).catch((error) => {
      console.error('Failed to publish product deleted event:', error);
    });
    
    await this.productsRepository.remove(product);
  }

  async getHomeFeed() {
    const cacheKey = 'products:home-feed';
    
    // Try cache first
    const cached = await this.redisService.get<any>(cacheKey);
    if (cached) {
      return cached;
    }

    const [newProducts, topSellers, flashSale] = await Promise.all([
      this.productsRepository.find({
        where: { status: ProductStatus.ACTIVE },
        relations: ['seller'],
        order: { createdAt: 'DESC' },
        take: 10,
      }),
      this.productsRepository.find({
        where: { status: ProductStatus.ACTIVE },
        relations: ['seller'],
        order: { sales: 'DESC' },
        take: 10,
      }),
      this.productsRepository.find({
        where: {
          status: ProductStatus.ACTIVE,
          originalPrice: Not(null),
        },
        relations: ['seller'],
        order: { createdAt: 'DESC' },
        take: 10,
      }),
    ]);

    const result = {
      newProducts,
      topSellers,
      flashSale,
    };

    // Cache for 5 minutes
    await this.redisService.set(cacheKey, result, 300);

    return result;
  }
}

