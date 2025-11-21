'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  User,
  History,
  CreditCard,
  MapPin,
  Lock,
  Shield,
  Bell,
  ShoppingBag,
  Gift,
  Coins,
  Loader2,
} from 'lucide-react'
import { useAuthState } from '@/hooks/useAuthState'
import ProfileAccount from './components/ProfileAccount'
import ProfileHistory from './components/ProfileHistory'
import ProfileBankCards from './components/ProfileBankCards'
import ProfileAddresses from './components/ProfileAddresses'
import ProfileChangePassword from './components/ProfileChangePassword'
import ProfilePrivacy from './components/ProfilePrivacy'
import ProfileNotifications from './components/ProfileNotifications'
import ProfileOrders from './components/ProfileOrders'
import ProfileNotificationsList from './components/ProfileNotificationsList'
import ProfileCoupons from './components/ProfileCoupons'
import ProfileCoins from './components/ProfileCoins'

type MenuItem = {
  id: string
  label: string
  icon: any
  category?: string
}

const menuItems: MenuItem[] = [
  // บัญชีของฉัน
  { id: 'account', label: 'ประวัติ', icon: User, category: 'account' },
  { id: 'history', label: 'ประวัติ', icon: History, category: 'account' },
  { id: 'bank-cards', label: 'บัญชีธนาคาร&บัตร', icon: CreditCard, category: 'account' },
  { id: 'addresses', label: 'ที่อยู่', icon: MapPin, category: 'account' },
  { id: 'password', label: 'เปลี่ยนรหัสผ่าน', icon: Lock, category: 'account' },
  { id: 'privacy', label: 'การตั้งค่าความเป็นส่วนตัว', icon: Shield, category: 'account' },
  { id: 'notification-settings', label: 'ตั้งค่าการแจ้งเตือน', icon: Bell, category: 'account' },
  // การซื้อของฉัน
  { id: 'orders', label: 'การซื้อของฉัน', icon: ShoppingBag },
  // การแจ้งเตือน
  { id: 'notifications', label: 'การแจ้งเตือน', icon: Bell },
  // โค้ดส่วนลดของฉัน
  { id: 'coupons', label: 'โค้ดส่วนลดของฉัน', icon: Gift },
  // Shopee Coins ของฉัน
  { id: 'coins', label: 'Shopee Coins ของฉัน', icon: Coins },
]

export default function ProfilePage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuthState()
  const [activeMenu, setActiveMenu] = useState('account')

  // Redirect if not authenticated
  if (!authLoading && !isAuthenticated) {
    router.push('/login?redirect=' + encodeURIComponent('/profile'))
    return null
  }

  if (authLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
      </div>
    )
  }

  const activeItem = menuItems.find((item) => item.id === activeMenu) || menuItems[0]
  const accountItems = menuItems.filter((item) => item.category === 'account')
  const otherItems = menuItems.filter((item) => !item.category)

  const renderContent = () => {
    switch (activeMenu) {
      case 'account':
        return <ProfileAccount />
      case 'history':
        return <ProfileHistory />
      case 'bank-cards':
        return <ProfileBankCards />
      case 'addresses':
        return <ProfileAddresses />
      case 'password':
        return <ProfileChangePassword />
      case 'privacy':
        return <ProfilePrivacy />
      case 'notification-settings':
        return <ProfileNotifications />
      case 'orders':
        return <ProfileOrders />
      case 'notifications':
        return <ProfileNotificationsList />
      case 'coupons':
        return <ProfileCoupons />
      case 'coins':
        return <ProfileCoins />
      default:
        return <ProfileAccount />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-4 md:py-8">
        <h1 className="text-2xl md:text-3xl font-bold mb-4 md:mb-8">บัญชีของฉัน</h1>

        <div className="flex flex-col lg:flex-row gap-4 md:gap-6">
          {/* Sidebar */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* บัญชีของฉัน Section */}
              <div className="p-3 md:p-4 border-b border-gray-200">
                <h2 className="text-xs md:text-sm font-semibold text-gray-500 uppercase mb-2">บัญชีของฉัน</h2>
                <div className="space-y-1">
                  {accountItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveMenu(item.id)}
                        className={`w-full flex items-center space-x-2 md:space-x-3 px-2 md:px-3 py-2 rounded-lg text-left transition-colors ${
                          activeMenu === item.id
                            ? 'bg-[var(--primary)] text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <Icon className="w-4 h-4 md:w-5 md:h-5" />
                        <span className="text-xs md:text-sm font-medium">{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Other Menu Items */}
              <div className="p-3 md:p-4 space-y-1">
                {otherItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveMenu(item.id)}
                      className={`w-full flex items-center space-x-2 md:space-x-3 px-2 md:px-3 py-2 rounded-lg text-left transition-colors ${
                        activeMenu === item.id
                          ? 'bg-[var(--primary)] text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 md:w-5 md:h-5" />
                      <span className="text-xs md:text-sm font-medium">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              {renderContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
