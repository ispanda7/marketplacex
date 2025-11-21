import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { Briefcase, Users, Heart, Zap } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = genMeta({
  title: 'ทำงานกับเรา',
  description: 'ร่วมเป็นส่วนหนึ่งของทีม MarketplaceX สร้างอนาคตของ E-commerce',
})

export default function CareersPage() {
  const benefits = [
    { icon: Heart, title: 'สวัสดิการดี', desc: 'ประกันสุขภาพ, วันหยุด, โบนัส' },
    { icon: Users, title: 'ทีมงานเก่ง', desc: 'ทำงานร่วมกับทีมที่มีประสบการณ์' },
    { icon: Zap, title: 'เติบโตเร็ว', desc: 'โอกาสก้าวหน้าในสายงาน' },
    { icon: Briefcase, title: 'งานหลากหลาย', desc: 'โปรเจคที่น่าสนใจและท้าทาย' },
  ]

  const positions = [
    {
      title: 'Frontend Developer',
      department: 'Engineering',
      location: 'Bangkok / Remote',
      type: 'Full-time',
    },
    {
      title: 'Backend Developer',
      department: 'Engineering',
      location: 'Bangkok / Remote',
      type: 'Full-time',
    },
    {
      title: 'Product Designer',
      department: 'Design',
      location: 'Bangkok',
      type: 'Full-time',
    },
    {
      title: 'Marketing Manager',
      department: 'Marketing',
      location: 'Bangkok',
      type: 'Full-time',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">ทำงานกับเรา</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          ร่วมเป็นส่วนหนึ่งของทีม MarketplaceX สร้างอนาคตของ E-commerce
          พร้อมเติบโตไปกับเรา
        </p>
      </div>

      {/* Why Join Us */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-12">ทำไมต้อง MarketplaceX?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <benefit.icon className="w-12 h-12 text-[var(--primary)] mb-4" />
              <h3 className="text-xl font-bold mb-2">{benefit.title}</h3>
              <p className="text-gray-600">{benefit.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Open Positions */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold mb-8">ตำแหน่งที่เปิดรับ</h2>
        <div className="space-y-4">
          {positions.map((position, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{position.title}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <span>{position.department}</span>
                    <span>•</span>
                    <span>{position.location}</span>
                    <span>•</span>
                    <span>{position.type}</span>
                  </div>
                </div>
                <Link
                  href={`/contact?subject=สมัครงาน: ${position.title}`}
                  className="px-6 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors"
                >
                  สมัครเลย
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* How to Apply */}
      <div className="bg-gray-50 rounded-lg p-8">
        <h2 className="text-3xl font-bold mb-6">วิธีการสมัคร</h2>
        <ol className="space-y-4 text-gray-700">
          <li className="flex items-start">
            <span className="flex-shrink-0 w-8 h-8 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold mr-4">
              1
            </span>
            <div>
              <h3 className="font-bold mb-1">เลือกตำแหน่งที่สนใจ</h3>
              <p>ดูรายละเอียดตำแหน่งที่เปิดรับและเลือกตำแหน่งที่เหมาะกับคุณ</p>
            </div>
          </li>
          <li className="flex items-start">
            <span className="flex-shrink-0 w-8 h-8 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold mr-4">
              2
            </span>
            <div>
              <h3 className="font-bold mb-1">ส่งใบสมัคร</h3>
              <p>กรอกข้อมูลและส่ง Resume พร้อม Portfolio (ถ้ามี)</p>
            </div>
          </li>
          <li className="flex items-start">
            <span className="flex-shrink-0 w-8 h-8 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold mr-4">
              3
            </span>
            <div>
              <h3 className="font-bold mb-1">สัมภาษณ์</h3>
              <p>เราจะติดต่อกลับเพื่อนัดสัมภาษณ์</p>
            </div>
          </li>
          <li className="flex items-start">
            <span className="flex-shrink-0 w-8 h-8 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold mr-4">
              4
            </span>
            <div>
              <h3 className="font-bold mb-1">เริ่มงาน</h3>
              <p>ยินดีต้อนรับเข้าสู่ทีม MarketplaceX!</p>
            </div>
          </li>
        </ol>
      </div>

      {/* CTA */}
      <div className="text-center mt-12">
        <p className="text-lg text-gray-600 mb-4">
          ไม่พบตำแหน่งที่เหมาะสม? ส่ง Resume มาให้เราก่อนได้เลย
        </p>
        <Link
          href="/contact?subject=ส่ง Resume"
          className="inline-block px-8 py-3 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors font-semibold"
        >
          ส่ง Resume
        </Link>
      </div>
    </div>
  )
}

