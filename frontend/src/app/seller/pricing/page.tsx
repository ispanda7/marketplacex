import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { DollarSign, CheckCircle, Percent } from 'lucide-react'

export const metadata: Metadata = genMeta({
  title: 'อัตราค่าบริการ',
  description: 'อัตราค่าบริการสำหรับผู้ขายบน MarketplaceX',
})

export default function SellerPricingPage() {
  const plans = [
    {
      name: 'Basic',
      price: '0%',
      commission: '10%',
      features: [
        'ไม่มีค่าธรรมเนียมเริ่มต้น',
        'ค่าคอมมิชชั่น 10% ต่อยอดขาย',
        'ระบบจัดการสินค้าพื้นฐาน',
        'การสนับสนุนทางอีเมล',
      ],
    },
    {
      name: 'Professional',
      price: '990',
      commission: '7%',
      features: [
        'ค่าธรรมเนียมรายเดือน 990 บาท',
        'ค่าคอมมิชชั่น 7% ต่อยอดขาย',
        'ระบบจัดการสินค้าขั้นสูง',
        'การสนับสนุนทางโทรศัพท์',
        'รายงานการขายแบบละเอียด',
      ],
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      commission: '5%',
      features: [
        'ค่าธรรมเนียมตามการเจรจา',
        'ค่าคอมมิชชั่น 5% ต่อยอดขาย',
        'ระบบจัดการสินค้าแบบเต็มรูปแบบ',
        'การสนับสนุนแบบ Priority',
        'รายงานการขายแบบ Real-time',
        'API Integration',
      ],
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <DollarSign className="w-16 h-16 text-[var(--primary)] mx-auto mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">อัตราค่าบริการ</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          เลือกแพ็กเกจที่เหมาะกับธุรกิจของคุณ
        </p>
      </div>

      {/* Pricing Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {plans.map((plan, index) => (
          <div
            key={index}
            className={`bg-white rounded-lg shadow-sm border-2 p-8 ${
              index === 1 ? 'border-[var(--primary)]' : 'border-gray-200'
            }`}
          >
            {index === 1 && (
              <div className="bg-[var(--primary)] text-white text-center py-1 rounded-full text-sm font-medium mb-4">
                แนะนำ
              </div>
            )}
            <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
            <div className="mb-6">
              <div className="text-4xl font-bold text-[var(--primary)] mb-2">
                {plan.price === 'Custom' ? 'Custom' : plan.price === '0%' ? 'ฟรี' : `฿${plan.price}`}
                {plan.price !== '0%' && plan.price !== 'Custom' && (
                  <span className="text-lg text-gray-500">/เดือน</span>
                )}
              </div>
              <div className="flex items-center text-gray-600">
                <Percent className="w-4 h-4 mr-1" />
                <span>ค่าคอมมิชชั่น {plan.commission}</span>
              </div>
            </div>
            <ul className="space-y-3 mb-8">
              {plan.features.map((feature, fIndex) => (
                <li key={fIndex} className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>
            <button
              className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                index === 1
                  ? 'bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)]'
                  : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
              }`}
            >
              {plan.price === 'Custom' ? 'ติดต่อเรา' : 'เลือกแพ็กเกจ'}
            </button>
          </div>
        ))}
      </div>

      {/* Additional Fees */}
      <div className="bg-gray-50 rounded-lg p-8 mb-12">
        <h2 className="text-2xl font-bold mb-6">ค่าธรรมเนียมเพิ่มเติม</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-bold mb-2">ค่าจัดส่ง</h3>
            <p className="text-gray-600">
              ผู้ขายสามารถตั้งค่าจัดส่งเองหรือใช้บริการจัดส่งของ MarketplaceX
            </p>
          </div>
          <div>
            <h3 className="font-bold mb-2">ค่าธรรมเนียมการชำระเงิน</h3>
            <p className="text-gray-600">
              ไม่มีค่าธรรมเนียมเพิ่มเติมสำหรับการชำระเงิน
            </p>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-bold mb-6">คำถามที่พบบ่อย</h2>
        <div className="space-y-4">
          <details className="border-b border-gray-200 pb-4">
            <summary className="font-semibold text-gray-900 cursor-pointer hover:text-[var(--primary)]">
              ค่าคอมมิชชั่นคำนวณอย่างไร?
            </summary>
            <p className="mt-2 text-gray-600 pl-4">
              ค่าคอมมิชชั่นคำนวณจากยอดขายสุทธิ (หลังหักส่วนลด) ตามอัตราที่กำหนดในแต่ละแพ็กเกจ
            </p>
          </details>
          <details className="border-b border-gray-200 pb-4">
            <summary className="font-semibold text-gray-900 cursor-pointer hover:text-[var(--primary)]">
              เมื่อไหร่จะได้รับเงิน?
            </summary>
            <p className="mt-2 text-gray-600 pl-4">
              เงินจะถูกโอนเข้าบัญชีธนาคารของคุณภายใน 7-14 วันทำการหลังจากลูกค้าได้รับสินค้า
            </p>
          </details>
          <details className="pb-4">
            <summary className="font-semibold text-gray-900 cursor-pointer hover:text-[var(--primary)]">
              สามารถเปลี่ยนแพ็กเกจได้หรือไม่?
            </summary>
            <p className="mt-2 text-gray-600 pl-4">
              สามารถเปลี่ยนแพ็กเกจได้ทุกเมื่อ โดยจะเริ่มใช้แพ็กเกจใหม่ในเดือนถัดไป
            </p>
          </details>
        </div>
      </div>
    </div>
  )
}

