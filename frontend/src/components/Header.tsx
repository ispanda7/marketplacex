'use client'

import Link from 'next/link'
import { useState, FormEvent, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  Heart,
  Smartphone,
  Shirt,
  Home,
  Sparkles,
  Dumbbell,
  BookOpen,
  Gamepad2,
  UtensilsCrossed,
  ArrowRight,
} from 'lucide-react'
import { useFavorites } from '@/hooks/useFavorites'
import { useCart, CartItem } from '@/hooks/useCart'
import { useAuthState } from '@/hooks/useAuthState'
import { useLogout } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { isMinIOUrl } from '@/lib/image-utils'

export default function Header() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isCartPopupOpen, setIsCartPopupOpen] = useState(false)
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)
  const cartPopupTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const { isAuthenticated: isLoggedIn } = useAuthState()
  const logout = useLogout()
  const { data: profile } = useProfile()
  
  // Get favorites count
  const { data: favoritesData } = useFavorites()
  const favoritesCount = favoritesData?.total || 0
  
  // Get cart count
  const { data: cartData } = useCart()
  const cartCount = cartData?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0

  const handleCartMouseEnter = () => {
    // Clear any pending timeout
    if (cartPopupTimeoutRef.current) {
      clearTimeout(cartPopupTimeoutRef.current)
      cartPopupTimeoutRef.current = null
    }
    setIsCartPopupOpen(true)
  }

  const handleCartMouseLeave = () => {
    // Add delay before closing to allow mouse movement
    cartPopupTimeoutRef.current = setTimeout(() => {
      setIsCartPopupOpen(false)
    }, 300) // 300ms delay to allow mouse movement
  }

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (cartPopupTimeoutRef.current) {
        clearTimeout(cartPopupTimeoutRef.current)
      }
    }
  }, [])

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        {/* Top Bar */}
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold text-[var(--primary)]">
              MarketplaceX
            </div>
          </Link>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="flex-1 max-w-2xl mx-8 hidden md:block"
          >
            <div className="relative">
              <input
                type="text"
                placeholder="ค้นหาสินค้า..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 text-gray-400 hover:text-[var(--primary)] transition-colors"
                aria-label="ค้นหา"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </form>

          {/* Right Menu */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Mobile Search */}
            <button 
              className="md:hidden p-2 hover:bg-gray-100 rounded-full"
              onClick={() => {
                setIsMobileSearchOpen(!isMobileSearchOpen)
                setIsMenuOpen(false)
              }}
            >
              <Search className="w-5 h-5 md:w-6 md:h-6" />
            </button>

            {/* Favorites */}
            {isLoggedIn && (
              <Link
                href="/favorites"
                className="hidden sm:flex items-center space-x-1 p-2 hover:bg-gray-100 rounded-full relative"
              >
                <Heart className="w-5 h-5 md:w-6 md:h-6" />
                {favoritesCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[var(--primary)] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {favoritesCount > 99 ? '99+' : favoritesCount}
                  </span>
                )}
              </Link>
            )}

            {/* Cart with Popup */}
            <div
              className="relative hidden md:block"
              onMouseEnter={handleCartMouseEnter}
              onMouseLeave={handleCartMouseLeave}
            >
              <Link
                href="/cart"
                className="flex items-center space-x-1 p-2 hover:bg-gray-100 rounded-full relative"
              >
                <ShoppingCart className="w-5 h-5 md:w-6 md:h-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[var(--primary)] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </Link>
              
              {/* Cart Popup */}
              {isCartPopupOpen && (
                <div 
                  className="absolute right-0 top-full pt-2 w-80 bg-transparent z-50"
                  onMouseEnter={handleCartMouseEnter}
                  onMouseLeave={handleCartMouseLeave}
                >
                  <div className="bg-white rounded-lg shadow-xl border border-gray-200">
                {!isLoggedIn ? (
                  <div className="p-6 text-center">
                    <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-600 mb-4">กรุณาเข้าสู่ระบบเพื่อดูตะกร้าสินค้า</p>
                    <Link
                      href="/login"
                      className="inline-block px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors text-sm font-medium"
                    >
                      เข้าสู่ระบบ
                    </Link>
                  </div>
                ) : cartData && cartData.items && cartData.items.length > 0 ? (
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-lg">ตะกร้าสินค้า</h3>
                      <span className="text-sm text-gray-500">
                        {cartData.items.length} รายการ
                      </span>
                    </div>
                    
                    {/* Cart Items List */}
                    <div className="max-h-96 overflow-y-auto space-y-3 mb-4">
                      {cartData.items.slice(0, 5).map((item: CartItem) => {
                        const productImage =
                          item.product.images?.[0] ||
                          item.product.image ||
                          'https://via.placeholder.com/100x100?text=No+Image'
                        
                        return (
                          <div
                            key={item.id}
                            className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                          >
                            <Link
                              href={`/products/${item.productId}`}
                              className="relative w-16 h-16 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden"
                            >
                              <Image
                                src={productImage}
                                alt={item.product.name}
                                fill
                                className="object-cover"
                                sizes="64px"
                              />
                            </Link>
                            <div className="flex-1 min-w-0">
                              <Link
                                href={`/products/${item.productId}`}
                                className="block text-sm font-medium text-gray-900 hover:text-[var(--primary)] truncate"
                              >
                                {item.product.name}
                              </Link>
                              <div className="flex items-center justify-between mt-1">
                                <span className="text-xs text-gray-500">
                                  จำนวน: {item.quantity}
                                </span>
                                <span className="text-sm font-semibold text-[var(--primary)]">
                                  ฿{(item.price * item.quantity).toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}
                                </span>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                      {cartData.items.length > 5 && (
                        <p className="text-xs text-gray-500 text-center py-2">
                          และอีก {cartData.items.length - 5} รายการ...
                        </p>
                      )}
                    </div>
                    
                    {/* Cart Summary */}
                    <div className="border-t border-gray-200 pt-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">ยอดรวม</span>
                        <span className="text-lg font-bold text-[var(--primary)]">
                          ฿{cartData.total?.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          }) || '0.00'}
                        </span>
                      </div>
                      <Link
                        href="/cart"
                        className="block w-full text-center px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors font-medium"
                      >
                        ดูตะกร้าสินค้า
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-center">
                    <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-600 mb-4">ตะกร้าสินค้าว่างเปล่า</p>
                    <Link
                      href="/products"
                      className="inline-block px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors text-sm font-medium"
                    >
                      ไปช้อปปิ้ง
                    </Link>
                  </div>
                )}
                  </div>
                </div>
              )}
            </div>

            {/* Cart Link (Mobile) */}
            <Link
              href="/cart"
              className="md:hidden flex items-center space-x-1 p-2 hover:bg-gray-100 rounded-full relative"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[var(--primary)] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {isLoggedIn ? (
              <div className="relative group hidden md:block">
                <button className="flex items-center space-x-1 p-2 hover:bg-gray-100 rounded-full">
                  {profile?.avatar ? (
                    <div className="relative w-5 h-5 md:w-6 md:h-6 rounded-full overflow-hidden bg-gray-200">
                      <Image
                        src={profile.avatar}
                        alt={profile.firstName || 'User'}
                        fill
                        className="object-cover"
                        unoptimized={isMinIOUrl(profile.avatar)}
                        sizes="24px"
                      />
                    </div>
                  ) : (
                    <User className="w-5 h-5 md:w-6 md:h-6" />
                  )}
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <Link
                    href="/profile"
                    className="block px-4 py-2 hover:bg-gray-100 rounded-t-lg"
                  >
                    โปรไฟล์
                  </Link>
                  <Link
                    href="/orders"
                    className="block px-4 py-2 hover:bg-gray-100"
                  >
                    คำสั่งซื้อ
                  </Link>
                  <Link
                    href="/seller"
                    className="block px-4 py-2 hover:bg-gray-100"
                  >
                    ขายสินค้า
                  </Link>
                  <div className="border-t border-gray-200"></div>
                  <button
                    onClick={(e) => {
                      e.preventDefault()
                      if (confirm('คุณต้องการออกจากระบบหรือไม่?')) {
                        logout.mutate()
                      }
                    }}
                    disabled={logout.isPending}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 rounded-b-lg text-red-500 disabled:opacity-50"
                  >
                    {logout.isPending ? 'กำลังออกจากระบบ...' : 'ออกจากระบบ'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-2">
                <Link
                  href="/login"
                  className="px-4 py-2 text-[var(--primary)] hover:text-[var(--primary-hover)]"
                >
                  เข้าสู่ระบบ
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 bg-[var(--primary)] text-white rounded-md hover:bg-[var(--primary-hover)] transition-colors"
                >
                  สมัครสมาชิก
                </Link>
              </div>
            )}

            {/* Mobile Menu */}
            <button
              className="md:hidden p-2 hover:bg-gray-100 rounded-full"
              onClick={() => {
                setIsMenuOpen(!isMenuOpen)
                setIsMobileSearchOpen(false)
              }}
            >
              {isMenuOpen ? (
                <X className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <Menu className="w-5 h-5 md:w-6 md:h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {(isMobileSearchOpen || isMenuOpen) && (
          <div className="md:hidden pb-4">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="ค้นหาสินค้า..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 text-gray-400 hover:text-[var(--primary)] transition-colors"
                aria-label="ค้นหา"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Menu Dropdown */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-4 space-y-2">
              {isLoggedIn ? (
                <>
                  <Link
                    href="/profile"
                    className="block px-4 py-2 hover:bg-gray-100 rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    โปรไฟล์
                  </Link>
                  <Link
                    href="/orders"
                    className="block px-4 py-2 hover:bg-gray-100 rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    คำสั่งซื้อ
                  </Link>
                  <Link
                    href="/favorites"
                    className="block px-4 py-2 hover:bg-gray-100 rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    รายการโปรด {favoritesCount > 0 && `(${favoritesCount})`}
                  </Link>
                  <Link
                    href="/seller"
                    className="block px-4 py-2 hover:bg-gray-100 rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    ขายสินค้า
                  </Link>
                  <div className="border-t border-gray-200 my-2"></div>
                  <button
                    onClick={(e) => {
                      e.preventDefault()
                      setIsMenuOpen(false)
                      if (confirm('คุณต้องการออกจากระบบหรือไม่?')) {
                        logout.mutate()
                      }
                    }}
                    disabled={logout.isPending}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 rounded-lg text-red-500 disabled:opacity-50"
                  >
                    {logout.isPending ? 'กำลังออกจากระบบ...' : 'ออกจากระบบ'}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="block px-4 py-2 bg-[var(--primary)] text-white rounded-lg text-center hover:bg-[var(--primary-hover)] transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    เข้าสู่ระบบ
                  </Link>
                  <Link
                    href="/register"
                    className="block px-4 py-2 border border-[var(--primary)] text-[var(--primary)] rounded-lg text-center hover:bg-gray-50 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    สมัครสมาชิก
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Categories Bar */}
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex items-center space-x-6 overflow-x-auto py-3">
            <Link
              href="/products?category=electronics"
              className="flex items-center space-x-2 whitespace-nowrap text-sm hover:text-[var(--primary)] transition-colors px-3 py-1 rounded-lg hover:bg-gray-50"
            >
              <Smartphone className="w-4 h-4" />
              <span>อิเล็กทรอนิกส์</span>
            </Link>
            <Link
              href="/products?category=fashion"
              className="flex items-center space-x-2 whitespace-nowrap text-sm hover:text-[var(--primary)] transition-colors px-3 py-1 rounded-lg hover:bg-gray-50"
            >
              <Shirt className="w-4 h-4" />
              <span>แฟชั่น</span>
            </Link>
            <Link
              href="/products?category=home"
              className="flex items-center space-x-2 whitespace-nowrap text-sm hover:text-[var(--primary)] transition-colors px-3 py-1 rounded-lg hover:bg-gray-50"
            >
              <Home className="w-4 h-4" />
              <span>ของใช้ในบ้าน</span>
            </Link>
            <Link
              href="/products?category=beauty"
              className="flex items-center space-x-2 whitespace-nowrap text-sm hover:text-[var(--primary)] transition-colors px-3 py-1 rounded-lg hover:bg-gray-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>ความงาม</span>
            </Link>
            <Link
              href="/products?category=sports"
              className="flex items-center space-x-2 whitespace-nowrap text-sm hover:text-[var(--primary)] transition-colors px-3 py-1 rounded-lg hover:bg-gray-50"
            >
              <Dumbbell className="w-4 h-4" />
              <span>กีฬา</span>
            </Link>
            <Link
              href="/products?category=books"
              className="flex items-center space-x-2 whitespace-nowrap text-sm hover:text-[var(--primary)] transition-colors px-3 py-1 rounded-lg hover:bg-gray-50"
            >
              <BookOpen className="w-4 h-4" />
              <span>หนังสือ</span>
            </Link>
            <Link
              href="/products?category=toys"
              className="flex items-center space-x-2 whitespace-nowrap text-sm hover:text-[var(--primary)] transition-colors px-3 py-1 rounded-lg hover:bg-gray-50"
            >
              <Gamepad2 className="w-4 h-4" />
              <span>ของเล่น</span>
            </Link>
            <Link
              href="/products?category=food"
              className="flex items-center space-x-2 whitespace-nowrap text-sm hover:text-[var(--primary)] transition-colors px-3 py-1 rounded-lg hover:bg-gray-50"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>อาหาร</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}

