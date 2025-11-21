/**
 * Analytics Service for Mobile App
 * Tracks user events and sends them to the backend
 */

import api from '../api/client'
import API_ENDPOINTS from '../config/api-endpoints'
import { Platform } from 'react-native'

// Event types matching backend
export enum EventType {
  // Search Events
  SEARCH_PERFORMED = 'search.performed',
  SEARCH_RESULT_VIEWED = 'search.result.viewed',
  
  // User Activity Events
  USER_LOGIN = 'user.login',
  USER_LOGOUT = 'user.logout',
  USER_REGISTER = 'user.register',
  USER_PROFILE_UPDATED = 'user.profile.updated',
  
  // Product Events
  PRODUCT_VIEWED = 'product.viewed',
  
  // Order Events
  ORDER_CREATED = 'order.created',
  ORDER_CANCELLED = 'order.cancelled',
  
  // Cart Events
  CART_ITEM_ADDED = 'cart.item.added',
  CART_ITEM_REMOVED = 'cart.item.removed',
  CART_CHECKOUT = 'cart.checkout',
  
  // Favorite Events
  FAVORITE_ADDED = 'favorite.added',
  FAVORITE_REMOVED = 'favorite.removed',
  
  // Page View Events
  PAGE_VIEWED = 'page.viewed',
  
  // Error Events
  ERROR_OCCURRED = 'error.occurred',
}

export interface BaseEvent {
  type: EventType
  timestamp: string
  userId?: string
  sessionId?: string
  metadata?: Record<string, any>
}

export interface SearchEvent extends BaseEvent {
  type: EventType.SEARCH_PERFORMED | EventType.SEARCH_RESULT_VIEWED
  query: string
  filters?: {
    category?: string
    minPrice?: number
    maxPrice?: number
    sortBy?: string
  }
  resultsCount?: number
  clickedProductId?: string
}

export interface ProductViewEvent extends BaseEvent {
  type: EventType.PRODUCT_VIEWED
  productId: string
  productName?: string
  category?: string
  price?: number
}

export interface CartEvent extends BaseEvent {
  type: EventType.CART_ITEM_ADDED | EventType.CART_ITEM_REMOVED | EventType.CART_CHECKOUT
  productId?: string
  quantity?: number
  cartTotal?: number
}

export interface FavoriteEvent extends BaseEvent {
  type: EventType.FAVORITE_ADDED | EventType.FAVORITE_REMOVED
  productId: string
  productName?: string
}

export interface PageViewEvent extends BaseEvent {
  type: EventType.PAGE_VIEWED
  page: string
  pageTitle?: string
}

export interface ErrorEvent extends BaseEvent {
  type: EventType.ERROR_OCCURRED
  error: {
    message: string
    stack?: string
    code?: string
  }
  context?: Record<string, any>
}

export type AnalyticsEvent =
  | SearchEvent
  | ProductViewEvent
  | CartEvent
  | FavoriteEvent
  | PageViewEvent
  | ErrorEvent
  | BaseEvent

class AnalyticsService {
  private sessionId: string
  private eventQueue: AnalyticsEvent[] = []
  private isProcessing = false
  private flushInterval: NodeJS.Timeout | null = null

  constructor() {
    this.sessionId = this.generateSessionId()
    this.startFlushInterval()
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  private startFlushInterval() {
    // Flush events every 10 seconds
    this.flushInterval = setInterval(() => {
      this.flush()
    }, 10000)
  }

  private async getDeviceInfo() {
    return {
      platform: Platform.OS,
      version: Platform.Version,
      isMobile: true,
    }
  }

  async track(event: AnalyticsEvent, userId?: string) {
    try {
      const deviceInfo = await this.getDeviceInfo()
      
      const enrichedEvent: AnalyticsEvent = {
        ...event,
        timestamp: new Date().toISOString(),
        sessionId: this.sessionId,
        userId,
        metadata: {
          ...event.metadata,
          ...deviceInfo,
        },
      }

      this.eventQueue.push(enrichedEvent)
      
      // If queue is large, flush immediately
      if (this.eventQueue.length >= 10) {
        this.flush()
      }
    } catch (error) {
      console.error('Analytics track error:', error)
    }
  }

  async flush() {
    if (this.isProcessing || this.eventQueue.length === 0) {
      return
    }

    this.isProcessing = true
    const eventsToSend = [...this.eventQueue]
    this.eventQueue = []

    try {
      // Send events to backend
      await api.post(API_ENDPOINTS.analytics.trackEvents, { events: eventsToSend })
      console.log(`Analytics: Sent ${eventsToSend.length} events`)
    } catch (error) {
      console.error('Analytics flush error:', error)
      // Re-add events to queue if send failed
      this.eventQueue.unshift(...eventsToSend)
    } finally {
      this.isProcessing = false
    }
  }

  // Track page view
  async trackPageView(page: string, pageTitle?: string, userId?: string) {
    await this.track(
      {
        type: EventType.PAGE_VIEWED,
        page,
        pageTitle,
      } as PageViewEvent,
      userId
    )
  }

  // Track search
  async trackSearch(
    query: string,
    filters?: SearchEvent['filters'],
    resultsCount?: number,
    userId?: string
  ) {
    await this.track(
      {
        type: EventType.SEARCH_PERFORMED,
        query,
        filters,
        resultsCount,
      } as SearchEvent,
      userId
    )
  }

  // Track product view
  async trackProductView(
    productId: string,
    productName?: string,
    category?: string,
    price?: number,
    userId?: string
  ) {
    await this.track(
      {
        type: EventType.PRODUCT_VIEWED,
        productId,
        productName,
        category,
        price,
      } as ProductViewEvent,
      userId
    )
  }

  // Track cart action
  async trackCartAction(
    type: EventType.CART_ITEM_ADDED | EventType.CART_ITEM_REMOVED | EventType.CART_CHECKOUT,
    productId?: string,
    quantity?: number,
    cartTotal?: number,
    userId?: string
  ) {
    await this.track(
      {
        type,
        productId,
        quantity,
        cartTotal,
      } as CartEvent,
      userId
    )
  }

  // Track favorite action
  async trackFavorite(
    type: EventType.FAVORITE_ADDED | EventType.FAVORITE_REMOVED,
    productId: string,
    productName?: string,
    userId?: string
  ) {
    await this.track(
      {
        type,
        productId,
        productName,
      } as FavoriteEvent,
      userId
    )
  }

  // Track error
  async trackError(
    error: Error | string,
    context?: Record<string, any>,
    userId?: string
  ) {
    const errorData = typeof error === 'string'
      ? { message: error }
      : {
          message: error.message,
          stack: error.stack,
        }

    await this.track(
      {
        type: EventType.ERROR_OCCURRED,
        error: errorData,
        context,
      } as ErrorEvent,
      userId
    )
  }

  // Track user activity
  async trackUserActivity(
    type: EventType.USER_LOGIN | EventType.USER_LOGOUT | EventType.USER_REGISTER | EventType.USER_PROFILE_UPDATED,
    userId?: string,
    metadata?: Record<string, any>
  ) {
    await this.track(
      {
        type,
        metadata,
      } as BaseEvent,
      userId
    )
  }

  destroy() {
    if (this.flushInterval) {
      clearInterval(this.flushInterval)
    }
    this.flush()
  }
}

// Singleton instance
export const analytics = new AnalyticsService()

