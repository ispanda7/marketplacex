'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { ChevronRight, Zap, TrendingUp, Star } from 'lucide-react'
import ProductCard from '@/components/ProductCard'
import CategoryCarousel from '@/components/CategoryCarousel'
import { useProducts } from '@/hooks/useProducts'

const banners = [
  {
    id: 1,
    title: 'โปรโมชั่นพิเศษ',
    subtitle: 'ลดสูงสุด 50%',
    image: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1200',
    link: '/products?category=electronics',
  },
  {
    id: 2,
    title: 'สินค้าใหม่',
    subtitle: 'อัพเดททุกวัน',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200',
    link: '/products?sort=newest',
  },
  {
    id: 3,
    title: 'แฟชั่นสุดฮิต',
    subtitle: 'คอลเลกชั่นใหม่',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200',
    link: '/products?category=fashion',
  },
]

export default function HomePageClient() {
  const [currentBanner, setCurrentBanner] = useState(0)

  // Fetch products from API
  const { data: flashSaleData, isLoading: isLoadingFlash } = useProducts({ limit: 6, sortBy: 'popular' })
  const { data: featuredData, isLoading: isLoadingFeatured } = useProducts({ limit: 6, sortBy: 'rating' })
  const { data: newArrivalsData, isLoading: isLoadingNew } = useProducts({ limit: 6, sortBy: 'newest' })

  const flashSaleProducts = flashSaleData?.data || []
  const featuredProducts = featuredData?.data || []
  const newArrivalsProducts = newArrivalsData?.data || []

  // Auto-rotate banners
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-gray-50">
      {/* Hero Banner Carousel */}
      <section className="relative h-[250px] sm:h-[300px] md:h-[400px] lg:h-[500px] overflow-hidden">
        <div className="relative w-full h-full">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-500 ${
                index === currentBanner ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Image
                src={banner.image}
                alt={banner.title}
                fill
                sizes="100vw"
                className="object-cover"
                priority={index === 0}
              />
              <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                <div className="text-center text-white px-4">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-bold mb-2 md:mb-4">{banner.title}</h2>
                  <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-4 md:mb-8">{banner.subtitle}</p>
                  <Link
                    href={banner.link}
                    className="inline-block bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white px-4 py-2 md:px-8 md:py-3 rounded-lg font-semibold text-sm md:text-lg transition-colors"
                  >
                    ดูสินค้า
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* Banner Indicators */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentBanner(index)}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentBanner ? 'bg-white' : 'bg-white bg-opacity-50'
              }`}
              aria-label={`Go to banner ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Category Carousel */}
      <CategoryCarousel />

      {/* Flash Sale */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center space-x-2 md:space-x-3">
            <Zap className="w-6 h-6 md:w-8 md:h-8 text-[var(--primary)]" />
            <h2 className="text-lg md:text-2xl font-bold">แฟลชเซลล์</h2>
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">HOT</span>
          </div>
          <Link
            href="/products?sort=flash-sale"
            className="flex items-center text-[var(--primary)] hover:text-[var(--primary-hover)] text-sm md:text-base"
          >
            ดูทั้งหมด
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5 ml-1" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {isLoadingFlash ? (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500">กำลังโหลด...</p>
            </div>
          ) : flashSaleProducts.length > 0 ? (
            flashSaleProducts.map((product) => (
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
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-gray-500">
              ไม่พบสินค้า
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center space-x-2 md:space-x-3">
            <Star className="w-6 h-6 md:w-8 md:h-8 text-[var(--primary)] fill-[var(--primary)]" />
            <h2 className="text-lg md:text-2xl font-bold">สินค้าแนะนำ</h2>
          </div>
          <Link
            href="/products?sort=featured"
            className="flex items-center text-[var(--primary)] hover:text-[var(--primary-hover)] text-sm md:text-base"
          >
            ดูทั้งหมด
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5 ml-1" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {featuredProducts.map((product) => (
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
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center space-x-2 md:space-x-3">
            <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-[var(--primary)]" />
            <h2 className="text-lg md:text-2xl font-bold">สินค้าใหม่</h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="flex items-center text-[var(--primary)] hover:text-[var(--primary-hover)] text-sm md:text-base"
          >
            ดูทั้งหมด
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5 ml-1" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {newArrivalsProducts.map((product) => (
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
      </section>

      {/* Category Grid */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">หมวดหมู่สินค้า</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'อิเล็กทรอนิกส์', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400', link: '/products?category=electronics' },
            { name: 'แฟชั่น', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400', link: '/products?category=fashion' },
            { name: 'ของใช้ในบ้าน', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400', link: '/products?category=home' },
            { name: 'ความงาม', image: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=400', link: '/products?category=beauty' },
          ].map((category, index) => (
            <Link
              key={index}
              href={category.link}
              className="relative h-48 rounded-lg overflow-hidden group"
            >
              <Image
                src={category.image}
                alt={category.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                <h3 className="text-white text-xl font-semibold">{category.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

