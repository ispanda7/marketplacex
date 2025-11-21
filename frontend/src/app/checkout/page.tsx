'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Loader2, MapPin, Phone, User, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useCart, CartItem } from '@/hooks/useCart'
import { useCreateOrder, CreateOrderDto } from '@/hooks/useOrders'
import { useAuthState } from '@/hooks/useAuthState'

interface ShippingAddress {
  name: string
  phone: string
  address: string
  district: string
  province: string
  postalCode: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuthState()
  const { data: cart, isLoading: cartLoading, error: cartError } = useCart()
  const createOrder = useCreateOrder()

  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    name: '',
    phone: '',
    address: '',
    district: '',
    province: '',
    postalCode: '',
  })

  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingAddress, string>>>({})

  // Redirect if not authenticated (wait for auth check to complete)
  useEffect(() => {
    if (!authLoading && !isAuthenticated && typeof window !== 'undefined') {
      router.push('/login?redirect=' + encodeURIComponent('/checkout'))
    }
  }, [isAuthenticated, authLoading, router])

  // Redirect if cart is empty
  useEffect(() => {
    if (cart && (!cart.items || cart.items.length === 0)) {
      router.push('/cart')
    }
  }, [cart, router])

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ShippingAddress, string>> = {}

    if (!shippingAddress.name.trim()) {
      newErrors.name = 'กรุณากรอกชื่อ-นามสกุล'
    }
    if (!shippingAddress.phone.trim()) {
      newErrors.phone = 'กรุณากรอกเบอร์โทรศัพท์'
    } else if (!/^[0-9]{9,10}$/.test(shippingAddress.phone.replace(/-/g, ''))) {
      newErrors.phone = 'เบอร์โทรศัพท์ไม่ถูกต้อง'
    }
    if (!shippingAddress.address.trim()) {
      newErrors.address = 'กรุณากรอกที่อยู่'
    }
    if (!shippingAddress.district.trim()) {
      newErrors.district = 'กรุณากรอกอำเภอ/เขต'
    }
    if (!shippingAddress.province.trim()) {
      newErrors.province = 'กรุณากรอกจังหวัด'
    }
    if (!shippingAddress.postalCode.trim()) {
      newErrors.postalCode = 'กรุณากรอกรหัสไปรษณีย์'
    } else if (!/^[0-9]{5}$/.test(shippingAddress.postalCode)) {
      newErrors.postalCode = 'รหัสไปรษณีย์ไม่ถูกต้อง (ต้องเป็นตัวเลข 5 หลัก)'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    if (!cart || !cart.items || cart.items.length === 0) {
      alert('ตะกร้าสินค้าว่างเปล่า')
      router.push('/cart')
      return
    }

    const subtotal = cart.total || 0
    const shippingFee = subtotal >= 500 ? 0 : 50
    const discount = 0

    const orderData: CreateOrderDto = {
      shippingAddress,
      shippingFee,
      discount,
      notes: notes.trim() || undefined,
    }

    try {
      const order = await createOrder.mutateAsync(orderData)
      router.push(`/orders/${order.id}`)
    } catch (error: any) {
      console.error('Failed to create order:', error)
      alert(error?.response?.data?.message || 'ไม่สามารถสร้างคำสั่งซื้อได้ กรุณาลองใหม่อีกครั้ง')
    }
  }

  const handleInputChange = (field: keyof ShippingAddress, value: string) => {
    setShippingAddress((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  // Show loading while checking authentication or loading cart
  if (authLoading || cartLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
        <p className="ml-2 text-gray-600">กำลังโหลดข้อมูล...</p>
      </div>
    )
  }

  // Don't render if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null
  }

  if (cartError) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <p className="text-red-500 mb-4">เกิดข้อผิดพลาดในการโหลดตะกร้า: {cartError.message}</p>
        <Link
          href="/cart"
          className="inline-block px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
        >
          กลับไปที่ตะกร้า
        </Link>
      </div>
    )
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-600 mb-4">ตะกร้าสินค้าว่างเปล่า</p>
        <Link
          href="/products"
          className="inline-block px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
        >
          ไปช้อปปิ้ง
        </Link>
      </div>
    )
  }

  const cartItems: CartItem[] = cart.items
  const subtotal = cart.total || 0
  const shipping = subtotal >= 500 ? 0 : 50
  const discount = 0
  const total = subtotal + shipping - discount

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/cart"
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-[var(--primary)] mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>กลับไปที่ตะกร้า</span>
        </Link>
        <h1 className="text-3xl font-bold">ยืนยันคำสั่งซื้อ</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Shipping Address & Order Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address Form */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold mb-6 flex items-center">
                <MapPin className="w-6 h-6 mr-2 text-[var(--primary)]" />
                ที่อยู่จัดส่ง
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ชื่อ-นามสกุล <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={shippingAddress.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.name
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-[var(--primary)]'
                      }`}
                      placeholder="กรุณากรอกชื่อ-นามสกุล"
                    />
                  </div>
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    เบอร์โทรศัพท์ <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="tel"
                      value={shippingAddress.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.phone
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-[var(--primary)]'
                      }`}
                      placeholder="0812345678"
                    />
                  </div>
                  {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ที่อยู่ <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={shippingAddress.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    rows={3}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.address
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-300 focus:ring-[var(--primary)]'
                    }`}
                    placeholder="เลขที่ บ้าน หมู่ที่ ถนน"
                  />
                  {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      อำเภอ/เขต <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={shippingAddress.district}
                      onChange={(e) => handleInputChange('district', e.target.value)}
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.district
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-[var(--primary)]'
                      }`}
                      placeholder="อำเภอ/เขต"
                    />
                    {errors.district && (
                      <p className="text-red-500 text-sm mt-1">{errors.district}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      จังหวัด <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={shippingAddress.province}
                      onChange={(e) => handleInputChange('province', e.target.value)}
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.province
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-[var(--primary)]'
                      }`}
                      placeholder="จังหวัด"
                    />
                    {errors.province && (
                      <p className="text-red-500 text-sm mt-1">{errors.province}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    รหัสไปรษณีย์ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={shippingAddress.postalCode}
                    onChange={(e) => handleInputChange('postalCode', e.target.value)}
                    maxLength={5}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.postalCode
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-300 focus:ring-[var(--primary)]'
                    }`}
                    placeholder="10110"
                  />
                  {errors.postalCode && (
                    <p className="text-red-500 text-sm mt-1">{errors.postalCode}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    หมายเหตุ (ถ้ามี)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                    placeholder="เช่น ระบุเวลาจัดส่ง หรือคำแนะนำอื่นๆ"
                  />
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold mb-6">สินค้าในคำสั่งซื้อ</h2>
              <div className="space-y-4">
                {cartItems.map((item) => {
                  const productImage =
                    item.product.images?.[0] ||
                    item.product.image ||
                    'https://via.placeholder.com/400x400?text=No+Image'

                  return (
                    <div key={item.id} className="flex space-x-4 pb-4 border-b border-gray-200 last:border-0">
                      <Link
                        href={`/products/${item.productId}`}
                        className="relative w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden"
                      >
                        <Image
                          src={productImage}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </Link>
                      <div className="flex-1">
                        <Link
                          href={`/products/${item.productId}`}
                          className="font-medium hover:text-[var(--primary)] mb-1 block"
                        >
                          {item.product.name}
                        </Link>
                        <div className="text-sm text-gray-600">
                          จำนวน: {item.quantity} ชิ้น
                        </div>
                        <div className="mt-2">
                          <span className="text-lg font-bold text-[var(--primary)]">
                            ฿{(item.price * item.quantity).toLocaleString()}
                          </span>
                          {item.product.originalPrice && item.product.originalPrice > item.price && (
                            <span className="text-sm text-gray-400 line-through ml-2">
                              ฿{(item.product.originalPrice * item.quantity).toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right Column - Order Summary */}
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
                      <span className="text-green-500 flex items-center">
                        <CheckCircle2 className="w-4 h-4 mr-1" />
                        ฟรี
                      </span>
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
                    <span className="text-[var(--primary)]">฿{total.toLocaleString()}</span>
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

              <button
                type="submit"
                disabled={createOrder.isPending}
                className="w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-center py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {createOrder.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>กำลังดำเนินการ...</span>
                  </>
                ) : (
                  <span>ยืนยันคำสั่งซื้อ</span>
                )}
              </button>

              <div className="mt-4 text-center text-sm text-gray-500">
                <p>🔒 การชำระเงินปลอดภัย 100%</p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

