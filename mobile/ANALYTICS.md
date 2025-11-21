# Mobile App Analytics & Logging

## Overview
Mobile app tracks all user interactions and events, sending them to the backend for analysis and storage in Elasticsearch.

## Events Tracked

### 1. Page Views
- **Event Type**: `page.viewed`
- **Tracked Automatically**: Yes (via `useAnalytics` hook)
- **Pages Tracked**:
  - Home (`/(tabs)/home`)
  - Products (`/(tabs)/products`)
  - Product Detail (`/(tabs)/products/[id]`)
  - Cart (`/(tabs)/cart`)
  - Profile (`/(tabs)/profile`)
  - Search (`/(tabs)/search`)
  - Favorites (`/(tabs)/favorites`)
  - Orders (`/(tabs)/orders`)

### 2. Search Events
- **Event Type**: `search.performed`
- **Tracked When**: User performs a search
- **Data Captured**:
  - Search query
  - Filters (category, sortBy)
  - Results count

### 3. Product Views
- **Event Type**: `product.viewed`
- **Tracked When**: User views a product detail page
- **Data Captured**:
  - Product ID
  - Product name
  - Category
  - Price

### 4. Cart Events
- **Event Types**:
  - `cart.item.added` - When item added to cart
  - `cart.item.removed` - When item removed from cart
  - `cart.checkout` - When user initiates checkout
- **Data Captured**:
  - Product ID
  - Quantity
  - Cart total

### 5. Favorite Events
- **Event Types**:
  - `favorite.added` - When product added to favorites
  - `favorite.removed` - When product removed from favorites
- **Data Captured**:
  - Product ID
  - Product name

### 6. User Activity Events
- **Event Types**:
  - `user.login` - When user logs in
  - `user.logout` - When user logs out
  - `user.register` - When user registers
  - `user.profile.updated` - When user updates profile

### 7. Error Events
- **Event Type**: `error.occurred`
- **Tracked When**: Errors occur in the app
- **Data Captured**:
  - Error message
  - Error stack
  - Context information

## Implementation

### Analytics Service
Located at: `mobile/src/services/analytics.ts`

- Singleton service that manages event queue
- Automatically batches and sends events every 10 seconds
- Handles device information and session tracking

### Analytics Hook
Located at: `mobile/src/hooks/useAnalytics.ts`

- React hook for easy access to analytics functions
- Automatically tracks page views
- Provides methods for tracking specific events

### Usage Example

```typescript
import { useAnalytics } from '@/hooks/useAnalytics'
import { EventType } from '@/services/analytics'

function MyComponent() {
  const analytics = useAnalytics()

  const handleSearch = (query: string) => {
    analytics.trackSearch(query, { sortBy: 'popular' })
  }

  const handleProductView = (productId: string, productName: string) => {
    analytics.trackProductView(productId, productName, 'electronics', 999)
  }

  return (
    // Component JSX
  )
}
```

## Backend Integration

### Endpoint
- **POST** `/api/analytics/events`
- **Body**: `{ events: AnalyticsEvent[] }`
- **Authentication**: Optional (events include userId if authenticated)

### Event Flow
1. Mobile app collects events in queue
2. Events are batched and sent every 10 seconds
3. Backend receives events and publishes to Kafka
4. Kafka consumer indexes events to Elasticsearch
5. Events can be queried via Kibana or admin dashboard

## Event Storage

Events are stored in Elasticsearch with the following indices:
- `search-history-{date}` - Search events
- `user-activity-{date}` - User activity events
- `product-events-{date}` - Product-related events
- `order-events-{date}` - Order events
- `error-logs-{date}` - Error events
- `api-logs-{date}` - API request events
- `events-{date}` - General events

## Viewing Events

### Via Kibana
1. Access Kibana at `http://localhost:5601`
2. Create index patterns for event indices
3. Create visualizations and dashboards

### Via Admin Dashboard
- Query events via `/api/analytics/events` endpoint
- View statistics via `/api/analytics/events/stats` endpoint

## Configuration

### Environment Variables
- `EXPO_PUBLIC_API_URL` - Backend API URL (required for analytics)

### Session Management
- Each app session gets a unique session ID
- Session ID is included in all events
- Session persists until app is closed

## Best Practices

1. **Don't track sensitive data**: Never include passwords, credit card numbers, or other sensitive information
2. **Batch events**: Events are automatically batched, but you can manually flush with `analytics.flush()`
3. **Handle errors gracefully**: Analytics errors should not break app functionality
4. **Respect user privacy**: Only track necessary events and data

