import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'

export const metadata: Metadata = genMeta({
  title: 'ติดต่อเรา',
  description: 'ติดต่อทีมงาน MarketplaceX สำหรับคำถามและความช่วยเหลือ',
})

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

