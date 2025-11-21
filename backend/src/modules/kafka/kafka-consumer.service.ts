import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { KafkaService } from './kafka.service';
import { ElasticsearchService } from '../elasticsearch/elasticsearch.service';
import { MarketplaceEvent, EventType } from '../../common/events/event.types';

@Injectable()
export class KafkaConsumerService implements OnModuleInit {
  private readonly logger = new Logger(KafkaConsumerService.name);
  private readonly topics = [
    'marketplacex.search.events',
    'marketplacex.user.events',
    'marketplacex.product.events',
    'marketplacex.order.events',
    'marketplacex.cart.events',
    'marketplacex.payment.events',
    'marketplacex.review.events',
    'marketplacex.error.events',
    'marketplacex.api.events',
    'marketplacex.general.events',
  ];

  constructor(
    private kafkaService: KafkaService,
    private elasticsearchService: ElasticsearchService,
  ) {}

  async onModuleInit() {
    try {
      const consumer = this.kafkaService.getConsumer();
      
      // Subscribe to all topics
      await Promise.all(
        this.topics.map((topic) => consumer.subscribe({ topic, fromBeginning: false }))
      );

      // Start consuming
      await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          try {
            const event: MarketplaceEvent = JSON.parse(message.value?.toString() || '{}');
            await this.processEvent(event, topic);
          } catch (error) {
            this.logger.error(`Error processing message from ${topic}:`, error);
          }
        },
      });

      this.logger.log('Kafka consumer started and subscribed to topics');
    } catch (error) {
      this.logger.error('Failed to start Kafka consumer:', error);
      // Don't throw - allow app to continue if Kafka is down
    }
  }

  private async processEvent(event: MarketplaceEvent, topic: string): Promise<void> {
    try {
      const indexName = this.getIndexForEvent(event.type);
      const documentId = `${event.type}-${event.id}`;

      // Index event to Elasticsearch
      await this.elasticsearchService.index({
        index: indexName,
        id: documentId,
        body: {
          ...event,
          topic,
          indexedAt: new Date().toISOString(),
        },
      });

      this.logger.debug(`Indexed event ${event.type} to Elasticsearch index: ${indexName}`);
    } catch (error) {
      this.logger.error(`Failed to process event ${event.type}:`, error);
    }
  }

  private getIndexForEvent(eventType: EventType): string {
    // Create time-based indices for better management
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD

    if (eventType.startsWith('search.')) {
      return `search-history-${dateStr}`;
    }
    if (eventType.startsWith('user.') || eventType.startsWith('favorite.')) {
      return `user-activity-${dateStr}`;
    }
    if (eventType.startsWith('product.')) {
      return `product-events-${dateStr}`;
    }
    if (eventType.startsWith('order.')) {
      return `order-events-${dateStr}`;
    }
    if (eventType.startsWith('cart.')) {
      return `cart-events-${dateStr}`;
    }
    if (eventType.startsWith('payment.')) {
      return `payment-events-${dateStr}`;
    }
    if (eventType.startsWith('review.')) {
      return `review-events-${dateStr}`;
    }
    if (eventType === EventType.ERROR_OCCURRED) {
      return `error-logs-${dateStr}`;
    }
    if (eventType === EventType.API_REQUEST) {
      return `api-logs-${dateStr}`;
    }

    return `events-${dateStr}`;
  }
}

