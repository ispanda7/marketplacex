/**
 * API Endpoints Configuration
 * 
 * Centralized configuration for all API endpoints.
 * This makes it easy to update endpoints in one place.
 */

const API_ENDPOINTS = {
  // Auth endpoints
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    socialLogin: '/auth/social-login',
  },

  // User endpoints
  users: {
    me: '/users/me',
    updateProfile: '/users/me',
    changePassword: '/users/me/change-password',
    uploadAvatar: '/users/me/avatar',
    getById: (id: string) => `/users/${id}`,
    updateById: (id: string) => `/users/${id}`,
    deleteById: (id: string) => `/users/${id}`,
  },

  // Product endpoints
  products: {
    list: '/products',
    getById: (id: string) => `/products/${id}`,
    create: '/products',
    update: (id: string) => `/products/${id}`,
    delete: (id: string) => `/products/${id}`,
    homeFeed: '/products/home-feed',
  },

  // Category endpoints
  categories: {
    list: '/categories',
    getById: (id: string) => `/categories/${id}`,
    getBySlug: (slug: string) => `/categories/slug/${slug}`,
    create: '/categories',
    update: (id: string) => `/categories/${id}`,
    delete: (id: string) => `/categories/${id}`,
  },

  // Cart endpoints
  carts: {
    get: '/carts',
    addItem: '/carts/items',
    updateItem: (itemId: string) => `/carts/items/${itemId}`,
    removeItem: (itemId: string) => `/carts/items/${itemId}`,
    clear: '/carts',
  },

  // Favorites endpoints
  favorites: {
    list: '/favorites',
    add: (productId: string) => `/favorites/${productId}`,
    remove: (productId: string) => `/favorites/${productId}`,
  },

  // Order endpoints
  orders: {
    list: '/orders',
    getById: (id: string) => `/orders/${id}`,
    create: '/orders',
    updateStatus: (id: string) => `/orders/${id}/status`,
    cancel: (id: string) => `/orders/${id}/cancel`,
  },

  // Payment endpoints
  payments: {
    create: '/payments',
    process: (id: string) => `/payments/${id}/process`,
    getById: (id: string) => `/payments/${id}`,
  },

  // Review endpoints
  reviews: {
    list: '/reviews',
    create: '/reviews',
    update: (id: string) => `/reviews/${id}`,
    delete: (id: string) => `/reviews/${id}`,
    getByProduct: (productId: string) => `/reviews/product/${productId}`,
  },

  // Seller endpoints
  sellers: {
    list: '/sellers',
    me: '/sellers/me',
    getById: (id: string) => `/sellers/${id}`,
    create: '/sellers',
    update: (id: string) => `/sellers/${id}`,
    delete: (id: string) => `/sellers/${id}`,
    getProducts: (id: string) => `/sellers/${id}/products`,
  },

  // Recommendations endpoints
  recommendations: {
    forYou: '/recommendations/for-you',
    trending: '/recommendations/trending',
    related: (productId: string) => `/recommendations/related/${productId}`,
  },

  // Analytics endpoints
  analytics: {
    track: '/analytics/track',
    searchHistory: '/analytics/search-history',
    events: '/analytics/events',
    eventsStats: '/analytics/events/stats',
    errorLogs: '/analytics/error-logs',
    apiLogs: '/analytics/api-logs',
  },

  // Upload endpoints
  upload: {
    image: '/upload/image',
    multiple: '/upload/multiple',
  },

  // Notification endpoints
  notifications: {
    list: '/notifications',
    markAsRead: (id: string) => `/notifications/${id}/read`,
    markAllAsRead: '/notifications/read-all',
  },
} as const

export default API_ENDPOINTS

