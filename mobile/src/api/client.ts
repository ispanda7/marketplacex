import axios, { AxiosError } from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'
import API_ENDPOINTS from '../config/api-endpoints'

// For Android emulator, use 10.0.2.2 instead of localhost
// For iOS simulator, use localhost
// For physical device, use your computer's IP address (e.g., http://192.168.1.100:3000/api)
const getBaseURL = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL
  }
  
  // Default: use localhost for development
  // Note: This won't work on physical devices - you need to use your computer's IP
  return 'http://localhost:3000/api'
}

const baseURL = getBaseURL()
console.log('API Base URL:', baseURL, 'Platform:', Platform.OS)

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
})

// Add token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 errors and refresh token
api.interceptors.response.use(
  (response) => {
    // Only log successful responses in development
    if (__DEV__) {
      console.log('API Response:', response.config.url, response.status)
    }
    return response
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any

    // Don't log 401 errors for /users/me during initial auth check
    const isAuthCheck = originalRequest?.url?.includes('/users/me')
    const is401 = error.response?.status === 401

    if (!isAuthCheck || !is401) {
      console.error('API Error:', {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
      })
    }

    if (is401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken')
        if (refreshToken) {
          const response = await axios.post(
            `${baseURL}${API_ENDPOINTS.auth.refresh}`,
            { refreshToken }
          )

          const { accessToken, refreshToken: newRefreshToken } = response.data
          await AsyncStorage.setItem('accessToken', accessToken)
          if (newRefreshToken) {
            await AsyncStorage.setItem('refreshToken', newRefreshToken)
          }

          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return api(originalRequest)
        } else {
          // No refresh token, clear access token
          await AsyncStorage.removeItem('accessToken')
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens
        await AsyncStorage.removeItem('accessToken')
        await AsyncStorage.removeItem('refreshToken')
        // Don't log if it's during auth check
        if (!isAuthCheck) {
          console.error('Token refresh failed:', refreshError)
        }
      }
    }

    return Promise.reject(error)
  }
)

export default api
