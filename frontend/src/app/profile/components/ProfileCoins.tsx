'use client'

import { useState } from 'react'
import { Coins, TrendingUp, Gift, History, ShoppingBag } from 'lucide-react'

interface CoinTransaction {
  id: string
  type: 'earned' | 'spent' | 'expired'
  amount: number
  description: string
  date: string
}

export default function ProfileCoins() {
  const [balance, setBalance] = useState(0)
  const [transactions, setTransactions] = useState<CoinTransaction[]>([])

  const totalEarned = transactions
    .filter((t) => t.type === 'earned')
    .reduce((sum, t) => sum + t.amount, 0)
  const totalSpent = transactions
    .filter((t) => t.type === 'spent')
    .reduce((sum, t) => sum + t.amount, 0)

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center">
        <Coins className="w-6 h-6 mr-2 text-[var(--primary)]" />
        Shopee Coins ของฉัน
      </h2>

      {/* Balance Card */}
      <div className="mb-8 p-6 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] rounded-lg text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90 mb-2">ยอดคงเหลือ</p>
            <p className="text-4xl font-bold flex items-center">
              <Coins className="w-8 h-8 mr-2" />
              {balance.toLocaleString()}
            </p>
            <p className="text-sm opacity-90 mt-2">Coins</p>
          </div>
          <div className="text-right">
            <div className="mb-4">
              <p className="text-sm opacity-90">ได้รับทั้งหมด</p>
              <p className="text-xl font-semibold">+{totalEarned.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm opacity-90">ใช้ไปแล้ว</p>
              <p className="text-xl font-semibold">-{totalSpent.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* How to Earn */}
      <div className="mb-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold mb-4 flex items-center">
          <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
          วิธีรับ Coins
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white rounded-lg">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
              <ShoppingBag className="w-6 h-6 text-green-600" />
            </div>
            <h4 className="font-semibold mb-1">ซื้อสินค้า</h4>
            <p className="text-sm text-gray-600">รับ 1% ของยอดซื้อ</p>
          </div>
          <div className="p-4 bg-white rounded-lg">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-3">
              <Gift className="w-6 h-6 text-yellow-600" />
            </div>
            <h4 className="font-semibold mb-1">โปรโมชั่น</h4>
            <p className="text-sm text-gray-600">รับ Coins จากกิจกรรมพิเศษ</p>
          </div>
          <div className="p-4 bg-white rounded-lg">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
              <History className="w-6 h-6 text-purple-600" />
            </div>
            <h4 className="font-semibold mb-1">รีวิวสินค้า</h4>
            <p className="text-sm text-gray-600">รับ Coins เมื่อรีวิวสินค้า</p>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div>
        <h3 className="font-semibold mb-4 flex items-center">
          <History className="w-5 h-5 mr-2" />
          ประวัติการทำธุรกรรม
        </h3>
        {transactions.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <History className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">ยังไม่มีประวัติการทำธุรกรรม</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="p-4 border border-gray-200 rounded-lg flex items-center justify-between"
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      transaction.type === 'earned'
                        ? 'bg-green-100'
                        : transaction.type === 'spent'
                        ? 'bg-red-100'
                        : 'bg-gray-100'
                    }`}
                  >
                    <Coins
                      className={`w-5 h-5 ${
                        transaction.type === 'earned'
                          ? 'text-green-600'
                          : transaction.type === 'spent'
                          ? 'text-red-600'
                          : 'text-gray-600'
                      }`}
                    />
                  </div>
                  <div>
                    <p className="font-medium">{transaction.description}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(transaction.date).toLocaleString('th-TH')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`font-semibold ${
                      transaction.type === 'earned'
                        ? 'text-green-600'
                        : transaction.type === 'spent'
                        ? 'text-red-600'
                        : 'text-gray-600'
                    }`}
                  >
                    {transaction.type === 'earned' ? '+' : '-'}
                    {transaction.amount.toLocaleString()} Coins
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

