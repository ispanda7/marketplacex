/**
 * API Endpoints Configuration for Mobile App
 * 
 * Centralized configuration for all API endpoints.
 */

const API_ENDPOINTS = {
  // Auth endpoints
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
  },

  // User endpoints
  users: {
    me: '/users/me',
    updateProfile: '/users/me',
    changePassword: '/users/me/change-password',
    uploadAvatar: '/users/me/avatar',
  },

  // Product endpoints
  products: {
    list: '/products',
    getById: (id: string) => `/products/${id}`,
    homeFeed: '/products/home-feed',
  },

  // Category endpoints
  categories: {
    list: '/categories',
    getBySlug: (slug: string) => `/categories/slug/${slug}`,
  },

  // Cart endpoints
  carts: {
    get: '/carts',
    addItem: '/carts/items',
    updateItem: (itemId: string) => `/carts/items/${itemId}`,
    removeItem: (itemId: string) => `/carts/items/${itemId}`,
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
    cancel: (id: string) => `/orders/${id}/cancel`,
  },

  // Analytics endpoints
  analytics: {
    trackEvents: '/analytics/events',
  },

  // Address endpoints
  addresses: {
    list: '/addresses',
    getById: (id: string) => `/addresses/${id}`,
    create: '/addresses',
    update: (id: string) => `/addresses/${id}`,
    delete: (id: string) => `/addresses/${id}`,
    setDefault: (id: string) => `/addresses/${id}/set-default`,
  },
} as const

export default API_ENDPOINTS

