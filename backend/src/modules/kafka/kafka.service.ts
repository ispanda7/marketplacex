import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer, Consumer, KafkaConfig } from 'kafkajs';

@Injectable()
export class KafkaService implements OnModuleInit, OnModuleDestroy {
  private kafka: Kafka;
  private producer: Producer;
  private consumer: Consumer;
  private readonly brokers: string[];

  constructor(private configService: ConfigService) {
    const brokers = this.configService.get<string>('KAFKA_BROKERS', 'localhost:9092');
    this.brokers = brokers.split(',').map((b) => b.trim());

    const kafkaConfig: KafkaConfig = {
      clientId: 'marketplacex-backend',
      brokers: this.brokers,
      retry: {
        retries: 8,
        initialRetryTime: 100,
        multiplier: 2,
        maxRetryTime: 30000,
      },
    };

    this.kafka = new Kafka(kafkaConfig);
    this.producer = this.kafka.producer({
      allowAutoTopicCreation: true,
      transactionTimeout: 30000,
    });
    this.consumer = this.kafka.consumer({
      groupId: 'marketplacex-consumer-group',
      allowAutoTopicCreation: true,
    });
  }

  async onModuleInit() {
    try {
      await this.producer.connect();
      await this.consumer.connect();
      console.log('Kafka connected successfully');
    } catch (error) {
      console.error('Failed to connect to Kafka:', error);
      // Don't throw error to allow app to start without Kafka in dev
    }
  }

  async onModuleDestroy() {
    try {
      await this.producer.disconnect();
      await this.consumer.disconnect();
    } catch (error) {
      console.error('Error disconnecting from Kafka:', error);
    }
  }

  getProducer(): Producer {
    return this.producer;
  }

  getConsumer(): Consumer {
    return this.consumer;
  }

  getKafka(): Kafka {
    return this.kafka;
  }
}

