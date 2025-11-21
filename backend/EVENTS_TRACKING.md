# Events Tracking Documentation

## สรุป Events ที่เก็บใน Elasticsearch

ระบบ MarketplaceX ได้ทำการเก็บ events/logs ครบทุกอย่างแล้ว โดยใช้ Kafka เป็น message broker และ Elasticsearch เป็น storage

## Events ที่เก็บแล้ว

### 1. Search Events ✅
- `search.performed` - เมื่อผู้ใช้ค้นหาสินค้า
- `search.result.viewed` - เมื่อผู้ใช้ดูผลการค้นหา

**Location**: `backend/src/modules/products/products.service.ts`
**Index**: `search-history-YYYY-MM-DD`

### 2. User Activity Events ✅
- `user.login` - เมื่อผู้ใช้เข้าสู่ระบบ
- `user.logout` - เมื่อผู้ใช้ออกจากระบบ
- `user.register` - เมื่อผู้ใช้สมัครสมาชิก
- `user.profile.updated` - เมื่อผู้ใช้แก้ไขข้อมูลส่วนตัว

**Location**: 
- `backend/src/modules/auth/auth.service.ts` (login, logout, register)
- `backend/src/modules/users/users.service.ts` (profile.updated)
**Index**: `user-activity-YYYY-MM-DD`

### 3. Product Events ✅
- `product.viewed` - เมื่อผู้ใช้ดูสินค้า
- `product.created` - เมื่อผู้ขายสร้างสินค้าใหม่
- `product.updated` - เมื่อผู้ขายแก้ไขสินค้า
- `product.deleted` - เมื่อผู้ขายลบสินค้า

**Location**: `backend/src/modules/products/products.service.ts`
**Index**: `product-events-YYYY-MM-DD`

### 4. Cart Events ✅
- `cart.item.added` - เมื่อเพิ่มสินค้าลงตะกร้า
- `cart.item.removed` - เมื่อลบสินค้าออกจากตะกร้า
- `cart.checkout` - เมื่อ checkout (clear cart หลังสร้าง order)

**Location**: `backend/src/modules/carts/carts.service.ts`
**Index**: `cart-events-YYYY-MM-DD`

### 5. Order Events ✅
- `order.created` - เมื่อสร้างคำสั่งซื้อ
- `order.updated` - เมื่ออัปเดตสถานะคำสั่งซื้อ
- `order.cancelled` - เมื่อยกเลิกคำสั่งซื้อ
- `order.completed` - เมื่อคำสั่งซื้อเสร็จสมบูรณ์ (status = DELIVERED)

**Location**: `backend/src/modules/orders/orders.service.ts`
**Index**: `order-events-YYYY-MM-DD`

### 6. Payment Events ✅
- `payment.initiated` - เมื่อเริ่มต้นการชำระเงิน
- `payment.completed` - เมื่อชำระเงินสำเร็จ
- `payment.failed` - เมื่อชำระเงินล้มเหลว

**Location**: `backend/src/modules/payments/payments.service.ts`
**Index**: `payment-events-YYYY-MM-DD`

### 7. Review Events ✅
- `review.created` - เมื่อสร้างรีวิวสินค้า
- `review.updated` - เมื่อแก้ไขรีวิวสินค้า

**Location**: `backend/src/modules/reviews/reviews.service.ts`
**Index**: `review-events-YYYY-MM-DD`

### 8. Favorite Events ✅
- `favorite.added` - เมื่อเพิ่มสินค้าเป็นรายการโปรด
- `favorite.removed` - เมื่อลบสินค้าออกจากรายการโปรด

**Location**: `backend/src/modules/favorites/favorites.service.ts`
**Index**: `user-activity-YYYY-MM-DD` (รวมกับ user events)

### 9. System Events ✅
- `error.occurred` - เมื่อเกิด error ในระบบ
- `api.request` - ทุก API request ที่เข้ามา

**Location**: `backend/src/common/interceptors/logging.interceptor.ts`
**Index**: 
- `error-logs-YYYY-MM-DD` (errors)
- `api-logs-YYYY-MM-DD` (API requests)

## Index Patterns ใน Elasticsearch

Events ถูกเก็บใน indices แบบ time-based (แยกตามวัน):

| Event Type | Index Pattern | ตัวอย่าง |
|------------|---------------|----------|
| Search | `search-history-YYYY-MM-DD` | `search-history-2024-11-20` |
| User Activity | `user-activity-YYYY-MM-DD` | `user-activity-2024-11-20` |
| Product | `product-events-YYYY-MM-DD` | `product-events-2024-11-20` |
| Order | `order-events-YYYY-MM-DD` | `order-events-2024-11-20` |
| Cart | `cart-events-YYYY-MM-DD` | `cart-events-2024-11-20` |
| Payment | `payment-events-YYYY-MM-DD` | `payment-events-2024-11-20` |
| Review | `review-events-YYYY-MM-DD` | `review-events-2024-11-20` |
| Error | `error-logs-YYYY-MM-DD` | `error-logs-2024-11-20` |
| API | `api-logs-YYYY-MM-DD` | `api-logs-2024-11-20` |
| General | `events-YYYY-MM-DD` | `events-2024-11-20` |

## Kafka Topics

Events ถูกส่งไปยัง Kafka topics ตามประเภท:

- `marketplacex.search.events` - Search events
- `marketplacex.user.events` - User activity และ favorite events
- `marketplacex.product.events` - Product events
- `marketplacex.order.events` - Order events
- `marketplacex.cart.events` - Cart events
- `marketplacex.payment.events` - Payment events
- `marketplacex.review.events` - Review events
- `marketplacex.error.events` - Error logs
- `marketplacex.api.events` - API request logs
- `marketplacex.general.events` - General events

## การดู Events

### 1. ใช้ Kibana
เปิด `http://localhost:5601` และสร้าง Index Patterns:
- `search-history-*`
- `user-activity-*`
- `product-events-*`
- `order-events-*`
- `cart-events-*`
- `payment-events-*`
- `review-events-*`
- `error-logs-*`
- `api-logs-*`
- `events-*`

### 2. ใช้ Admin Dashboard
เปิด `http://localhost:3001/admin/events` เพื่อดู events ผ่าน UI

### 3. ใช้ API
```bash
# Query events
GET /api/analytics/events?eventType=order.created&limit=50

# Get event stats
GET /api/analytics/events/stats?days=7

# Get error logs
GET /api/analytics/error-logs?limit=50&days=1

# Get API logs
GET /api/analytics/api-logs?limit=100&days=1
```

### 4. ใช้ Elasticsearch REST API
```bash
# ดู events ทั้งหมด
curl -X GET "localhost:9200/_cat/indices?v"

# Query events
curl -X GET "localhost:9200/order-events-2024-11-20/_search?pretty"
```

## Event Data Structure

ทุก event มีโครงสร้างพื้นฐาน:
```typescript
{
  id: string;              // UUID
  type: EventType;         // ประเภท event
  timestamp: Date;         // เวลาที่เกิด event
  userId?: string;         // User ID (ถ้ามี)
  sessionId?: string;      // Session ID (ถ้ามี)
  ipAddress?: string;      // IP address
  userAgent?: string;      // User agent
  metadata?: Record<string, any>; // ข้อมูลเพิ่มเติม
  // ... fields เฉพาะของแต่ละ event type
}
```

## หมายเหตุ

- Events ถูก publish ไปยัง Kafka แบบ async (ไม่ block main flow)
- ถ้า Kafka หรือ Elasticsearch ลง ระบบยังทำงานได้ปกติ (events จะไม่ถูกเก็บ)
- Events ถูกเก็บแบบ time-based indices เพื่อให้จัดการง่ายและ query เร็ว
- ใช้ wildcard `*` ใน Kibana เพื่อดู events หลายวันพร้อมกัน

