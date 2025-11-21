// Centralized entity imports to avoid dynamic loading issues
import { User } from '../modules/users/entities/user.entity';
import { Seller } from '../modules/sellers/entities/seller.entity';
import { Product } from '../modules/products/entities/product.entity';
import { Cart } from '../modules/carts/entities/cart.entity';
import { CartItem } from '../modules/carts/entities/cart-item.entity';
import { Order } from '../modules/orders/entities/order.entity';
import { OrderItem } from '../modules/orders/entities/order-item.entity';
import { Payment } from '../modules/payments/entities/payment.entity';
import { Review } from '../modules/reviews/entities/review.entity';
import { Notification } from '../modules/notifications/entities/notification.entity';
import { ChatMessage } from '../modules/chat/entities/chat-message.entity';
import { Favorite } from '../modules/favorites/entities/favorite.entity';
import { Category } from '../modules/categories/entities/category.entity';
import { Address } from '../modules/addresses/entities/address.entity';

// Export as array for TypeORM
export const entities = [
  User,
  Seller,
  Product,
  Cart,
  CartItem,
  Order,
  OrderItem,
  Payment,
  Review,
  Notification,
  ChatMessage,
  Favorite,
  Category,
  Address,
];

