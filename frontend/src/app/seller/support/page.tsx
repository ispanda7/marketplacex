import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { Headphones, Mail, MessageSquare, BookOpen, Video } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = genMeta({
  title: 'สนับสนุนผู้ขาย',
  description: 'ศูนย์สนับสนุนสำหรับผู้ขายบน MarketplaceX',
})

export default function SellerSupportPage() {
  const supportOptions = [
    {
      icon: MessageSquare,
      title: 'แชทสด',
      description: 'แชทกับทีมสนับสนุนได้ตลอด 24/7',
      action: 'เริ่มแชท',
    },
    {
      icon: Mail,
      title: 'อีเมล',
      description: 'ส่งอีเมลหาเรา seller@marketplacex.com',
      action: 'ส่งอีเมล',
    },
    {
      icon: Headphones,
      title: 'โทรศัพท์',
      description: 'โทรหาเรา 02-123-4567 (จันทร์-ศุกร์ 9:00-18:00)',
      action: 'โทรเลย',
    },
  ]

  const resources = [
    {
      icon: BookOpen,
      title: 'คู่มือผู้ขาย',
      description: 'เรียนรู้วิธีการใช้งานระบบ',
      link: '/seller/guide',
    },
    {
      icon: Video,
      title: 'วิดีโอสอนใช้งาน',
      description: 'ดูวิดีโอสอนการใช้งานระบบ',
      link: '#',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <Headphones className="w-16 h-16 text-[var(--primary)] mx-auto mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">สนับสนุนผู้ขาย</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          ทีมสนับสนุนของเราพร้อมช่วยเหลือคุณทุกเมื่อ
        </p>
      </div>

      {/* Support Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {supportOptions.map((option, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center hover:shadow-md transition-shadow"
          >
            <option.icon className="w-12 h-12 text-[var(--primary)] mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">{option.title}</h3>
            <p className="text-gray-600 mb-4">{option.description}</p>
            <button className="px-6 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors">
              {option.action}
            </button>
          </div>
        ))}
      </div>

      {/* Resources */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-6">แหล่งข้อมูล</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {resources.map((resource, index) => (
            <Link
              key={index}
              href={resource.link}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow flex items-start space-x-4"
            >
              <resource.icon className="w-12 h-12 text-[var(--primary)] flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">{resource.title}</h3>
                <p className="text-gray-600">{resource.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-12">
        <h2 className="text-2xl font-bold mb-6">คำถามที่พบบ่อย</h2>
        <div className="space-y-4">
          <details className="border-b border-gray-200 pb-4">
            <summary className="font-semibold text-gray-900 cursor-pointer hover:text-[var(--primary)]">
              วิธีการเพิ่มสินค้า?
            </summary>
            <p className="mt-2 text-gray-600 pl-4">
              ไปที่หน้า "จัดการสินค้า" แล้วคลิก "เพิ่มสินค้าใหม่"
              กรอกข้อมูลและอัปโหลดรูปภาพสินค้า
            </p>
          </details>
          <details className="border-b border-gray-200 pb-4">
            <summary className="font-semibold text-gray-900 cursor-pointer hover:text-[var(--primary)]">
              เมื่อไหร่จะได้รับเงิน?
            </summary>
            <p className="mt-2 text-gray-600 pl-4">
              เงินจะถูกโอนเข้าบัญชีธนาคารของคุณภายใน 7-14 วันทำการ
              หลังจากลูกค้าได้รับสินค้า
            </p>
          </details>
          <details className="border-b border-gray-200 pb-4">
            <summary className="font-semibold text-gray-900 cursor-pointer hover:text-[var(--primary)]">
              วิธีการจัดการคำสั่งซื้อ?
            </summary>
            <p className="mt-2 text-gray-600 pl-4">
              ไปที่หน้า "คำสั่งซื้อ" เพื่อดูรายการคำสั่งซื้อทั้งหมด
              และอัปเดตสถานะการจัดส่ง
            </p>
          </details>
          <details className="pb-4">
            <summary className="font-semibold text-gray-900 cursor-pointer hover:text-[var(--primary)]">
              มีปัญหาการใช้งานระบบ?
            </summary>
            <p className="mt-2 text-gray-600 pl-4">
              ติดต่อทีมสนับสนุนผ่านแชทสด อีเมล หรือโทรศัพท์
              เราพร้อมช่วยเหลือคุณ
            </p>
          </details>
        </div>
      </div>

      {/* Contact */}
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">ยังไม่พบสิ่งที่ต้องการ?</h2>
        <p className="text-gray-600 mb-6">
          ติดต่อทีมสนับสนุนของเราได้ตลอด 24/7
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <a
            href="mailto:seller@marketplacex.com"
            className="px-6 py-3 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors"
          >
            ส่งอีเมล
          </a>
          <a
            href="tel:021234567"
            className="px-6 py-3 border border-[var(--primary)] text-[var(--primary)] rounded-lg hover:bg-[var(--bg-light)] transition-colors"
          >
            โทรหาเรา
          </a>
        </div>
      </div>
    </div>
  )
}

