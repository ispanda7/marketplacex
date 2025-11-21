# MarketplaceX Frontend

Next.js frontend application for MarketplaceX e-commerce platform.

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS** - Utility-first CSS framework
- **React Query** - Data fetching and caching
- **Lucide React** - Icon library
- **Axios** - HTTP client

## Getting Started

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### Development

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/              # Next.js App Router pages
│   ├── layout.tsx    # Root layout with Header/Footer
│   ├── page.tsx      # Home page
│   ├── products/     # Product pages
│   ├── cart/         # Cart page
│   ├── login/        # Login page
│   └── register/     # Register page
├── components/       # Reusable components
│   ├── Header.tsx    # Navigation header
│   ├── Footer.tsx    # Footer
│   └── ProductCard.tsx # Product card component
└── lib/              # Utilities
    └── api.ts        # API client
```

## Features

- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Product listing with filters and sorting
- ✅ Product detail page
- ✅ Shopping cart
- ✅ User authentication (Login/Register)
- ✅ Modern UI inspired by Shopee/Lazada

## Pages

- `/` - Home page with hero banner, flash sale, featured products
- `/products` - Product listing with filters
- `/products/[id]` - Product detail page
- `/cart` - Shopping cart
- `/login` - User login
- `/register` - User registration

## Components

### Header
Navigation bar with search, cart, user menu, and category links.

### Footer
Footer with links, contact information, and social media.

### ProductCard
Reusable product card component with image, price, rating, and quick actions.

## API Integration

The app uses React Query for data fetching. API calls are made through the `api.ts` client which includes:
- Base URL configuration
- Automatic token injection
- Request/response interceptors

## Styling

Uses TailwindCSS with custom CSS variables for theming:
- Primary color: `#ee4d2d` (Shopee/Lazada style)
- Custom animations and transitions
- Responsive breakpoints

## Next Steps

- [ ] Connect to actual backend API
- [ ] Implement authentication state management
- [ ] Add checkout flow
- [ ] Add user profile page
- [ ] Add order history
- [ ] Add product reviews
- [ ] Add search functionality
- [ ] Add favorites/wishlist
- [ ] Add seller dashboard

