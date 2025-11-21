'use client'

import { useState } from 'react'
import { Bell, Save, Loader2 } from 'lucide-react'

export default function ProfileNotifications() {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    orderUpdates: true,
    promotions: true,
    priceDrops: true,
    newProducts: false,
    reviews: true,
    messages: true,
  })

  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const handleSave = async () => {
    setIsSaving(true)
    // TODO: Implement API call
    setTimeout(() => {
      setIsSaving(false)
      setSuccessMessage('บันทึกการตั้งค่าสำเร็จ')
      setTimeout(() => setSuccessMessage(''), 3000)
    }, 1000)
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center">
        <Bell className="w-6 h-6 mr-2 text-[var(--primary)]" />
        ตั้งค่าการแจ้งเตือน
      </h2>

      {successMessage && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {successMessage}
        </div>
      )}

      <div className="max-w-2xl space-y-6">
        {/* Notification Channels */}
        <div className="p-6 border border-gray-200 rounded-lg">
          <h3 className="font-semibold mb-4">ช่องทางการแจ้งเตือน</h3>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">อีเมล</span>
                <p className="text-sm text-gray-500">รับการแจ้งเตือนผ่านอีเมล</p>
              </div>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) =>
                  setSettings({ ...settings, emailNotifications: e.target.checked })
                }
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">Push Notifications</span>
                <p className="text-sm text-gray-500">รับการแจ้งเตือนผ่านแอป</p>
              </div>
              <input
                type="checkbox"
                checked={settings.pushNotifications}
                onChange={(e) =>
                  setSettings({ ...settings, pushNotifications: e.target.checked })
                }
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">SMS</span>
                <p className="text-sm text-gray-500">รับการแจ้งเตือนผ่านข้อความ</p>
              </div>
              <input
                type="checkbox"
                checked={settings.smsNotifications}
                onChange={(e) =>
                  setSettings({ ...settings, smsNotifications: e.target.checked })
                }
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
          </div>
        </div>

        {/* Notification Types */}
        <div className="p-6 border border-gray-200 rounded-lg">
          <h3 className="font-semibold mb-4">ประเภทการแจ้งเตือน</h3>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">อัปเดตคำสั่งซื้อ</span>
                <p className="text-sm text-gray-500">รับการแจ้งเตือนเมื่อคำสั่งซื้อมีการอัปเดต</p>
              </div>
              <input
                type="checkbox"
                checked={settings.orderUpdates}
                onChange={(e) => setSettings({ ...settings, orderUpdates: e.target.checked })}
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">โปรโมชั่นและส่วนลด</span>
                <p className="text-sm text-gray-500">รับการแจ้งเตือนเกี่ยวกับโปรโมชั่นพิเศษ</p>
              </div>
              <input
                type="checkbox"
                checked={settings.promotions}
                onChange={(e) => setSettings({ ...settings, promotions: e.target.checked })}
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">ราคาลดลง</span>
                <p className="text-sm text-gray-500">รับการแจ้งเตือนเมื่อสินค้าที่คุณสนใจลดราคา</p>
              </div>
              <input
                type="checkbox"
                checked={settings.priceDrops}
                onChange={(e) => setSettings({ ...settings, priceDrops: e.target.checked })}
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">สินค้าใหม่</span>
                <p className="text-sm text-gray-500">รับการแจ้งเตือนเกี่ยวกับสินค้าใหม่</p>
              </div>
              <input
                type="checkbox"
                checked={settings.newProducts}
                onChange={(e) => setSettings({ ...settings, newProducts: e.target.checked })}
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">รีวิวและคะแนน</span>
                <p className="text-sm text-gray-500">รับการแจ้งเตือนเมื่อมีรีวิวใหม่</p>
              </div>
              <input
                type="checkbox"
                checked={settings.reviews}
                onChange={(e) => setSettings({ ...settings, reviews: e.target.checked })}
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">ข้อความ</span>
                <p className="text-sm text-gray-500">รับการแจ้งเตือนเมื่อมีข้อความใหม่</p>
              </div>
              <input
                type="checkbox"
                checked={settings.messages}
                onChange={(e) => setSettings({ ...settings, messages: e.target.checked })}
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>กำลังบันทึก...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>บันทึก</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

