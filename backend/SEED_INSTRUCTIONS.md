# วิธี Seed ข้อมูลสินค้าลง Database

## คำแนะนำ

1. **ตรวจสอบว่า Database ทำงานอยู่**
   ```bash
   # ตรวจสอบว่า PostgreSQL ทำงานอยู่
   # หรือใช้ Docker Compose
   cd ../infra
   docker-compose up -d postgres
   ```

2. **รัน Seed Script**
   ```bash
   cd backend
   npm run seed:products
   ```

3. **ตรวจสอบผลลัพธ์**
   - Script จะสร้าง Admin User (ถ้ายังไม่มี)
   - สร้าง Seller (ถ้ายังไม่มี)
   - เพิ่มสินค้าตัวอย่าง 12 รายการ

## ข้อมูลที่ถูกสร้าง

- **Admin User**: 
  - Email: `admin@marketplacex.com`
  - Password: `admin123`

- **Seller**: 
  - Shop Name: `MarketplaceX Official Store`

- **Products**: 12 รายการ
  - iPhone 15 Pro Max
  - Samsung Galaxy S24 Ultra
  - MacBook Pro 14"
  - AirPods Pro 2nd Gen
  - iPad Pro 12.9"
  - Sony WH-1000XM5
  - Apple Watch Series 9
  - Canon EOS R6 Mark II
  - Nike Air Max 90
  - Adidas Ultraboost 22
  - Samsung 55" QLED TV
  - Dyson V15 Detect

## หมายเหตุ

- Script จะไม่ seed ซ้ำถ้ามีสินค้าอยู่แล้วใน Database
- ถ้าต้องการ seed ใหม่ ให้ลบข้อมูลสินค้าเก่าก่อน

