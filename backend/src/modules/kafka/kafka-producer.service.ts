import { Injectable, Logger } from '@nestjs/common';
import { KafkaService } from './kafka.service';
import { MarketplaceEvent, EventType } from '../../common/events/event.types';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class KafkaProducerService {
  private readonly logger = new Logger(KafkaProducerService.name);

  constructor(private kafkaService: KafkaService) {}

  async publishEvent(event: Omit<MarketplaceEvent, 'id' | 'timestamp'>): Promise<void> {
    try {
      const fullEvent: MarketplaceEvent = {
        ...event,
        id: uuidv4(),
        timestamp: new Date(),
      } as MarketplaceEvent;

      const topic = this.getTopicForEventType(event.type);
      
      await this.kafkaService.getProducer().send({
        topic,
        messages: [
          {
            key: fullEvent.id,
            value: JSON.stringify(fullEvent),
            headers: {
              eventType: event.type,
              timestamp: fullEvent.timestamp.toISOString(),
            },
          },
        ],
      });

      this.logger.debug(`Event published: ${event.type} to topic: ${topic}`);
    } catch (error) {
      this.logger.error(`Failed to publish event ${event.type}:`, error);
      // Don't throw - allow app to continue if Kafka is down
    }
  }

  async publishBatch(events: Array<Omit<MarketplaceEvent, 'id' | 'timestamp'>>): Promise<void> {
    try {
      const fullEvents = events.map((event) => ({
        ...event,
        id: uuidv4(),
        timestamp: new Date(),
      })) as MarketplaceEvent[];

      const topicMap = new Map<string, MarketplaceEvent[]>();
      
      fullEvents.forEach((event) => {
        const topic = this.getTopicForEventType(event.type);
        if (!topicMap.has(topic)) {
          topicMap.set(topic, []);
        }
        topicMap.get(topic)!.push(event);
      });

      const promises = Array.from(topicMap.entries()).map(([topic, events]) =>
        this.kafkaService.getProducer().send({
          topic,
          messages: events.map((event) => ({
            key: event.id,
            value: JSON.stringify(event),
            headers: {
              eventType: event.type,
              timestamp: event.timestamp.toISOString(),
            },
          })),
        })
      );

      await Promise.all(promises);
      this.logger.debug(`Published ${fullEvents.length} events in batch`);
    } catch (error) {
      this.logger.error('Failed to publish batch events:', error);
    }
  }

  private getTopicForEventType(eventType: EventType): string {
    // Group events by category
    if (eventType.startsWith('search.')) {
      return 'marketplacex.search.events';
    }
    if (eventType.startsWith('user.')) {
      return 'marketplacex.user.events';
    }
    if (eventType.startsWith('product.')) {
      return 'marketplacex.product.events';
    }
    if (eventType.startsWith('order.')) {
      return 'marketplacex.order.events';
    }
    if (eventType.startsWith('cart.')) {
      return 'marketplacex.cart.events';
    }
    if (eventType.startsWith('payment.')) {
      return 'marketplacex.payment.events';
    }
    if (eventType.startsWith('review.')) {
      return 'marketplacex.review.events';
    }
    if (eventType.startsWith('favorite.')) {
      return 'marketplacex.user.events'; // Group with user events
    }
    if (eventType === EventType.ERROR_OCCURRED) {
      return 'marketplacex.error.events';
    }
    if (eventType === EventType.API_REQUEST) {
      return 'marketplacex.api.events';
    }
    
    return 'marketplacex.general.events';
  }
}

