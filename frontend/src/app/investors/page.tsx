import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { TrendingUp, BarChart, FileText, Mail } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = genMeta({
  title: 'นักลงทุน',
  description: 'ข้อมูลสำหรับนักลงทุน - MarketplaceX',
})

export default function InvestorsPage() {
  const highlights = [
    { label: 'มูลค่าตลาด', value: '10,000+ ล้านบาท' },
    { label: 'ผู้ใช้', value: '1,000+ คน' },
    { label: 'ผู้ขาย', value: '500+ ราย' },
    { label: 'สินค้า', value: '10,000+ รายการ' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">สำหรับนักลงทุน</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          เรียนรู้เกี่ยวกับโอกาสการลงทุนใน MarketplaceX
        </p>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
        {highlights.map((item, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
            <div className="text-2xl font-bold text-[var(--primary)] mb-2">{item.value}</div>
            <div className="text-gray-600">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Investment Opportunity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
        <div className="flex items-start space-x-4 mb-6">
          <TrendingUp className="w-12 h-12 text-[var(--primary)] flex-shrink-0" />
          <div>
            <h2 className="text-2xl font-bold mb-4">โอกาสการลงทุน</h2>
            <p className="text-gray-700 mb-4">
              MarketplaceX กำลังเติบโตอย่างรวดเร็วในตลาด E-commerce
              ที่มีศักยภาพสูง เรากำลังมองหาพาร์ทเนอร์และนักลงทุนที่ต้องการ
              ร่วมสร้างอนาคตของ E-commerce กับเรา
            </p>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start">
                <span className="text-[var(--primary)] mr-2">•</span>
                <span>ตลาด E-commerce เติบโตอย่างต่อเนื่อง</span>
              </li>
              <li className="flex items-start">
                <span className="text-[var(--primary)] mr-2">•</span>
                <span>ทีมงานที่มีประสบการณ์และความเชี่ยวชาญ</span>
              </li>
              <li className="flex items-start">
                <span className="text-[var(--primary)] mr-2">•</span>
                <span>เทคโนโลยีที่ทันสมัยและขยายตัวได้</span>
              </li>
              <li className="flex items-start">
                <span className="text-[var(--primary)] mr-2">•</span>
                <span>โมเดลธุรกิจที่ยั่งยืน</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Financial Reports */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <BarChart className="w-12 h-12 text-[var(--primary)] mb-4" />
          <h3 className="text-xl font-bold mb-2">รายงานทางการเงิน</h3>
          <p className="text-gray-600 mb-4">
            ดูรายงานทางการเงินและผลการดำเนินงานล่าสุด
          </p>
          <button className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-medium flex items-center">
            ดูรายงาน
            <FileText className="w-4 h-4 ml-1" />
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <FileText className="w-12 h-12 text-[var(--primary)] mb-4" />
          <h3 className="text-xl font-bold mb-2">เอกสารสำหรับนักลงทุน</h3>
          <p className="text-gray-600 mb-4">
            ดาวน์โหลดเอกสารและข้อมูลสำหรับนักลงทุน
          </p>
          <button className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-medium flex items-center">
            ดาวน์โหลด
            <FileText className="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>

      {/* Contact */}
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <Mail className="w-12 h-12 text-[var(--primary)] mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-4">สนใจลงทุนกับเรา?</h2>
        <p className="text-gray-600 mb-6">
          ติดต่อทีมงานของเราเพื่อหารือเกี่ยวกับโอกาสการลงทุน
        </p>
        <Link
          href="/contact?subject=สนใจลงทุน"
          className="inline-block px-8 py-3 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors font-semibold"
        >
          ติดต่อเรา
        </Link>
      </div>
    </div>
  )
}

