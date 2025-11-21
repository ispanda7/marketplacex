# MarketplaceX API Documentation

Base URL: `http://localhost:3000/api`

## Authentication

### Register
- **POST** `/auth/register`
- Body: `{ email, password, firstName, lastName, phone? }`
- Returns: `{ accessToken, refreshToken, user }`

### Login
- **POST** `/auth/login`
- Body: `{ email, password }`
- Returns: `{ accessToken, refreshToken, user }`

### Refresh Token
- **POST** `/auth/refresh`
- Body: `{ refreshToken }`
- Returns: `{ accessToken }`

### Social Login
- **POST** `/auth/social-login`
- Body: `{ provider, profile }`
- Returns: `{ accessToken, refreshToken, user }`

## Users

### Get Current User
- **GET** `/users/me`
- Auth: Required
- Returns: User object

### Update Profile
- **PATCH** `/users/me`
- Auth: Required
- Body: `{ firstName?, lastName?, phone?, avatar? }`

### Update Push Token
- **POST** `/users/push-token`
- Auth: Required
- Body: `{ platform, pushToken }`

## Products

### Get All Products
- **GET** `/products?page=1&limit=20&search=&category=&status=`
- Returns: Paginated products

### Get Home Feed
- **GET** `/products/home-feed`
- Returns: `{ newProducts, topSellers, flashSale }`

### Get Product by ID
- **GET** `/products/:id`
- Returns: Product with reviews

### Create Product (Seller)
- **POST** `/products`
- Auth: Required (Seller)
- Body: `{ name, description, price, stock, images?, categories? }`

### Update Product (Seller)
- **PATCH** `/products/:id`
- Auth: Required (Seller)

### Delete Product (Seller)
- **DELETE** `/products/:id`
- Auth: Required (Seller)

## Sellers

### Get All Sellers
- **GET** `/sellers`

### Get Seller by ID
- **GET** `/sellers/:id`

### Create Seller Profile
- **POST** `/sellers`
- Auth: Required
- Body: `{ shopName, description? }`

## Cart

### Get Cart
- **GET** `/carts`
- Auth: Required

### Add to Cart
- **POST** `/carts/items`
- Auth: Required
- Body: `{ productId, quantity }`

### Update Cart Item
- **PATCH** `/carts/items/:id`
- Auth: Required
- Body: `{ quantity }`

### Remove Cart Item
- **DELETE** `/carts/items/:id`
- Auth: Required

### Clear Cart
- **DELETE** `/carts`
- Auth: Required

## Orders

### Create Order
- **POST** `/orders`
- Auth: Required
- Body: `{ shippingAddress, shippingFee?, discount?, notes? }`

### Get Orders
- **GET** `/orders?sellerId=`
- Auth: Required

### Get Order by ID
- **GET** `/orders/:id`
- Auth: Required

### Update Order Status (Seller)
- **PATCH** `/orders/:id/status`
- Auth: Required (Seller)
- Body: `{ status, trackingNumber? }`

### Cancel Order
- **PATCH** `/orders/:id/cancel`
- Auth: Required

## Payments

### Create Payment
- **POST** `/payments`
- Auth: Required
- Body: `{ orderId, method, metadata? }`

### Get Payments
- **GET** `/payments?orderId=`
- Auth: Required

### Process Payment
- **POST** `/payments/:id/process`
- Auth: Required
- Body: `{ metadata? }`

## Reviews

### Get Reviews
- **GET** `/reviews?productId=`

### Create Review
- **POST** `/reviews`
- Auth: Required
- Body: `{ productId, orderId?, rating, comment?, images? }`

### Update Review
- **PATCH** `/reviews/:id`
- Auth: Required

### Delete Review
- **DELETE** `/reviews/:id`
- Auth: Required

## Notifications

### Get Notifications
- **GET** `/notifications`
- Auth: Required

### Get Unread Notifications
- **GET** `/notifications/unread`
- Auth: Required

### Mark as Read
- **PATCH** `/notifications/:id/read`
- Auth: Required

### Mark All as Read
- **PATCH** `/notifications/read-all`
- Auth: Required

## Upload

### Upload Single File
- **POST** `/upload/single`
- Auth: Required
- Form Data: `file`

### Upload Multiple Files
- **POST** `/upload/multiple`
- Auth: Required
- Form Data: `files[]`

## Swagger Documentation

Interactive API documentation available at:
`http://localhost:3000/api/docs`

