import { Injectable, NotFoundException, ConflictException, InternalServerErrorException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './entities/favorite.entity';
import { Product } from '../products/entities/product.entity';
import { KafkaProducerService } from '../kafka/kafka-producer.service';
import { EventType, FavoriteEvent } from '../../common/events/event.types';

// UUID validation regex
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUUID(str: string): boolean {
  return UUID_REGEX.test(str);
}

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private favoritesRepository: Repository<Favorite>,
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    @Inject(forwardRef(() => KafkaProducerService))
    private kafkaProducerService: KafkaProducerService,
  ) {}

  async findAll(userId: string) {
    const favorites = await this.favoritesRepository.find({
      where: { userId },
      relations: ['product', 'product.seller'],
      order: { createdAt: 'DESC' },
    });

    // Map products and format for frontend
    const products = favorites.map((fav) => {
      const product = fav.product;
      return {
        id: product.id,
        name: product.name,
        price: parseFloat(product.price.toString()),
        originalPrice: product.originalPrice ? parseFloat(product.originalPrice.toString()) : undefined,
        image: product.images?.[0] || '',
        images: product.images || [],
        rating: product.rating || 0,
        reviewCount: product.reviewCount || 0,
        stock: product.stock || 0,
        sold: product.sales || 0,
        description: product.description,
        categories: product.categories || [],
        status: product.status,
        sellerId: product.sellerId,
        isNew: product.views < 100, // Simple logic for isNew
        isHot: product.sales > 100, // Simple logic for isHot
      };
    });

    return {
      data: products,
      total: products.length,
    };
  }

  async add(userId: string, productId: string) {
    try {
      // Validate UUID format
      if (!isValidUUID(productId)) {
        throw new BadRequestException(
          `Invalid product ID format. Product ID must be a valid UUID. Received: "${productId}". ` +
          `Please use a product ID from the API response.`
        );
      }

      if (!isValidUUID(userId)) {
        throw new BadRequestException('Invalid user ID format');
      }

      console.log('Adding favorite:', { userId, productId });
      
      // Check if product exists
      const product = await this.productsRepository.findOne({
        where: { id: productId },
      });
      
      console.log('Product found:', !!product);
      
      if (!product) {
        // Try to find any product to help debug
        const allProducts = await this.productsRepository.find({ take: 5 });
        console.log('Available product IDs:', allProducts.map(p => p.id));
        throw new NotFoundException(
          `Product with ID "${productId}" not found. ` +
          `Please ensure you are using a valid product ID from the database.`
        );
      }

      // Check if already favorited
      const existing = await this.favoritesRepository.findOne({
        where: { userId, productId },
      });
      if (existing) {
        throw new ConflictException('Product already in favorites');
      }

      const favorite = this.favoritesRepository.create({
        userId,
        productId,
      });

      await this.favoritesRepository.save(favorite);
      console.log('Favorite saved successfully');
      
      // Publish favorite added event
      const favoriteAddedEvent: Omit<FavoriteEvent, 'id' | 'timestamp'> = {
        type: EventType.FAVORITE_ADDED,
        userId,
        productId: product.id,
        productName: product.name,
      };
      this.kafkaProducerService.publishEvent(favoriteAddedEvent).catch((error) => {
        console.error('Failed to publish favorite added event:', error);
      });

      return { message: 'Product added to favorites' };
    } catch (error) {
      // Re-throw known exceptions
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      // Log and throw generic error for unknown issues
      console.error('Error adding favorite:', error);
      console.error('Error details:', {
        userId,
        productId,
        errorMessage: error.message,
        errorStack: error.stack,
        errorName: error.name,
      });
      
      // Check if it's a database UUID error
      if (error.message && error.message.includes('invalid input syntax for type uuid')) {
        throw new BadRequestException(
          `Invalid product ID format. The product ID "${productId}" is not a valid UUID. ` +
          `Please use a product ID from the API response.`
        );
      }
      
      throw new InternalServerErrorException(`Failed to add favorite: ${error.message || 'Unknown error'}`);
    }
  }

  async remove(userId: string, productId: string) {
    const favorite = await this.favoritesRepository.findOne({
      where: { userId, productId },
      relations: ['product'],
    });

    if (!favorite) {
      throw new NotFoundException('Favorite not found');
    }

    const productName = favorite.product?.name;
    await this.favoritesRepository.remove(favorite);
    
    // Publish favorite removed event
    const favoriteRemovedEvent: Omit<FavoriteEvent, 'id' | 'timestamp'> = {
      type: EventType.FAVORITE_REMOVED,
      userId,
      productId,
      productName,
    };
    this.kafkaProducerService.publishEvent(favoriteRemovedEvent).catch((error) => {
      console.error('Failed to publish favorite removed event:', error);
    });

    return { message: 'Product removed from favorites' };
  }

  async isFavorite(userId: string, productId: string): Promise<boolean> {
    const favorite = await this.favoritesRepository.findOne({
      where: { userId, productId },
    });
    return !!favorite;
  }
}

