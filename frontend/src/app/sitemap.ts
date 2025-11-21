import { MetadataRoute } from 'next'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseRoutes = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${siteUrl}/products`,
      lastModified: new Date(),
      changeFrequency: 'hourly' as const,
      priority: 0.9,
    },
  ]

  // Add category pages
  const categories = [
    'electronics',
    'fashion',
    'home',
    'beauty',
    'sports',
    'books',
    'toys',
    'food',
  ]

  const categoryRoutes = categories.map((category) => ({
    url: `${siteUrl}/products?category=${category}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }))

  return [...baseRoutes, ...categoryRoutes]
}

