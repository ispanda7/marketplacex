import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { Store, CheckCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = genMeta({
  title: 'เริ่มขายกับเรา',
  description: 'สมัครเป็นผู้ขายบน MarketplaceX และเริ่มขายสินค้าของคุณ',
})

export default function SellerRegisterPage() {
  const benefits = [
    'เข้าถึงลูกค้าหลายพันคน',
    'ไม่มีค่าธรรมเนียมเริ่มต้น',
    'ระบบจัดการสินค้าง่าย',
    'การชำระเงินที่รวดเร็ว',
    'ทีมสนับสนุนผู้ขาย',
  ]

  const steps = [
    {
      title: 'สมัครเป็นผู้ขาย',
      description: 'กรอกข้อมูลและส่งเอกสารที่จำเป็น',
    },
    {
      title: 'รอการอนุมัติ',
      description: 'ทีมงานจะตรวจสอบและอนุมัติภายใน 1-3 วัน',
    },
    {
      title: 'เริ่มขาย',
      description: 'เพิ่มสินค้าและเริ่มขายได้เลย',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <Store className="w-16 h-16 text-[var(--primary)] mx-auto mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">เริ่มขายกับเรา</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
          ร่วมเป็นส่วนหนึ่งของ MarketplaceX และเริ่มขายสินค้าของคุณวันนี้
        </p>
        <Link
          href="/register"
          className="inline-block px-8 py-3 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors font-semibold"
        >
          สมัครเป็นผู้ขาย
        </Link>
      </div>

      {/* Benefits */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-12">ทำไมต้องขายกับ MarketplaceX?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <CheckCircle className="w-8 h-8 text-green-500 mb-3" />
              <p className="text-gray-700 font-medium">{benefit}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-12">เริ่มขายใน 3 ขั้นตอน</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center">
              <div className="w-16 h-16 bg-[var(--primary)] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                {index + 1}
              </div>
              <h3 className="text-xl font-bold mb-2">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Requirements */}
      <div className="bg-gray-50 rounded-lg p-8 mb-12">
        <h2 className="text-2xl font-bold mb-6">เอกสารที่ต้องเตรียม</h2>
        <ul className="space-y-3 text-gray-700">
          <li className="flex items-start">
            <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
            <span>บัตรประชาชนหรือหนังสือเดินทาง</span>
          </li>
          <li className="flex items-start">
            <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
            <span>หนังสือรับรองการจดทะเบียนพาณิชย์ (ถ้ามี)</span>
          </li>
          <li className="flex items-start">
            <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
            <span>บัญชีธนาคารสำหรับรับเงิน</span>
          </li>
          <li className="flex items-start">
            <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
            <span>รูปภาพสินค้าอย่างน้อย 3 รายการ</span>
          </li>
        </ul>
      </div>

      {/* CTA */}
      <div className="text-center bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-bold mb-4">พร้อมเริ่มขายแล้ว?</h2>
        <p className="text-gray-600 mb-6">
          สมัครเป็นผู้ขายวันนี้และเริ่มขายสินค้าของคุณ
        </p>
        <Link
          href="/register"
          className="inline-flex items-center px-8 py-3 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors font-semibold"
        >
          สมัครเป็นผู้ขาย
          <ArrowRight className="w-5 h-5 ml-2" />
        </Link>
      </div>
    </div>
  )
}

