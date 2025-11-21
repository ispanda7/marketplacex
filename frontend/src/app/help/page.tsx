import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { HelpCircle, Search, MessageCircle, Phone } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = genMeta({
  title: 'ศูนย์ช่วยเหลือ',
  description: 'คำถามที่พบบ่อยและวิธีแก้ไขปัญหา - MarketplaceX',
})

export default function HelpPage() {
  const categories = [
    {
      title: 'การสั่งซื้อ',
      questions: [
        { q: 'วิธีการสั่งซื้อสินค้า?', a: 'เลือกสินค้าที่ต้องการ คลิก "เพิ่มลงตะกร้า" แล้วไปที่ตะกร้าสินค้าเพื่อชำระเงิน' },
        { q: 'สามารถแก้ไขคำสั่งซื้อได้หรือไม่?', a: 'สามารถยกเลิกคำสั่งซื้อได้ภายใน 24 ชั่วโมงหลังจากสั่งซื้อ' },
        { q: 'วิธีการติดตามคำสั่งซื้อ?', a: 'ไปที่หน้า "คำสั่งซื้อ" เพื่อดูสถานะและหมายเลขติดตาม' },
      ],
    },
    {
      title: 'การชำระเงิน',
      questions: [
        { q: 'ชำระเงินด้วยวิธีใดได้บ้าง?', a: 'รองรับการชำระเงินผ่านบัตรเครดิต/เดบิต, โอนเงิน, และพร้อมเพย์' },
        { q: 'ปลอดภัยหรือไม่?', a: 'ระบบชำระเงินของเรามีความปลอดภัยสูงและเข้ารหัสข้อมูล' },
        { q: 'เมื่อไหร่จะหักเงิน?', a: 'จะหักเงินเมื่อยืนยันคำสั่งซื้อแล้ว' },
      ],
    },
    {
      title: 'การจัดส่ง',
      questions: [
        { q: 'ใช้เวลาจัดส่งกี่วัน?', a: 'ปกติใช้เวลา 3-7 วันทำการ ขึ้นอยู่กับที่อยู่จัดส่ง' },
        { q: 'ค่าจัดส่งเท่าไหร่?', a: 'ฟรีเมื่อซื้อสินค้าครบ 500 บาท หรือคิดค่าจัดส่ง 50 บาท' },
        { q: 'สามารถเปลี่ยนที่อยู่จัดส่งได้หรือไม่?', a: 'สามารถเปลี่ยนได้ก่อนที่สินค้าจะถูกจัดส่ง' },
      ],
    },
    {
      title: 'การคืนสินค้า',
      questions: [
        { q: 'คืนสินค้าได้ภายในกี่วัน?', a: 'สามารถคืนสินค้าได้ภายใน 7 วันหลังจากได้รับสินค้า' },
        { q: 'สินค้าต้องอยู่ในสภาพเดิมหรือไม่?', a: 'สินค้าต้องอยู่ในสภาพเดิมและมีบรรจุภัณฑ์ครบถ้วน' },
        { q: 'จะได้รับเงินคืนเมื่อไหร่?', a: 'จะได้รับเงินคืนภายใน 7-14 วันทำการหลังจากตรวจสอบสินค้า' },
      ],
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">ศูนย์ช่วยเหลือ</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
          ค้นหาคำตอบสำหรับคำถามที่พบบ่อยหรือติดต่อทีมงานของเรา
        </p>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="ค้นหาคำถาม..."
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>
        </div>
      </div>

      {/* FAQ Categories */}
      <div className="space-y-8 mb-12">
        {categories.map((category, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <HelpCircle className="w-6 h-6 text-[var(--primary)] mr-2" />
              {category.title}
            </h2>
            <div className="space-y-4">
              {category.questions.map((item, qIndex) => (
                <details key={qIndex} className="border-b border-gray-200 last:border-0 pb-4 last:pb-0">
                  <summary className="font-semibold text-gray-900 cursor-pointer hover:text-[var(--primary)]">
                    {item.q}
                  </summary>
                  <p className="mt-2 text-gray-600 pl-4">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Contact Support */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/contact"
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow text-center"
        >
          <MessageCircle className="w-12 h-12 text-[var(--primary)] mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">ส่งข้อความ</h3>
          <p className="text-gray-600">ส่งข้อความหาเรา</p>
        </Link>

        <a
          href="tel:021234567"
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow text-center"
        >
          <Phone className="w-12 h-12 text-[var(--primary)] mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">โทรหาเรา</h3>
          <p className="text-gray-600">02-123-4567</p>
        </a>

        <Link
          href="/shipping"
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow text-center"
        >
          <HelpCircle className="w-12 h-12 text-[var(--primary)] mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">คู่มือการใช้งาน</h3>
          <p className="text-gray-600">ดูคู่มือเพิ่มเติม</p>
        </Link>
      </div>
    </div>
  )
}

