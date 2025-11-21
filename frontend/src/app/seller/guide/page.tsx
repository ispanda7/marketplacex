import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { BookOpen, FileText, Image, DollarSign, Truck, BarChart } from 'lucide-react'

export const metadata: Metadata = genMeta({
  title: 'คู่มือผู้ขาย',
  description: 'คู่มือการใช้งานสำหรับผู้ขายบน MarketplaceX',
})

export default function SellerGuidePage() {
  const guides = [
    {
      icon: FileText,
      title: 'การเพิ่มสินค้า',
      content: 'เรียนรู้วิธีการเพิ่มสินค้า รูปภาพ และรายละเอียดต่างๆ',
    },
    {
      icon: Image,
      title: 'การจัดการรูปภาพ',
      content: 'เคล็ดลับการถ่ายภาพสินค้าให้สวยงามและดึงดูดลูกค้า',
    },
    {
      icon: DollarSign,
      title: 'การตั้งราคา',
      content: 'วิธีการตั้งราคาสินค้าให้เหมาะสมและแข่งขันได้',
    },
    {
      icon: Truck,
      title: 'การจัดการคำสั่งซื้อ',
      content: 'วิธีการจัดการคำสั่งซื้อ การจัดส่ง และการติดตาม',
    },
    {
      icon: BarChart,
      title: 'การวิเคราะห์ข้อมูล',
      content: 'เรียนรู้วิธีการดูรายงานและวิเคราะห์ข้อมูลการขาย',
    },
    {
      icon: BookOpen,
      title: 'นโยบายและกฎระเบียบ',
      content: 'ทำความเข้าใจนโยบายและกฎระเบียบของ MarketplaceX',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <BookOpen className="w-16 h-16 text-[var(--primary)] mx-auto mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">คู่มือผู้ขาย</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          คู่มือการใช้งานสำหรับผู้ขายบน MarketplaceX
        </p>
      </div>

      {/* Guide Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {guides.map((guide, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <guide.icon className="w-12 h-12 text-[var(--primary)] mb-4" />
            <h3 className="text-xl font-bold mb-2">{guide.title}</h3>
            <p className="text-gray-600 mb-4">{guide.content}</p>
            <button className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-medium">
              อ่านเพิ่มเติม →
            </button>
          </div>
        ))}
      </div>

      {/* Quick Start */}
      <div className="bg-gray-50 rounded-lg p-8 mb-12">
        <h2 className="text-2xl font-bold mb-6">เริ่มต้นใช้งาน</h2>
        <div className="space-y-4">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-8 h-8 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold">
              1
            </div>
            <div>
              <h3 className="font-bold mb-1">สร้างบัญชีผู้ขาย</h3>
              <p className="text-gray-600">
                สมัครเป็นผู้ขายและกรอกข้อมูลร้านค้าของคุณ
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-8 h-8 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold">
              2
            </div>
            <div>
              <h3 className="font-bold mb-1">เพิ่มสินค้า</h3>
              <p className="text-gray-600">
                เพิ่มสินค้าของคุณพร้อมรูปภาพและรายละเอียด
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-8 h-8 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold">
              3
            </div>
            <div>
              <h3 className="font-bold mb-1">เริ่มขาย</h3>
              <p className="text-gray-600">
                หลังจากสินค้าถูกอนุมัติแล้ว คุณสามารถเริ่มขายได้เลย
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-bold mb-6">เคล็ดลับสำหรับผู้ขาย</h2>
        <ul className="space-y-3 text-gray-700">
          <li className="flex items-start">
            <span className="text-[var(--primary)] mr-2">•</span>
            <span>ใช้รูปภาพสินค้าที่ชัดเจนและสวยงาม</span>
          </li>
          <li className="flex items-start">
            <span className="text-[var(--primary)] mr-2">•</span>
            <span>เขียนรายละเอียดสินค้าที่ครบถ้วนและชัดเจน</span>
          </li>
          <li className="flex items-start">
            <span className="text-[var(--primary)] mr-2">•</span>
            <span>ตั้งราคาที่แข่งขันได้และเหมาะสม</span>
          </li>
          <li className="flex items-start">
            <span className="text-[var(--primary)] mr-2">•</span>
            <span>ตอบกลับลูกค้าอย่างรวดเร็ว</span>
          </li>
          <li className="flex items-start">
            <span className="text-[var(--primary)] mr-2">•</span>
            <span>จัดส่งสินค้าตามเวลาที่กำหนด</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

