import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { Truck, Package, MapPin, Clock, Shield } from 'lucide-react'

export const metadata: Metadata = genMeta({
  title: 'วิธีการสั่งซื้อ',
  description: 'คู่มือการสั่งซื้อสินค้าบน MarketplaceX',
})

export default function ShippingPage() {
  const steps = [
    {
      icon: Package,
      title: 'เลือกสินค้า',
      description: 'เลือกสินค้าที่ต้องการและคลิก "เพิ่มลงตะกร้า"',
    },
    {
      icon: MapPin,
      title: 'กรอกที่อยู่',
      description: 'กรอกที่อยู่จัดส่งและข้อมูลติดต่อ',
    },
    {
      icon: Shield,
      title: 'ชำระเงิน',
      description: 'เลือกวิธีการชำระเงินและยืนยันการสั่งซื้อ',
    },
    {
      icon: Truck,
      title: 'รับสินค้า',
      description: 'รอรับสินค้าที่บ้านตามระยะเวลาที่กำหนด',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">วิธีการสั่งซื้อ</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          คู่มือการสั่งซื้อสินค้าบน MarketplaceX ง่ายๆ เพียง 4 ขั้นตอน
        </p>
      </div>

      {/* Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {steps.map((step, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-16 h-16 bg-[var(--primary)] rounded-full flex items-center justify-center mx-auto mb-4">
              <step.icon className="w-8 h-8 text-white" />
            </div>
            <div className="text-2xl font-bold text-[var(--primary)] mb-2">{index + 1}</div>
            <h3 className="text-xl font-bold mb-2">{step.title}</h3>
            <p className="text-gray-600">{step.description}</p>
          </div>
        ))}
      </div>

      {/* Shipping Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <Clock className="w-12 h-12 text-[var(--primary)] mb-4" />
          <h2 className="text-2xl font-bold mb-4">ระยะเวลาจัดส่ง</h2>
          <ul className="space-y-2 text-gray-700">
            <li>• กรุงเทพฯ และปริมณฑล: 1-3 วันทำการ</li>
            <li>• ต่างจังหวัด: 3-7 วันทำการ</li>
            <li>• ภาคใต้: 5-10 วันทำการ</li>
            <li>• เกาะ: 7-14 วันทำการ</li>
          </ul>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <Truck className="w-12 h-12 text-[var(--primary)] mb-4" />
          <h2 className="text-2xl font-bold mb-4">ค่าจัดส่ง</h2>
          <ul className="space-y-2 text-gray-700">
            <li>• ฟรีเมื่อซื้อสินค้าครบ 500 บาท</li>
            <li>• กรุงเทพฯ และปริมณฑล: 50 บาท</li>
            <li>• ต่างจังหวัด: 80 บาท</li>
            <li>• เกาะ: 150 บาท</li>
          </ul>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="bg-gray-50 rounded-lg p-8 mb-12">
        <h2 className="text-2xl font-bold mb-6">วิธีการชำระเงิน</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-bold mb-2">บัตรเครดิต/เดบิต</h3>
            <p className="text-gray-600 text-sm">Visa, Mastercard, JCB</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-bold mb-2">โอนเงิน</h3>
            <p className="text-gray-600 text-sm">ธนาคารทุกแห่ง</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-bold mb-2">พร้อมเพย์</h3>
            <p className="text-gray-600 text-sm">QR Code, Mobile Banking</p>
          </div>
        </div>
      </div>

      {/* Tracking */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-bold mb-4">ติดตามคำสั่งซื้อ</h2>
        <p className="text-gray-600 mb-4">
          หลังจากสั่งซื้อแล้ว คุณจะได้รับหมายเลขติดตาม (Tracking Number)
          ทางอีเมลและ SMS สามารถใช้หมายเลขนี้ติดตามสถานะการจัดส่งได้ที่หน้า
          "คำสั่งซื้อ"
        </p>
      </div>
    </div>
  )
}

