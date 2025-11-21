# Event Driven Architecture - MarketplaceX

ระบบ MarketplaceX ใช้ Event Driven Architecture ด้วย Kafka และ Elasticsearch สำหรับเก็บ log, ประวัติ และ analytics

## Architecture Overview

```
┌─────────────┐
│   Frontend  │
│   (Next.js) │
└──────┬──────┘
       │
       │ HTTP Requests
       ▼
┌─────────────────────────────────────┐
│         Backend (NestJS)            │
│  ┌───────────────────────────────┐  │
│  │  Controllers & Services       │  │
│  └───────────┬───────────────────┘  │
│              │                       │
│              ▼                       │
│  ┌───────────────────────────────┐  │
│  │   Kafka Producer Service      │  │
│  └───────────┬───────────────────┘  │
└──────────────┼───────────────────────┘
               │
               │ Events
               ▼
        ┌──────────────┐
        │    Kafka     │
        │   (Broker)   │
        └──────┬───────┘
               │
               │ Consume
               ▼
        ┌──────────────┐
        │Kafka Consumer│
        │   Service    │
        └──────┬───────┘
               │
               │ Index
               ▼
        ┌──────────────┐
        │ Elasticsearch│
        │   (Storage)  │
        └──────────────┘
```

## Event Types

### Search Events
- `search.performed` - เมื่อผู้ใช้ค้นหาสินค้า
- `search.result.viewed` - เมื่อผู้ใช้คลิกดูผลการค้นหา

### User Activity Events
- `user.login` - เมื่อผู้ใช้เข้าสู่ระบบ
- `user.logout` - เมื่อผู้ใช้ออกจากระบบ
- `user.register` - เมื่อผู้ใช้สมัครสมาชิก
- `user.profile.updated` - เมื่อผู้ใช้แก้ไขโปรไฟล์

### Product Events
- `product.viewed` - เมื่อผู้ใช้ดูสินค้า
- `product.created` - เมื่อสร้างสินค้าใหม่
- `product.updated` - เมื่อแก้ไขสินค้า
- `product.deleted` - เมื่อลบสินค้า

### Order Events
- `order.created` - เมื่อสร้างคำสั่งซื้อ
- `order.updated` - เมื่ออัปเดตคำสั่งซื้อ
- `order.cancelled` - เมื่อยกเลิกคำสั่งซื้อ
- `order.completed` - เมื่อคำสั่งซื้อเสร็จสมบูรณ์

### Cart Events
- `cart.item.added` - เมื่อเพิ่มสินค้าลงตะกร้า
- `cart.item.removed` - เมื่อลบสินค้าออกจากตะกร้า
- `cart.checkout` - เมื่อทำการ checkout

### Payment Events
- `payment.initiated` - เมื่อเริ่มชำระเงิน
- `payment.completed` - เมื่อชำระเงินสำเร็จ
- `payment.failed` - เมื่อชำระเงินล้มเหลว

### System Events
- `error.occurred` - เมื่อเกิด error
- `api.request` - ทุก API request

## Kafka Topics

Events จะถูกส่งไปยัง topics ตามประเภท:

- `marketplacex.search.events` - Search events
- `marketplacex.user.events` - User activity events
- `marketplacex.product.events` - Product events
- `marketplacex.order.events` - Order events
- `marketplacex.cart.events` - Cart events
- `marketplacex.payment.events` - Payment events
- `marketplacex.review.events` - Review events
- `marketplacex.error.events` - Error logs
- `marketplacex.api.events` - API logs
- `marketplacex.general.events` - General events

## Elasticsearch Indices

Events จะถูกเก็บใน Elasticsearch ด้วย time-based indices:

- `search-history-YYYY-MM-DD` - ประวัติการค้นหา
- `user-activity-YYYY-MM-DD` - ประวัติกิจกรรมผู้ใช้
- `product-events-YYYY-MM-DD` - Events เกี่ยวกับสินค้า
- `order-events-YYYY-MM-DD` - Events เกี่ยวกับคำสั่งซื้อ
- `error-logs-YYYY-MM-DD` - Error logs
- `api-logs-YYYY-MM-DD` - API logs

## Usage

### Publishing Events

```typescript
import { KafkaProducerService } from './modules/kafka/kafka-producer.service';
import { EventType } from './common/events/event.types';

// In your service
constructor(private kafkaProducerService: KafkaProducerService) {}

// Publish a search event
await this.kafkaProducerService.publishEvent({
  type: EventType.SEARCH_PERFORMED,
  query: 'iPhone',
  filters: { category: 'electronics' },
  resultsCount: 25,
  userId: 'user-123',
  ipAddress: '192.168.1.1',
  userAgent: 'Mozilla/5.0...',
});
```

### Querying Analytics

```typescript
// Get search history
GET /api/analytics/search-history?limit=20

// Get popular searches
GET /api/analytics/popular-searches?limit=10&days=7

// Get user activity
GET /api/analytics/user-activity?limit=50

// Get error logs (Admin only)
GET /api/analytics/error-logs?limit=50&days=1

// Get API logs (Admin only)
GET /api/analytics/api-logs?limit=100&days=1
```

## Configuration

### Environment Variables

```env
# Kafka
KAFKA_BROKERS=localhost:9092

# Elasticsearch
ELASTICSEARCH_NODE=http://localhost:9200
```

### Docker Compose

Kafka และ Elasticsearch ควรจะรันผ่าน Docker Compose:

```bash
cd infra
docker-compose up -d kafka elasticsearch
```

## Features

✅ **Automatic Event Publishing**
- Search events - เมื่อค้นหาสินค้า
- Product view events - เมื่อดูสินค้า
- API request logs - ทุก API call
- Error logs - เมื่อเกิด error

✅ **Real-time Processing**
- Events ถูกส่งไป Kafka ทันที
- Consumer process และ index ไป Elasticsearch

✅ **Analytics API**
- ประวัติการค้นหา
- Popular searches
- User activity history
- Error logs
- API logs

✅ **Scalable**
- Kafka handles high throughput
- Elasticsearch handles large volumes of data
- Time-based indices for easy management

## Monitoring

### Check Kafka Topics

```bash
# List topics
docker exec -it kafka kafka-topics.sh --list --bootstrap-server localhost:9092

# View messages
docker exec -it kafka kafka-console-consumer.sh \
  --bootstrap-server localhost:9092 \
  --topic marketplacex.search.events \
  --from-beginning
```

### Check Elasticsearch Indices

```bash
# List indices
curl http://localhost:9200/_cat/indices?v

# Search in index
curl -X GET "http://localhost:9200/search-history-2024-11-19/_search?pretty"
```

## Best Practices

1. **Don't Block on Events** - Events are published asynchronously
2. **Sanitize Sensitive Data** - Passwords, tokens are redacted
3. **Handle Failures Gracefully** - App continues if Kafka/ES is down
4. **Use Time-based Indices** - Easier to manage and query
5. **Monitor Performance** - Watch Kafka lag and ES indexing rate

