# MarketplaceX

Multi-vendor E-commerce Marketplace Platform

## Tech Stack

### Backend
- NestJS (TypeScript)
- TypeORM / Prisma
- PostgreSQL
- Redis / BullMQ
- Kafka
- Elasticsearch
- MinIO (S3-compatible storage)
- JWT Authentication

### Frontend (Web)
- Next.js (TypeScript)
- TailwindCSS
- React Query

### Mobile App
- React Native (Expo) v54.0.0
- TypeScript
- Expo Router
- React Query
- Firebase Cloud Messaging (Push Notifications)

## Project Structure

```
/marketplacex
├─ backend/          # NestJS Backend
├─ frontend/         # Next.js Web Frontend
├─ mobile/           # React Native Mobile App
└─ infra/            # Infrastructure (Docker, K8s, Terraform)
```

## Quick Start

### Backend
```bash
cd backend
npm install
npm run start:dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Mobile
```bash
cd mobile
npm install
expo start
```

## Development

See individual README files in each directory for detailed setup instructions.

## License

MIT

