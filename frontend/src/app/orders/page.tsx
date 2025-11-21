'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  Package,
  Loader2,
  ChevronRight,
  Calendar,
  MapPin,
  Truck,
  X,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react'
import { useOrders, useCancelOrder, getOrderStatusLabel, getOrderStatusColor, OrderStatus } from '@/hooks/useOrders'
import { useAuthState } from '@/hooks/useAuthState'

export default function OrdersPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: isAuthLoading } = useAuthState()
  const { data: orders, isLoading, error } = useOrders()
  const cancelOrderMutation = useCancelOrder()
  const [selectedStatus, setSelectedStatus] = useState<string>('all')

  // Redirect if not authenticated
  if (!isAuthLoading && !isAuthenticated) {
    router.push('/login?redirect=' + encodeURIComponent('/orders'))
    return null
  }

  if (isLoading || isAuthLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
        <p className="ml-2 text-gray-600">กำลังโหลดรายการคำสั่งซื้อ...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <p className="text-red-500 mb-4">เกิดข้อผิดพลาดในการโหลดรายการคำสั่งซื้อ: {error.message}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
        >
          ลองใหม่
        </button>
      </div>
    )
  }

  const ordersList = orders || []

  // Filter orders by status
  const filteredOrders =
    selectedStatus === 'all'
      ? ordersList
      : ordersList.filter((order) => order.status === selectedStatus)

  const statusCounts = {
    all: ordersList.length,
    [OrderStatus.PENDING]: ordersList.filter((o) => o.status === OrderStatus.PENDING).length,
    [OrderStatus.CONFIRMED]: ordersList.filter((o) => o.status === OrderStatus.CONFIRMED).length,
    [OrderStatus.PROCESSING]: ordersList.filter((o) => o.status === OrderStatus.PROCESSING).length,
    [OrderStatus.SHIPPED]: ordersList.filter((o) => o.status === OrderStatus.SHIPPED).length,
    [OrderStatus.DELIVERED]: ordersList.filter((o) => o.status === OrderStatus.DELIVERED).length,
    [OrderStatus.CANCELLED]: ordersList.filter((o) => o.status === OrderStatus.CANCELLED).length,
  }

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('คุณต้องการยกเลิกคำสั่งซื้อนี้หรือไม่?')) return

    try {
      await cancelOrderMutation.mutateAsync(orderId)
      alert('ยกเลิกคำสั่งซื้อสำเร็จ')
    } catch (error: any) {
      console.error('Failed to cancel order:', error)
      alert(error?.response?.data?.message || 'ไม่สามารถยกเลิกคำสั่งซื้อได้')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <ol className="flex items-center space-x-2">
          <li>
            <Link href="/" className="hover:text-[var(--primary)]">
              หน้าแรก
            </Link>
          </li>
          <li>/</li>
          <li className="text-gray-900">คำสั่งซื้อ</li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <Package className="w-8 h-8 mr-3 text-[var(--primary)]" />
          คำสั่งซื้อของฉัน ({ordersList.length})
        </h1>
      </div>

      {/* Status Filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { value: 'all', label: 'ทั้งหมด' },
          { value: OrderStatus.PENDING, label: 'รอดำเนินการ' },
          { value: OrderStatus.CONFIRMED, label: 'ยืนยันแล้ว' },
          { value: OrderStatus.PROCESSING, label: 'กำลังจัดเตรียม' },
          { value: OrderStatus.SHIPPED, label: 'จัดส่งแล้ว' },
          { value: OrderStatus.DELIVERED, label: 'จัดส่งสำเร็จ' },
          { value: OrderStatus.CANCELLED, label: 'ยกเลิก' },
        ].map((status) => (
          <button
            key={status.value}
            onClick={() => setSelectedStatus(status.value)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedStatus === status.value
                ? 'bg-[var(--primary)] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {status.label} ({statusCounts[status.value as keyof typeof statusCounts] || 0})
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">ยังไม่มีคำสั่งซื้อ</h2>
          <p className="text-gray-600 mb-8">
            {selectedStatus === 'all'
              ? 'เริ่มช้อปปิ้งเพื่อสร้างคำสั่งซื้อแรกของคุณ'
              : 'ไม่พบคำสั่งซื้อในสถานะนี้'}
          </p>
          {selectedStatus === 'all' && (
            <Link
              href="/products"
              className="inline-block bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              เริ่มช้อปปิ้ง
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
            >
              {/* Order Header */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center space-x-4">
                    <div>
                      <div className="font-semibold text-gray-900">คำสั่งซื้อ #{order.orderNumber}</div>
                      <div className="text-sm text-gray-500 flex items-center mt-1">
                        <Calendar className="w-4 h-4 mr-1" />
                        {formatDate(order.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${getOrderStatusColor(
                        order.status,
                      )}`}
                    >
                      {getOrderStatusLabel(order.status)}
                    </span>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">ยอดรวม</div>
                      <div className="text-lg font-bold text-[var(--primary)]">
                        ฿{order.total.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="p-4">
                <div className="space-y-3">
                  {order.items.map((item) => {
                    const productImage =
                      item.product.images?.[0] ||
                      item.product.image ||
                      'https://via.placeholder.com/400x400?text=No+Image'
                    return (
                      <div key={item.id} className="flex items-center space-x-4">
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
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/products/${item.productId}`}
                            className="font-medium text-gray-900 hover:text-[var(--primary)] block truncate"
                          >
                            {item.product.name}
                          </Link>
                          <div className="text-sm text-gray-500 mt-1">
                            จำนวน: {item.quantity} x ฿{item.price.toLocaleString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-gray-900">
                            ฿{(item.price * item.quantity).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Order Summary */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>ยอดรวมสินค้า</span>
                    <span>฿{order.subtotal.toLocaleString()}</span>
                  </div>
                  {order.shippingFee > 0 && (
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>ค่าจัดส่ง</span>
                      <span>฿{order.shippingFee.toLocaleString()}</span>
                    </div>
                  )}
                  {order.discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600 mb-2">
                      <span>ส่วนลด</span>
                      <span>-฿{order.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold mt-2 pt-2 border-t border-gray-200">
                    <span>ยอดรวมทั้งสิ้น</span>
                    <span className="text-[var(--primary)]">฿{order.total.toLocaleString()}</span>
                  </div>
                </div>

                {/* Shipping Address */}
                {order.shippingAddress && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-start space-x-2 text-sm text-gray-600">
                      <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-medium text-gray-900">{order.shippingAddress.name}</div>
                        <div>{order.shippingAddress.phone}</div>
                        <div>
                          {order.shippingAddress.address} {order.shippingAddress.district}{' '}
                          {order.shippingAddress.province} {order.shippingAddress.postalCode}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tracking Number */}
                {order.trackingNumber && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-2 text-sm">
                      <Truck className="w-5 h-5 text-gray-500" />
                      <span className="text-gray-600">หมายเลขติดตาม:</span>
                      <span className="font-medium text-gray-900">{order.trackingNumber}</span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
                  <Link
                    href={`/orders/${order.id}`}
                    className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-medium flex items-center"
                  >
                    ดูรายละเอียด
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Link>
                  {order.status === OrderStatus.PENDING && (
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      disabled={cancelOrderMutation.isPending}
                      className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
                    >
                      <X className="w-4 h-4" />
                      <span>ยกเลิกคำสั่งซื้อ</span>
                    </button>
                  )}
                  {order.status === OrderStatus.DELIVERED && (
                    <button className="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-lg transition-colors flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>ให้คะแนนสินค้า</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

