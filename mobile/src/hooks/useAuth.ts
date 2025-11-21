// Compatibility hook for useAuth - wraps Zustand store
// This allows existing code to continue using useAuth() without changes
import { useRouter } from 'expo-router'
import { useAuthStore } from '@/stores/authStore'

export function useAuth() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const isLoading = useAuthStore((state) => state.isLoading)
  const login = useAuthStore((state) => state.login)
  const register = useAuthStore((state) => state.register)
  const logout = useAuthStore((state) => state.logout)
  const refreshUser = useAuthStore((state) => state.refreshUser)

  // Wrap login to handle navigation
  // Note: Navigation is handled by index.tsx to allow onboarding check
  const loginWithNavigation = async (email: string, password: string) => {
    await login(email, password)
    // Don't navigate here - let index.tsx handle it after onboarding check
    // router.replace('/(tabs)/home')
  }

  // Wrap register to handle navigation
  // Note: Navigation is handled by index.tsx to allow onboarding check
  const registerWithNavigation = async (
    email: string,
    password: string,
    firstName?: string,
    lastName?: string
  ) => {
    await register(email, password, firstName, lastName)
    // Don't navigate here - let index.tsx handle it after onboarding check
    // router.replace('/(tabs)/home')
  }

  // Wrap logout to handle navigation
  const logoutWithNavigation = async () => {
    await logout()
    router.replace('/(auth)/login')
  }

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login: loginWithNavigation,
    register: registerWithNavigation,
    logout: logoutWithNavigation,
    refreshUser,
  }
}

