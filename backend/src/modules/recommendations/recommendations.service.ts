import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Not, Between } from 'typeorm';
import { Product, ProductStatus } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { ElasticsearchService as NestElasticsearchService } from '@nestjs/elasticsearch';
import { RedisService } from '../redis/redis.service';

interface UserBehavior {
  viewedProducts: string[];
  purchasedProducts: string[];
  favoritedProducts: string[];
  cartedProducts: string[];
  categories: string[];
  priceRange: {
    min: number;
    max: number;
  };
}

@Injectable()
export class RecommendationsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemsRepository: Repository<OrderItem>,
    private readonly elasticsearchService: NestElasticsearchService,
    private redisService: RedisService,
  ) {}

  /**
   * Get personalized product recommendations for a user
   */
  async getRecommendations(userId: string, limit: number = 20): Promise<Product[]> {
    const cacheKey = `products:recommendations:${userId}:${limit}`;
    
    // Try cache first
    const cached = await this.redisService.get<Product[]>(cacheKey);
    if (cached) {
      return cached;
    }

    // Get user behavior data
    const userBehavior = await this.getUserBehavior(userId);

    // If no behavior data, return popular products
    if (
      userBehavior.viewedProducts.length === 0 &&
      userBehavior.purchasedProducts.length === 0 &&
      userBehavior.favoritedProducts.length === 0 &&
      userBehavior.cartedProducts.length === 0
    ) {
      const popular = await this.getPopularProducts(limit);
      // Cache popular products for 10 minutes
      await this.redisService.set(cacheKey, popular, 600);
      return popular;
    }

    // Get recommendations based on user behavior
    const recommendations = await this.calculateRecommendations(
      userBehavior,
      limit,
    );

    // Cache for 30 minutes (recommendations can be cached longer)
    await this.redisService.set(cacheKey, recommendations, 1800);

    return recommendations;
  }

  /**
   * Get user behavior from various sources
   */
  private async getUserBehavior(userId: string): Promise<UserBehavior> {
    const behavior: UserBehavior = {
      viewedProducts: [],
      purchasedProducts: [],
      favoritedProducts: [],
      cartedProducts: [],
      categories: [],
      priceRange: { min: 0, max: Infinity },
    };

    // 1. Get viewed products from Elasticsearch events
    const viewedProducts = await this.getViewedProducts(userId);
    behavior.viewedProducts = viewedProducts.map((p: any) => p.productId);

    // 2. Get purchased products from orders
    const orders = await this.ordersRepository.find({
      where: { userId },
      relations: ['items', 'items.product'],
    });

    const purchasedProductIds = new Set<string>();
    orders.forEach((order) => {
      order.items?.forEach((item) => {
        if (item.productId) {
          purchasedProductIds.add(item.productId);
        }
      });
    });
    behavior.purchasedProducts = Array.from(purchasedProductIds);

    // 3. Get favorited products (from events or future favorites table)
    const favoritedProducts = await this.getFavoritedProducts(userId);
    behavior.favoritedProducts = favoritedProducts;

    // 4. Get carted products (from events)
    const cartedProducts = await this.getCartedProducts(userId);
    behavior.cartedProducts = cartedProducts;

    // 5. Analyze categories and price range
    const allInterestedProductIds = [
      ...behavior.viewedProducts,
      ...behavior.purchasedProducts,
      ...behavior.favoritedProducts,
      ...behavior.cartedProducts,
    ];

    if (allInterestedProductIds.length > 0) {
      const products = await this.productsRepository.find({
        where: { id: In(allInterestedProductIds) },
      });

      // Extract categories
      const categoryCount = new Map<string, number>();
      const prices: number[] = [];

      products.forEach((product) => {
        product.categories?.forEach((cat) => {
          categoryCount.set(cat, (categoryCount.get(cat) || 0) + 1);
        });
        if (product.price) {
          prices.push(product.price);
        }
      });

      // Get top 3 categories
      behavior.categories = Array.from(categoryCount.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([cat]) => cat);

      // Calculate price range (mean ± 2 standard deviations)
      if (prices.length > 0) {
        const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
        const variance =
          prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) /
          prices.length;
        const stdDev = Math.sqrt(variance);

        behavior.priceRange = {
          min: Math.max(0, mean - 2 * stdDev),
          max: mean + 2 * stdDev,
        };
      }
    }

    return behavior;
  }

  /**
   * Get viewed products from Elasticsearch events
   */
  private async getViewedProducts(userId: string, limit: number = 50): Promise<any[]> {
    try {
      const date = new Date();
      const dateStr = date.toISOString().split('T')[0];
      const indices: string[] = [];

      // Get last 30 days
      for (let i = 0; i < 30; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        indices.push(`product-events-${d.toISOString().split('T')[0]}`);
      }

      const result = await this.elasticsearchService.search({
        index: indices.join(','),
        body: {
          query: {
            bool: {
              must: [
                { match: { type: 'product.viewed' } },
                { match: { userId } },
              ],
            },
          },
          sort: [{ timestamp: { order: 'desc' } }],
          size: limit,
        },
      });

      return result.hits.hits.map((hit: any) => hit._source);
    } catch (error) {
      console.error('Error getting viewed products:', error);
      return [];
    }
  }

  /**
   * Get favorited products (from events or future favorites table)
   */
  private async getFavoritedProducts(userId: string): Promise<string[]> {
    try {
      // For now, we'll use events. In future, can use a favorites table
      const date = new Date();
      const indices: string[] = [];

      for (let i = 0; i < 30; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        indices.push(`user-activity-${d.toISOString().split('T')[0]}`);
      }

      const result = await this.elasticsearchService.search({
        index: indices.join(','),
        body: {
          query: {
            bool: {
              must: [
                { match: { userId } },
                { match: { 'metadata.action': 'favorite' } },
              ],
            },
          },
          size: 100,
        },
      });

      return result.hits.hits
        .map((hit: any) => hit._source.metadata?.productId)
        .filter((id: string) => id);
    } catch (error) {
      console.error('Error getting favorited products:', error);
      return [];
    }
  }

  /**
   * Get carted products from events
   */
  private async getCartedProducts(userId: string): Promise<string[]> {
    try {
      const date = new Date();
      const indices: string[] = [];

      for (let i = 0; i < 30; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        indices.push(`cart-events-${d.toISOString().split('T')[0]}`);
      }

      const result = await this.elasticsearchService.search({
        index: indices.join(','),
        body: {
          query: {
            bool: {
              must: [
                { match: { type: 'cart.item.added' } },
                { match: { userId } },
              ],
            },
          },
          size: 100,
        },
      });

      return result.hits.hits
        .map((hit: any) => hit._source.productId)
        .filter((id: string) => id);
    } catch (error) {
      console.error('Error getting carted products:', error);
      return [];
    }
  }

  /**
   * Calculate recommendations based on user behavior
   */
  private async calculateRecommendations(
    behavior: UserBehavior,
    limit: number,
  ): Promise<Product[]> {
    const allInterestedIds = [
      ...behavior.viewedProducts,
      ...behavior.purchasedProducts,
      ...behavior.favoritedProducts,
      ...behavior.cartedProducts,
    ];

    // Build query conditions (AND conditions)
    const whereConditions: any = {
      status: ProductStatus.ACTIVE,
      id: Not(In(allInterestedIds)), // Exclude already interested products
    };

    // Add price range filter if available
    if (behavior.priceRange.max < Infinity) {
      whereConditions.price = Between(behavior.priceRange.min, behavior.priceRange.max);
    }

    // Get candidate products
    let candidates = await this.productsRepository.find({
      where: whereConditions,
      relations: ['seller'],
      take: limit * 3, // Get more candidates for scoring
    });

    // Filter by category if available (simple-array requires manual filtering)
    if (behavior.categories.length > 0) {
      candidates = candidates.filter((product) =>
        product.categories?.some((cat) => behavior.categories.includes(cat)),
      );
    }

    // Score and rank products
    const scoredProducts = candidates.map((product) => {
      let score = 0;

      // Category match bonus
      if (behavior.categories.length > 0) {
        const categoryMatch = product.categories?.some((cat) =>
          behavior.categories.includes(cat),
        );
        if (categoryMatch) {
          score += 10;
        }
      }

      // Price proximity bonus
      if (behavior.priceRange.max < Infinity) {
        const meanPrice =
          (behavior.priceRange.min + behavior.priceRange.max) / 2;
        const priceDiff = Math.abs(product.price - meanPrice);
        const priceRange = behavior.priceRange.max - behavior.priceRange.min;
        if (priceRange > 0) {
          score += 10 * (1 - priceDiff / priceRange);
        }
      }

      // Rating bonus
      if (product.rating) {
        score += product.rating * 2;
      }

      // Review count bonus (log scale)
      if (product.reviewCount) {
        score += Math.log10(product.reviewCount + 1) * 2;
      }

      // Sales bonus
      if (product.sales) {
        score += Math.log10(product.sales + 1);
      }

      // Seller rating bonus
      if (product.seller?.rating) {
        score += product.seller.rating;
      }

      return { product, score };
    });

    // Sort by score and return top products
    return scoredProducts
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((item) => item.product);
  }

  /**
   * Get popular products (fallback when no user behavior)
   */
  private async getPopularProducts(limit: number): Promise<Product[]> {
    return this.productsRepository.find({
      where: { status: ProductStatus.ACTIVE },
      relations: ['seller'],
      order: {
        sales: 'DESC',
        rating: 'DESC',
        reviewCount: 'DESC',
      },
      take: limit,
    });
  }

  /**
   * Get "You may also like" recommendations based on a product
   */
  async getRelatedProducts(productId: string, limit: number = 10): Promise<Product[]> {
    const cacheKey = `products:related:${productId}:${limit}`;
    
    // Try cache first
    const cached = await this.redisService.get<Product[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const product = await this.productsRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      return [];
    }

    // Find similar products (same category, similar price range)
    const priceRange = product.price * 0.5; // ±50% price range

    const related = await this.productsRepository.find({
      where: {
        id: Not(productId),
        status: ProductStatus.ACTIVE,
        price: Between(product.price - priceRange, product.price + priceRange),
      },
      relations: ['seller'],
      order: {
        rating: 'DESC',
        sales: 'DESC',
      },
      take: limit * 2, // Get more for filtering
    });

    // Filter by category (simple-array requires manual filtering)
    const filtered = related.filter((p) =>
      p.categories?.some((cat) => product.categories?.includes(cat)),
    );

    // If not enough results, return all related products
    const result = filtered.length >= limit ? filtered.slice(0, limit) : related.slice(0, limit);
    
    // Cache for 30 minutes
    await this.redisService.set(cacheKey, result, 1800);
    
    return result;
  }

  /**
   * Get trending products (based on recent views and sales)
   */
  async getTrendingProducts(limit: number = 20): Promise<Product[]> {
    const cacheKey = `products:trending:${limit}`;
    
    // Try cache first (trending products can be cached for shorter time)
    const cached = await this.redisService.get<Product[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      // Get products with most views in last 7 days
      const date = new Date();
      const indices: string[] = [];

      for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        indices.push(`product-events-${d.toISOString().split('T')[0]}`);
      }

      const result = await this.elasticsearchService.search({
        index: indices.join(','),
        body: {
          size: 0,
          query: {
            match: {
              type: 'product.viewed',
            },
          },
          aggs: {
            trending_products: {
              terms: {
                field: 'productId.keyword',
                size: limit,
              },
            },
          },
        },
      });

      const trendingProductIds = (
        result.aggregations as any
      ).trending_products.buckets.map((bucket: any) => bucket.key);

      if (trendingProductIds.length === 0) {
        const popular = await this.getPopularProducts(limit);
        // Cache for 5 minutes
        await this.redisService.set(cacheKey, popular, 300);
        return popular;
      }

      const trending = await this.productsRepository.find({
        where: {
          id: In(trendingProductIds),
          status: ProductStatus.ACTIVE,
        },
        relations: ['seller'],
      });

      // Cache for 5 minutes (trending changes frequently)
      await this.redisService.set(cacheKey, trending, 300);

      return trending;
    } catch (error) {
      console.error('Error getting trending products:', error);
      const popular = await this.getPopularProducts(limit);
      // Cache for 5 minutes
      await this.redisService.set(cacheKey, popular, 300);
      return popular;
    }
  }
}

