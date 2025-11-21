# API Setup Guide for Mobile App

## ปัญหาที่พบบ่อย: Login ไม่ได้

### สาเหตุหลัก:
1. **API URL ไม่ถูกต้อง** - `localhost` ไม่ทำงานบน physical device หรือ Android emulator
2. **Network connectivity** - ไม่สามารถเชื่อมต่อกับ backend server
3. **CORS issues** - Backend ไม่ได้อนุญาตให้ mobile app เข้าถึง

## วิธีแก้ไข:

### 1. สำหรับ iOS Simulator
ใช้ `http://localhost:3000/api` ได้เลย

### 2. สำหรับ Android Emulator
ใช้ `http://10.0.2.2:3000/api` แทน `localhost`

### 3. สำหรับ Physical Device (iPhone/Android)
ใช้ IP address ของคอมพิวเตอร์ที่รัน backend:

1. หา IP address ของคอมพิวเตอร์:
   - Windows: `ipconfig` (ดู IPv4 Address)
   - Mac/Linux: `ifconfig` หรือ `ip addr`

2. สร้างไฟล์ `.env` ในโฟลเดอร์ `mobile/`:
   ```
   EXPO_PUBLIC_API_URL=http://YOUR_IP_ADDRESS:3000/api
   ```
   
   ตัวอย่าง:
   ```
   EXPO_PUBLIC_API_URL=http://192.168.1.100:3000/api
   ```

3. Restart Metro bundler:
   ```bash
   npm start -- --reset-cache
   ```

### 4. ตรวจสอบ Backend Server
- ตรวจสอบว่า backend ทำงานอยู่ที่ port 3000
- ตรวจสอบ CORS settings ใน backend
- ตรวจสอบ firewall settings

### 5. Debugging
- ดู console logs ใน Metro bundler
- ดู network requests ใน React Native Debugger
- ตรวจสอบ error messages ใน Alert

## ตัวอย่าง .env file:
```
EXPO_PUBLIC_API_URL=http://192.168.1.100:3000/api
```

## หมายเหตุ:
- ต้อง restart Metro bundler หลังจากแก้ไข .env
- ต้องแน่ใจว่า mobile device และ computer อยู่ใน network เดียวกัน
- สำหรับ production, ใช้ HTTPS URL

