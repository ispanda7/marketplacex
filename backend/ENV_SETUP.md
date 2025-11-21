# Environment Variables Setup

## ตำแหน่งไฟล์ .env

ไฟล์ `.env` ควรอยู่ที่: **`backend/.env`**

## วิธีสร้างไฟล์ .env

1. สร้างไฟล์ `.env` ในโฟลเดอร์ `backend/`:

```bash
cd backend
cp .env.example .env
```

หรือสร้างด้วยมือโดยคัดลอกเนื้อหาด้านล่าง:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=marketplacex

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_REFRESH_EXPIRES_IN=7d

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Kafka
KAFKA_BROKERS=localhost:9092

# Elasticsearch
ELASTICSEARCH_NODE=http://localhost:9200

# MinIO/S3
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=marketplacex
S3_REGION=us-east-1

# App
PORT=3000
NODE_ENV=development

# FCM (Push Notifications)
FCM_SERVER_KEY=your-fcm-server-key
```

## หมายเหตุ

- ไฟล์ `.env` ถูก ignore โดย git (ดูใน `.gitignore`)
- อย่า commit ไฟล์ `.env` ที่มี secret keys จริงๆ
- สำหรับ production ให้ใช้ environment variables หรือ secret management system

