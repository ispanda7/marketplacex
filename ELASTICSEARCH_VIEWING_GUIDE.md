# คู่มือการดู Events Log ใน Elasticsearch

## เครื่องมือที่แนะนำ

### 1. **Kibana** (แนะนำที่สุด)
Kibana เป็น GUI tool ที่ดีที่สุดสำหรับดูและวิเคราะห์ข้อมูลใน Elasticsearch

#### การติดตั้ง:
Kibana ถูกติดตั้งไว้ใน Docker Compose แล้ว! ไม่ต้องติดตั้งเพิ่มเติม

#### การใช้งาน:
1. เริ่มต้น services:
   ```bash
   cd infra
   docker-compose up -d
   ```

2. รอให้ Kibana เริ่มต้น (ประมาณ 1-2 นาที)

3. เปิดเบราว์เซอร์ไปที่ `http://localhost:5601`

4. ไปที่ **Dev Tools** (เมนูซ้าย) เพื่อใช้ Query ตัวอย่างด้านล่าง

5. สร้าง **Index Pattern** เพื่อดูข้อมูล:
   - ไปที่ **Stack Management** > **Index Patterns**
   - กด **Create index pattern**
   - ใส่ pattern เช่น `search-history-*`, `user-activity-*`, `product-events-*`, `order-events-*`, `error-logs-*`, `api-logs-*`
   - เลือก time field: `timestamp`
   - กด **Create index pattern**

6. ไปที่ **Discover** เพื่อดูข้อมูล events

7. สร้าง **Visualizations** และ **Dashboards** ตามต้องการ

### 2. **Elasticsearch REST API** (curl/Postman)
ใช้ REST API โดยตรงผ่าน curl หรือ Postman

#### ตัวอย่างคำสั่ง:

```bash
# ดู indices ทั้งหมด
curl -X GET "localhost:9200/_cat/indices?v"

# ดู events ทั้งหมดใน index
curl -X GET "localhost:9200/search-history-2024-11-20/_search?pretty"

# Query events ตาม type
curl -X GET "localhost:9200/_search?pretty" -H 'Content-Type: application/json' -d'
{
  "query": {
    "match": {
      "type": "search.performed"
    }
  },
  "sort": [
    {
      "timestamp": {
        "order": "desc"
      }
    }
  ],
  "size": 50
}
'
```

### 3. **Elasticsearch Head Plugin** (Browser Extension)
- Chrome Extension: Elasticsearch Head
- ใช้งานง่าย แต่มีฟีเจอร์จำกัด

### 4. **Postman Collection**
สร้าง Collection สำหรับ query Elasticsearch

## API Endpoints ที่สร้างไว้

### 1. Query Events
```http
GET /api/analytics/events?eventType=search.performed&limit=50&offset=0
Authorization: Bearer <token>
```

**Query Parameters:**
- `eventType` - ประเภท event (optional)
- `userId` - User ID (optional)
- `startDate` - วันที่เริ่มต้น (ISO string, optional)
- `endDate` - วันที่สิ้นสุด (ISO string, optional)
- `limit` - จำนวนผลลัพธ์ (default: 50)
- `offset` - offset สำหรับ pagination (default: 0)
- `query` - search query string (optional)

### 2. Get Event Statistics
```http
GET /api/analytics/events/stats?days=7
Authorization: Bearer <token>
```

### 3. Get Error Logs
```http
GET /api/analytics/error-logs?limit=50&days=1
Authorization: Bearer <token>
```

### 4. Get API Logs
```http
GET /api/analytics/api-logs?limit=100&days=1
Authorization: Bearer <token>
```

## Kibana Dev Tools Queries

### ดู Events ทั้งหมด (7 วันล่าสุด)
```json
GET /search-history-*/_search
{
  "query": {
    "match_all": {}
  },
  "sort": [
    {
      "timestamp": {
        "order": "desc"
      }
    }
  ],
  "size": 100
}
```

### ดู Search Events
```json
GET /search-history-*/_search
{
  "query": {
    "match": {
      "type": "search.performed"
    }
  },
  "sort": [
    {
      "timestamp": {
        "order": "desc"
      }
    }
  ]
}
```

### ดู Product View Events
```json
GET /product-events-*/_search
{
  "query": {
    "match": {
      "type": "product.viewed"
    }
  },
  "sort": [
    {
      "timestamp": {
        "order": "desc"
      }
    }
  ]
}
```

### ดู Error Logs
```json
GET /error-logs-*/_search
{
  "query": {
    "match": {
      "type": "error.occurred"
    }
  },
  "sort": [
    {
      "timestamp": {
        "order": "desc"
      }
    }
  ]
}
```

### ดู API Request Logs
```json
GET /api-logs-*/_search
{
  "query": {
    "match": {
      "type": "api.request"
    }
  },
  "sort": [
    {
      "timestamp": {
        "order": "desc"
      }
    }
  ]
}
```

### Query ตาม User ID
```json
GET /_search
{
  "query": {
    "bool": {
      "must": [
        {
          "match": {
            "userId": "user-id-here"
          }
        }
      ]
    }
  },
  "sort": [
    {
      "timestamp": {
        "order": "desc"
      }
    }
  ]
}
```

### Query ตามวันที่
```json
GET /_search
{
  "query": {
    "range": {
      "timestamp": {
        "gte": "2024-11-20T00:00:00Z",
        "lte": "2024-11-20T23:59:59Z"
      }
    }
  },
  "sort": [
    {
      "timestamp": {
        "order": "desc"
      }
    }
  ]
}
```

### Aggregation - นับ Events ตาม Type
```json
GET /_search
{
  "size": 0,
  "aggs": {
    "event_types": {
      "terms": {
        "field": "type.keyword",
        "size": 20
      }
    }
  }
}
```

### Aggregation - Events Over Time
```json
GET /_search
{
  "size": 0,
  "aggs": {
    "events_over_time": {
      "date_histogram": {
        "field": "timestamp",
        "calendar_interval": "hour"
      }
    }
  }
}
```

## Index Patterns

Events ถูกเก็บใน indices แบบ time-based:

- `search-history-YYYY-MM-DD` - Search events
- `user-activity-YYYY-MM-DD` - User activity events
- `product-events-YYYY-MM-DD` - Product events
- `order-events-YYYY-MM-DD` - Order events
- `error-logs-YYYY-MM-DD` - Error logs
- `api-logs-YYYY-MM-DD` - API request logs
- `events-YYYY-MM-DD` - General events

## ตัวอย่าง Event Types

- `search.performed` - การค้นหา
- `product.viewed` - ดูสินค้า
- `user.login` - เข้าสู่ระบบ
- `user.register` - สมัครสมาชิก
- `order.created` - สร้างคำสั่งซื้อ
- `cart.item.added` - เพิ่มสินค้าลงตะกร้า
- `error.occurred` - เกิดข้อผิดพลาด
- `api.request` - API request

## การสร้าง Dashboard ใน Kibana

ดูคู่มือละเอียดใน `infra/kibana-setup.md` สำหรับขั้นตอนการสร้าง Dashboard แบบละเอียด

### วิธีด่วน: สร้าง Index Patterns

รัน script เพื่อสร้าง Index Patterns อัตโนมัติ:

```bash
cd infra
chmod +x kibana-dashboard-import.sh
./kibana-dashboard-import.sh
```

หรือสร้างด้วยมือตามขั้นตอนด้านล่าง

## การสร้าง Dashboard ใน Kibana

### ขั้นตอนการสร้าง Index Pattern

1. เปิด Kibana ที่ `http://localhost:5601`
2. ไปที่ **Stack Management** > **Index Patterns** (หรือคลิกที่เมนูซ้าย)
3. กด **Create index pattern**
4. ใส่ pattern ตามประเภท events:
   - `search-history-*` - สำหรับ search events
   - `user-activity-*` - สำหรับ user activity events
   - `product-events-*` - สำหรับ product events
   - `order-events-*` - สำหรับ order events
   - `error-logs-*` - สำหรับ error logs
   - `api-logs-*` - สำหรับ API request logs
   - `events-*` - สำหรับ general events
5. เลือก time field: `timestamp`
6. กด **Create index pattern**

### การใช้ Discover

1. ไปที่ **Discover** (เมนูซ้าย)
2. เลือก index pattern ที่สร้างไว้
3. ใช้ search bar เพื่อค้นหา events
4. ใช้ filters เพื่อกรองข้อมูล
5. ดู timeline graph เพื่อดู events over time

### การสร้าง Visualizations

1. ไปที่ **Visualize Library** (เมนูซ้าย)
2. กด **Create visualization**
3. เลือก visualization type:
   - **Line Chart** - สำหรับแสดง trends over time
   - **Bar Chart** - สำหรับเปรียบเทียบข้อมูล
   - **Pie Chart** - สำหรับแสดงสัดส่วน
   - **Data Table** - สำหรับแสดงข้อมูลแบบตาราง
   - **Metric** - สำหรับแสดงตัวเลขสำคัญ
4. เลือก index pattern
5. ตั้งค่า metrics และ buckets
6. บันทึก visualization

### การสร้าง Dashboard

1. ไปที่ **Dashboards** (เมนูซ้าย)
2. กด **Create dashboard**
3. กด **Add** เพื่อเพิ่ม visualizations ที่สร้างไว้
4. จัดเรียงและปรับขนาด visualizations
5. บันทึก dashboard

### ตัวอย่าง Visualizations ที่แนะนำ

1. **Events Over Time** (Line Chart)
   - Metric: Count
   - Bucket: Date Histogram on `timestamp`
   - แสดงจำนวน events ตามเวลา

2. **Event Types Distribution** (Pie Chart)
   - Metric: Count
   - Bucket: Terms on `type.keyword`
   - แสดงสัดส่วนของ event types

3. **Top Search Queries** (Bar Chart)
   - Metric: Count
   - Bucket: Terms on `query.keyword` (สำหรับ search-history-*)
   - แสดงคำค้นหายอดนิยม

4. **Error Logs by Type** (Data Table)
   - Metric: Count
   - Bucket: Terms on `error.message.keyword`
   - แสดง errors ที่เกิดขึ้นบ่อย

5. **API Response Time** (Line Chart)
   - Metric: Average on `responseTime`
   - Bucket: Date Histogram on `timestamp`
   - แสดง response time over time

## Tips

1. ใช้ wildcard `*` เพื่อค้นหาในหลาย indices: `search-history-*/_search`
2. ใช้ `_cat/indices?v` เพื่อดู indices ทั้งหมด
3. ใช้ `_mapping` เพื่อดู structure ของ index
4. ใช้ `_count` เพื่อนับจำนวน documents

