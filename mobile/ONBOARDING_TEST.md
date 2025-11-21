# วิธีทดสอบ Onboarding Flow ใน Expo

## วิธีที่ 1: ใช้ปุ่ม Reset ใน Profile (แนะนำ)

1. เปิด app และ login เข้าสู่ระบบ
2. ไปที่หน้า **Profile** (แท็บ Profile)
3. เลื่อนลงไปดูส่วน **"🧪 Reset Onboarding (Debug)"**
4. กดปุ่ม **Reset Onboarding**
5. **Restart app** (ปิด app แล้วเปิดใหม่ หรือกด `r` ใน Expo CLI)
6. Login เข้าสู่ระบบอีกครั้ง
7. จะเห็น Onboarding Flow แสดงขึ้นมา

## วิธีที่ 2: ใช้ Expo Dev Menu

1. เปิด app ใน Expo
2. กด **Shake device** หรือกด `Cmd+D` (iOS) / `Cmd+M` (Android)
3. เลือก **"Debug Remote JS"** หรือ **"Reload"**
4. ใช้ปุ่ม Reset ใน Profile แล้ว restart

## วิธีที่ 3: ลบ AsyncStorage (สำหรับ Advanced)

1. เปิด Expo Dev Tools
2. ใช้ Console เพื่อรัน:
   ```javascript
   import AsyncStorage from '@react-native-async-storage/async-storage'
   await AsyncStorage.removeItem('@marketplacex:onboarding_completed')
   await AsyncStorage.removeItem('@marketplacex:device_id')
   ```
3. Restart app

## วิธีที่ 4: ใช้ Expo CLI Command

```bash
# ใน terminal
cd mobile
npx expo start --clear
```

แล้วใช้ปุ่ม Reset ใน Profile

## Flow ที่ถูกต้อง

1. **เปิด app ครั้งแรก** → Splash Screen → Onboarding → Login
2. **Login ครั้งแรก** → Splash Screen → Onboarding → Home
3. **Login ครั้งถัดไป** → Splash Screen → Home (ข้าม Onboarding)

## หมายเหตุ

- ปุ่ม Reset Onboarding จะแสดงเฉพาะใน **Development Mode** (`__DEV__`)
- หลังจาก Reset แล้วต้อง **Restart app** เพื่อให้เห็นผล
- Onboarding จะแสดงหลังจาก Splash Screen เสร็จ

