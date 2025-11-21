import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import ProductsPageClient from './products-page-client'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { search?: string; category?: string }
}): Promise<Metadata> {
  const { search, category } = searchParams
  const categoryNames: Record<string, string> = {
    electronics: 'อิเล็กทรอนิกส์',
    fashion: 'แฟชั่น',
    home: 'ของใช้ในบ้าน',
    beauty: 'ความงาม',
    sports: 'กีฬา',
    books: 'หนังสือ',
    toys: 'ของเล่น',
    food: 'อาหาร',
  }

  let title = 'สินค้าทั้งหมด'
  let description = 'ค้นหาและเลือกซื้อสินค้าจากผู้ขายหลายราย - MarketplaceX'

  if (search) {
    title = `ค้นหา: ${search}`
    description = `ค้นหาสินค้า "${search}" - MarketplaceX`
  } else if (category && categoryNames[category]) {
    title = `สินค้า${categoryNames[category]}`
    description = `เลือกซื้อสินค้า${categoryNames[category]}คุณภาพดี ราคาพิเศษ - MarketplaceX`
  }

  return genMeta({
    title,
    description,
    url: `/products${search ? `?search=${search}` : category ? `?category=${category}` : ''}`,
    keywords: search
      ? [search, 'ค้นหาสินค้า', 'marketplace']
      : category
      ? [categoryNames[category], 'สินค้า', 'marketplace']
      : ['สินค้า', 'marketplace', 'ecommerce'],
  })
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: { search?: string; category?: string; page?: string; sortBy?: string }
}) {
  return <ProductsPageClient searchParams={searchParams} />
}
