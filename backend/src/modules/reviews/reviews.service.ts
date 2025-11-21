import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ProductsService } from '../products/products.service';
import { KafkaProducerService } from '../kafka/kafka-producer.service';
import { EventType, ReviewEvent } from '../../common/events/event.types';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
    private productsService: ProductsService,
    @Inject(forwardRef(() => KafkaProducerService))
    private kafkaProducerService: KafkaProducerService,
  ) {}

  async create(userId: string, createReviewDto: CreateReviewDto): Promise<Review> {
    const product = await this.productsService.findOne(createReviewDto.productId);

    const review = this.reviewsRepository.create({
      ...createReviewDto,
      userId,
      isVerified: !!createReviewDto.orderId,
    });

    const savedReview = await this.reviewsRepository.save(review);

    // Update product rating
    await this.updateProductRating(product.id);
    
    // Publish review created event
    const reviewCreatedEvent: Omit<ReviewEvent, 'id' | 'timestamp'> = {
      type: EventType.REVIEW_CREATED,
      userId,
      reviewId: savedReview.id,
      productId: savedReview.productId,
      rating: savedReview.rating,
      orderId: savedReview.orderId,
    };
    this.kafkaProducerService.publishEvent(reviewCreatedEvent).catch((error) => {
      console.error('Failed to publish review created event:', error);
    });

    return savedReview;
  }

  async findAll(productId?: string) {
    const where: any = {};
    if (productId) where.productId = productId;

    return this.reviewsRepository.find({
      where,
      relations: ['user', 'product'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const review = await this.reviewsRepository.findOne({
      where: { id },
      relations: ['user', 'product'],
    });
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }
    return review;
  }

  async update(id: string, userId: string, updateReviewDto: UpdateReviewDto) {
    const review = await this.findOne(id);
    
    if (review.userId !== userId) {
      throw new NotFoundException('Review not found');
    }

    Object.assign(review, updateReviewDto);
    const savedReview = await this.reviewsRepository.save(review);

    // Update product rating
    await this.updateProductRating(review.productId);
    
    // Publish review updated event
    const reviewUpdatedEvent: Omit<ReviewEvent, 'id' | 'timestamp'> = {
      type: EventType.REVIEW_UPDATED,
      userId,
      reviewId: savedReview.id,
      productId: savedReview.productId,
      rating: savedReview.rating,
      orderId: savedReview.orderId,
    };
    this.kafkaProducerService.publishEvent(reviewUpdatedEvent).catch((error) => {
      console.error('Failed to publish review updated event:', error);
    });

    return savedReview;
  }

  async remove(id: string, userId: string) {
    const review = await this.findOne(id);
    
    if (review.userId !== userId) {
      throw new NotFoundException('Review not found');
    }

    const productId = review.productId;
    await this.reviewsRepository.remove(review);

    // Update product rating
    await this.updateProductRating(productId);
  }

  private async updateProductRating(productId: string) {
    const reviews = await this.reviewsRepository.find({
      where: { productId },
    });

    if (reviews.length === 0) return;

    const avgRating =
      reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    const product = await this.productsService.findOne(productId);
    product.rating = avgRating;
    product.reviewCount = reviews.length;
    // Note: Need to access productsRepository directly or add update method
  }
}

