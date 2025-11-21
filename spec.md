


# ทำระบบ Marketplace (NestJS Backend + Next.js Frontend + React Native Mobile App)



# 1) Project Overview

**Project Name:** MarketplaceX
**Platform:**

* เว็บ + มือถือ (iOS/Android)
  **ประเภท:** Multi-vendor E-commerce Marketplace
  **User Roles:** Buyer, Seller, Admin
  **แอปมือถือ:** รองรับการซื้อสินค้า, สั่งซื้อ, รีวิว, การแจ้งเตือนแบบ real-time (push), และระบบแชท (optional)

---

# 2) System Specification

* Multi-vendor e-commerce (Shopee/Lazado style)
* Backend ทำด้วย **NestJS (TypeScript)**
* Mobile app ทำด้วย **React Native (Expo) + Expo Router**
* UI/UX รองรับทั้งโทรศัพท์และแท็บเล็ต
* Realtime: push notifications, live order status updates
* APIs แบบ REST + WebSocket (optional) สำหรับฟีเจอร์ real-time

---

# 3) TECH STACK 

### Backend

* NestJS
* TypeScript
* TypeORM / Prisma
* Redis / BullMQ
* Kafka
* Elasticsearch
* PostgreSQL
* S3 storage (MinIO)
* JWT Authentication (access + refresh)

### Frontend (Web)

* Next.js
* TailwindCSS
* React Query / SWR
* SSR/ISR Support

### Mobile App

* **React Native (Expo)** Version 54.0.0
* TypeScript
* Expo Router
* React Query (API layer)
* AsyncStorage (local storage)
* SecureStore (token)
* Push Notifications (Firebase Cloud Messaging)

### DevOps / Infra

* Docker
* Kubernetes
* Helm
* Terraform
* GitHub Actions

---

# 4) Functional Requirements

## Mobile App (ใหม่)

### Buyer Mobile App Features

* Register / Login / OTP
* Home feed (สินค้าใหม่, flash sale, top seller)
* Product search + filters
* Product detail + รีวิว
* Add to cart / Payment / Tracking
* Save favorites
* Order history
* Push notifications:

  * Order status update
  * Promo / Discount code
  * Seller chat
* Chat with seller (optional / future)

### Seller Mobile App (เลือกได้ว่าจะรวมในแอปเดียว หรือทำเป็นแอปแยก)

* ดูยอดขายสรุป
* จัดการสินค้า (status, stock)
* ตอบแชทผู้ซื้อ
* Update order status
* การแจ้งเตือนแบบ real-time

---

# 5) Non-Functional Requirements

* Smooth 60fps scrolling (RN FlatList optimization)
* Offline support: คงรายการตะกร้าใน local storage
* App Size < 50MB
* รองรับ Deep Link / Dynamic Link
* Push Notification guaranteed delivery
* Support iOS 13+, Android 7+
* OTA update via Expo EAS (ถ้าใช้ Expo)

---

# 6) Feature Priority (Mobile App)

### Critical

* Login / Register
* Product listing
* Product detail
* Cart + Checkout
* Payments
* Order lifecycle tracking
* Notifications

### High

* Reviews
* Favorites
* Seller chat (if included)

### Medium

* Dark mode
* Offline caching

### Low

* Animated interactions (micro-interactions)

---

# 7) System Architecture (รวม Mobile App)

```
Mobile App (React Native)
        │
        ├──── REST API → NestJS Gateway
        │
        ├──── WebSocket (optional)
        │
        ├──── FCM → Notification Service (NestJS)
        │
        ├──── File Upload → S3
        │
        └──── Analytics → Segment / GA4
```

### Mobile App → Backend flows

✔ Login → Auth Service
✔ Product browsing → Product Service
✔ Place order → Order Service
✔ Payment → Payment Service
✔ Notifications → Notification Service (Push)
✔ Search → Elasticsearch Service
✔ Seller chat → Chat Service (WebSocket)

---

# 8) Database Schema / ERD (เหมือนระบบเว็บ + mobile ใช้ร่วมกัน)

(เหมือนเวอร์ชันก่อนหน้า ใช้ร่วมกันทุกช่องทาง)

---

# 9) API Specification (รองรับ Mobile App)

เพิ่ม endpoints ที่ mobile ใช้บ่อย เช่น:

### Mobile Auth

* `POST /auth/login`
* `POST /auth/refresh`
* `POST /auth/social-login` (Facebook/Apple/Google)

### Mobile Push Token

* `POST /users/push-token` — save FCM/APNs device token
  Body:

```json
{
  "platform": "ios",
  "push_token": "xxxx"
}
```

### Mobile Home Screen

* `GET /mobile/home-feed`
  (รวม product highlight, banner, flash sale)

### Chat API (option)

* `GET /chats`
* `POST /messages`

---

# 10) Project Folder Structure (เพิ่ม Mobile App)

```
/marketplacex
├─ backend/ (NestJS)
├─ frontend/ (Next.js)
├─ mobile/ (React Native)
│  ├─ App.tsx
│  ├─ src/
│  │  ├─ screens/
│  │  ├─ components/
│  │  ├─ api/
│  │  ├─ hooks/
│  │  ├─ store/
│  │  ├─ navigation/
│  │  └─ utils/
│  ├─ app.json
│  ├─ package.json
│  └─ metro.config.js
└─ infra/
```

---

# 11) Sample Data (ใช้ชุดเดิม ร่วมกับ Mobile App)

ไม่ต้องแยก mobile — ใช้ API ตัวเดียวกับ web

---

# 12) Generated Source Code

ตัวอย่าง **React Native Code** สำหรับ Product List

### `/mobile/src/screens/ProductList.tsx`

```tsx
import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import api from '../api/client';

export default function ProductList({ navigation }) {
  const { data, isLoading } = useQuery(['products'], async () => {
    const res = await api.get('/products');
    return res.data.data;
  });

  if (isLoading) return <Text>Loading...</Text>;

  return (
    <FlatList
      data={data}
      keyExtractor={(i) => i.id.toString()}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => navigation.navigate('ProductDetail', { id: item.id })}
          style={{ padding: 12 }}
        >
          <Image source={{ uri: item.images?.[0] }} style={{ width: 120, height: 120 }} />
          <Text style={{ fontSize: 16 }}>{item.name}</Text>
          <Text>{item.price} THB</Text>
        </TouchableOpacity>
      )}
    />
  );
}
```

---

# 13) Setup & Deployment (เพิ่ม Mobile)

### Development

1. ติดตั้ง Expo CLI:

```
npm install -g expo-cli
```

2. เข้าโฟลเดอร์ mobile:

```
cd mobile
npm install
expo start
```

3. สแกน QR Code เปิดใน iOS/Android

### Production (Mobile)

* Build ด้วย Expo EAS หรือ React Native CLI
* Publish OTA updates (Expo EAS Update)
* Push Notifications ใช้ FCM + APNs
* Deploy ขึ้น App Store / Play Store

---

# 14) Development Plan (อัปเดตเพิ่ม Mobile)

### Sprint 0

Setup backend + frontend + mobile baseline

### Sprint 1

Mobile Auth (login/register)

### Sprint 2

Home + Product listing

### Sprint 3

Product detail + Review list

### Sprint 4

Cart + Checkout + Payment API integration

### Sprint 5

Order tracking (timeline)

### Sprint 6

Push notifications

### Sprint 7

Seller module (optional for mobile)

### Sprint 8

Chat (optional)

### Sprint 9+

Refactor + optimization + offline support

---

# 15) Prompt Command (รวม Web + App + Backend)

นำคำสั่งนี้ไปให้ทีม หรือใช้กับ AI เพื่อ generate ระบบได้ทันที:

```
Generate a complete multi-vendor marketplace platform named "MarketplaceX" using:
- Backend: NestJS (TypeScript, TypeORM/Prisma, PostgreSQL, Redis, Kafka, Elasticsearch)
- Web Frontend: Next.js (TypeScript, Tailwind, React Query)
- Mobile App: React Native (Expo, TypeScript, React Query, FCM Push Notifications)
Requirements:
- Implement modules: auth, users, sellers, products, carts, orders, payments, notifications, reviews.
- Provide REST API + Swagger documentation.
- Mobile app must support login, product browsing, cart, checkout, order tracking, push notifications, and profile management.
- Include full folder structures, example components/screens, API hooks, navigation structure.
- Provide DB migrations, docker-compose, CI/CD pipeline, Helm chart, Terraform basics.
- Output final results: backend source code, web source code, mobile source code, API docs, ERD, and deployment instructions.
```

ระบบรองรับ Event Driven Architecture 
เก็บ log , เก็บประวัติ, เก็นประวัติการค้นหา ต่างๆ ให้ kafka แล้ Elasticsearch 

