import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import HomePageClient from './home-page-client'

export const metadata: Metadata = genMeta({
  title: 'หน้าแรก',
  description: 'ซื้อสินค้าออนไลน์จากผู้ขายหลายราย พร้อมโปรโมชั่นและส่วนลดมากมาย - MarketplaceX',
  keywords: ['marketplace', 'ecommerce', 'shopping', 'online store', 'ซื้อของออนไลน์', 'ตลาดออนไลน์', 'โปรโมชั่น', 'ส่วนลด'],
})

export default function HomePage() {
  return <HomePageClient />
}
