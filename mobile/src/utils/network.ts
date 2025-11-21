/**
 * Network utility functions
 */

// Get the correct API URL based on platform
export function getApiUrl(): string {
  // For iOS Simulator, use localhost
  // For Android Emulator, use 10.0.2.2
  // For physical device, use your computer's IP address
  const defaultUrl = __DEV__
    ? 'http://localhost:3000/api' // Development
    : 'https://api.marketplacex.com/api' // Production

  // Check if EXPO_PUBLIC_API_URL is set
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL
  }

  return defaultUrl
}

// For Android emulator, use 10.0.2.2 instead of localhost
export function getApiUrlForPlatform(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL
  if (envUrl) {
    return envUrl
  }

  // Default to localhost for development
  // Note: For physical devices, replace localhost with your computer's IP
  // Example: http://192.168.1.100:3000/api
  return 'http://localhost:3000/api'
}

