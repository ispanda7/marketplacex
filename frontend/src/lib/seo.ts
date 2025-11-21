import { Metadata } from 'next'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'
const siteName = 'MarketplaceX'
const defaultDescription = 'ซื้อสินค้าออนไลน์จากผู้ขายหลายราย พร้อมโปรโมชั่นและส่วนลดมากมาย - MarketplaceX'

export interface SEOProps {
  title?: string
  description?: string
  image?: string
  url?: string
  type?: 'website' | 'article' | 'product'
  noindex?: boolean
  keywords?: string[]
}

export function generateMetadata({
  title,
  description = defaultDescription,
  image = `${siteUrl}/og-image.jpg`,
  url = siteUrl,
  type = 'website',
  noindex = false,
  keywords = ['marketplace', 'ecommerce', 'shopping', 'online store', 'ซื้อของออนไลน์', 'ตลาดออนไลน์'],
}: SEOProps = {}): Metadata {
  const fullTitle = title ? `${title} | ${siteName}` : siteName
  const fullUrl = url.startsWith('http') ? url : `${siteUrl}${url}`

  return {
    title: fullTitle,
    description,
    keywords: keywords.join(', '),
    authors: [{ name: siteName }],
    creator: siteName,
    publisher: siteName,
    robots: noindex ? 'noindex, nofollow' : 'index, follow',
    openGraph: {
      type: type === 'product' ? 'website' : type, // OpenGraph only supports 'website' or 'article'
      url: fullUrl,
      title: fullTitle,
      description,
      siteName,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
      locale: 'th_TH',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
    alternates: {
      canonical: fullUrl,
    },
    metadataBase: new URL(siteUrl),
  }
}

export function generateStructuredData(type: 'Organization' | 'WebSite' | 'Product' | 'BreadcrumbList', data?: any) {
  const baseStructuredData = {
    '@context': 'https://schema.org',
    '@type': type,
  }

  switch (type) {
    case 'Organization':
      return {
        ...baseStructuredData,
        name: siteName,
        url: siteUrl,
        logo: `${siteUrl}/logo.png`,
        description: defaultDescription,
        sameAs: [
          // Add social media links here
        ],
      }
    
    case 'WebSite':
      return {
        ...baseStructuredData,
        name: siteName,
        url: siteUrl,
        description: defaultDescription,
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${siteUrl}/products?search={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      }
    
    case 'Product':
      return {
        ...baseStructuredData,
        ...data,
      }
    
    case 'BreadcrumbList':
      return {
        ...baseStructuredData,
        itemListElement: data?.items || [],
      }
    
    default:
      return baseStructuredData
  }
}

