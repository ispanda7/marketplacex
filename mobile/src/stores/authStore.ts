import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api from '../api/client'
import API_ENDPOINTS from '../config/api-endpoints'
import { analytics, EventType } from '../services/analytics'

export interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  avatar?: string
}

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

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isLoading: true,
      
      // Actions
      setUser: (user) => set({ user }),
      
      setLoading: (loading) => set({ isLoading: loading }),
      
      checkAuth: async () => {
        try {
          const token = await AsyncStorage.getItem('accessToken')
          if (token) {
            await get().refreshUser()
          } else {
            set({ user: null })
          }
        } catch (error: any) {
          // Silently handle auth errors - user is not authenticated
          if (error?.response?.status === 401) {
            // Token is invalid or expired, clear it
            await AsyncStorage.removeItem('accessToken')
            await AsyncStorage.removeItem('refreshToken')
            set({ user: null })
          } else {
            console.error('Auth check error:', error)
          }
        } finally {
          set({ isLoading: false })
        }
      },
      
      refreshUser: async () => {
        try {
          const response = await api.get(API_ENDPOINTS.users.me)
          set({ user: response.data })
        } catch (error: any) {
          // If 401, token is invalid - clear it silently
          if (error?.response?.status === 401) {
            await AsyncStorage.removeItem('accessToken')
            await AsyncStorage.removeItem('refreshToken')
            set({ user: null })
          } else {
            console.error('Failed to refresh user:', error)
            // For other errors, also clear tokens to be safe
            await AsyncStorage.removeItem('accessToken')
            await AsyncStorage.removeItem('refreshToken')
            set({ user: null })
          }
        }
      },
      
      login: async (email: string, password: string) => {
        try {
          const response = await api.post(API_ENDPOINTS.auth.login, { email, password })
          const { accessToken, refreshToken, user: userData } = response.data

          if (!accessToken) {
            throw new Error('No access token received from server')
          }

          await AsyncStorage.setItem('accessToken', accessToken)
          if (refreshToken) {
            await AsyncStorage.setItem('refreshToken', refreshToken)
          }

          set({ user: userData || { id: '', email } })
          analytics.trackUserActivity(EventType.USER_LOGIN, { email })
          
          // Navigation handled by component
        } catch (error: any) {
          console.error('Login error details:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status,
            statusText: error.response?.statusText,
          })
          analytics.trackError(error, { action: 'login', email })
          throw new Error(error.response?.data?.message || error.message || 'Login failed')
        }
      },
      
      register: async (email: string, password: string, firstName?: string, lastName?: string) => {
        try {
          const response = await api.post(API_ENDPOINTS.auth.register, {
            email,
            password,
            firstName,
            lastName,
          })
          const { accessToken, refreshToken, user: userData } = response.data

          await AsyncStorage.setItem('accessToken', accessToken)
          if (refreshToken) {
            await AsyncStorage.setItem('refreshToken', refreshToken)
          }

          set({ user: userData })
          analytics.trackUserActivity(EventType.USER_REGISTER, { email })
          
          // Navigation handled by component
        } catch (error: any) {
          analytics.trackError(error, { action: 'register', email })
          throw new Error(error.response?.data?.message || 'Registration failed')
        }
      },
      
      logout: async () => {
        try {
          await api.post(API_ENDPOINTS.auth.logout)
        } catch (error) {
          console.error('Logout error:', error)
        } finally {
          await AsyncStorage.removeItem('accessToken')
          await AsyncStorage.removeItem('refreshToken')
          analytics.trackUserActivity(EventType.USER_LOGOUT)
          set({ user: null })
          
          // Navigation handled by component
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist user data, not tokens (tokens are in AsyncStorage separately)
      partialize: (state) => ({ user: state.user }),
    }
  )
)

// Computed selectors
export const useIsAuthenticated = () => useAuthStore((state) => !!state.user)
export const useUser = () => useAuthStore((state) => state.user)

