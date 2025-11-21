# MarketplaceX Database ERD

## Entities

### User
- id (UUID, PK)
- email (String, Unique)
- password (String)
- firstName (String)
- lastName (String)
- phone (String, Optional)
- avatar (String, Optional)
- role (Enum: buyer, seller, admin)
- isActive (Boolean)
- pushToken (String, Optional)
- pushPlatform (String, Optional)
- createdAt, updatedAt, deletedAt

### Seller
- id (UUID, PK)
- shopName (String)
- description (String, Optional)
- logo (String, Optional)
- banner (String, Optional)
- rating (Decimal)
- totalSales (Integer)
- isActive (Boolean)
- userId (UUID, FK -> User)
- createdAt, updatedAt, deletedAt

### Product
- id (UUID, PK)
- name (String)
- description (Text)
- price (Decimal)
- originalPrice (Decimal, Optional)
- stock (Integer)
- images (Array of Strings)
- categories (Array of Strings)
- status (Enum: draft, active, inactive, out_of_stock)
- views (Integer)
- sales (Integer)
- rating (Decimal)
- reviewCount (Integer)
- sellerId (UUID, FK -> Seller)
- createdAt, updatedAt, deletedAt

### Cart
- id (UUID, PK)
- userId (UUID, FK -> User)
- total (Decimal)
- createdAt, updatedAt, deletedAt

### CartItem
- id (UUID, PK)
- cartId (UUID, FK -> Cart)
- productId (UUID, FK -> Product)
- quantity (Integer)
- price (Decimal)
- createdAt, updatedAt, deletedAt

### Order
- id (UUID, PK)
- orderNumber (String, Unique)
- userId (UUID, FK -> User)
- sellerId (UUID, FK -> Seller)
- subtotal (Decimal)
- shippingFee (Decimal)
- discount (Decimal)
- total (Decimal)
- status (Enum: pending, confirmed, processing, shipped, delivered, cancelled, refunded)
- shippingAddress (JSON)
- trackingNumber (String, Optional)
- notes (String, Optional)
- createdAt, updatedAt, deletedAt

### OrderItem
- id (UUID, PK)
- orderId (UUID, FK -> Order)
- productId (UUID, FK -> Product)
- quantity (Integer)
- price (Decimal)
- total (Decimal)
- createdAt, updatedAt, deletedAt

### Payment
- id (UUID, PK)
- paymentNumber (String, Unique)
- orderId (UUID, FK -> Order)
- amount (Decimal)
- method (Enum: credit_card, debit_card, bank_transfer, e_wallet, cod)
- status (Enum: pending, processing, completed, failed, refunded)
- transactionId (String, Optional)
- metadata (JSON, Optional)
- paidAt (DateTime, Optional)
- createdAt, updatedAt, deletedAt

### Review
- id (UUID, PK)
- userId (UUID, FK -> User)
- productId (UUID, FK -> Product)
- orderId (UUID, FK -> Order, Optional)
- rating (Integer, 1-5)
- comment (Text, Optional)
- images (Array of Strings, Optional)
- isVerified (Boolean)
- createdAt, updatedAt, deletedAt

### Notification
- id (UUID, PK)
- userId (UUID, FK -> User)
- type (Enum: order_status, payment, promo, chat, system)
- title (String)
- message (Text)
- data (JSON, Optional)
- isRead (Boolean)
- readAt (DateTime, Optional)
- createdAt, updatedAt, deletedAt

### ChatMessage
- id (UUID, PK)
- senderId (UUID, FK -> User)
- receiverId (UUID, FK -> User)
- message (Text)
- isRead (Boolean)
- readAt (DateTime, Optional)
- createdAt, updatedAt, deletedAt

## Relationships

- User 1:1 Seller
- User 1:N Cart
- User 1:N Order
- User 1:N Review
- User 1:N Notification
- User 1:N ChatMessage (as sender)
- User 1:N ChatMessage (as receiver)
- Seller 1:N Product
- Seller 1:N Order
- Cart 1:N CartItem
- Product 1:N CartItem
- Product 1:N OrderItem
- Product 1:N Review
- Order 1:N OrderItem
- Order 1:N Payment

