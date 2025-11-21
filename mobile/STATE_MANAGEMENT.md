# State Management in Mobile App

## Overview
This document describes the state management approach used in the MarketplaceX mobile application.

---

## Current State Management Stack

### 1. Zustand
**Used for:** Global application state (Authentication)

**Location:** `mobile/src/stores/authStore.ts`

**What it manages:**
- User authentication state
- User profile data
- Login/logout functionality
- Token management

**Example:**
```typescript
// Direct store usage (recommended)
import { useAuthStore, useUser, useIsAuthenticated } from '@/stores/authStore'

const user = useUser()
const isAuthenticated = useIsAuthenticated()
const login = useAuthStore((state) => state.login)

// Compatibility hook (for existing code)
import { useAuth } from '@/hooks/useAuth'
const { user, isAuthenticated, login, logout } = useAuth()
```

**Files:**
- `mobile/src/stores/authStore.ts` - Zustand store
- `mobile/src/hooks/useAuth.ts` - Compatibility hook

---

### 2. React Query (@tanstack/react-query)
**Used for:** Server state management (API data)

**Version:** ^5.0.0

**What it manages:**
- Product data fetching and caching
- Cart state (server-side)
- Favorites state (server-side)
- Orders data
- Categories data
- Home feed data

**Features:**
- Automatic caching
- Background refetching
- Optimistic updates
- Error handling
- Loading states

**Example:**
```typescript
// Custom hook using React Query
const { data, isLoading, error } = useProducts({
  category: 'electronics',
  limit: 20,
})
```

**Hooks:**
- `mobile/src/hooks/useProducts.ts` - Product data
- `mobile/src/hooks/useCart.ts` - Shopping cart
- `mobile/src/hooks/useFavorites.ts` - Favorite products
- `mobile/src/hooks/useOrders.ts` - Order history
- `mobile/src/hooks/useCategories.ts` - Product categories

---

### 3. Local Component State (useState)
**Used for:** UI state, form state, temporary state

**Examples:**
- Search query input
- Form inputs
- Modal visibility
- Loading states
- UI interactions

**Example:**
```typescript
const [searchQuery, setSearchQuery] = useState('')
const [isModalOpen, setIsModalOpen] = useState(false)
```

---

### 4. AsyncStorage
**Used for:** Persistent local storage

**What it stores:**
- Authentication tokens (accessToken, refreshToken)
- User preferences (if any)
- Offline data cache

**Example:**
```typescript
await AsyncStorage.setItem('accessToken', token)
const token = await AsyncStorage.getItem('accessToken')
```

---

## State Management Architecture

### Global State (Zustand)
```
AuthStore (Zustand)
├── user: User | null
├── isLoading: boolean
├── login()
├── register()
├── logout()
├── refreshUser()
├── checkAuth()
└── Persistence (AsyncStorage)
```

### Server State (React Query)
```
React Query Cache
├── products: Product[]
├── cart: Cart
├── favorites: Favorite[]
├── orders: Order[]
├── categories: Category[]
└── homeFeed: HomeFeed
```

### Local State (useState)
```
Component State
├── UI state (modals, toggles)
├── Form state (inputs, validation)
└── Temporary state (selections, filters)
```

---

## What We DON'T Use

### ❌ Redux
- **Reason:** Overkill for current app size
- **Alternative:** React Query + Zustand is sufficient

### ❌ React Context API (for global state)
- **Reason:** Migrated to Zustand for better performance
- **Alternative:** Zustand for global state

### ❌ MobX
- **Reason:** Not needed
- **Alternative:** React Query for reactive data

### ❌ Recoil
- **Reason:** Not needed
- **Alternative:** React Query + Context API

---

## State Management Patterns

### 1. Authentication State
```typescript
// Global state via Context
const { user, isAuthenticated, login } = useAuth()
```

### 2. Server Data
```typescript
// Server state via React Query
const { data: products, isLoading } = useProducts()
const { data: cart } = useCart()
```

### 3. Form State
```typescript
// Local state
const [email, setEmail] = useState('')
const [password, setPassword] = useState('')
```

### 4. UI State
```typescript
// Local state
const [isModalOpen, setIsModalOpen] = useState(false)
const [selectedTab, setSelectedTab] = useState('home')
```

---

## Data Flow

### Authentication Flow
```
User Action (Login)
  ↓
AuthContext.login()
  ↓
API Call (axios)
  ↓
Update AuthContext state
  ↓
Update AsyncStorage
  ↓
Components re-render (via Context)
```

### Data Fetching Flow
```
Component Mount
  ↓
useProducts() hook called
  ↓
React Query checks cache
  ↓
If not cached → API call
  ↓
Update React Query cache
  ↓
Component receives data
  ↓
Automatic re-render
```

---

## Benefits of Current Approach

### ✅ React Query Benefits
1. **Automatic Caching** - No manual cache management
2. **Background Refetching** - Keeps data fresh
3. **Optimistic Updates** - Better UX
4. **Error Handling** - Built-in error states
5. **Loading States** - Built-in loading states
6. **Deduplication** - Prevents duplicate requests

### ✅ Context API Benefits
1. **Simple** - No additional dependencies
2. **Built-in** - Part of React
3. **Lightweight** - No bundle size impact
4. **Type-safe** - Full TypeScript support

### ✅ Local State Benefits
1. **Performance** - No unnecessary re-renders
2. **Simplicity** - Easy to understand
3. **Isolation** - State scoped to component

---

## When to Use Each Approach

### Use Zustand When:
- ✅ State needs to be shared across many components
- ✅ State is global (authentication, theme, etc.)
- ✅ State doesn't change frequently
- ✅ Simple state structure
- ✅ Need better performance than Context API

### Use React Query When:
- ✅ Data comes from API
- ✅ Data needs caching
- ✅ Data needs background updates
- ✅ Data needs error/loading states
- ✅ Multiple components need same data

### Use Local State When:
- ✅ State is component-specific
- ✅ State is temporary (form inputs, UI toggles)
- ✅ State doesn't need to be shared
- ✅ State changes frequently

---

## Migration Considerations

### If We Need Redux in Future:
**When to consider:**
- App grows significantly
- Complex state interactions
- Time-travel debugging needed
- Middleware requirements

**Migration path:**
1. Install Redux Toolkit
2. Create slices for each domain
3. Gradually migrate from Context API
4. Keep React Query for server state

### If We Need Zustand in Future:
**When to consider:**
- Need simpler alternative to Redux
- Want less boilerplate
- Need better TypeScript support

**Migration path:**
1. Install Zustand
2. Create stores for each domain
3. Gradually migrate from Context API
4. Keep React Query for server state

---

## Current State Management Summary

| State Type | Solution | Location | Purpose |
|------------|----------|----------|---------|
| Authentication | Zustand | `src/stores/authStore.ts` | User auth state |
| Products | React Query | `src/hooks/useProducts.ts` | Product data |
| Cart | React Query | `src/hooks/useCart.ts` | Shopping cart |
| Favorites | React Query | `src/hooks/useFavorites.ts` | Favorite products |
| Orders | React Query | `src/hooks/useOrders.ts` | Order history |
| Categories | React Query | `src/hooks/useCategories.ts` | Categories |
| UI State | useState | Components | Local UI state |
| Persistence | AsyncStorage | Various | Token storage |

---

## Best Practices

### 1. Keep Context API Minimal
- Only use for truly global state
- Avoid putting frequently changing state in Context
- Split contexts by domain if needed

### 2. Use React Query for All Server Data
- Don't use useState for API data
- Let React Query handle caching
- Use optimistic updates for better UX

### 3. Use Local State for UI
- Form inputs
- Modal visibility
- Temporary selections
- UI interactions

### 4. Avoid Prop Drilling
- Use Context for shared state
- Use React Query for shared data
- Consider composition over prop drilling

---

## Performance Considerations

### React Query Optimizations
- ✅ Automatic request deduplication
- ✅ Automatic caching
- ✅ Background refetching
- ✅ Stale-while-revalidate pattern

### Zustand Optimizations
- ✅ Use selectors to subscribe only to needed state
- ✅ Split stores by domain
- ✅ Use computed selectors for derived state
- ✅ Built-in performance optimizations

### Local State Optimizations
- ✅ Use useState for component-specific state
- ✅ Use useRef for values that don't trigger re-renders
- ✅ Use useMemo for expensive calculations

---

## Debugging State

### React Query DevTools
```typescript
// Install react-query-devtools
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

// Add to app
<ReactQueryDevtools initialIsOpen={false} />
```

### Context Debugging
```typescript
// Add logging to Context
useEffect(() => {
  console.log('Auth state changed:', { user, isAuthenticated })
}, [user, isAuthenticated])
```

### Flipper Integration
- Use Flipper to inspect React Query cache
- Use Flipper to inspect Context state
- Use React DevTools to inspect component state

---

## Summary

**Current State Management:**
- ✅ **Zustand** - Authentication state (global state)
- ✅ **React Query** - Server state (products, cart, favorites, orders)
- ✅ **useState** - Local component state
- ✅ **AsyncStorage** - Persistent storage

**No Other Global State Management Library:**
- ❌ Redux - Not needed, Zustand is sufficient
- ❌ MobX - Not needed

**Why This Works:**
- React Query handles all server state efficiently
- Zustand handles global app state (auth) with better performance
- Local state handles UI state
- Simple, lightweight, and performant
- No unnecessary re-renders with Zustand

---

**Last Updated:** 2024

