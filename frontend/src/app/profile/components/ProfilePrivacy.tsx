'use client'

import { useState } from 'react'
import { Shield, Save, Loader2 } from 'lucide-react'

export default function ProfilePrivacy() {
  const [settings, setSettings] = useState({
    profileVisibility: 'public', // public, friends, private
    showEmail: true,
    showPhone: false,
    allowSearch: true,
    dataSharing: false,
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
        <Shield className="w-6 h-6 mr-2 text-[var(--primary)]" />
        การตั้งค่าความเป็นส่วนตัว
      </h2>

      {successMessage && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {successMessage}
        </div>
      )}

      <div className="max-w-2xl space-y-6">
        {/* Profile Visibility */}
        <div className="p-6 border border-gray-200 rounded-lg">
          <h3 className="font-semibold mb-4">การมองเห็นโปรไฟล์</h3>
          <div className="space-y-3">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="visibility"
                value="public"
                checked={settings.profileVisibility === 'public'}
                onChange={(e) => setSettings({ ...settings, profileVisibility: e.target.value })}
                className="w-4 h-4 text-[var(--primary)]"
              />
              <div>
                <span className="font-medium">สาธารณะ</span>
                <p className="text-sm text-gray-500">ทุกคนสามารถดูโปรไฟล์ของคุณได้</p>
              </div>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="visibility"
                value="friends"
                checked={settings.profileVisibility === 'friends'}
                onChange={(e) => setSettings({ ...settings, profileVisibility: e.target.value })}
                className="w-4 h-4 text-[var(--primary)]"
              />
              <div>
                <span className="font-medium">เพื่อนเท่านั้น</span>
                <p className="text-sm text-gray-500">เฉพาะเพื่อนที่ติดตามกันเท่านั้น</p>
              </div>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="visibility"
                value="private"
                checked={settings.profileVisibility === 'private'}
                onChange={(e) => setSettings({ ...settings, profileVisibility: e.target.value })}
                className="w-4 h-4 text-[var(--primary)]"
              />
              <div>
                <span className="font-medium">ส่วนตัว</span>
                <p className="text-sm text-gray-500">ซ่อนโปรไฟล์จากทุกคน</p>
              </div>
            </label>
          </div>
        </div>

        {/* Contact Information */}
        <div className="p-6 border border-gray-200 rounded-lg">
          <h3 className="font-semibold mb-4">ข้อมูลการติดต่อ</h3>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">แสดงอีเมล</span>
                <p className="text-sm text-gray-500">อนุญาตให้ผู้อื่นเห็นอีเมลของคุณ</p>
              </div>
              <input
                type="checkbox"
                checked={settings.showEmail}
                onChange={(e) => setSettings({ ...settings, showEmail: e.target.checked })}
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">แสดงเบอร์โทรศัพท์</span>
                <p className="text-sm text-gray-500">อนุญาตให้ผู้อื่นเห็นเบอร์โทรศัพท์ของคุณ</p>
              </div>
              <input
                type="checkbox"
                checked={settings.showPhone}
                onChange={(e) => setSettings({ ...settings, showPhone: e.target.checked })}
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
          </div>
        </div>

        {/* Search & Discovery */}
        <div className="p-6 border border-gray-200 rounded-lg">
          <h3 className="font-semibold mb-4">การค้นหาและการค้นพบ</h3>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">อนุญาตให้ค้นหา</span>
                <p className="text-sm text-gray-500">อนุญาตให้ผู้อื่นค้นหาคุณด้วยอีเมลหรือเบอร์โทรศัพท์</p>
              </div>
              <input
                type="checkbox"
                checked={settings.allowSearch}
                onChange={(e) => setSettings({ ...settings, allowSearch: e.target.checked })}
                className="w-5 h-5 text-[var(--primary)] rounded"
              />
            </label>
          </div>
        </div>

        {/* Data Sharing */}
        <div className="p-6 border border-gray-200 rounded-lg">
          <h3 className="font-semibold mb-4">การแชร์ข้อมูล</h3>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-medium">อนุญาตการแชร์ข้อมูล</span>
                <p className="text-sm text-gray-500">
                  อนุญาตให้เราใช้ข้อมูลของคุณเพื่อปรับปรุงบริการและประสบการณ์
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.dataSharing}
                onChange={(e) => setSettings({ ...settings, dataSharing: e.target.checked })}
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

