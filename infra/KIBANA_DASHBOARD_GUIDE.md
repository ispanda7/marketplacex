# คู่มือการสร้าง Kibana Dashboard สำหรับ MarketplaceX

## ภาพรวม

Dashboard นี้จะแสดงข้อมูล events และ logs ทั้งหมดของระบบ MarketplaceX ในที่เดียว

## ขั้นตอนการสร้าง

### Step 1: สร้าง Index Patterns

1. เปิด Kibana: `http://localhost:5601`
2. ไปที่ **Stack Management** > **Index Patterns**
3. สร้าง Index Patterns ตามรายการนี้ (กด **Create index pattern** สำหรับแต่ละอัน):

#### Index Patterns ที่ต้องสร้าง:

1. **search-history-***
   - Pattern: `search-history-*`
   - Time field: `timestamp`
   - Description: Search events

2. **user-activity-***
   - Pattern: `user-activity-*`
   - Time field: `timestamp`
   - Description: User activity และ favorite events

3. **product-events-***
   - Pattern: `product-events-*`
   - Time field: `timestamp`
   - Description: Product events

4. **order-events-***
   - Pattern: `order-events-*`
   - Time field: `timestamp`
   - Description: Order events

5. **cart-events-***
   - Pattern: `cart-events-*`
   - Time field: `timestamp`
   - Description: Cart events

6. **payment-events-***
   - Pattern: `payment-events-*`
   - Time field: `timestamp`
   - Description: Payment events

7. **review-events-***
   - Pattern: `review-events-*`
   - Time field: `timestamp`
   - Description: Review events

8. **error-logs-***
   - Pattern: `error-logs-*`
   - Time field: `timestamp`
   - Description: Error logs

9. **api-logs-***
   - Pattern: `api-logs-*`
   - Time field: `timestamp`
   - Description: API request logs

10. **events-*** (Optional - สำหรับ general events)
    - Pattern: `events-*`
    - Time field: `timestamp`
    - Description: General events

### Step 2: สร้าง Visualizations

#### 2.1 Events Overview - All Events Over Time

1. ไปที่ **Visualize Library** > **Create visualization**
2. เลือก **Line Chart**
3. เลือก Index Pattern: `events-*` (หรือใช้ pattern ที่มีข้อมูลมากที่สุด)
4. **Metrics**:
   - Y-axis: Count
5. **Buckets**:
   - X-axis: Date Histogram
     - Field: `timestamp`
     - Interval: Hour (หรือ Day)
   - Split Series: Terms
     - Field: `type.keyword`
     - Size: 10
     - Order: Descending
6. บันทึกชื่อ: "Events Over Time"

#### 2.2 Event Types Distribution

1. สร้าง visualization ใหม่: **Pie Chart**
2. Index Pattern: `events-*`
3. **Metrics**: Count
4. **Buckets**: 
   - Slice size: Terms
     - Field: `type.keyword`
     - Size: 20
5. บันทึกชื่อ: "Event Types Distribution"

#### 2.3 Top Search Queries

1. สร้าง visualization ใหม่: **Vertical Bar Chart**
2. Index Pattern: `search-history-*`
3. **Metrics**: Count
4. **Buckets**:
   - X-axis: Terms
     - Field: `query.keyword`
     - Size: 10
     - Order: Descending
5. เพิ่ม Filter: `type: search.performed`
6. บันทึกชื่อ: "Top Search Queries"

#### 2.4 Product Views Over Time

1. สร้าง visualization ใหม่: **Line Chart**
2. Index Pattern: `product-events-*`
3. **Metrics**: Count
4. **Buckets**:
   - X-axis: Date Histogram
     - Field: `timestamp`
     - Interval: Hour
5. เพิ่ม Filter: `type: product.viewed`
6. บันทึกชื่อ: "Product Views Over Time"

#### 2.5 Order Status Distribution

1. สร้าง visualization ใหม่: **Pie Chart**
2. Index Pattern: `order-events-*`
3. **Metrics**: Count
4. **Buckets**:
   - Slice size: Terms
     - Field: `status.keyword`
5. เพิ่ม Filter: `type: order.created`
6. บันทึกชื่อ: "Order Status Distribution"

#### 2.6 Revenue Over Time

1. สร้าง visualization ใหม่: **Line Chart**
2. Index Pattern: `order-events-*`
3. **Metrics**: 
   - Y-axis: Sum
     - Field: `total` (ต้อง map field เป็น number ก่อน)
4. **Buckets**:
   - X-axis: Date Histogram
     - Field: `timestamp`
     - Interval: Day
5. เพิ่ม Filter: `type: order.created`
6. บันทึกชื่อ: "Revenue Over Time"

#### 2.7 Error Logs Table

1. สร้าง visualization ใหม่: **Data Table**
2. Index Pattern: `error-logs-*`
3. **Metrics**: Count
4. **Buckets**:
   - Split rows: Terms
     - Field: `error.message.keyword`
     - Size: 20
5. เรียงตาม: Count (Descending)
6. บันทึกชื่อ: "Error Logs by Message"

#### 2.8 API Response Time

1. สร้าง visualization ใหม่: **Line Chart**
2. Index Pattern: `api-logs-*`
3. **Metrics**:
   - Y-axis: Average
     - Field: `responseTime`
4. **Buckets**:
   - X-axis: Date Histogram
     - Field: `timestamp`
     - Interval: Hour
5. บันทึกชื่อ: "API Response Time"

#### 2.9 Top Products by Views

1. สร้าง visualization ใหม่: **Vertical Bar Chart**
2. Index Pattern: `product-events-*`
3. **Metrics**: Count
4. **Buckets**:
   - X-axis: Terms
     - Field: `productName.keyword`
     - Size: 10
     - Order: Descending
5. เพิ่ม Filter: `type: product.viewed`
6. บันทึกชื่อ: "Top Products by Views"

#### 2.10 User Activity Summary

1. สร้าง visualization ใหม่: **Metric**
2. Index Pattern: `user-activity-*`
3. **Metrics**:
   - Metric 1: Count (Filter: `type: user.login`) - Label: "Logins"
   - Metric 2: Count (Filter: `type: user.register`) - Label: "Registrations"
   - Metric 3: Count (Filter: `type: favorite.added`) - Label: "Favorites Added"
4. บันทึกชื่อ: "User Activity Summary"

#### 2.11 Cart Events Summary

1. สร้าง visualization ใหม่: **Metric**
2. Index Pattern: `cart-events-*`
3. **Metrics**:
   - Metric 1: Count (Filter: `type: cart.item.added`) - Label: "Items Added"
   - Metric 2: Count (Filter: `type: cart.checkout`) - Label: "Checkouts"
4. บันทึกชื่อ: "Cart Events Summary"

#### 2.12 Payment Status

1. สร้าง visualization ใหม่: **Pie Chart**
2. Index Pattern: `payment-events-*`
3. **Metrics**: Count
4. **Buckets**:
   - Slice size: Terms
     - Field: `status.keyword`
5. บันทึกชื่อ: "Payment Status Distribution"

### Step 3: สร้าง Dashboard

1. ไปที่ **Dashboards** > **Create dashboard**
2. กด **Add** เพื่อเพิ่ม visualizations:
   - Events Over Time
   - Event Types Distribution
   - Top Search Queries
   - Product Views Over Time
   - Order Status Distribution
   - Revenue Over Time
   - Error Logs by Message
   - API Response Time
   - Top Products by Views
   - User Activity Summary
   - Cart Events Summary
   - Payment Status Distribution

3. จัดเรียง visualizations:
   ```
   ┌─────────────────────────────────────────────────────────┐
   │  Events Over Time (Full Width)                          │
   └─────────────────────────────────────────────────────────┘
   
   ┌──────────────────────┬──────────────────────────────────┐
   │ Event Types          │ Top Search Queries               │
   │ Distribution         │                                  │
   └──────────────────────┴──────────────────────────────────┘
   
   ┌──────────────────────┬──────────────────────────────────┐
   │ Product Views        │ Order Status                     │
   │ Over Time            │ Distribution                     │
   └──────────────────────┴──────────────────────────────────┘
   
   ┌──────────────────────┬──────────────────────────────────┐
   │ Revenue Over Time    │ API Response Time                 │
   └──────────────────────┴──────────────────────────────────┘
   
   ┌──────────────────────┬──────────────────────────────────┐
   │ User Activity        │ Cart Events                      │
   │ Summary              │ Summary                          │
   └──────────────────────┴──────────────────────────────────┘
   
   ┌──────────────────────┬──────────────────────────────────┐
   │ Top Products         │ Payment Status                   │
   │ by Views             │ Distribution                     │
   └──────────────────────┴──────────────────────────────────┘
   
   ┌─────────────────────────────────────────────────────────┐
   │  Error Logs by Message (Full Width)                     │
   └─────────────────────────────────────────────────────────┘
   ```

4. ตั้งค่า Dashboard:
   - Time Range: Last 24 hours (หรือตามต้องการ)
   - Auto-refresh: 30 seconds (optional)
   - Title: "MarketplaceX Events Dashboard"

5. บันทึก Dashboard

### Step 4: ตั้งค่า Dashboard Options

1. คลิก **Options** (มุมขวาบน)
2. ตั้งค่า:
   - **Use dark theme**: ตามต้องการ
   - **Hide panel titles**: ตามต้องการ
   - **Sync colors**: เปิด
   - **Show filter bar**: เปิด (เพื่อให้สามารถ filter ได้)

### Step 5: เพิ่ม Filters (Optional)

1. คลิก **Add filter** ที่ filter bar
2. เพิ่ม filters ที่ใช้บ่อย:
   - `type: order.created` - สำหรับดู orders
   - `type: error.occurred` - สำหรับดู errors
   - `statusCode: 500` - สำหรับดู server errors

## การใช้งาน Dashboard

### View Modes

1. **View mode**: ดูข้อมูลเท่านั้น
2. **Edit mode**: แก้ไข dashboard

### Time Range

- **Quick ranges**: Last 15 minutes, Last hour, Last 24 hours, Last 7 days, Last 30 days
- **Absolute time**: เลือกวันที่และเวลาที่ต้องการ

### Auto-refresh

- ตั้งค่าให้ refresh อัตโนมัติทุก 30 วินาที, 1 นาที, 5 นาที, etc.

### Export/Share

1. คลิก **Share** (มุมขวาบน)
2. เลือก:
   - **Copy dashboard URL**: สำหรับ share link
   - **Export PDF**: สำหรับ export เป็น PDF
   - **Permalink**: สำหรับ link ที่ไม่เปลี่ยน

## Tips และ Best Practices

1. **ใช้ Time Range ที่เหมาะสม**: 
   - Real-time monitoring: Last 15 minutes - 1 hour
   - Daily review: Last 24 hours
   - Weekly review: Last 7 days

2. **สร้าง Multiple Dashboards**:
   - Dashboard สำหรับ Real-time monitoring
   - Dashboard สำหรับ Daily reports
   - Dashboard สำหรับ Error tracking

3. **ใช้ Filters**:
   - Filter by user ID
   - Filter by event type
   - Filter by status

4. **Alerting** (ถ้าใช้ Kibana Alerting):
   - สร้าง alerts เมื่อ error rate สูง
   - สร้าง alerts เมื่อ response time ช้า
   - สร้าง alerts เมื่อ order volume ผิดปกติ

## Troubleshooting

### Index Pattern ไม่พบข้อมูล

1. ตรวจสอบว่า Elasticsearch มี indices หรือไม่:
   ```bash
   curl -X GET "localhost:9200/_cat/indices?v"
   ```

2. ตรวจสอบว่า events ถูกส่งไปยัง Kafka หรือไม่

3. ตรวจสอบว่า Kafka Consumer ทำงานอยู่หรือไม่

### Visualization ไม่แสดงข้อมูล

1. ตรวจสอบ Time Range ว่าตรงกับข้อมูลที่มีหรือไม่
2. ตรวจสอบ Field mappings ใน Index Pattern
3. ตรวจสอบ Filters ว่าถูกต้องหรือไม่

### Performance Issues

1. ลด Time Range
2. ลดจำนวน documents ใน visualization
3. ใช้ Aggregations แทน raw data

