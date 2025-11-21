# MarketplaceX Mobile App

Mobile application built with React Native and Expo.

## Features

- 🏠 Home screen with featured products and categories
- 🛍️ Product browsing and search
- 🛒 Shopping cart management
- ❤️ Favorites/Wishlist
- 👤 User profile and authentication
- 📱 Responsive design for iOS and Android

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for iOS development) or Android Studio (for Android development)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your API URL:
```
EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

## Running the App

### Development

```bash
npm start
```

This will start the Expo development server. You can then:
- Press `i` to open iOS simulator
- Press `a` to open Android emulator
- Scan QR code with Expo Go app on your phone

### iOS

```bash
npm run ios
```

### Android

```bash
npm run android
```

### Web

```bash
npm run web
```

## Project Structure

```
mobile/
├── app/                    # Expo Router pages
│   ├── (auth)/            # Authentication screens
│   ├── (tabs)/            # Tab navigation screens
│   └── _layout.tsx        # Root layout
├── src/
│   ├── api/               # API client configuration
│   ├── config/            # Configuration files
│   ├── contexts/          # React contexts (Auth, etc.)
│   └── hooks/             # Custom React hooks
└── package.json
```

## API Integration

The app connects to the backend API. Make sure the backend is running on the configured URL.

## Authentication

- Login/Register screens
- Token-based authentication using SecureStore
- Automatic token refresh
- Protected routes

## Navigation

- Tab-based navigation for main screens
- Stack navigation for detail screens
- Deep linking support

## State Management

- React Query for server state
- React Context for authentication
- Local state with useState/useReducer

## Styling

- StyleSheet API for component styles
- Consistent color scheme matching web app
- Responsive layouts

## Environment Variables

- `EXPO_PUBLIC_API_URL`: Backend API base URL

## Building for Production

### iOS

```bash
eas build --platform ios
```

### Android

```bash
eas build --platform android
```

## Troubleshooting

### Metro bundler issues
```bash
npm start -- --reset-cache
```

### Clear Expo cache
```bash
expo start -c
```

## License

Private

