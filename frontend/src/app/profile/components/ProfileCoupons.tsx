'use client'

import { Gift, Copy, Check } from 'lucide-react'
import { useState } from 'react'

interface Coupon {
  id: string
  code: string
  title: string
  description: string
  discount: number
  discountType: 'percentage' | 'fixed'
  minPurchase?: number
  validUntil: string
  isUsed: boolean
}

export default function ProfileCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const activeCoupons = coupons.filter((c) => !c.isUsed && new Date(c.validUntil) > new Date())
  const usedCoupons = coupons.filter((c) => c.isUsed)
  const expiredCoupons = coupons.filter(
    (c) => !c.isUsed && new Date(c.validUntil) <= new Date()
  )

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center">
        <Gift className="w-6 h-6 mr-2 text-[var(--primary)]" />
        โค้ดส่วนลดของฉัน
      </h2>

      {coupons.length === 0 ? (
        <div className="text-center py-12">
          <Gift className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">ยังไม่มีโค้ดส่วนลด</p>
          <p className="text-sm text-gray-500">โค้ดส่วนลดที่คุณได้รับจะแสดงที่นี่</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Coupons */}
          {activeCoupons.length > 0 && (
            <div>
              <h3 className="font-semibold mb-4 text-green-600">ใช้งานได้ ({activeCoupons.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeCoupons.map((coupon) => (
                  <div
                    key={coupon.id}
                    className="p-6 border-2 border-green-500 rounded-lg bg-green-50"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-bold text-lg mb-1">{coupon.title}</h4>
                        <p className="text-sm text-gray-600">{coupon.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">
                          {coupon.discountType === 'percentage'
                            ? `${coupon.discount}%`
                            : `฿${coupon.discount}`}
                        </p>
                        {coupon.minPurchase && (
                          <p className="text-xs text-gray-500">
                            ซื้อขั้นต่ำ ฿{coupon.minPurchase.toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-green-200">
                      <div>
                        <p className="text-xs text-gray-600">โค้ด:</p>
                        <p className="font-mono font-semibold">{coupon.code}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          หมดอายุ: {new Date(coupon.validUntil).toLocaleDateString('th-TH')}
                        </p>
                      </div>
                      <button
                        onClick={() => copyCode(coupon.code)}
                        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        {copiedCode === coupon.code ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>คัดลอกแล้ว</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>คัดลอก</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Used Coupons */}
          {usedCoupons.length > 0 && (
            <div>
              <h3 className="font-semibold mb-4 text-gray-500">ใช้งานแล้ว ({usedCoupons.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {usedCoupons.map((coupon) => (
                  <div
                    key={coupon.id}
                    className="p-6 border border-gray-300 rounded-lg bg-gray-50 opacity-60"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold mb-1">{coupon.title}</h4>
                        <p className="text-sm text-gray-600">{coupon.description}</p>
                        <p className="font-mono text-sm mt-2">{coupon.code}</p>
                      </div>
                      <span className="px-3 py-1 bg-gray-200 text-gray-600 text-xs rounded">
                        ใช้งานแล้ว
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Expired Coupons */}
          {expiredCoupons.length > 0 && (
            <div>
              <h3 className="font-semibold mb-4 text-red-500">หมดอายุ ({expiredCoupons.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {expiredCoupons.map((coupon) => (
                  <div
                    key={coupon.id}
                    className="p-6 border border-gray-300 rounded-lg bg-gray-50 opacity-60"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold mb-1">{coupon.title}</h4>
                        <p className="text-sm text-gray-600">{coupon.description}</p>
                        <p className="font-mono text-sm mt-2">{coupon.code}</p>
                      </div>
                      <span className="px-3 py-1 bg-red-100 text-red-600 text-xs rounded">
                        หมดอายุ
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

