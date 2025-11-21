import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: RedisClientType;
  private isConnected = false;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    try {
      const redisHost = this.configService.get<string>('REDIS_HOST', 'localhost');
      const redisPort = this.configService.get<number>('REDIS_PORT', 6379);
      const redisUrl = this.configService.get<string>('REDIS_URL', `redis://${redisHost}:${redisPort}`);

      this.client = createClient({
        url: redisUrl,
      });

      this.client.on('error', (err) => {
        this.logger.error('Redis Client Error:', err);
        this.isConnected = false;
      });

      this.client.on('connect', () => {
        this.logger.log('Redis Client Connecting...');
      });

      this.client.on('ready', () => {
        this.logger.log('Redis Client Ready');
        this.isConnected = true;
      });

      await this.client.connect();
    } catch (error) {
      this.logger.error('Failed to connect to Redis:', error);
      this.isConnected = false;
    }
  }

  async onModuleDestroy() {
    if (this.client && this.isConnected) {
      await this.client.quit();
      this.logger.log('Redis Client Disconnected');
    }
  }

  private async ensureConnected(): Promise<boolean> {
    if (!this.isConnected || !this.client) {
      try {
        await this.client?.connect();
        this.isConnected = true;
      } catch (error) {
        this.logger.warn('Redis not available, falling back to database');
        return false;
      }
    }
    return this.isConnected;
  }

  /**
   * Get value from cache
   */
  async get<T>(key: string): Promise<T | null> {
    if (!(await this.ensureConnected())) {
      return null;
    }

    try {
      const value = await this.client.get(key);
      if (value) {
        const parsed = JSON.parse(value);
        // Ensure numeric fields are properly typed (for decimal fields from database)
        return this.normalizeNumericFields(parsed) as T;
      }
      return null;
    } catch (error) {
      this.logger.error(`Error getting key ${key}:`, error);
      return null;
    }
  }

  /**
   * Recursively normalize numeric fields that might be strings
   */
  private normalizeNumericFields(obj: any): any {
    if (obj === null || obj === undefined) {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.normalizeNumericFields(item));
    }

    if (typeof obj === 'object') {
      const normalized: any = {};
      for (const [key, value] of Object.entries(obj)) {
        // Check if this is a known numeric field
        if (
          (key === 'rating' || key === 'price' || key === 'originalPrice' || 
           key === 'stock' || key === 'sales' || key === 'reviewCount' || 
           key === 'views' || key === 'quantity' || key === 'total' ||
           key === 'subtotal' || key === 'shippingFee' || key === 'discount' ||
           key === 'amount') &&
          typeof value === 'string' &&
          !isNaN(parseFloat(value))
        ) {
          normalized[key] = parseFloat(value);
        } else {
          normalized[key] = this.normalizeNumericFields(value);
        }
      }
      return normalized;
    }

    return obj;
  }

  /**
   * Set value in cache with optional TTL (Time To Live) in seconds
   */
  async set(key: string, value: any, ttl?: number): Promise<boolean> {
    if (!(await this.ensureConnected())) {
      return false;
    }

    try {
      const stringValue = JSON.stringify(value);
      if (ttl) {
        await this.client.setEx(key, ttl, stringValue);
      } else {
        await this.client.set(key, stringValue);
      }
      return true;
    } catch (error) {
      this.logger.error(`Error setting key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete key from cache
   */
  async del(key: string): Promise<boolean> {
    if (!(await this.ensureConnected())) {
      return false;
    }

    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      this.logger.error(`Error deleting key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete multiple keys matching a pattern
   */
  async delPattern(pattern: string): Promise<number> {
    if (!(await this.ensureConnected())) {
      return 0;
    }

    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(keys);
      }
      return keys.length;
    } catch (error) {
      this.logger.error(`Error deleting pattern ${pattern}:`, error);
      return 0;
    }
  }

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    if (!(await this.ensureConnected())) {
      return false;
    }

    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      this.logger.error(`Error checking key ${key}:`, error);
      return false;
    }
  }

  /**
   * Get or set pattern: Get from cache, if not found, execute function and cache result
   */
  async getOrSet<T>(
    key: string,
    fn: () => Promise<T>,
    ttl?: number,
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const value = await fn();
    await this.set(key, value, ttl);
    return value;
  }

  /**
   * Increment a numeric value
   */
  async incr(key: string, by: number = 1): Promise<number> {
    if (!(await this.ensureConnected())) {
      return 0;
    }

    try {
      if (by === 1) {
        return await this.client.incr(key);
      } else {
        return await this.client.incrBy(key, by);
      }
    } catch (error) {
      this.logger.error(`Error incrementing key ${key}:`, error);
      return 0;
    }
  }

  /**
   * Decrement a numeric value
   */
  async decr(key: string, by: number = 1): Promise<number> {
    if (!(await this.ensureConnected())) {
      return 0;
    }

    try {
      if (by === 1) {
        return await this.client.decr(key);
      } else {
        return await this.client.decrBy(key, by);
      }
    } catch (error) {
      this.logger.error(`Error decrementing key ${key}:`, error);
      return 0;
    }
  }

  /**
   * Set expiration on a key
   */
  async expire(key: string, seconds: number): Promise<boolean> {
    if (!(await this.ensureConnected())) {
      return false;
    }

    try {
      return await this.client.expire(key, seconds);
    } catch (error) {
      this.logger.error(`Error setting expiration on key ${key}:`, error);
      return false;
    }
  }

  /**
   * Get TTL (Time To Live) of a key
   */
  async ttl(key: string): Promise<number> {
    if (!(await this.ensureConnected())) {
      return -1;
    }

    try {
      return await this.client.ttl(key);
    } catch (error) {
      this.logger.error(`Error getting TTL for key ${key}:`, error);
      return -1;
    }
  }
}

