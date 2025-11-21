'use client'

import { History, ShoppingBag, Star, Heart } from 'lucide-react'
import Link from 'next/link'

export default function ProfileHistory() {
  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center">
        <History className="w-6 h-6 mr-2 text-[var(--primary)]" />
        ประวัติการใช้งาน
      </h2>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/orders"
            className="p-6 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <ShoppingBag className="w-8 h-8 text-[var(--primary)] mb-3" />
            <h3 className="font-semibold mb-1">คำสั่งซื้อ</h3>
            <p className="text-sm text-gray-600">ดูประวัติการสั่งซื้อทั้งหมด</p>
          </Link>

          <Link
            href="/favorites"
            className="p-6 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <Heart className="w-8 h-8 text-red-500 mb-3" />
            <h3 className="font-semibold mb-1">สินค้าที่ชอบ</h3>
            <p className="text-sm text-gray-600">ดูสินค้าที่คุณชื่นชอบ</p>
          </Link>

          <Link
            href="/reviews"
            className="p-6 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <Star className="w-8 h-8 text-yellow-500 mb-3" />
            <h3 className="font-semibold mb-1">รีวิวของฉัน</h3>
            <p className="text-sm text-gray-600">ดูรีวิวที่คุณเขียน</p>
          </Link>

          <div className="p-6 bg-gray-50 rounded-lg border border-gray-200">
            <History className="w-8 h-8 text-gray-400 mb-3" />
            <h3 className="font-semibold mb-1">ประวัติการดู</h3>
            <p className="text-sm text-gray-600">สินค้าที่คุณดูล่าสุด</p>
          </div>
        </div>

        <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            💡 <strong>เคล็ดลับ:</strong> คุณสามารถดูประวัติการใช้งานทั้งหมดได้จากเมนูต่างๆ
          </p>
        </div>
      </div>
    </div>
  )
}

