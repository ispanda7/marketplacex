# คู่มือการตั้งค่า Kibana Dashboard สำหรับ MarketplaceX

## ขั้นตอนการสร้าง Dashboard

### 1. สร้าง Index Patterns

หลังจาก Kibana เริ่มต้นแล้ว ให้สร้าง Index Patterns สำหรับทุก event type:

#### วิธีสร้าง Index Pattern:

1. เปิด Kibana ที่ `http://localhost:5601`
2. ไปที่ **Stack Management** > **Index Patterns** (หรือคลิกที่เมนูซ้าย)
3. กด **Create index pattern**
4. สร้าง Index Patterns ตามรายการด้านล่าง:

| Index Pattern | Time Field | คำอธิบาย |
|---------------|------------|----------|
| `search-history-*` | `timestamp` | Search events |
| `user-activity-*` | `timestamp` | User activity และ favorite events |
| `product-events-*` | `timestamp` | Product events |
| `order-events-*` | `timestamp` | Order events |
| `cart-events-*` | `timestamp` | Cart events |
| `payment-events-*` | `timestamp` | Payment events |
| `review-events-*` | `timestamp` | Review events |
| `error-logs-*` | `timestamp` | Error logs |
| `api-logs-*` | `timestamp` | API request logs |
| `events-*` | `timestamp` | General events |

### 2. สร้าง Visualizations

#### 2.1 Events Over Time (Line Chart)
- **Type**: Line Chart
- **Index Pattern**: `events-*` (หรือใช้ pattern ที่ต้องการ)
- **Metrics**: Count
- **Buckets**: 
  - X-axis: Date Histogram on `timestamp` (Interval: Hour หรือ Day)
  - Split Series: Terms on `type.keyword` (Top 10)

#### 2.2 Event Types Distribution (Pie Chart)
- **Type**: Pie Chart
- **Index Pattern**: `events-*`
- **Metrics**: Count
- **Buckets**: Terms on `type.keyword` (Size: 20)

#### 2.3 Top Search Queries (Bar Chart)
- **Type**: Vertical Bar Chart
- **Index Pattern**: `search-history-*`
- **Metrics**: Count
- **Buckets**: Terms on `query.keyword` (Size: 10, Order: Descending)

#### 2.4 Product Views Over Time (Line Chart)
- **Type**: Line Chart
- **Index Pattern**: `product-events-*`
- **Metrics**: Count
- **Buckets**: Date Histogram on `timestamp` (Interval: Hour)
- **Filter**: `type: product.viewed`

#### 2.5 Order Status Distribution (Pie Chart)
- **Type**: Pie Chart
- **Index Pattern**: `order-events-*`
- **Metrics**: Count
- **Buckets**: Terms on `status.keyword`

#### 2.6 Revenue Over Time (Line Chart)
- **Type**: Line Chart
- **Index Pattern**: `order-events-*`
- **Metrics**: Sum on `total` field
- **Buckets**: Date Histogram on `timestamp` (Interval: Day)
- **Filter**: `type: order.created`

#### 2.7 Error Logs by Type (Data Table)
- **Type**: Data Table
- **Index Pattern**: `error-logs-*`
- **Metrics**: Count
- **Buckets**: Terms on `error.message.keyword` (Size: 20)

#### 2.8 API Response Time (Line Chart)
- **Type**: Line Chart
- **Index Pattern**: `api-logs-*`
- **Metrics**: Average on `responseTime`
- **Buckets**: Date Histogram on `timestamp` (Interval: Hour)

#### 2.9 Top Products by Views (Bar Chart)
- **Type**: Vertical Bar Chart
- **Index Pattern**: `product-events-*`
- **Metrics**: Count
- **Buckets**: Terms on `productName.keyword` (Size: 10)
- **Filter**: `type: product.viewed`

#### 2.10 Cart Abandonment Rate (Metric)
- **Type**: Metric
- **Index Pattern**: `cart-events-*`
- **Metrics**: 
  - Cart Items Added: Count (Filter: `type: cart.item.added`)
  - Cart Checkouts: Count (Filter: `type: cart.checkout`)
- **Formula**: `(Checkouts / Items Added) * 100`

### 3. สร้าง Dashboard

1. ไปที่ **Dashboards** (เมนูซ้าย)
2. กด **Create dashboard**
3. กด **Add** เพื่อเพิ่ม visualizations ที่สร้างไว้
4. จัดเรียง visualizations:
   - แถวบน: Events Over Time, Event Types Distribution
   - แถวกลาง: Top Search Queries, Product Views, Order Status
   - แถวล่าง: Revenue, Error Logs, API Response Time
5. บันทึก dashboard ชื่อ "MarketplaceX Events Dashboard"

### 4. ใช้ Saved Objects API (ทางเลือก)

หรือใช้ Kibana Saved Objects API เพื่อ import dashboard:

```bash
# Import dashboard configuration
curl -X POST "http://localhost:5601/api/saved_objects/_import" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  --form file=@kibana-dashboard.json
```

## Dashboard Layout แนะนำ

```
┌─────────────────────────────────────────────────────────┐
│  Events Over Time (Last 24 Hours)                       │
│  [Line Chart - All event types]                         │
└─────────────────────────────────────────────────────────┘

┌──────────────────────┬──────────────────────────────────┐
│ Event Types          │ Top Search Queries               │
│ [Pie Chart]          │ [Bar Chart]                      │
└──────────────────────┴──────────────────────────────────┘

┌──────────────────────┬──────────────────────────────────┐
│ Product Views        │ Order Status Distribution        │
│ [Line Chart]         │ [Pie Chart]                      │
└──────────────────────┴──────────────────────────────────┘

┌──────────────────────┬──────────────────────────────────┐
│ Revenue Over Time    │ API Response Time                 │
│ [Line Chart]         │ [Line Chart]                      │
└──────────────────────┴──────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  Error Logs (Last 24 Hours)                             │
│  [Data Table]                                            │
└─────────────────────────────────────────────────────────┘
```

## Tips

1. ใช้ **Auto-refresh** เพื่ออัปเดต dashboard อัตโนมัติ
2. ตั้งค่า **Time Range** เป็น "Last 24 hours" หรือ "Last 7 days"
3. ใช้ **Filters** เพื่อกรองข้อมูลตามต้องการ
4. Export dashboard เป็น JSON เพื่อ backup
5. Share dashboard กับทีมได้ผ่าน URL

## การ Export Dashboard

1. ไปที่ Dashboard ที่สร้างไว้
2. คลิก **Share** > **Copy dashboard URL**
3. หรือ Export เป็น JSON: **Management** > **Saved Objects** > Export

