# MarketplaceX Backend

NestJS Backend API for MarketplaceX platform.

## Features

- Authentication & Authorization (JWT)
- User Management
- Seller Management
- Product Management
- Shopping Cart
- Orders & Payments
- Reviews & Ratings
- Push Notifications (FCM)
- Real-time Chat (WebSocket)
- File Upload (S3/MinIO)
- Search (Elasticsearch)
- Queue Processing (Bull/Redis)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

3. Start PostgreSQL, Redis, and other services (using Docker Compose):
```bash
cd ../infra
docker-compose up -d
```

4. Run migrations:
```bash
npm run migration:run
```

5. Start development server:
```bash
npm run start:dev
```

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:3000/api/docs

## Project Structure

```
src/
├── common/          # Shared utilities, decorators, guards
├── config/          # Configuration files
├── modules/         # Feature modules
│   ├── auth/
│   ├── users/
│   ├── sellers/
│   ├── products/
│   ├── carts/
│   ├── orders/
│   ├── payments/
│   ├── reviews/
│   ├── notifications/
│   ├── chat/
│   ├── upload/
│   └── elasticsearch/
└── main.ts          # Application entry point
```

## Environment Variables

See `.env.example` for all required environment variables.

