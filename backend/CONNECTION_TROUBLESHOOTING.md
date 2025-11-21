# Database Connection Troubleshooting

## ปัญหา: Backend ไม่สามารถ Connect PostgreSQL โดยใช้ localhost

### วิธีแก้ไข:

#### 1. ใช้ 127.0.0.1 แทน localhost

แก้ไขไฟล์ `.env`:
```env
DB_HOST=127.0.0.1
```

#### 2. ตรวจสอบว่า PostgreSQL Container ทำงานอยู่

```bash
cd ../infra
docker-compose ps postgres
```

ควรเห็น status เป็น `Up`

#### 3. ตรวจสอบว่า Port ถูกเปิดอยู่

```bash
docker-compose ps postgres
```

ควรเห็น `0.0.0.0:5432->5432/tcp`

#### 4. ทดสอบ Connection จาก Host

```bash
# Windows
telnet localhost 5432

# หรือใช้ psql (ถ้ามี)
psql -h 127.0.0.1 -p 5432 -U postgres -d marketplacex
```

#### 5. ถ้ายังไม่ได้ ให้ลองใช้ host.docker.internal (สำหรับ Docker Desktop)

แก้ไข `.env`:
```env
DB_HOST=host.docker.internal
```

#### 6. สำหรับ WSL2

ถ้าใช้ WSL2 อาจต้องใช้:
```env
DB_HOST=$(hostname -I | awk '{print $1}')
```

หรือใช้ IP address ของ Docker bridge:
```bash
docker inspect marketplacex-postgres | grep IPAddress
```

### ตรวจสอบ Logs

```bash
# Backend logs
cd backend
npm run start:dev

# PostgreSQL logs
cd ../infra
docker-compose logs postgres
```

### ตรวจสอบ Network

```bash
# ดู network ของ PostgreSQL
docker network inspect infra_marketplacex-network
```


