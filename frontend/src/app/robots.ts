import { MetadataRoute } from 'next'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/profile',
          '/cart',
          '/favorites',
          '/login',
          '/register',
          '/checkout',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/profile',
          '/cart',
          '/favorites',
          '/login',
          '/register',
          '/checkout',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}

