'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Heart,
  Share2,
  Star,
  ShoppingCart,
  Minus,
  Plus,
  Truck,
  Shield,
  RotateCcw,
  Check,
  Loader2,
} from 'lucide-react'
import ProductCard from '@/components/ProductCard'
import { useProduct } from '@/hooks/useProduct'
import { useProducts } from '@/hooks/useProducts'
import { useAddToCart } from '@/hooks/useCart'
import { useToggleFavorite, useFavorites } from '@/hooks/useFavorites'

interface ProductDetailPageClientProps {
  productId: string
}

export default function ProductDetailPageClient({ productId }: ProductDetailPageClientProps) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  
  const { data: product, isLoading, error } = useProduct(productId)
  const { data: relatedData } = useProducts({ 
    limit: 6,
    category: product?.categories?.[0],
  })
  const addToCart = useAddToCart()
  const toggleFavorite = useToggleFavorite()
  const { data: favoritesData } = useFavorites()
  
  const isFavorite = favoritesData?.data?.some((p) => p.id === productId) || false
  const relatedProducts = relatedData?.data?.filter(p => p.id !== productId).slice(0, 2) || []

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
        <p className="ml-2 text-gray-600">กำลังโหลดข้อมูลสินค้า...</p>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 mb-4">ไม่พบสินค้าหรือเกิดข้อผิดพลาด</p>
        <Link
          href="/products"
          className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
        >
          กลับไปหน้าสินค้า
        </Link>
      </div>
    )
  }

  const productImages = product.images && product.images.length > 0 
    ? product.images 
    : product.image 
      ? [product.image]
      : ['https://via.placeholder.com/800x800?text=No+Image']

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
          <li>
            <Link href="/products" className="hover:text-[var(--primary)]">
              สินค้า
            </Link>
          </li>
          <li>/</li>
          <li className="text-gray-900">{product.name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8 mb-8 md:mb-12">
        {/* Product Images */}
        <div>
          <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
            <Image
              src={productImages[selectedImage]}
              alt={product.name}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          {productImages.length > 1 && (
            <div className="flex space-x-2">
              {productImages.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    selectedImage === index
                      ? 'border-[var(--primary)]'
                      : 'border-transparent'
                  }`}
                  aria-label={`View image ${index + 1}`}
                >
                  <Image
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

          {/* Rating & Reviews */}
          {(() => {
            const rating = typeof product.rating === 'number' ? product.rating : parseFloat(product.rating as any) || 0;
            return rating > 0 && (
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-1">
                  <div className="flex" aria-label={`Rating: ${rating} out of 5`}>
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="ml-2 text-sm text-gray-600">
                    {rating.toFixed(1)} ({product.reviewCount?.toLocaleString() || 0} รีวิว)
                  </span>
                </div>
                {product.sales && product.sales > 0 && (
                  <span className="text-sm text-gray-500">
                    ขายแล้ว {product.sales.toLocaleString()} ชิ้น
                  </span>
                )}
              </div>
            );
          })()}

          {/* Price */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <div className="flex items-baseline space-x-4 mb-2">
              <span className="text-4xl font-bold text-[var(--primary)]">
                ฿{product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-2xl text-gray-400 line-through">
                  ฿{product.originalPrice.toLocaleString()}
                </span>
              )}
              {product.originalPrice && (
                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  ลด {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                </span>
              )}
            </div>
            <div className="text-sm text-gray-600">
              ค่าจัดส่งฟรีเมื่อซื้อครบ ฿500
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="mb-6">
            <div className="flex items-center space-x-4 mb-4">
              <span className="text-sm font-medium">จำนวน:</span>
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 hover:bg-gray-100"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                  }
                  className="w-16 text-center border-0 focus:outline-none"
                  min="1"
                  max={product.stock || 999}
                  aria-label="Quantity"
                />
                <button
                  onClick={() =>
                    setQuantity(Math.min(product.stock || 999, quantity + 1))
                  }
                  className="p-2 hover:bg-gray-100"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-sm text-gray-600">
                คงเหลือ {product.stock || 0} ชิ้น
              </span>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={async () => {
                  if (typeof window !== 'undefined') {
                    const token = localStorage.getItem('accessToken')
                    if (!token) {
                      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname)
                      return
                    }
                  }
                  try {
                    await addToCart.mutateAsync({ productId: product.id, quantity })
                    alert('เพิ่มสินค้าลงตะกร้าสำเร็จ')
                  } catch (error: any) {
                    alert(error?.response?.data?.message || 'ไม่สามารถเพิ่มสินค้าลงตะกร้าได้')
                  }
                }}
                disabled={addToCart.isPending}
                className="flex-1 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-colors disabled:opacity-50"
              >
                {addToCart.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>กำลังเพิ่ม...</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    <span>เพิ่มลงตะกร้า</span>
                  </>
                )}
              </button>
              <button className="flex-1 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold">
                ซื้อเลย
              </button>
            </div>

            <div className="flex space-x-4 mt-4">
              <button
                onClick={async () => {
                  if (typeof window !== 'undefined') {
                    const token = localStorage.getItem('accessToken')
                    if (!token) {
                      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname)
                      return
                    }
                  }
                  try {
                    await toggleFavorite.mutateAsync({ productId: product.id, isFavorite })
                  } catch (error: any) {
                    alert(error?.response?.data?.message || 'ไม่สามารถเพิ่มรายการโปรดได้')
                  }
                }}
                className={`flex items-center space-x-2 px-4 py-2 border rounded-lg ${
                  isFavorite
                    ? 'border-red-500 text-red-500'
                    : 'border-gray-300 hover:bg-gray-50'
                }`}
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart
                  className={`w-5 h-5 ${
                    isFavorite ? 'fill-red-500 text-red-500' : ''
                  }`}
                />
                <span>{isFavorite ? 'ลบออกจากรายการโปรด' : 'เพิ่มในรายการโปรด'}</span>
              </button>
              <button
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                aria-label="Share product"
              >
                <Share2 className="w-5 h-5" />
                <span>แชร์</span>
              </button>
            </div>
          </div>

          {/* Features */}
          <div className="border-t border-gray-200 pt-6 space-y-3">
            <div className="flex items-center space-x-3">
              <Truck className="w-5 h-5 text-green-500" />
              <span className="text-sm">จัดส่งฟรีทั่วประเทศ</span>
            </div>
            <div className="flex items-center space-x-3">
              <Shield className="w-5 h-5 text-blue-500" />
              <span className="text-sm">รับประกันสินค้า 1 ปี</span>
            </div>
            <div className="flex items-center space-x-3">
              <RotateCcw className="w-5 h-5 text-purple-500" />
              <span className="text-sm">คืนสินค้าได้ภายใน 7 วัน</span>
            </div>
            <div className="flex items-center space-x-3">
              <Check className="w-5 h-5 text-green-500" />
              <span className="text-sm">สินค้าของแท้ 100%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <div className="mb-12">
        <div className="border-b border-gray-200">
          <div className="flex space-x-8">
            {['รายละเอียด', 'คุณสมบัติ', 'รีวิว'].map((tab) => (
              <button
                key={tab}
                className="px-4 py-3 border-b-2 border-[var(--primary)] text-[var(--primary)] font-semibold"
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <div className="prose max-w-none">
            <p className="whitespace-pre-line text-gray-700">
              {product.description || 'ไม่มีรายละเอียดสินค้า'}
            </p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-6">สินค้าที่เกี่ยวข้อง</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard
                key={relatedProduct.id}
                id={relatedProduct.id}
                name={relatedProduct.name}
                price={relatedProduct.price}
                originalPrice={relatedProduct.originalPrice}
                image={relatedProduct.images?.[0] || relatedProduct.image || 'https://via.placeholder.com/400x400?text=No+Image'}
                rating={relatedProduct.rating}
                reviewCount={relatedProduct.reviewCount}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

