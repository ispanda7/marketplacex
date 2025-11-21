import { Module, Global, forwardRef } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { KafkaService } from './kafka.service';
import { KafkaProducerService } from './kafka-producer.service';
import { KafkaConsumerService } from './kafka-consumer.service';
import { ElasticsearchModule } from '../elasticsearch/elasticsearch.module';

@Global()
@Module({
  imports: [
    ConfigModule,
    forwardRef(() => ElasticsearchModule),
  ],
  providers: [KafkaService, KafkaProducerService, KafkaConsumerService],
  exports: [KafkaService, KafkaProducerService, KafkaConsumerService],
})
export class KafkaModule {}

