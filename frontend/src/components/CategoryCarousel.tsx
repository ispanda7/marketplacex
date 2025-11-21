'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useCategories } from '@/hooks/useCategories'
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState, useEffect } from 'react'

export default function CategoryCarousel() {
  const { data: categories, isLoading, error } = useCategories(true)
  const firstRowRef = useRef<HTMLDivElement>(null)
  const secondRowRef = useRef<HTMLDivElement>(null)
  const [firstRowCanScrollLeft, setFirstRowCanScrollLeft] = useState(false)
  const [firstRowCanScrollRight, setFirstRowCanScrollRight] = useState(true)
  const [secondRowCanScrollLeft, setSecondRowCanScrollLeft] = useState(false)
  const [secondRowCanScrollRight, setSecondRowCanScrollRight] = useState(true)

  const checkScrollability = (container: HTMLDivElement | null, setLeft: (val: boolean) => void, setRight: (val: boolean) => void) => {
    if (!container) return
    
    const { scrollLeft, scrollWidth, clientWidth } = container
    setLeft(scrollLeft > 0)
    setRight(scrollLeft < scrollWidth - clientWidth - 10)
  }

  useEffect(() => {
    const checkFirstRow = () => checkScrollability(firstRowRef.current, setFirstRowCanScrollLeft, setFirstRowCanScrollRight)
    const checkSecondRow = () => checkScrollability(secondRowRef.current, setSecondRowCanScrollLeft, setSecondRowCanScrollRight)

    checkFirstRow()
    checkSecondRow()

    const firstContainer = firstRowRef.current
    const secondContainer = secondRowRef.current

    if (firstContainer) {
      firstContainer.addEventListener('scroll', checkFirstRow)
      window.addEventListener('resize', checkFirstRow)
    }
    if (secondContainer) {
      secondContainer.addEventListener('scroll', checkSecondRow)
      window.addEventListener('resize', checkSecondRow)
    }

    return () => {
      if (firstContainer) {
        firstContainer.removeEventListener('scroll', checkFirstRow)
        window.removeEventListener('resize', checkFirstRow)
      }
      if (secondContainer) {
        secondContainer.removeEventListener('scroll', checkSecondRow)
        window.removeEventListener('resize', checkSecondRow)
      }
    }
  }, [categories])

  const scroll = (containerRef: React.RefObject<HTMLDivElement>, direction: 'left' | 'right') => {
    if (!containerRef.current) return
    
    const scrollAmount = 200
    const currentScroll = containerRef.current.scrollLeft
    const targetScroll = direction === 'left' 
      ? currentScroll - scrollAmount 
      : currentScroll + scrollAmount
    
    containerRef.current.scrollTo({
      left: targetScroll,
      behavior: 'smooth'
    })
  }

  if (isLoading) {
    return (
      <section className="bg-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">หมวดหมู่</h2>
          </div>
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    console.error('Error fetching categories:', error)
    return (
      <section className="bg-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">หมวดหมู่</h2>
          </div>
          <div className="text-center py-12 text-gray-500">
            <p>เกิดข้อผิดพลาดในการโหลดหมวดหมู่สินค้า</p>
            <p className="text-sm mt-2">{error instanceof Error ? error.message : 'Unknown error'}</p>
          </div>
        </div>
      </section>
    )
  }

  if (!categories || categories.length === 0) {
    return (
      <section className="bg-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">หมวดหมู่</h2>
          </div>
          <div className="text-center py-12 text-gray-500">
            ไม่พบหมวดหมู่สินค้า
          </div>
        </div>
      </section>
    )
  }

  // Split categories into 2 rows
  const midPoint = Math.ceil(categories.length / 2)
  const firstRow = categories.slice(0, midPoint)
  const secondRow = categories.slice(midPoint)

  return (
    <section className="bg-white py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-6">
          <h2 className="text-2xl font-bold">หมวดหมู่</h2>
        </div>

        {/* Two Rows of Scrollable Categories */}
        <div className="flex flex-col gap-3 md:gap-4">
          {/* First Row */}
          <div className="relative">
            {/* Left Scroll Button */}
            {firstRowCanScrollLeft && (
              <button
                onClick={() => scroll(firstRowRef, 'left')}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-50 transition-colors hidden md:flex items-center justify-center"
                aria-label="เลื่อนซ้าย"
              >
                <ChevronLeft className="w-6 h-6 text-gray-600" />
              </button>
            )}

            {/* Scrollable Categories - First Row */}
            <div
              ref={firstRowRef}
              className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-2 -mx-4 px-4"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}
            >
              {firstRow.map((category) => (
                <Link
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  className="text-center group flex-shrink-0"
                  style={{ minWidth: '80px', maxWidth: '80px' }}
                >
                  <div className="bg-white rounded-lg p-2 md:p-3 hover:shadow-md transition-shadow duration-200 w-full">
                    <div className="relative w-12 h-12 md:w-16 md:h-16 mx-auto mb-2 rounded-lg overflow-hidden bg-gray-100">
                      {category.image ? (
                        <Image
                          src={category.image}
                          alt={category.name}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-200"
                          sizes="64px"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.src = 'https://via.placeholder.com/64x64?text=Category'
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400 text-xs">
                          No Image
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-700 group-hover:text-[var(--primary)] transition-colors line-clamp-2">
                      {category.name}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Right Scroll Button */}
            {firstRowCanScrollRight && (
              <button
                onClick={() => scroll(firstRowRef, 'right')}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-50 transition-colors hidden md:flex items-center justify-center"
                aria-label="เลื่อนขวา"
              >
                <ChevronRight className="w-6 h-6 text-gray-600" />
              </button>
            )}
          </div>

          {/* Second Row */}
          {secondRow.length > 0 && (
            <div className="relative">
              {/* Left Scroll Button */}
              {secondRowCanScrollLeft && (
                <button
                  onClick={() => scroll(secondRowRef, 'left')}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-50 transition-colors hidden md:flex items-center justify-center"
                  aria-label="เลื่อนซ้าย"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-600" />
                </button>
              )}

              {/* Scrollable Categories - Second Row */}
              <div
                ref={secondRowRef}
                className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-2 -mx-4 px-4"
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                }}
              >
                {secondRow.map((category) => (
                  <Link
                    key={category.id}
                    href={`/products?category=${category.slug}`}
                    className="text-center group flex-shrink-0"
                    style={{ minWidth: '80px', maxWidth: '80px' }}
                  >
                    <div className="bg-white rounded-lg p-2 md:p-3 hover:shadow-md transition-shadow duration-200 w-full">
                      <div className="relative w-12 h-12 md:w-16 md:h-16 mx-auto mb-2 rounded-lg overflow-hidden bg-gray-100">
                        {category.image ? (
                          <Image
                            src={category.image}
                            alt={category.name}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-200"
                            sizes="64px"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.src = 'https://via.placeholder.com/64x64?text=Category'
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400 text-xs">
                            No Image
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-700 group-hover:text-[var(--primary)] transition-colors line-clamp-2">
                        {category.name}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Right Scroll Button */}
              {secondRowCanScrollRight && (
                <button
                  onClick={() => scroll(secondRowRef, 'right')}
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-50 transition-colors hidden md:flex items-center justify-center"
                  aria-label="เลื่อนขวา"
                >
                  <ChevronRight className="w-6 h-6 text-gray-600" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

