import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { Building2, Users, Target, Award } from 'lucide-react'

export const metadata: Metadata = genMeta({
  title: 'เกี่ยวกับเรา',
  description: 'เรียนรู้เกี่ยวกับ MarketplaceX - แพลตฟอร์ม E-commerce ที่เชื่อมโยงผู้ซื้อและผู้ขาย',
})

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">เกี่ยวกับ MarketplaceX</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          แพลตฟอร์ม E-commerce ที่เชื่อมโยงผู้ซื้อและผู้ขายให้พบกัน
          พร้อมมอบประสบการณ์การช้อปปิ้งที่ดีที่สุด
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <Target className="w-12 h-12 text-[var(--primary)] mb-4" />
          <h2 className="text-2xl font-bold mb-4">พันธกิจ</h2>
          <p className="text-gray-600">
            สร้างแพลตฟอร์ม E-commerce ที่ดีที่สุดสำหรับผู้ซื้อและผู้ขาย
            โดยมุ่งเน้นที่ประสบการณ์ผู้ใช้ ความปลอดภัย และความน่าเชื่อถือ
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <Award className="w-12 h-12 text-[var(--primary)] mb-4" />
          <h2 className="text-2xl font-bold mb-4">วิสัยทัศน์</h2>
          <p className="text-gray-600">
            เป็นแพลตฟอร์ม E-commerce อันดับ 1 ในภูมิภาค
            ที่ผู้ซื้อและผู้ขายไว้วางใจและเลือกใช้
          </p>
        </div>
      </div>

      {/* Values */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-12">ค่านิยมของเรา</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-[var(--primary)] rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-2">มุ่งเน้นลูกค้า</h3>
            <p className="text-gray-600">
              ลูกค้าคือหัวใจของเรา เรามุ่งมั่นให้บริการที่ดีที่สุด
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-[var(--primary)] rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-2">นวัตกรรม</h3>
            <p className="text-gray-600">
              พัฒนาและปรับปรุงอย่างต่อเนื่องเพื่อประสบการณ์ที่ดีขึ้น
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-[var(--primary)] rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-2">ความซื่อสัตย์</h3>
            <p className="text-gray-600">
              ดำเนินธุรกิจด้วยความโปร่งใสและซื่อสัตย์
            </p>
          </div>
        </div>
      </div>

      {/* Story */}
      <div className="bg-gray-50 rounded-lg p-8 mb-16">
        <h2 className="text-3xl font-bold mb-6">เรื่องราวของเรา</h2>
        <div className="prose max-w-none text-gray-700 space-y-4">
          <p>
            MarketplaceX ก่อตั้งขึ้นในปี 2024 ด้วยความมุ่งมั่นที่จะสร้างแพลตฟอร์ม E-commerce
            ที่แตกต่างและดีกว่าเดิม เราเชื่อว่าการช้อปปิ้งออนไลน์ควรเป็นประสบการณ์ที่ง่าย
            สะดวก และปลอดภัยสำหรับทุกคน
          </p>
          <p>
            ด้วยทีมงานที่มีประสบการณ์และความเชี่ยวชาญ เราได้พัฒนาระบบที่รองรับทั้งผู้ซื้อ
            และผู้ขาย พร้อมฟีเจอร์ที่ครบถ้วนและใช้งานง่าย
          </p>
          <p>
            วันนี้ MarketplaceX มีผู้ใช้หลายพันคนและผู้ขายหลายร้อยราย
            และเรายังคงพัฒนาอย่างต่อเนื่องเพื่อให้เป็นแพลตฟอร์มที่ดีที่สุด
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="text-center">
          <div className="text-4xl font-bold text-[var(--primary)] mb-2">1000+</div>
          <div className="text-gray-600">ผู้ใช้</div>
        </div>
        <div className="text-center">
          <div className="text-4xl font-bold text-[var(--primary)] mb-2">500+</div>
          <div className="text-gray-600">ผู้ขาย</div>
        </div>
        <div className="text-center">
          <div className="text-4xl font-bold text-[var(--primary)] mb-2">10,000+</div>
          <div className="text-gray-600">สินค้า</div>
        </div>
        <div className="text-center">
          <div className="text-4xl font-bold text-[var(--primary)] mb-2">99%</div>
          <div className="text-gray-600">ความพึงพอใจ</div>
        </div>
      </div>
    </div>
  )
}

