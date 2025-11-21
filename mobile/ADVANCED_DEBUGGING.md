# Advanced Debugging Guide for Mobile App

## Overview
This document covers advanced debugging tools and techniques for the MarketplaceX mobile application, including Flipper, Hermes Engine, and Metro Bundler.

---

## 1. Flipper

### 1.1 What is Flipper?
Flipper is a platform for debugging mobile apps. It provides a suite of tools for inspecting, debugging, and monitoring React Native apps.

### 1.2 Installation

#### For React Native (Expo Managed Workflow)
```bash
# Flipper is available in Expo Go for development
# For production builds, you may need to eject or use development builds
```

#### For React Native (Bare Workflow)
```bash
# Install Flipper
npm install --save-dev react-native-flipper

# iOS
cd ios && pod install && cd ..

# Android - Already configured in most cases
```

### 1.3 Network Inspection

#### Setup
```typescript
// mobile/src/api/client.ts
import { FlipperNetworkPlugin } from 'react-native-flipper'

// Add to axios instance (if using Flipper)
if (__DEV__) {
  // Flipper network plugin will automatically intercept network requests
}
```

#### Features
- **View all HTTP/HTTPS requests**
  - Request URL, method, headers, body
  - Response status, headers, body
  - Request/response timing
  - Request size and response size

- **Filter and Search**
  - Filter by URL pattern
  - Filter by status code
  - Search in request/response bodies
  - Filter by request method

- **Inspect Details**
  - View formatted JSON
  - View raw data
  - Copy request/response
  - Replay requests

#### Usage
1. Open Flipper
2. Select your device/app
3. Go to "Network" tab
4. Make API calls in your app
5. View requests in real-time

### 1.4 Redux Debugging

#### Setup (if using Redux)
```typescript
// If you add Redux in the future
import { createStore } from 'redux'
import { flipperReduxMiddleware } from 'react-native-flipper'

const store = createStore(
  reducer,
  applyMiddleware(flipperReduxMiddleware)
)
```

#### Features
- **View State**
  - Current Redux state tree
  - State changes over time
  - State diff between actions

- **Action Inspector**
  - View dispatched actions
  - Action payload
  - Action timestamps
  - Filter actions

- **Time Travel Debugging**
  - Jump to any previous state
  - Replay actions
  - Export/import state

### 1.5 Performance Monitoring

#### Setup
```typescript
// mobile/src/utils/performance.ts
import { PerformanceObserver } from 'react-native-performance'

// Track component render times
export const trackRenderTime = (componentName: string, renderTime: number) => {
  if (__DEV__) {
    console.log(`[Performance] ${componentName}: ${renderTime}ms`)
  }
}
```

#### Features
- **Component Render Times**
  - View render duration for each component
  - Identify slow components
  - Track re-renders

- **JavaScript Performance**
  - JS thread CPU usage
  - Memory usage
  - Frame rate (FPS)
  - Identify performance bottlenecks

- **Native Performance**
  - Native thread performance
  - Bridge communication
  - Image loading performance

#### Usage
1. Open Flipper
2. Go to "React DevTools" or "Performance" tab
3. Enable profiling
4. Interact with your app
5. View performance metrics

### 1.6 Layout Inspection

#### Setup
```typescript
// Already available in React Native DevTools
// Flipper provides enhanced layout inspection
```

#### Features
- **View Hierarchy**
  - Visual component tree
  - Component props and state
  - Style properties
  - Layout dimensions

- **Element Inspector**
  - Select elements on screen
  - View computed styles
  - View layout properties
  - Edit styles in real-time

- **Layout Debugging**
  - View flexbox layout
  - View absolute positioning
  - View margins and padding
  - Identify layout issues

#### Usage
1. Open Flipper
2. Go to "React DevTools" tab
3. Enable "Highlight Updates"
4. Select components to inspect
5. View and edit properties

---

## 2. Hermes Engine

### 2.1 What is Hermes?
Hermes is a JavaScript engine optimized for React Native. It provides:
- Faster app startup
- Reduced memory usage
- Smaller app size
- Better performance

### 2.2 Current Status

#### Check if Hermes is Enabled
```bash
# Check in app.json or app.config.js
# For Expo projects, check expo config
```

```json
// mobile/app.json
{
  "expo": {
    "jsEngine": "hermes" // or "jsc" for JavaScriptCore
  }
}
```

### 2.3 Enable/Disable Hermes

#### For Expo Projects
```json
// mobile/app.json
{
  "expo": {
    "jsEngine": "hermes" // Enable Hermes
    // "jsEngine": "jsc" // Disable Hermes (use JSC)
  }
}
```

#### For React Native CLI Projects
```javascript
// android/app/build.gradle
project.ext.react = [
    enableHermes: true  // Enable Hermes
    // enableHermes: false // Disable Hermes
]
```

```json
// ios/Podfile
use_react_native!(
  :hermes_enabled => true  // Enable Hermes
  // :hermes_enabled => false // Disable Hermes
)
```

### 2.4 Debugging with Hermes

#### Enable Hermes Debugging
```bash
# Start Metro with Hermes debugging
npx react-native start --reset-cache

# For Expo
expo start --clear
```

#### Chrome DevTools
```bash
# Open Chrome DevTools
# Navigate to chrome://inspect
# Select your device
# Click "inspect"
```

#### Features
- **JavaScript Debugging**
  - Set breakpoints
  - Step through code
  - Inspect variables
  - View call stack

- **Console Logging**
  - View console.log output
  - View console.error
  - View console.warn
  - Filter logs

### 2.5 Hermes Stack Traces

#### Understanding Hermes Stack Traces
```
Error: Cannot read property 'x' of undefined
    at Object.foo (index.bundle:123:456)
    at Object.bar (index.bundle:234:567)
    at Object.baz (index.bundle:345:678)
```

#### Enable Source Maps
```javascript
// metro.config.js
module.exports = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
  // Enable source maps
  serializer: {
    createModuleIdFactory: () => {
      return (path) => {
        // Return module ID
      }
    },
  },
}
```

#### Symbolicate Stack Traces
```bash
# For production builds, use react-native-symbolicate
npx react-native-symbolicate < stacktrace.txt

# Or use Metro bundler
npx react-native start --reset-cache
```

#### Common Hermes Errors

1. **"Cannot read property of undefined"**
   ```typescript
   // ❌ BAD
   const value = obj.property.nested
   
   // ✅ GOOD
   const value = obj?.property?.nested
   ```

2. **"TypeError: Cannot convert to number"**
   ```typescript
   // ❌ BAD
   const num = parseInt(value)
   
   // ✅ GOOD
   const num = parseInt(value) || 0
   ```

3. **"ReferenceError: Variable is not defined"**
   ```typescript
   // ❌ BAD
   function test() {
     console.log(myVar) // myVar not defined
   }
   
   // ✅ GOOD
   function test() {
     const myVar = 'value'
     console.log(myVar)
   }
   ```

### 2.6 Hermes Performance

#### Enable Performance Monitoring
```typescript
// mobile/src/utils/performance.ts
import { PerformanceObserver } from 'react-native-performance'

export const measurePerformance = (name: string, fn: () => void) => {
  const start = performance.now()
  fn()
  const end = performance.now()
  console.log(`[Performance] ${name}: ${end - start}ms`)
}
```

#### Memory Profiling
```typescript
// Check memory usage
if (__DEV__) {
  const memory = (performance as any).memory
  console.log('Memory:', {
    used: memory?.usedJSHeapSize,
    total: memory?.totalJSHeapSize,
    limit: memory?.jsHeapSizeLimit,
  })
}
```

---

## 3. Metro Bundler

### 3.1 What is Metro?
Metro is the JavaScript bundler for React Native. It:
- Bundles JavaScript code
- Transforms code (Babel, TypeScript)
- Serves code to the app
- Provides Hot Module Replacement (HMR)

### 3.2 Common Metro Issues

#### 3.2.1 Clear Cache

**Problem:** Stale cache causing build errors or unexpected behavior

**Solution:**
```bash
# Clear Metro cache
npx react-native start --reset-cache

# For Expo
expo start --clear

# Clear all caches (more thorough)
rm -rf node_modules
rm -rf $TMPDIR/react-*
rm -rf $TMPDIR/metro-*
npm install
npx react-native start --reset-cache
```

**Windows:**
```powershell
# Clear Metro cache
npx react-native start --reset-cache

# Clear all caches
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force $env:TEMP\react-*
Remove-Item -Recurse -Force $env:TEMP\metro-*
npm install
npx react-native start --reset-cache
```

#### 3.2.2 Asset Issues

**Problem:** Images or assets not loading

**Solution:**
```bash
# Clear asset cache
npx react-native start --reset-cache

# For Expo
expo start --clear

# Check asset paths
# Ensure assets are in correct directories
# mobile/assets/images/
# mobile/assets/fonts/
```

**Common Asset Issues:**
1. **Wrong Path**
   ```typescript
   // ❌ BAD - Wrong path
   <Image source={require('./assets/image.png')} />
   
   // ✅ GOOD - Correct path
   <Image source={require('@/assets/images/image.png')} />
   ```

2. **Missing Asset**
   ```typescript
   // Check if asset exists
   // Use try-catch for dynamic imports
   try {
     const image = require('./assets/image.png')
   } catch (error) {
     console.error('Asset not found:', error)
   }
   ```

3. **Asset Not Bundled**
   ```javascript
   // metro.config.js
   module.exports = {
     resolver: {
       assetExts: ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'],
     },
   }
   ```

#### 3.2.3 HMR / Fast Refresh Issues

**Problem:** Hot Module Replacement not working or causing errors

**Solution:**
```bash
# Restart Metro with cache clear
npx react-native start --reset-cache

# For Expo
expo start --clear
```

**Common HMR Issues:**

1. **Fast Refresh Not Working**
   ```typescript
   // Ensure component is exported correctly
   // ✅ GOOD
   export default function MyComponent() {
     return <View>...</View>
   }
   
   // ❌ BAD - Anonymous function
   export default () => {
     return <View>...</View>
   }
   ```

2. **State Not Preserved**
   ```typescript
   // Use React state properly
   // ✅ GOOD
   const [state, setState] = useState(0)
   
   // ❌ BAD - Direct mutation
   let state = 0
   ```

3. **Side Effects in Render**
   ```typescript
   // ❌ BAD - Side effect in render
   function Component() {
     console.log('Rendering') // Side effect!
     return <View>...</View>
   }
   
   // ✅ GOOD - Use useEffect
   function Component() {
     useEffect(() => {
       console.log('Mounted')
     }, [])
     return <View>...</View>
   }
   ```

### 3.3 Metro Configuration

#### Custom Metro Config
```javascript
// metro.config.js
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

// Add custom resolver
config.resolver = {
  ...config.resolver,
  alias: {
    '@': './src',
    '@components': './src/components',
    '@hooks': './src/hooks',
    '@utils': './src/utils',
  },
  assetExts: [...config.resolver.assetExts, 'svg', 'webp'],
}

// Add custom transformer
config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer'),
}

module.exports = config
```

### 3.4 Metro Debugging

#### Enable Verbose Logging
```bash
# Start Metro with verbose logging
npx react-native start --verbose

# For Expo
expo start --verbose
```

#### Check Metro Status
```bash
# Check if Metro is running
curl http://localhost:8081/status

# Should return: {"status":"running"}
```

#### Common Metro Errors

1. **"Unable to resolve module"**
   ```bash
   # Clear cache and reinstall
   npx react-native start --reset-cache
   npm install
   ```

2. **"Metro bundler has encountered an error"**
   ```bash
   # Check for syntax errors
   # Clear cache
   npx react-native start --reset-cache
   ```

3. **"TransformError: Unexpected token"**
   ```bash
   # Check Babel configuration
   # Ensure TypeScript/JSX is properly configured
   # Clear cache
   npx react-native start --reset-cache
   ```

### 3.5 Metro Performance

#### Optimize Bundle Size
```javascript
// metro.config.js
module.exports = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true, // Enable inline requires
      },
    }),
  },
  serializer: {
    // Enable tree shaking
    createModuleIdFactory: () => {
      return (path) => {
        // Return stable module ID
      }
    },
  },
}
```

#### Monitor Bundle Size
```bash
# Analyze bundle
npx react-native-bundle-visualizer

# Or use source-map-explorer
npx source-map-explorer build/index.android.bundle
```

---

## 4. Debugging Workflow

### 4.1 Development Workflow

1. **Start Development Server**
   ```bash
   # Clear cache first
   npx react-native start --reset-cache
   # or
   expo start --clear
   ```

2. **Open Flipper**
   - Launch Flipper
   - Connect to device/simulator
   - Enable plugins (Network, React DevTools, etc.)

3. **Enable Debugging**
   - Shake device → "Debug"
   - Or use `adb shell input keyevent 82` (Android)
   - Or `Cmd+D` (iOS Simulator)

4. **Monitor Performance**
   - Use Flipper Performance tab
   - Use React DevTools Profiler
   - Monitor network requests

### 4.2 Production Debugging

1. **Enable Remote Debugging**
   ```typescript
   // Only in development
   if (__DEV__) {
     // Enable remote debugging
   }
   ```

2. **Symbolicate Stack Traces**
   ```bash
   # For production crashes
   npx react-native-symbolicate < stacktrace.txt
   ```

3. **Log Collection**
   ```typescript
   // Use crash reporting service
   // Sentry, Bugsnag, etc.
   ```

### 4.3 Common Debugging Scenarios

#### Scenario 1: Network Request Failing
1. Open Flipper → Network tab
2. Check request details
3. Verify headers, body, URL
4. Check response status and data
5. Test with Postman/curl

#### Scenario 2: Component Not Rendering
1. Open React DevTools
2. Check component tree
3. Verify props and state
4. Check for errors in console
5. Use "Highlight Updates" to see re-renders

#### Scenario 3: Performance Issues
1. Open Flipper → Performance tab
2. Enable profiling
3. Interact with app
4. Identify slow components
5. Use React DevTools Profiler

#### Scenario 4: Memory Leaks
1. Use Flipper Memory profiler
2. Monitor memory usage over time
3. Check for retained objects
4. Use Chrome DevTools Memory tab
5. Identify components not unmounting

---

## 5. Best Practices

### 5.1 Debugging Best Practices

1. **Use Conditional Logging**
   ```typescript
   if (__DEV__) {
     console.log('Debug info')
   }
   ```

2. **Remove Debug Code Before Production**
   ```typescript
   // Use environment variables
   if (process.env.NODE_ENV === 'development') {
     // Debug code
   }
   ```

3. **Use Error Boundaries**
   ```typescript
   class ErrorBoundary extends React.Component {
     componentDidCatch(error, errorInfo) {
       // Log error
       console.error('Error:', error, errorInfo)
     }
   }
   ```

4. **Monitor Performance**
   ```typescript
   // Track performance metrics
   const startTime = performance.now()
   // ... code ...
   const endTime = performance.now()
   console.log(`Duration: ${endTime - startTime}ms`)
   ```

### 5.2 Tools Checklist

- [ ] Flipper installed and configured
- [ ] Network inspection enabled
- [ ] React DevTools connected
- [ ] Hermes enabled (if applicable)
- [ ] Source maps enabled
- [ ] Metro cache cleared regularly
- [ ] Error boundaries implemented
- [ ] Performance monitoring enabled

---

## 6. Troubleshooting

### 6.1 Flipper Not Connecting

**Solution:**
```bash
# Check if Flipper is running
# Restart Flipper
# Restart Metro bundler
npx react-native start --reset-cache

# Check device connection
adb devices # Android
# iOS - Check in Xcode
```

### 6.2 Hermes Errors

**Solution:**
```bash
# Clear cache
npx react-native start --reset-cache

# Rebuild app
npx react-native run-android
# or
npx react-native run-ios
```

### 6.3 Metro Not Starting

**Solution:**
```bash
# Kill existing Metro processes
killall node

# Clear all caches
rm -rf node_modules
rm -rf $TMPDIR/react-*
rm -rf $TMPDIR/metro-*

# Reinstall
npm install

# Start fresh
npx react-native start --reset-cache
```

---

## 7. Quick Reference

### 7.1 Common Commands

```bash
# Clear Metro cache
npx react-native start --reset-cache
expo start --clear

# Start with verbose logging
npx react-native start --verbose

# Check Metro status
curl http://localhost:8081/status

# Symbolicate stack trace
npx react-native-symbolicate < stacktrace.txt

# Analyze bundle
npx react-native-bundle-visualizer
```

### 7.2 Useful Links

- [Flipper Documentation](https://fbflipper.com/)
- [Hermes Engine](https://hermesengine.dev/)
- [Metro Bundler](https://facebook.github.io/metro/)
- [React Native Debugging](https://reactnative.dev/docs/debugging)

---

**Last Updated:** 2024

