import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { notifyAuthStateChange } from './useAuthState'
import API_ENDPOINTS from '@/config/api-endpoints'

interface LoginData {
  email: string
  password: string
}

interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}

interface AuthResponse {
  accessToken: string
  refreshToken?: string
  user: {
    id: string
    email: string
    firstName?: string
    lastName?: string
    role?: string
  }
}

export function useLogin() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: LoginData) => {
      const response = await api.post<AuthResponse>(API_ENDPOINTS.auth.login, data)
      return response.data
    },
    onSuccess: (data) => {
      // Store tokens
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', data.accessToken)
        if (data.refreshToken) {
          localStorage.setItem('refreshToken', data.refreshToken)
        }
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user))
        }
      }
      
      notifyAuthStateChange() // Notify auth state change
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      queryClient.invalidateQueries({ queryKey: ['user'] })

      // Redirect to home or redirect URL
      const redirectUrl = new URLSearchParams(window.location.search).get('redirect') || '/'
      router.push(redirectUrl)
    },
  })
}

export function useRegister() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: RegisterData) => {
      const response = await api.post<AuthResponse>(API_ENDPOINTS.auth.register, {
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
      })
      return response.data
    },
    onSuccess: (data) => {
      // Store tokens
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', data.accessToken)
        if (data.refreshToken) {
          localStorage.setItem('refreshToken', data.refreshToken)
        }
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user))
        }
      }
      
      notifyAuthStateChange() // Notify auth state change
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      queryClient.invalidateQueries({ queryKey: ['user'] })

      // Auto login after registration - redirect to home
      router.push('/')
    },
  })
}

export function useLogout() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      // Try to call logout endpoint, but don't fail if it errors
      try {
        await api.post(API_ENDPOINTS.auth.logout)
      } catch (error) {
        // Ignore errors on logout
        console.log('Logout endpoint error (ignored):', error)
      }
    },
    onSuccess: () => {
      // Clear tokens and user data
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
      }
      
      notifyAuthStateChange() // Notify auth state change
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      queryClient.invalidateQueries({ queryKey: ['user'] })
      
      router.push('/')
    },
  })
}

