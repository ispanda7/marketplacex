'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { User, Mail, Phone, Camera, Save, Loader2, X } from 'lucide-react'
import { useProfile, useUpdateProfile } from '@/hooks/useProfile'
import { useUploadAvatar } from '@/hooks/useUpload'
import { isMinIOUrl } from '@/lib/image-utils'

export default function ProfileAccount() {
  const { data: profile, isLoading } = useProfile()
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [successMessage, setSuccessMessage] = useState('')
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)

  useEffect(() => {
    if (profile) {
      setFormData({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        phone: profile.phone || '',
        email: profile.email || '',
      })
      setPreviewAvatar(null) // Reset preview when profile changes
    }
  }, [profile])

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setErrors({ avatar: 'รองรับเฉพาะไฟล์ JPG, PNG, และ WebP' })
      return
    }

    // Validate file size (2MB)
    const maxSize = 2 * 1024 * 1024 // 2MB
    if (file.size > maxSize) {
      setErrors({ avatar: 'ขนาดไฟล์ต้องไม่เกิน 2MB' })
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewAvatar(reader.result as string)
    }
    reader.readAsDataURL(file)

    // Upload file
    setIsUploadingAvatar(true)
    setErrors({})
    try {
      await uploadAvatar.mutateAsync(file)
      setSuccessMessage('อัปเดตรูปโปรไฟล์สำเร็จ')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'ไม่สามารถอัปโหลดรูปได้'
      setErrors({ avatar: errorMessage })
      setPreviewAvatar(null)
    } finally {
      setIsUploadingAvatar(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    setSuccessMessage('')

    if (!formData.firstName.trim()) {
      setErrors({ firstName: 'กรุณากรอกชื่อ' })
      return
    }
    if (!formData.lastName.trim()) {
      setErrors({ lastName: 'กรุณากรอกนามสกุล' })
      return
    }

    try {
      await updateProfile.mutateAsync({
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone || undefined,
      })
      setSuccessMessage('อัปเดตข้อมูลสำเร็จ')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'ไม่สามารถอัปเดตข้อมูลได้'
      setErrors({ submit: errorMessage })
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
      </div>
    )
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-6">ประวัติ</h2>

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

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar */}
        <div className="flex items-center space-x-6">
          <div className="relative">
            <div className="relative w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
              {previewAvatar ? (
                <Image
                  src={previewAvatar}
                  alt="Preview"
                  fill
                  className="object-cover"
                  unoptimized={isMinIOUrl(previewAvatar)}
                />
              ) : profile?.avatar ? (
                <Image
                  src={profile.avatar}
                  alt={profile.firstName || 'User'}
                  fill
                  className="object-cover"
                  unoptimized={isMinIOUrl(profile.avatar)}
                />
              ) : (
                <User className="w-12 h-12 text-gray-400" />
              )}
            </div>
            {isUploadingAvatar && (
              <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-white animate-spin" />
              </div>
            )}
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleAvatarClick}
              disabled={isUploadingAvatar}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Camera className="w-4 h-4" />
              <span>{isUploadingAvatar ? 'กำลังอัปโหลด...' : 'เปลี่ยนรูปโปรไฟล์'}</span>
            </button>
            <p className="text-sm text-gray-500 mt-2">
              รองรับไฟล์ JPG, PNG, WebP ขนาดไม่เกิน 2MB
            </p>
            {errors.avatar && (
              <p className="text-sm text-red-500 mt-1">{errors.avatar}</p>
            )}
          </div>
        </div>

        {/* First Name & Last Name */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ชื่อ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              placeholder="ชื่อ"
              required
            />
            {errors.firstName && (
              <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              นามสกุล <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              placeholder="นามสกุล"
              required
            />
            {errors.lastName && (
              <p className="mt-1 text-sm text-red-500">{errors.lastName}</p>
            )}
          </div>
        </div>

        {/* Email (Read-only) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Mail className="w-4 h-4 inline-block mr-2" />
            อีเมล
          </label>
          <input
            type="email"
            value={formData.email}
            disabled
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
          />
          <p className="mt-1 text-sm text-gray-500">ไม่สามารถเปลี่ยนอีเมลได้</p>
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Phone className="w-4 h-4 inline-block mr-2" />
            เบอร์โทรศัพท์
          </label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            placeholder="0812345678"
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={updateProfile.isPending}
            className="px-6 py-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {updateProfile.isPending ? (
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
      </form>
    </div>
  )
}

