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
  PRODUCT_CREATED = 'product.created',
  PRODUCT_UPDATED = 'product.updated',
  PRODUCT_DELETED = 'product.deleted',
  
  // Order Events
  ORDER_CREATED = 'order.created',
  ORDER_UPDATED = 'order.updated',
  ORDER_CANCELLED = 'order.cancelled',
  ORDER_COMPLETED = 'order.completed',
  
  // Cart Events
  CART_ITEM_ADDED = 'cart.item.added',
  CART_ITEM_REMOVED = 'cart.item.removed',
  CART_CHECKOUT = 'cart.checkout',
  
  // Payment Events
  PAYMENT_INITIATED = 'payment.initiated',
  PAYMENT_COMPLETED = 'payment.completed',
  PAYMENT_FAILED = 'payment.failed',
  
  // Review Events
  REVIEW_CREATED = 'review.created',
  REVIEW_UPDATED = 'review.updated',
  
  // Favorite Events
  FAVORITE_ADDED = 'favorite.added',
  FAVORITE_REMOVED = 'favorite.removed',
  
  // System Events
  ERROR_OCCURRED = 'error.occurred',
  API_REQUEST = 'api.request',
}

export interface BaseEvent {
  id: string;
  type: EventType;
  timestamp: Date;
  userId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
}

export interface SearchEvent extends BaseEvent {
  type: EventType.SEARCH_PERFORMED | EventType.SEARCH_RESULT_VIEWED;
  query: string;
  filters?: {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: string;
  };
  resultsCount?: number;
  clickedProductId?: string;
}

export interface ProductViewEvent extends BaseEvent {
  type: EventType.PRODUCT_VIEWED;
  productId: string;
  productName?: string;
  category?: string;
}

export interface ProductEvent extends BaseEvent {
  type: EventType.PRODUCT_CREATED | EventType.PRODUCT_UPDATED | EventType.PRODUCT_DELETED;
  productId: string;
  productName?: string;
  sellerId?: string;
  price?: number;
  category?: string;
}

export interface UserActivityEvent extends BaseEvent {
  type: EventType.USER_LOGIN | EventType.USER_LOGOUT | EventType.USER_REGISTER | EventType.USER_PROFILE_UPDATED;
  email?: string;
}

export interface OrderEvent extends BaseEvent {
  type: EventType.ORDER_CREATED | EventType.ORDER_UPDATED | EventType.ORDER_CANCELLED | EventType.ORDER_COMPLETED;
  orderId: string;
  orderNumber?: string;
  total?: number;
  status?: string;
}

export interface CartEvent extends BaseEvent {
  type: EventType.CART_ITEM_ADDED | EventType.CART_ITEM_REMOVED | EventType.CART_CHECKOUT;
  productId?: string;
  quantity?: number;
  cartTotal?: number;
}

export interface PaymentEvent extends BaseEvent {
  type: EventType.PAYMENT_INITIATED | EventType.PAYMENT_COMPLETED | EventType.PAYMENT_FAILED;
  paymentId: string;
  orderId: string;
  amount: number;
  method?: string;
  status?: string;
}

export interface ErrorEvent extends BaseEvent {
  type: EventType.ERROR_OCCURRED;
  error: {
    message: string;
    stack?: string;
    code?: string;
  };
  context?: Record<string, any>;
}

export interface ApiRequestEvent extends BaseEvent {
  type: EventType.API_REQUEST;
  method: string;
  path: string;
  statusCode: number;
  responseTime?: number;
  requestBody?: any;
}

export interface ReviewEvent extends BaseEvent {
  type: EventType.REVIEW_CREATED | EventType.REVIEW_UPDATED;
  reviewId: string;
  productId: string;
  rating?: number;
  orderId?: string;
}

export interface FavoriteEvent extends BaseEvent {
  type: EventType.FAVORITE_ADDED | EventType.FAVORITE_REMOVED;
  productId: string;
  productName?: string;
}

export type MarketplaceEvent =
  | SearchEvent
  | ProductViewEvent
  | ProductEvent
  | UserActivityEvent
  | OrderEvent
  | CartEvent
  | PaymentEvent
  | ReviewEvent
  | FavoriteEvent
  | ErrorEvent
  | ApiRequestEvent;

