'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  Package,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  Users,
  Star,
  Plus,
  Edit,
  Settings,
  BarChart3,
  FileText,
  ArrowRight,
  Loader2,
} from 'lucide-react'
import { useSeller } from '@/hooks/useSeller'
import { useOrders } from '@/hooks/useOrders'
import { useProducts } from '@/hooks/useProducts'
import { useAuthState } from '@/hooks/useAuthState'

export default function SellerDashboardPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuthState()
  const { data: seller, isLoading: sellerLoading, error: sellerError } = useSeller()
  const { data: ordersData } = useOrders()
  const { data: productsData } = useProducts({ status: 'active', limit: 10 })

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'analytics'>('overview')

  // Redirect to login if not authenticated
  if (!authLoading && !isAuthenticated) {
    router.push('/login')
    return null
  }

  // Show loading state
  if (authLoading || sellerLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
      </div>
    )
  }

  // Show error or create seller prompt
  if (sellerError || !seller) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">ยังไม่มีร้านค้า</h1>
            <p className="text-gray-600 mb-6">
              คุณยังไม่ได้สร้างร้านค้า กรุณาสร้างร้านค้าก่อนใช้งาน
            </p>
            <Link
              href="/seller/register"
              className="inline-flex items-center px-6 py-3 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              สร้างร้านค้า
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const orders = ordersData?.data || []
  const products = productsData?.data || []
  const totalRevenue = orders.reduce((sum, order) => {
    if (order.status === 'delivered' || order.status === 'completed') {
      return sum + parseFloat(order.total?.toString() || '0')
    }
    return sum
  }, 0)

  const pendingOrders = orders.filter((o) => o.status === 'pending').length
  const totalProducts = products.length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {seller.logo && (
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
                  <Image
                    src={seller.logo}
                    alt={seller.shopName}
                    width={64}
                    height={64}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold">{seller.shopName}</h1>
                <p className="text-gray-600 text-sm">
                  {seller.description || 'ไม่มีคำอธิบาย'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                href="/seller/settings"
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
              >
                <Settings className="w-4 h-4" />
                <span>ตั้งค่า</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">ยอดขายรวม</p>
                <p className="text-2xl font-bold text-[var(--primary)]">
                  ฿{totalRevenue.toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">คำสั่งซื้อที่รอ</p>
                <p className="text-2xl font-bold">{pendingOrders}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">สินค้าทั้งหมด</p>
                <p className="text-2xl font-bold">{totalProducts}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">คะแนนร้าน</p>
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <p className="text-2xl font-bold">
                    {typeof seller.rating === 'number' ? seller.rating.toFixed(1) : '0.0'}
                  </p>
                </div>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Star className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <div className="flex space-x-8 px-6">
              {[
                { id: 'overview', label: 'ภาพรวม', icon: BarChart3 },
                { id: 'products', label: 'สินค้า', icon: Package },
                { id: 'orders', label: 'คำสั่งซื้อ', icon: ShoppingBag },
                { id: 'analytics', label: 'วิเคราะห์', icon: TrendingUp },
              ].map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-[var(--primary)] text-[var(--primary)]'
                        : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">คำสั่งซื้อล่าสุด</h2>
                    <Link
                      href="/orders"
                      className="text-[var(--primary)] hover:underline flex items-center space-x-1"
                    >
                      <span>ดูทั้งหมด</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  {orders.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                      <p>ยังไม่มีคำสั่งซื้อ</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {orders.slice(0, 5).map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <div>
                            <p className="font-medium">{order.orderNumber}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(order.createdAt).toLocaleDateString('th-TH')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">฿{parseFloat(order.total?.toString() || '0').toLocaleString()}</p>
                            <span
                              className={`inline-block px-2 py-1 rounded text-xs ${
                                order.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : order.status === 'delivered'
                                  ? 'bg-green-100 text-green-800'
                                  : order.status === 'cancelled'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {order.status === 'pending'
                                ? 'รอดำเนินการ'
                                : order.status === 'delivered'
                                ? 'จัดส่งแล้ว'
                                : order.status === 'cancelled'
                                ? 'ยกเลิก'
                                : order.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">สินค้าล่าสุด</h2>
                    <Link
                      href="/products?sellerId=me"
                      className="text-[var(--primary)] hover:underline flex items-center space-x-1"
                    >
                      <span>ดูทั้งหมด</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  {products.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Package className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                      <p>ยังไม่มีสินค้า</p>
                      <Link
                        href="/products/create"
                        className="mt-4 inline-flex items-center px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        เพิ่มสินค้า
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      {products.slice(0, 5).map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.id}`}
                          className="group"
                        >
                          <div className="bg-gray-100 rounded-lg aspect-square mb-2 overflow-hidden">
                            <Image
                              src={product.image || '/placeholder.png'}
                              alt={product.name}
                              width={200}
                              height={200}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <p className="text-sm font-medium line-clamp-2">{product.name}</p>
                          <p className="text-sm text-[var(--primary)] font-semibold">
                            ฿{product.price.toLocaleString()}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Products Tab */}
            {activeTab === 'products' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">สินค้าของฉัน</h2>
                  <Link
                    href="/products/create"
                    className="inline-flex items-center px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    เพิ่มสินค้า
                  </Link>
                </div>
                {products.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Package className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <p>ยังไม่มีสินค้า</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.id}`}
                        className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                      >
                        <div className="aspect-video bg-gray-100 relative">
                          <Image
                            src={product.image || '/placeholder.png'}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="p-4">
                          <h3 className="font-medium mb-2 line-clamp-2">{product.name}</h3>
                          <p className="text-lg font-semibold text-[var(--primary)]">
                            ฿{product.price.toLocaleString()}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                              สต็อก: {product.stock || 0}
                            </span>
                            <span className="text-xs text-gray-500">
                              ขายแล้ว: {product.sales || 0}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">คำสั่งซื้อทั้งหมด</h2>
                </div>
                {orders.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <p>ยังไม่มีคำสั่งซื้อ</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <Link
                        key={order.id}
                        href={`/orders/${order.id}`}
                        className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{order.orderNumber}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(order.createdAt).toLocaleDateString('th-TH', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {order.items?.length || 0} รายการ
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-lg">
                              ฿{parseFloat(order.total?.toString() || '0').toLocaleString()}
                            </p>
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-xs font-medium mt-2 ${
                                order.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : order.status === 'delivered'
                                  ? 'bg-green-100 text-green-800'
                                  : order.status === 'cancelled'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {order.status === 'pending'
                                ? 'รอดำเนินการ'
                                : order.status === 'delivered'
                                ? 'จัดส่งแล้ว'
                                : order.status === 'cancelled'
                                ? 'ยกเลิก'
                                : order.status}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div className="text-center py-12 text-gray-500">
                <TrendingUp className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p>ฟีเจอร์วิเคราะห์จะเปิดให้ใช้งานเร็วๆ นี้</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

