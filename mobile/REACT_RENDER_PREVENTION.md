# React Render Loop Prevention Guide

## Overview
This document outlines best practices to prevent infinite render loops and unnecessary re-renders in the mobile app.

---

## Common Causes of Render Loops

### 1. Console.log in Render Functions
**Problem:** `console.log` in render functions or hooks that run on every render
```typescript
// ❌ BAD - Runs on every render
const Component = () => {
  console.log('Rendering...') // This will loop!
  return <View>...</View>
}

// ✅ GOOD - Use useEffect with proper dependencies
useEffect(() => {
  console.log('Component mounted')
}, []) // Only runs once
```

### 2. Unstable Function References in Dependencies
**Problem:** Functions recreated on every render causing useEffect to run infinitely
```typescript
// ❌ BAD - refreshUser recreated every render
useEffect(() => {
  refreshUser()
}, [refreshUser]) // refreshUser changes every render!

// ✅ GOOD - Use useCallback
const refreshUser = useCallback(async () => {
  // ...
}, [])

useEffect(() => {
  refreshUser()
}, [refreshUser]) // Now stable reference
```

### 3. Object/Array Dependencies in useEffect
**Problem:** Objects and arrays are compared by reference, not value
```typescript
// ❌ BAD - data?.data?.length creates new reference
useEffect(() => {
  // ...
}, [data?.data?.length]) // New reference every render!

// ✅ GOOD - Use primitive values
useEffect(() => {
  // ...
}, [data?.data?.length ?? 0]) // Primitive value
```

### 4. Missing Dependencies or Incorrect Dependencies
**Problem:** Missing dependencies or including unnecessary ones
```typescript
// ❌ BAD - Missing dependency
useEffect(() => {
  doSomething(value)
}, []) // value not in dependencies

// ✅ GOOD - Include all dependencies
useEffect(() => {
  doSomething(value)
}, [value])
```

---

## Best Practices

### 1. Use useMemo for Expensive Calculations
```typescript
// ✅ GOOD - Memoize expensive calculations
const products = useMemo(() => {
  return data?.data || []
}, [data]) // Only recalculate when data changes
```

### 2. Use useCallback for Functions Passed as Props
```typescript
// ✅ GOOD - Stable function reference
const handleClick = useCallback(() => {
  // ...
}, [dependency])

// Pass to child component
<ChildComponent onClick={handleClick} />
```

### 3. Use memo for Components
```typescript
// ✅ GOOD - Prevent unnecessary re-renders
const ProductCard = memo(function ProductCard({ product }) {
  return <View>...</View>
}, (prevProps, nextProps) => {
  // Custom comparison
  return prevProps.product.id === nextProps.product.id
})
```

### 4. Extract Primitive Values for Dependencies
```typescript
// ❌ BAD
useEffect(() => {
  // ...
}, [data?.data?.length])

// ✅ GOOD
const dataLength = data?.data?.length ?? 0
useEffect(() => {
  // ...
}, [dataLength])
```

### 5. Use Ref for Values That Don't Trigger Re-renders
```typescript
// ✅ GOOD - Use ref for values that don't need to trigger re-renders
const countRef = useRef(0)
countRef.current = countRef.current + 1 // Doesn't trigger re-render
```

---

## Debugging Render Loops

### 1. Enable React DevTools Profiler
- Use React DevTools to identify components that re-render frequently
- Look for components with high render counts

### 2. Add Render Counters (Development Only)
```typescript
// Development only - Remove in production
const renderCount = useRef(0)
renderCount.current += 1
if (renderCount.current > 10) {
  console.warn('Component rendered more than 10 times!')
}
```

### 3. Check useEffect Dependencies
- Ensure all dependencies are included
- Ensure dependencies are stable (use useCallback/useMemo)
- Remove unnecessary dependencies

### 4. Use React DevTools "Why did this render?"
- Install React DevTools
- Use "Why did this render?" feature to identify causes

---

## Checklist for New Components

- [ ] No `console.log` in render functions
- [ ] All functions passed as props use `useCallback`
- [ ] All expensive calculations use `useMemo`
- [ ] All `useEffect` dependencies are correct
- [ ] All object/array dependencies are extracted to primitives
- [ ] Components that receive props use `memo` if needed
- [ ] No inline object/array creation in JSX props
- [ ] Event handlers are memoized with `useCallback`

---

## Examples from Codebase

### ✅ Good Example: Home Screen
```typescript
// Memoized product lists
const newProducts = useMemo(() => {
  return homeFeed?.newProducts?.slice(0, 6) || []
}, [homeFeed?.newProducts])

// Memoized component
const ProductCard = memo(function ProductCard({ product }) {
  // ...
})

// useEffect with empty dependencies (runs once)
useEffect(() => {
  analytics.trackPageView('/(tabs)/home', 'หน้าแรก')
}, [])
```

### ❌ Bad Example (Fixed)
```typescript
// ❌ BAD - Console.log in render
const Component = () => {
  console.log('Rendering...') // Loops!
  return <View>...</View>
}

// ❌ BAD - Unstable function reference
useEffect(() => {
  refreshUser()
}, [refreshUser]) // refreshUser changes every render

// ❌ BAD - Object dependency
useEffect(() => {
  // ...
}, [data?.data?.length]) // New reference every render
```

---

## Performance Tips

1. **Use React.memo for List Items**
   - Prevents re-rendering when parent re-renders
   - Especially important for long lists

2. **Use useMemo for Derived State**
   - Calculate derived values only when dependencies change
   - Prevents unnecessary recalculations

3. **Use useCallback for Event Handlers**
   - Prevents child components from re-rendering
   - Important when passing handlers to memoized components

4. **Avoid Inline Functions/Objects in JSX**
   ```typescript
   // ❌ BAD - Creates new function every render
   <Button onPress={() => handleClick()} />
   
   // ✅ GOOD - Stable reference
   const handleClick = useCallback(() => {
     // ...
   }, [])
   <Button onPress={handleClick} />
   ```

5. **Extract Complex Logic from JSX**
   ```typescript
   // ❌ BAD - Logic in JSX
   {data?.map(item => {
     const processed = complexCalculation(item)
     return <Item data={processed} />
   })}
   
   // ✅ GOOD - Extract to useMemo
   const processedData = useMemo(() => {
     return data?.map(item => complexCalculation(item)) || []
   }, [data])
   {processedData.map(item => <Item data={item} />)}
   ```

---

## Tools and Resources

1. **React DevTools**
   - Profiler tab for performance analysis
   - "Why did this render?" feature

2. **ESLint Rules**
   - `react-hooks/exhaustive-deps` - Warns about missing dependencies
   - `react-hooks/rules-of-hooks` - Enforces hooks rules

3. **Performance Monitoring**
   - Use React DevTools Profiler
   - Monitor render counts and durations
   - Identify components that re-render frequently

---

## Summary

To prevent render loops:
1. ✅ Never use `console.log` in render functions
2. ✅ Use `useCallback` for functions in dependencies
3. ✅ Use `useMemo` for expensive calculations
4. ✅ Extract primitive values for dependencies
5. ✅ Use `memo` for components that receive props
6. ✅ Check all `useEffect` dependencies
7. ✅ Avoid inline functions/objects in JSX
8. ✅ Use React DevTools to identify issues

---

**Last Updated:** 2024

