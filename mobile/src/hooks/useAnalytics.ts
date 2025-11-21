/**
 * React Hook for Analytics
 * Provides easy access to analytics tracking functions
 */

import { useEffect } from 'react'
import { useAuth } from './useAuth'
import { analytics, EventType } from '../services/analytics'
import { useSegments } from 'expo-router'

export function useAnalytics() {
  const { user, isAuthenticated } = useAuth()
  const segments = useSegments()

  // Track page views automatically
  useEffect(() => {
    if (segments && segments.length > 0) {
      const pathname = '/' + segments.join('/')
      analytics.trackPageView(pathname, undefined, user?.id)
    }
  }, [segments.join('/'), user?.id])

  return {
    trackPageView: (page: string, pageTitle?: string) => {
      analytics.trackPageView(page, pageTitle, user?.id)
    },
    trackSearch: (query: string, filters?: any, resultsCount?: number) => {
      analytics.trackSearch(query, filters, resultsCount, user?.id)
    },
    trackProductView: (productId: string, productName?: string, category?: string, price?: number) => {
      analytics.trackProductView(productId, productName, category, price, user?.id)
    },
    trackCartAction: (
      type: EventType.CART_ITEM_ADDED | EventType.CART_ITEM_REMOVED | EventType.CART_CHECKOUT,
      productId?: string,
      quantity?: number,
      cartTotal?: number
    ) => {
      analytics.trackCartAction(type, productId, quantity, cartTotal, user?.id)
    },
    trackFavorite: (
      type: EventType.FAVORITE_ADDED | EventType.FAVORITE_REMOVED,
      productId: string,
      productName?: string
    ) => {
      analytics.trackFavorite(type, productId, productName, user?.id)
    },
    trackError: (error: Error | string, context?: Record<string, any>) => {
      analytics.trackError(error, context, user?.id)
    },
    trackUserActivity: (
      type: EventType.USER_LOGIN | EventType.USER_LOGOUT | EventType.USER_REGISTER | EventType.USER_PROFILE_UPDATED,
      metadata?: Record<string, any>
    ) => {
      analytics.trackUserActivity(type, user?.id, metadata)
    },
  }
}

