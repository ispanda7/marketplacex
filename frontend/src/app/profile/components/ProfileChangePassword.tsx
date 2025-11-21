'use client'

import { useState } from 'react'
import { Lock, Eye, EyeOff, Save, Loader2 } from 'lucide-react'
import { useChangePassword } from '@/hooks/useProfile'

export default function ProfileChangePassword() {
  const changePassword = useChangePassword()

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [successMessage, setSuccessMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    setSuccessMessage('')

    if (!formData.currentPassword) {
      setErrors({ currentPassword: 'กรุณากรอกรหัสผ่านปัจจุบัน' })
      return
    }
    if (!formData.newPassword) {
      setErrors({ newPassword: 'กรุณากรอกรหัสผ่านใหม่' })
      return
    }
    if (formData.newPassword.length < 6) {
      setErrors({ newPassword: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' })
      return
    }
    if (formData.newPassword !== formData.confirmPassword) {
      setErrors({ confirmPassword: 'รหัสผ่านไม่ตรงกัน' })
      return
    }

    try {
      await changePassword.mutateAsync({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      })
      setSuccessMessage('เปลี่ยนรหัสผ่านสำเร็จ')
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'ไม่สามารถเปลี่ยนรหัสผ่านได้'
      if (errorMessage.includes('incorrect') || errorMessage.includes('Current password')) {
        setErrors({ currentPassword: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' })
      } else {
        setErrors({ submit: errorMessage })
      }
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center">
        <Lock className="w-6 h-6 mr-2 text-[var(--primary)]" />
        เปลี่ยนรหัสผ่าน
      </h2>

      {successMessage && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {successMessage}
        </div>
      )}

      {errors.submit && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {errors.submit}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        {/* Current Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            รหัสผ่านปัจจุบัน <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showPasswords.current ? 'text' : 'password'}
              value={formData.currentPassword}
              onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.currentPassword && (
            <p className="mt-1 text-sm text-red-500">{errors.currentPassword}</p>
          )}
        </div>

        {/* New Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            รหัสผ่านใหม่ <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showPasswords.new ? 'text' : 'password'}
              value={formData.newPassword}
              onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.newPassword && (
            <p className="mt-1 text-sm text-red-500">{errors.newPassword}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร</p>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ยืนยันรหัสผ่านใหม่ <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showPasswords.confirm ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() =>
                setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })
              }
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPasswords.confirm ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={changePassword.isPending}
            className="px-6 py-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {changePassword.isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>กำลังเปลี่ยนรหัสผ่าน...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>เปลี่ยนรหัสผ่าน</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

