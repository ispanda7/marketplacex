'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Filter, Grid, List, ChevronDown, Loader2 } from 'lucide-react'
import ProductCard from '@/components/ProductCard'
import { useProducts } from '@/hooks/useProducts'

// Mock data with real Unsplash images
const unsplashImageIds = [
  '1592750475338-74b7b21085ab', // iPhone
  '1610945265064-0e34e5519bbf', // Samsung
  '1541807084-5c52b6b3adef', // MacBook
  '1606220945770-b5b6c2c55bf1', // AirPods
  '1544244015-0df4b3ffc6b0', // iPad
  '1505740420928-5e560c06d30e', // Headphones
  '1523275335684-37898b6baf30', // Watch
  '1511707171634-5f897ff02aa9', // Camera
  '1498049794561-7780e7231661', // Laptop
  '1505740420928-5e560c06d30e', // Speaker
  '1556656793-08538906a9f8', // Keyboard
  '1587825140708-4f7872b12e3b', // Mouse
  '1607082349566-187342175e2f', // Shopping
  '1556742049-0cfed4f6a45d', // Products
  '1505740420928-5e560c06d30e', // Tech
  '1511707171634-5f897ff02aa9', // Gadgets
  '1523275335684-37898b6baf30', // Electronics
  '1541807084-5c52b6b3adef', // Devices
  '1606220945770-b5b6c2c55bf1', // Accessories
  '1544244015-0df4b3ffc6b0', // Tablets
  '1505740420928-5e560c06d30e', // More tech
  '1523275335684-37898b6baf30', // More electronics
  '1511707171634-5f897ff02aa9', // More gadgets
  '1498049794561-7780e7231661', // More devices
]

const mockProducts = Array.from({ length: 24 }, (_, i) => ({
  id: String(i + 1),
  name: `สินค้า ${i + 1}`,
  price: Math.floor(Math.random() * 50000) + 1000,
  originalPrice: Math.floor(Math.random() * 50000) + 15000,
  image: `https://images.unsplash.com/photo-${unsplashImageIds[i % unsplashImageIds.length]}?w=400&h=400&fit=crop`,
  rating: Math.random() * 1 + 4,
  reviewCount: Math.floor(Math.random() * 5000),
  isNew: i < 5,
  isHot: i >= 5 && i < 10,
}))

interface ProductsPageClientProps {
  searchParams: {
    search?: string
    category?: string
    page?: string
    sortBy?: string
  }
}

export default function ProductsPageClient({ searchParams }: ProductsPageClientProps) {
  const router = useRouter()
  const urlSearchParams = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState('default')

  const category = searchParams.category || urlSearchParams.get('category')
  const search = searchParams.search || urlSearchParams.get('search')
  const page = parseInt(searchParams.page || urlSearchParams.get('page') || '1')

  const { data, isLoading, error } = useProducts({
    search: search || undefined,
    category: category || undefined,
    page: page,
    limit: 24,
    sortBy: sortBy,
  })

  const products = data?.data || []
  const totalProducts = data?.total || 0
  const totalPages = data?.totalPages || 0

  useEffect(() => {
    setCurrentPage(page)
  }, [page])

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(urlSearchParams.toString())
    params.set('page', String(newPage))
    router.push(`/products?${params.toString()}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6" aria-label="Breadcrumb">
        <ol className="flex items-center space-x-2">
          <li>
            <Link href="/" className="hover:text-[var(--primary)]">
              หน้าแรก
            </Link>
          </li>
          <li>/</li>
          <li className="text-gray-900">
            {search ? `ค้นหา: ${search}` : category ? categoryNames[category] || 'สินค้า' : 'สินค้าทั้งหมด'}
          </li>
        </ol>
      </nav>

      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {search ? `ค้นหา: ${search}` : category ? `สินค้า${categoryNames[category] || category}` : 'สินค้าทั้งหมด'}
          </h1>
          <p className="text-gray-600 mt-2">
            พบ {totalProducts.toLocaleString()} รายการ
          </p>
        </div>
      </div>

      {/* Filters and View Options */}
      <div className="flex items-center justify-between mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Filter className="w-5 h-5" />
            <span>กรอง</span>
          </button>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value)
              const params = new URLSearchParams(urlSearchParams.toString())
              params.set('sortBy', e.target.value)
              router.push(`/products?${params.toString()}`)
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <option value="default">เรียงตาม: เริ่มต้น</option>
            <option value="price-asc">ราคา: ต่ำ-สูง</option>
            <option value="price-desc">ราคา: สูง-ต่ำ</option>
            <option value="newest">ใหม่ล่าสุด</option>
            <option value="popular">ยอดนิยม</option>
            <option value="rating">คะแนนสูงสุด</option>
          </select>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-[var(--primary)] text-white' : 'bg-gray-100 text-gray-600'}`}
            aria-label="Grid view"
          >
            <Grid className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-[var(--primary)] text-white' : 'bg-gray-100 text-gray-600'}`}
            aria-label="List view"
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Products Grid/List */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-red-500 mb-4">เกิดข้อผิดพลาดในการโหลดสินค้า</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
          >
            ลองใหม่
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg mb-4">
            {search ? `ไม่พบสินค้าที่ค้นหา "${search}"` : category ? `ไม่พบสินค้าในหมวดหมู่ ${categoryNames[category] || category}` : 'ยังไม่มีสินค้าในระบบ'}
          </p>
          {search && (
            <button
              onClick={() => router.push('/products')}
              className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
            >
              ดูสินค้าทั้งหมด
            </button>
          )}
        </div>
      ) : (
        <>
          <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4' : 'space-y-4'}>
            {products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={product.price}
                originalPrice={product.originalPrice}
                image={product.images?.[0] || product.image || 'https://via.placeholder.com/400x400?text=No+Image'}
                rating={product.rating}
                reviewCount={product.reviewCount}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  aria-label="Previous page"
                >
                  ก่อนหน้า
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (currentPage <= 3) {
                    pageNum = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
                  } else {
                    pageNum = currentPage - 2 + i
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-4 py-2 border rounded-lg transition-colors ${
                        pageNum === currentPage
                          ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                      aria-label={`Page ${pageNum}`}
                    >
                      {pageNum}
                    </button>
                  )
                })}
                <button
                  onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  aria-label="Next page"
                >
                  ถัดไป
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

