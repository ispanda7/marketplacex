import { useState, useEffect } from 'react'

/**
 * Check if JWT token is expired
 */
function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const exp = payload.exp
    if (!exp) return false // No expiration claim
    
    // Check if token is expired (with 5 second buffer)
    return Date.now() >= (exp * 1000) - 5000
  } catch (error) {
    // If we can't parse the token, consider it invalid
    return true
  }
}

/**
 * Hook to track authentication state from localStorage
 * This provides a reactive way to check if user is logged in
 */
export function useAuthState() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const checkAuth = () => {
        const token = localStorage.getItem('accessToken')
        
        if (!token) {
          setIsAuthenticated(false)
          setIsLoading(false)
          return
        }

        // Check if token is expired
        if (isTokenExpired(token)) {
          // Token expired, clear it
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          localStorage.removeItem('user')
          setIsAuthenticated(false)
          setIsLoading(false)
          return
        }

        setIsAuthenticated(true)
        setIsLoading(false)
      }

      // Check immediately
      checkAuth()

      // Listen for storage changes (e.g., login/logout in another tab)
      window.addEventListener('storage', checkAuth)

      // Custom event for same-tab login/logout
      window.addEventListener('auth-state-changed', checkAuth)

      return () => {
        window.removeEventListener('storage', checkAuth)
        window.removeEventListener('auth-state-changed', checkAuth)
      }
    } else {
      setIsLoading(false)
    }
  }, [])

  return { isAuthenticated, isLoading }
}

/**
 * Helper function to dispatch auth state change event
 */
export function notifyAuthStateChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-state-changed'))
  }
}

