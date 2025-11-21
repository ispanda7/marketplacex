'use client'

import Link from 'next/link'
import { ShoppingBag, ArrowRight } from 'lucide-react'
import { useOrders, getOrderStatusLabel, getOrderStatusColor } from '@/hooks/useOrders'

export default function ProfileOrders() {
  const { data: orders, isLoading } = useOrders()

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]"></div>
        </div>
      </div>
    )
  }

  const ordersList = Array.isArray(orders) ? orders : []

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center">
          <ShoppingBag className="w-6 h-6 mr-2 text-[var(--primary)]" />
          การซื้อของฉัน
        </h2>
        <Link
          href="/orders"
          className="text-[var(--primary)] hover:underline flex items-center space-x-1"
        >
          <span>ดูทั้งหมด</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {ordersList.length === 0 ? (
        <div className="text-center py-12">
          <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">ยังไม่มีคำสั่งซื้อ</p>
          <Link
            href="/products"
            className="inline-block mt-4 px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
          >
            ไปช้อปปิ้ง
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {ordersList.slice(0, 10).map((order: any) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block p-6 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold mb-1">{order.orderNumber}</p>
                  <p className="text-sm text-gray-600 mb-2">
                    {new Date(order.createdAt).toLocaleDateString('th-TH', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="text-sm text-gray-600">
                    {order.items?.length || 0} รายการ
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-lg mb-2">
                    ฿{parseFloat(order.total?.toString() || '0').toLocaleString()}
                  </p>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getOrderStatusColor(
                      order.status
                    )}`}
                  >
                    {getOrderStatusLabel(order.status)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

