'use client'

import { useState, useEffect } from 'react'
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  // Get subject from URL params
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const subject = params.get('subject')
      if (subject) {
        setFormData((prev) => ({ ...prev, subject }))
      }
    }
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus('idle')

    // Simulate form submission (in real app, send to API)
    setTimeout(() => {
      setIsSubmitting(false)
      setSubmitStatus('success')
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' })
      
      // Reset success message after 5 seconds
      setTimeout(() => {
        setSubmitStatus('idle')
      }, 5000)
    }, 1000)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">ติดต่อเรา</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          มีคำถามหรือต้องการความช่วยเหลือ? ติดต่อเราได้เลย
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <Phone className="w-12 h-12 text-[var(--primary)] mb-4" />
            <h3 className="text-xl font-bold mb-2">โทรหาเรา</h3>
            <p className="text-gray-600 mb-2">02-123-4567</p>
            <p className="text-sm text-gray-500">จันทร์-ศุกร์ 9:00-18:00 น.</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <Mail className="w-12 h-12 text-[var(--primary)] mb-4" />
            <h3 className="text-xl font-bold mb-2">อีเมล</h3>
            <a href="mailto:support@marketplacex.com" className="text-[var(--primary)] hover:text-[var(--primary-hover)]">
              support@marketplacex.com
            </a>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <MapPin className="w-12 h-12 text-[var(--primary)] mb-4" />
            <h3 className="text-xl font-bold mb-2">ที่อยู่</h3>
            <p className="text-gray-600">
              123 ถนนสุขุมวิท
              <br />
              แขวงคลองตัน เขตคลองตัน
              <br />
              กรุงเทพมหานคร 10110
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <MessageSquare className="w-6 h-6 text-[var(--primary)] mr-2" />
              ส่งข้อความหาเรา
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ชื่อ-นามสกุล *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    อีเมล *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  เบอร์โทรศัพท์
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  หัวข้อ *
                </label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                >
                  <option value="">เลือกหัวข้อ</option>
                  <option value="คำถามทั่วไป">คำถามทั่วไป</option>
                  <option value="ปัญหาการสั่งซื้อ">ปัญหาการสั่งซื้อ</option>
                  <option value="ปัญหาการชำระเงิน">ปัญหาการชำระเงิน</option>
                  <option value="ปัญหาการจัดส่ง">ปัญหาการจัดส่ง</option>
                  <option value="การคืนสินค้า">การคืนสินค้า</option>
                  <option value="สมัครงาน">สมัครงาน</option>
                  <option value="สนใจลงทุน">สนใจลงทุน</option>
                  <option value="อื่นๆ">อื่นๆ</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ข้อความ *
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
              </div>

              {submitStatus === 'success' && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                  ส่งข้อความสำเร็จ! เราจะติดต่อกลับโดยเร็วที่สุด
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-3 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <Send className="w-5 h-5" />
                <span>{isSubmitting ? 'กำลังส่ง...' : 'ส่งข้อความ'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

