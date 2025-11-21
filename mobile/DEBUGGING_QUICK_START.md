# Debugging Quick Start Guide

## Quick Commands

### Clear Metro Cache
```bash
# Standard clear
npx expo start --clear

# Or with React Native
npx react-native start --reset-cache

# Nuclear option (clear everything)
rm -rf node_modules
rm -rf .expo
rm -rf $TMPDIR/metro-*
rm -rf $TMPDIR/react-*
npm install
npx expo start --clear
```

### Check Hermes Status
```bash
# Check app.json
cat app.json | grep jsEngine

# Should show: "jsEngine": "hermes"
```

### Enable Debugging
1. **Android**: Shake device → "Debug" or `adb shell input keyevent 82`
2. **iOS Simulator**: `Cmd+D` → "Debug"
3. **iOS Device**: Shake device → "Debug"

### Flipper Setup
1. Download Flipper from https://fbflipper.com/
2. Install and launch Flipper
3. Connect device/simulator
4. Flipper will auto-detect your app

### Common Issues

#### Metro Won't Start
```bash
# Kill all node processes
killall node  # macOS/Linux
taskkill /F /IM node.exe  # Windows

# Clear cache and restart
npx expo start --clear
```

#### Assets Not Loading
```bash
# Clear asset cache
npx expo start --clear

# Check asset paths in code
# Ensure assets are in mobile/assets/
```

#### Fast Refresh Not Working
```bash
# Restart Metro
npx expo start --clear

# Check component exports
# Ensure default export is named function
```

#### Hermes Errors
```bash
# Clear cache
npx expo start --clear

# Rebuild app
npx expo run:android
# or
npx expo run:ios
```

---

## Current Configuration

### Hermes Engine
- **Status**: ✅ Enabled (configured in `app.json`)
- **Location**: `app.json` → `"jsEngine": "hermes"`

### Metro Bundler
- **Config File**: `metro.config.js`
- **Cache Location**: `$TMPDIR/metro-*` (macOS/Linux) or `%TEMP%\metro-*` (Windows)

### Axios
- **Version**: 1.6.0
- **Location**: `mobile/src/api/client.ts`
- **Features**: Request/Response interceptors, Token refresh

---

## Debugging Tools Checklist

- [x] Hermes Engine enabled
- [x] Metro config created
- [ ] Flipper installed (optional)
- [ ] React DevTools connected
- [ ] Source maps enabled (default in Expo)

---

**For detailed information, see `ADVANCED_DEBUGGING.md`**

