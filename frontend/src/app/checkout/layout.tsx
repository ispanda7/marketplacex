import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'ยืนยันคำสั่งซื้อ | MarketplaceX',
  description: 'ยืนยันคำสั่งซื้อและกรอกข้อมูลที่อยู่จัดส่ง',
}

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

