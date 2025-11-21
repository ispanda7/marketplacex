'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Heart, Loader2, ShoppingBag } from 'lucide-react'
import ProductCard from '@/components/ProductCard'
import { useFavorites } from '@/hooks/useFavorites'
import Link from 'next/link'

export default function FavoritesPage() {
  const router = useRouter()
  const { data, isLoading, error } = useFavorites()

  // Check if user is logged in
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken')
      if (!token) {
        router.push('/login?redirect=/favorites')
      }
    }
  }, [router])

  const favorites = data?.data || []
  const total = data?.total || 0

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-20">
          <p className="text-red-500 mb-4">เกิดข้อผิดพลาดในการโหลดรายการโปรด</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
          >
            ลองใหม่
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-600 mb-6">
        <ol className="flex items-center space-x-2">
          <li>
            <Link href="/" className="hover:text-[var(--primary)]">
              หน้าแรก
            </Link>
          </li>
          <li>/</li>
          <li className="text-gray-900">รายการโปรด</li>
        </ol>
      </nav>

      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <Heart className="w-8 h-8 text-[var(--primary)] fill-[var(--primary)]" />
          <h1 className="text-3xl font-bold text-gray-900">รายการโปรดของฉัน</h1>
        </div>
        <p className="text-gray-600">
          {total > 0
            ? `คุณมีสินค้าในรายการโปรด ${total} รายการ`
            : 'คุณยังไม่มีสินค้าในรายการโปรด'}
        </p>
      </div>

      {/* Empty State */}
      {favorites.length === 0 ? (
        <div className="text-center py-20">
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center">
              <Heart className="w-12 h-12 text-gray-400" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">ยังไม่มีรายการโปรด</h2>
          <p className="text-gray-600 mb-8">
            เริ่มต้นเพิ่มสินค้าที่คุณชอบลงในรายการโปรด
          </p>
          <Link
            href="/products"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>ไปช้อปปิ้ง</span>
          </Link>
        </div>
      ) : (
        <>
          {/* Products Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {favorites.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={product.price}
                originalPrice={product.originalPrice}
                image={product.image || product.images?.[0] || ''}
                rating={product.rating}
                reviewCount={product.reviewCount}
                isNew={product.isNew}
                isHot={product.isHot}
              />
            ))}
          </div>

          {/* Info Section */}
          <div className="mt-12 bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              💡 เคล็ดลับ
            </h3>
            <ul className="space-y-2 text-gray-600">
              <li>• คลิกที่ไอคอนหัวใจเพื่อลบสินค้าออกจากรายการโปรด</li>
              <li>• สินค้าในรายการโปรดจะถูกเก็บไว้เพื่อให้คุณกลับมาดูได้ในภายหลัง</li>
              <li>• คุณจะได้รับการแจ้งเตือนเมื่อสินค้าที่คุณโปรดมีโปรโมชั่น</li>
            </ul>
          </div>
        </>
      )}
    </div>
  )
}

