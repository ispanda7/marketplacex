# Zustand Migration Guide

## Overview
This document describes the migration from React Context API to Zustand for state management in the mobile app.

---

## What Changed

### Before (React Context API)
- Used `AuthContext` with `AuthProvider` wrapper
- State managed via `useState` in Context Provider
- Required Provider wrapper in `_layout.tsx`

### After (Zustand)
- Uses Zustand store (`useAuthStore`)
- No Provider wrapper needed
- Simpler API with better performance
- Built-in persistence support

---

## Migration Details

### 1. Store Creation
**File:** `mobile/src/stores/authStore.ts`

Created Zustand store with:
- State: `user`, `isLoading`
- Actions: `login`, `register`, `logout`, `refreshUser`, `checkAuth`
- Persistence: User data persisted to AsyncStorage

### 2. Compatibility Hook
**File:** `mobile/src/hooks/useAuth.ts`

Created compatibility hook that:
- Wraps Zustand store
- Maintains same API as old `useAuth` hook
- Handles navigation automatically
- Allows existing code to work without changes

### 3. Updated Files

#### App Layout
- **File:** `mobile/app/_layout.tsx`
- **Change:** Removed `AuthProvider`, added `checkAuth()` call on mount

#### Screens
- `mobile/app/index.tsx` - Updated import
- `mobile/app/(auth)/login.tsx` - Updated import
- `mobile/app/(auth)/register.tsx` - Updated import
- `mobile/app/(tabs)/profile.tsx` - Updated import

#### Hooks
- `mobile/src/hooks/useCart.ts` - Updated import
- `mobile/src/hooks/useFavorites.ts` - Updated import
- `mobile/src/hooks/useOrders.ts` - Updated import

---

## Usage

### Direct Store Usage (Recommended for new code)
```typescript
import { useAuthStore, useIsAuthenticated, useUser } from '@/stores/authStore'

// In component
const user = useUser()
const isAuthenticated = useIsAuthenticated()
const login = useAuthStore((state) => state.login)
const logout = useAuthStore((state) => state.logout)
```

### Compatibility Hook (For existing code)
```typescript
import { useAuth } from '@/hooks/useAuth'

// In component - same API as before
const { user, isAuthenticated, isLoading, login, logout, refreshUser } = useAuth()
```

---

## Benefits

### ✅ Performance
- No unnecessary re-renders
- Selective subscriptions
- Better performance with large state

### ✅ Simplicity
- No Provider wrapper needed
- Less boilerplate
- Easier to test

### ✅ Developer Experience
- Better TypeScript support
- Built-in persistence
- DevTools support

### ✅ Bundle Size
- Smaller bundle size
- No Context overhead

---

## Store Structure

```typescript
interface AuthState {
  // State
  user: User | null
  isLoading: boolean
  
  // Actions
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, firstName?: string, lastName?: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  checkAuth: () => Promise<void>
}
```

---

## Persistence

User data is automatically persisted to AsyncStorage:
- **Storage Key:** `auth-storage`
- **Persisted:** `user` object only
- **Tokens:** Stored separately in AsyncStorage (not in Zustand)

---

## Migration Checklist

- [x] Install Zustand
- [x] Create `authStore.ts`
- [x] Create compatibility hook `useAuth.ts`
- [x] Update `_layout.tsx` to remove `AuthProvider`
- [x] Update all screen imports
- [x] Update all hook imports
- [x] Test authentication flow
- [x] Test persistence
- [x] Verify no breaking changes

---

## Backward Compatibility

The `useAuth` hook maintains the same API, so existing code continues to work:
- Same return values
- Same function signatures
- Automatic navigation handling

---

## Future Improvements

1. **Remove Compatibility Hook**: Once all code is migrated, remove `useAuth.ts` and use store directly
2. **Add More Stores**: Create stores for other global state (theme, preferences, etc.)
3. **DevTools**: Add Zustand DevTools for debugging
4. **Middleware**: Add middleware for logging, analytics, etc.

---

## Troubleshooting

### Issue: Navigation not working after login
**Solution:** The compatibility hook handles navigation automatically. If using store directly, handle navigation in component.

### Issue: State not persisting
**Solution:** Check AsyncStorage permissions and ensure `persist` middleware is configured correctly.

### Issue: Re-renders on every state change
**Solution:** Use selectors to subscribe only to needed state:
```typescript
// ❌ Bad - subscribes to all state
const { user, isLoading } = useAuthStore()

// ✅ Good - subscribes only to user
const user = useAuthStore((state) => state.user)
```

---

## Resources

- [Zustand Documentation](https://zustand-demo.pmnd.rs/)
- [Zustand GitHub](https://github.com/pmndrs/zustand)
- [Zustand with TypeScript](https://github.com/pmndrs/zustand#typescript)

---

**Last Updated:** 2024

