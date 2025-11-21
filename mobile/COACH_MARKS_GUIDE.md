# คู่มือการใช้งาน Coach Marks (แนะนำเมนู)

## ภาพรวม

Coach Marks เป็นระบบแนะนำการใช้งานแอปที่แสดงหลังจากผู้ใช้ login เข้ามาครั้งแรก โดยจะชี้ไปที่เมนูสำคัญต่างๆ และอธิบายการใช้งาน

## Flow การทำงาน

1. **Onboarding Flow** (Intro Slides) → แสดงเมื่อเปิด app ครั้งแรก
2. **Login/Register** → เข้าสู่ระบบ
3. **Coach Marks** → แสดงแนะนำเมนูต่างๆ บนหน้า Home

## เมนูที่แนะนำ

1. **ช่องค้นหา** - อธิบายการค้นหาสินค้า
2. **หมวดหมู่สินค้า** - อธิบายการเลือกดูสินค้าตามหมวดหมู่
3. **เมนูหลัก (Bottom Tabs)** - อธิบายการใช้งานเมนูด้านล่าง

## วิธีทดสอบ

### วิธีที่ 1: ใช้ปุ่ม Reset ใน Profile (แนะนำ)

1. เปิด app และ login เข้าสู่ระบบ
2. ไปที่หน้า **Profile**
3. กดปุ่ม **"🧪 Reset Onboarding (Debug)"**
4. **Restart app** (ปิด app แล้วเปิดใหม่ หรือกด `r` ใน Expo CLI)
5. Login เข้าสู่ระบบอีกครั้ง
6. จะเห็น **Onboarding Flow** ก่อน
7. หลังจาก Onboarding เสร็จ → จะเห็น **Coach Marks** บนหน้า Home

### วิธีที่ 2: Reset แยกกัน

```typescript
// Reset Onboarding
import { resetOnboarding } from '@/utils/appStorage'
await resetOnboarding()

// Reset Coach Marks
import { resetCoachMarks } from '@/hooks/useCoachMarks'
await resetCoachMarks()
```

## เงื่อนไขการแสดง

Coach Marks จะแสดงเมื่อ:
- ✅ Onboarding เสร็จแล้ว (`isOnboardingCompleted() === true`)
- ✅ ยังไม่เคยแสดง Coach Marks (`hasShownCoachMarks() === false`)
- ✅ ผู้ใช้ login เข้าสู่ระบบแล้ว
- ✅ อยู่บนหน้า Home

## การทำงาน

1. `useCoachMarks()` hook ตรวจสอบสถานะ
2. ถ้าควรแสดง → `shouldShow = true`
3. `HomeCoachMarks` component แสดง overlay และ tooltip
4. ผู้ใช้กด "ถัดไป" หรือ "เข้าใจแล้ว"
5. `markCoachMarksShown()` บันทึกว่าแสดงแล้ว
6. จะไม่แสดงอีกในอนาคต

## การปรับแต่ง

### เพิ่ม/แก้ไข Coach Mark Steps

แก้ไขใน `mobile/src/components/HomeCoachMarks.tsx`:

```typescript
const steps: CoachMarkStep[] = [
  {
    id: 'search',
    title: 'ค้นหาสินค้า',
    description: '...',
    position: 'bottom',
    icon: 'search',
  },
  // เพิ่ม step ใหม่ที่นี่
]
```

### เพิ่ม Ref สำหรับ Element ใหม่

1. สร้าง ref ใน `home.tsx`:
```typescript
const newElementRef = useRef<View>(null)
```

2. เพิ่ม ref ไปที่ element:
```typescript
<View ref={newElementRef}>...</View>
```

3. ส่ง ref ไปที่ `HomeCoachMarks`:
```typescript
<HomeCoachMarks
  newElementRef={newElementRef}
  // ...
/>
```

## หมายเหตุ

- Coach Marks จะแสดงเพียงครั้งเดียวต่อผู้ใช้
- หลังจากแสดงแล้ว จะไม่แสดงอีกแม้จะ reset onboarding
- ต้อง reset coach marks แยกต่างหากเพื่อแสดงอีกครั้ง
- ปุ่ม Reset ใน Profile จะ reset ทั้ง onboarding และ coach marks

