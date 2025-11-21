'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react'
import ProductCard from '@/components/ProductCard'
import { useCart, useUpdateCartItem, useRemoveCartItem, CartItem } from '@/hooks/useCart'
import { useProducts } from '@/hooks/useProducts'

export default function CartPage() {
  const router = useRouter()
  const { data: cart, isLoading, error } = useCart()
  const updateCartItem = useUpdateCartItem()
  const removeCartItem = useRemoveCartItem()
  const [isUpdating, setIsUpdating] = useState<string | null>(null)
  const { data: relatedProductsData } = useProducts({ limit: 6, sortBy: 'popular' })
  const relatedProducts = relatedProductsData?.data || []

  // Check if user is logged in
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken')
      if (!token) {
        router.push('/login?redirect=' + encodeURIComponent('/cart'))
      }
    }
  }, [router])

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return
    
    setIsUpdating(itemId)
    try {
      await updateCartItem.mutateAsync({ itemId, quantity: newQuantity })
    } catch (error: any) {
      console.error('Failed to update quantity:', error)
      alert(error?.response?.data?.message || 'ไม่สามารถอัปเดตจำนวนได้')
    } finally {
      setIsUpdating(null)
    }
  }

  const handleRemoveItem = async (itemId: string) => {
    if (!confirm('คุณต้องการลบสินค้านี้ออกจากตะกร้าหรือไม่?')) return
    
    try {
      await removeCartItem.mutateAsync(itemId)
    } catch (error: any) {
      console.error('Failed to remove item:', error)
      alert(error?.response?.data?.message || 'ไม่สามารถลบสินค้าได้')
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
        <p className="ml-2 text-gray-600">กำลังโหลดตะกร้าสินค้า...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 mb-4">เกิดข้อผิดพลาดในการโหลดตะกร้า: {error.message}</p>
        <button onClick={() => window.location.reload()} className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]">ลองใหม่</button>
      </div>
    )
  }

  const cartItems: CartItem[] = cart?.items || []
  const subtotal = cart?.total || 0
  const shipping = subtotal >= 500 ? 0 : 50
  const discount = 0
  const total = subtotal + shipping - discount

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center">
          <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">ตะกร้าของคุณว่างเปล่า</h2>
          <p className="text-gray-600 mb-8">
            เริ่มช้อปปิ้งเพื่อเพิ่มสินค้าลงในตะกร้า
          </p>
          <Link
            href="/products"
            className="inline-block bg-[var(--primary)] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[var(--primary-hover)] transition-colors"
          >
            ไปช้อปปิ้ง
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 md:py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-4 md:mb-8">ตะกร้าสินค้า</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold">สินค้าในตะกร้า ({cartItems.length})</h2>
            </div>

            <div className="divide-y divide-gray-200">
              {cartItems.map((item) => {
                const productImage = item.product.images?.[0] || item.product.image || 'https://via.placeholder.com/400x400?text=No+Image'
                const isItemUpdating = isUpdating === item.id
                
                return (
                    <div key={item.id} className="p-3 md:p-4">
                    <div className="flex space-x-3 md:space-x-4">
                      {/* Product Image */}
                      <Link
                        href={`/products/${item.productId}`}
                        className="relative w-20 h-20 md:w-24 md:h-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden"
                      >
                        <Image
                          src={productImage}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="96px"
                        />
                      </Link>

                      {/* Product Info */}
                      <div className="flex-1">
                        <Link
                          href={`/products/${item.productId}`}
                          className="font-medium hover:text-[var(--primary)] mb-2 block"
                        >
                          {item.product.name}
                        </Link>

                        <div className="flex items-center space-x-4 mb-4">
                          <div className="flex items-center space-x-2">
                            <span className="text-lg font-bold text-[var(--primary)]">
                              ฿{item.price.toLocaleString()}
                            </span>
                            {item.product.originalPrice && item.product.originalPrice > item.price && (
                              <span className="text-sm text-gray-400 line-through">
                                ฿{item.product.originalPrice.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center border border-gray-300 rounded-lg">
                            <button
                              onClick={() =>
                                handleUpdateQuantity(item.id, item.quantity - 1)
                              }
                              disabled={isItemUpdating || item.quantity <= 1}
                              className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            {isItemUpdating ? (
                              <div className="w-16 text-center py-2">
                                <Loader2 className="w-4 h-4 animate-spin mx-auto text-gray-400" />
                              </div>
                            ) : (
                              <input
                                type="number"
                                value={item.quantity}
                                onChange={(e) =>
                                  handleUpdateQuantity(
                                    item.id,
                                    parseInt(e.target.value) || 1
                                  )
                                }
                                className="w-16 text-center border-0 focus:outline-none"
                                min="1"
                                max={item.product.stock}
                              />
                            )}
                            <button
                              onClick={() =>
                                handleUpdateQuantity(item.id, item.quantity + 1)
                              }
                              disabled={isItemUpdating || item.quantity >= item.product.stock}
                              className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center space-x-4">
                            <div className="text-right">
                              <div className="text-sm text-gray-500">รวม</div>
                              <div className="text-lg font-bold">
                                ฿{(item.price * item.quantity).toLocaleString()}
                              </div>
                            </div>
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              disabled={isItemUpdating}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Continue Shopping */}
          <div className="mt-4">
            <Link
              href="/products"
              className="inline-flex items-center space-x-2 text-[var(--primary)] hover:text-[var(--primary-hover)]"
            >
              <ArrowRight className="w-5 h-5 rotate-180" />
              <span>ช้อปปิ้งต่อ</span>
            </Link>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-6">สรุปคำสั่งซื้อ</h2>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>ยอดรวมสินค้า</span>
                <span>฿{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>ค่าจัดส่ง</span>
                <span>
                  {shipping === 0 ? (
                    <span className="text-green-500">ฟรี</span>
                  ) : (
                    `฿${shipping.toLocaleString()}`
                  )}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-500">
                  <span>ส่วนลด</span>
                  <span>-฿{discount.toLocaleString()}</span>
                </div>
              )}
              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between text-xl font-bold">
                  <span>ยอดรวมทั้งสิ้น</span>
                  <span className="text-[var(--primary)]">
                    ฿{total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {subtotal < 500 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
                <p className="text-sm text-yellow-800">
                  ซื้อเพิ่มอีก ฿{(500 - subtotal).toLocaleString()} เพื่อรับการจัดส่งฟรี!
                </p>
              </div>
            )}

            <Link
              href="/checkout"
              className="block w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-center py-3 rounded-lg font-semibold transition-colors mb-4"
            >
              ดำเนินการสั่งซื้อ
            </Link>

            <button className="w-full border border-[var(--primary)] text-[var(--primary)] py-3 rounded-lg font-semibold hover:bg-[var(--bg-light)] transition-colors">
              บันทึกไว้ชำระภายหลัง
            </button>
          </div>

          {/* Security Badge */}
          <div className="mt-4 text-center text-sm text-gray-500">
            <p>🔒 การชำระเงินปลอดภัย 100%</p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">สินค้าที่คุณอาจสนใจ</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {relatedProducts.map((product) => (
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
        </div>
      )}
    </div>
  )
}

