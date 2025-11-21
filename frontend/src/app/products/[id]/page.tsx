import { Metadata } from 'next'
import { generateMetadata as genMeta, generateStructuredData } from '@/lib/seo'
import ProductDetailPageClient from './product-detail-page-client'

export async function generateMetadata({
  params,
}: {
  params: { id: string }
}): Promise<Metadata> {
  // TODO: Fetch product data from API
  const product = {
    name: 'iPhone 15 Pro Max 256GB Titanium Blue',
    description: 'iPhone 15 Pro Max นำเสนอประสบการณ์ที่เหนือกว่า ด้วยชิป A17 Pro ที่ทรงพลัง',
    price: 45900,
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=1200',
  }

  return genMeta({
    title: product.name,
    description: product.description,
    url: `/products/${params.id}`,
    type: 'product',
    image: product.image,
    keywords: [product.name, 'สินค้า', 'marketplace', 'ecommerce'],
  })
}

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const product = {
    name: 'iPhone 15 Pro Max 256GB Titanium Blue',
    description: 'iPhone 15 Pro Max นำเสนอประสบการณ์ที่เหนือกว่า',
    price: 45900,
    originalPrice: 49900,
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=1200',
    rating: 4.5,
    reviewCount: 1234,
  }

  const productSchema = generateStructuredData('Product', {
    name: product.name,
    description: product.description,
    image: product.image,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'THB',
      availability: 'https://schema.org/InStock',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  })

  const breadcrumbSchema = generateStructuredData('BreadcrumbList', {
    items: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'หน้าแรก',
        item: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'สินค้า',
        item: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'}/products`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'}/products/${params.id}`,
      },
    ],
  })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      <ProductDetailPageClient productId={params.id} />
    </>
  )
}
