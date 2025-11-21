'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Heart, Star, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { useToggleFavorite, useFavorites } from '@/hooks/useFavorites'
import { useAddToCart } from '@/hooks/useCart'

interface ProductCardProps {
  id: string
  name: string
  price: number
  originalPrice?: number
  image: string
  rating?: number
  reviewCount?: number
  discount?: number
  isNew?: boolean
  isHot?: boolean
}

export default function ProductCard({
  id,
  name,
  price,
  originalPrice,
  image,
  rating = 0,
  reviewCount = 0,
  discount,
  isNew,
  isHot,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false)
  const { data: favoritesData } = useFavorites()
  const toggleFavorite = useToggleFavorite()
  const addToCart = useAddToCart()
  
  // Check if product is in favorites
  const isFavorite = favoritesData?.data?.some((p) => p.id === id) || false
  const [isToggling, setIsToggling] = useState(false)
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const discountPercent = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : discount || 0

  // Fallback to placeholder if image fails to load
  const imageSrc = imageError || !image
    ? 'https://via.placeholder.com/400x400?text=No+Image'
    : image

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden card-hover group">
      <Link href={`/products/${id}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          <Image
            src={imageSrc}
            alt={name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            onError={() => setImageError(true)}
            unoptimized={imageError} // Disable optimization for placeholder
            loading="lazy"
          />
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-2">
            {isNew && (
              <span className="bg-green-500 text-white text-xs px-2 py-1 rounded">
                ใหม่
              </span>
            )}
            {isHot && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">
                HOT
              </span>
            )}
            {discountPercent > 0 && (
              <span className="bg-[var(--primary)] text-white text-xs px-2 py-1 rounded">
                -{discountPercent}%
              </span>
            )}
          </div>

          {/* Favorite Button */}
          <button
            onClick={async (e) => {
              e.preventDefault()
              e.stopPropagation()
              
              // Check if user is logged in
              if (typeof window !== 'undefined') {
                const token = localStorage.getItem('accessToken')
                if (!token) {
                  window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname)
                  return
                }
              }
              
              if (isToggling) return
              
              setIsToggling(true)
              try {
                await toggleFavorite.mutateAsync({ productId: id, isFavorite })
              } catch (error: any) {
                console.error('Failed to toggle favorite:', error)
                // Show user-friendly error message
                const errorMessage = error?.message || 'ไม่สามารถเพิ่มรายการโปรดได้'
                if (errorMessage.includes('not found') || errorMessage.includes('Invalid product ID')) {
                  alert('สินค้านี้ไม่มีในระบบหรือ ID ไม่ถูกต้อง กรุณาเลือกสินค้าจากรายการที่มีอยู่')
                } else if (errorMessage.includes('already in favorites')) {
                  // Silent success - already favorited
                } else {
                  alert(errorMessage)
                }
              } finally {
                setIsToggling(false)
              }
            }}
            disabled={isToggling}
            className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-red-50 transition-colors z-10 disabled:opacity-50"
          >
            <Heart
              className={`w-5 h-5 transition-all ${
                isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'
              } ${isToggling ? 'animate-pulse' : ''}`}
            />
          </button>

          {/* Quick Add to Cart (on hover) */}
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block">
            <button
              onClick={async (e) => {
                e.preventDefault()
                e.stopPropagation()
                
                // Check if user is logged in
                if (typeof window !== 'undefined') {
                  const token = localStorage.getItem('accessToken')
                  if (!token) {
                    window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname)
                    return
                  }
                }
                
                if (isAddingToCart) return
                
                setIsAddingToCart(true)
                try {
                  await addToCart.mutateAsync({ productId: id, quantity: 1 })
                  // Show success feedback (could use toast notification)
                } catch (error: any) {
                  console.error('Failed to add to cart:', error)
                  const errorMessage = error?.message || 'ไม่สามารถเพิ่มสินค้าลงตะกร้าได้'
                  if (errorMessage.includes('not found') || errorMessage.includes('Invalid product ID')) {
                    alert('สินค้านี้ไม่มีในระบบ กรุณาเลือกสินค้าจากรายการที่มีอยู่')
                  } else if (errorMessage.includes('Insufficient stock')) {
                    alert('สินค้าไม่เพียงพอ')
                  } else {
                    alert(errorMessage)
                  }
                } finally {
                  setIsAddingToCart(false)
                }
              }}
              disabled={isAddingToCart}
              className="w-full flex items-center justify-center space-x-2 py-2 bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded transition-colors disabled:opacity-50"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="text-sm font-medium">
                {isAddingToCart ? 'กำลังเพิ่ม...' : 'เพิ่มลงตะกร้า'}
              </span>
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-3 md:p-4">
          <h3 className="text-xs md:text-sm font-medium text-gray-900 line-clamp-2 mb-2 min-h-[2rem] md:min-h-[2.5rem]">
            {name}
          </h3>

          {/* Rating */}
          {(() => {
            const safeRating = typeof rating === 'number' ? rating : parseFloat(rating as any) || 0;
            return safeRating > 0 && (
              <div className="flex items-center space-x-1 mb-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(safeRating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-500">
                  ({reviewCount.toLocaleString()})
                </span>
              </div>
            );
          })()}

          {/* Price */}
          <div className="flex items-center space-x-2">
            <span className="text-base md:text-lg font-bold text-[var(--primary)]">
              ฿{price.toLocaleString()}
            </span>
            {originalPrice && originalPrice > price && (
              <span className="text-xs md:text-sm text-gray-400 line-through">
                ฿{originalPrice.toLocaleString()}
              </span>
            )}
          </div>

          {/* Seller Info (optional) */}
          <div className="mt-1 md:mt-2 text-xs text-gray-500 hidden md:block">
            <span>ขายแล้ว 1.2k+</span>
          </div>
        </div>
      </Link>
    </div>
  )
}

