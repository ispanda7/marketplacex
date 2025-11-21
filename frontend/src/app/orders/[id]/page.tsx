'use client'

import { use } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  Package,
  Loader2,
  ChevronLeft,
  Calendar,
  MapPin,
  Truck,
  X,
  CheckCircle,
  AlertCircle,
  Phone,
  Mail,
} from 'lucide-react'
import {
  useOrder,
  useCancelOrder,
  getOrderStatusLabel,
  getOrderStatusColor,
  OrderStatus,
} from '@/hooks/useOrders'
import { useAuthState } from '@/hooks/useAuthState'

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { isAuthenticated, isLoading: isAuthLoading } = useAuthState()
  const { data: order, isLoading, error } = useOrder(id)
  const cancelOrderMutation = useCancelOrder()

  // Redirect if not authenticated
  if (!isAuthLoading && !isAuthenticated) {
    router.push('/login?redirect=' + encodeURIComponent(`/orders/${id}`))
    return null
  }

  if (isLoading || isAuthLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
        <p className="ml-2 text-gray-600">กำลังโหลดรายละเอียดคำสั่งซื้อ...</p>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-20">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-red-500 mb-4">
            {error?.message || 'ไม่พบคำสั่งซื้อนี้'}
          </p>
          <Link
            href="/orders"
            className="inline-block px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
          >
            กลับไปยังรายการคำสั่งซื้อ
          </Link>
        </div>
      </div>
    )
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

  const handleCancelOrder = async () => {
    if (!confirm('คุณต้องการยกเลิกคำสั่งซื้อนี้หรือไม่?')) return

    try {
      await cancelOrderMutation.mutateAsync(order.id)
      alert('ยกเลิกคำสั่งซื้อสำเร็จ')
      router.push('/orders')
    } catch (error: any) {
      console.error('Failed to cancel order:', error)
      alert(error?.response?.data?.message || 'ไม่สามารถยกเลิกคำสั่งซื้อได้')
    }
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
          <li>
            <Link href="/orders" className="hover:text-[var(--primary)]">
              คำสั่งซื้อ
            </Link>
          </li>
          <li>/</li>
          <li className="text-gray-900">#{order.orderNumber}</li>
        </ol>
      </nav>

      {/* Back Button */}
      <Link
        href="/orders"
        className="inline-flex items-center text-[var(--primary)] hover:text-[var(--primary-hover)] mb-6"
      >
        <ChevronLeft className="w-5 h-5 mr-1" />
        กลับไปยังรายการคำสั่งซื้อ
      </Link>

      {/* Order Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              คำสั่งซื้อ #{order.orderNumber}
            </h1>
            <div className="text-sm text-gray-500 flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              {formatDate(order.createdAt)}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span
              className={`px-4 py-2 rounded-full text-sm font-medium ${getOrderStatusColor(
                order.status,
              )}`}
            >
              {getOrderStatusLabel(order.status)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          {/* Products */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold mb-4">รายการสินค้า</h2>
            <div className="space-y-4">
              {order.items.map((item) => {
                const productImage =
                  item.product.images?.[0] ||
                  item.product.image ||
                  'https://via.placeholder.com/400x400?text=No+Image'
                return (
                  <div key={item.id} className="flex items-center space-x-4 pb-4 border-b border-gray-200 last:border-0 last:pb-0">
                    <Link
                      href={`/products/${item.productId}`}
                      className="relative w-24 h-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden"
                    >
                      <Image
                        src={productImage}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.productId}`}
                        className="font-medium text-gray-900 hover:text-[var(--primary)] block"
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
          </div>

          {/* Shipping Address */}
          {order.shippingAddress && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                ที่อยู่จัดส่ง
              </h2>
              <div className="space-y-2 text-gray-700">
                <div className="font-medium text-gray-900">{order.shippingAddress.name}</div>
                <div className="flex items-center text-gray-600">
                  <Phone className="w-4 h-4 mr-2" />
                  {order.shippingAddress.phone}
                </div>
                <div className="text-gray-600">
                  {order.shippingAddress.address}
                  <br />
                  {order.shippingAddress.district} {order.shippingAddress.province}{' '}
                  {order.shippingAddress.postalCode}
                </div>
              </div>
            </div>
          )}

          {/* Tracking */}
          {order.trackingNumber && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center">
                <Truck className="w-5 h-5 mr-2" />
                หมายเลขติดตาม
              </h2>
              <div className="flex items-center space-x-2">
                <span className="text-gray-600">หมายเลข:</span>
                <span className="font-mono font-medium text-gray-900">{order.trackingNumber}</span>
              </div>
            </div>
          )}

          {/* Notes */}
          {order.notes && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold mb-4">หมายเหตุ</h2>
              <p className="text-gray-700">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-6">สรุปคำสั่งซื้อ</h2>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>ยอดรวมสินค้า</span>
                <span>฿{order.subtotal.toLocaleString()}</span>
              </div>
              {order.shippingFee > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>ค่าจัดส่ง</span>
                  <span>฿{order.shippingFee.toLocaleString()}</span>
                </div>
              )}
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>ส่วนลด</span>
                  <span>-฿{order.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between text-xl font-bold">
                  <span>ยอดรวมทั้งสิ้น</span>
                  <span className="text-[var(--primary)]">฿{order.total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              {order.status === OrderStatus.PENDING && (
                <button
                  onClick={handleCancelOrder}
                  disabled={cancelOrderMutation.isPending}
                  className="w-full px-4 py-3 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  <X className="w-5 h-5" />
                  <span>ยกเลิกคำสั่งซื้อ</span>
                </button>
              )}
              {order.status === OrderStatus.DELIVERED && (
                <button className="w-full px-4 py-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-lg transition-colors flex items-center justify-center space-x-2">
                  <CheckCircle className="w-5 h-5" />
                  <span>ให้คะแนนสินค้า</span>
                </button>
              )}
              {order.status === OrderStatus.SHIPPED && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <Truck className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div className="text-sm text-blue-800">
                      <div className="font-medium mb-1">สินค้ากำลังจัดส่ง</div>
                      <div>คุณสามารถติดตามสถานะการจัดส่งได้ที่นี่</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

