import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'แดชบอร์ดผู้ขาย - MarketplaceX',
  description: 'จัดการร้านค้า สินค้า และคำสั่งซื้อของคุณ',
}

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

