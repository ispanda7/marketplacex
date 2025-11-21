import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { RotateCcw, Clock, CheckCircle, AlertCircle } from 'lucide-react'

export const metadata: Metadata = genMeta({
  title: 'นโยบายการคืนสินค้า',
  description: 'นโยบายและขั้นตอนการคืนสินค้า - MarketplaceX',
})

export default function ReturnsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">นโยบายการคืนสินค้า</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          ข้อมูลเกี่ยวกับการคืนสินค้าและเงื่อนไขต่างๆ
        </p>
      </div>

      {/* Return Policy */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
        <div className="flex items-start space-x-4 mb-6">
          <RotateCcw className="w-12 h-12 text-[var(--primary)] flex-shrink-0" />
          <div>
            <h2 className="text-2xl font-bold mb-4">เงื่อนไขการคืนสินค้า</h2>
            <div className="space-y-4 text-gray-700">
              <p>
                คุณสามารถคืนสินค้าได้ภายใน <strong>7 วัน</strong> หลังจากได้รับสินค้า
                โดยสินค้าต้องอยู่ในสภาพเดิมและมีบรรจุภัณฑ์ครบถ้วน
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-blue-800">
                    <strong>หมายเหตุ:</strong> สินค้าบางประเภทไม่สามารถคืนได้ เช่น
                    สินค้าที่ทำตามสั่ง สินค้าที่มีวันหมดอายุ สินค้าที่เปิดใช้แล้ว
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Return Process */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-6">ขั้นตอนการคืนสินค้า</h2>
        <div className="space-y-6">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-12 h-12 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold">
              1
            </div>
            <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold mb-2">แจ้งความประสงค์คืนสินค้า</h3>
              <p className="text-gray-600">
                ไปที่หน้า "คำสั่งซื้อ" เลือกคำสั่งซื้อที่ต้องการคืน
                แล้วคลิก "ขอคืนสินค้า" พร้อมระบุเหตุผล
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-12 h-12 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold">
              2
            </div>
            <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold mb-2">รอการอนุมัติ</h3>
              <p className="text-gray-600">
                ทีมงานจะตรวจสอบและอนุมัติการคืนสินค้าภายใน 1-2 วันทำการ
                คุณจะได้รับอีเมลแจ้งผล
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-12 h-12 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold">
              3
            </div>
            <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold mb-2">ส่งสินค้ากลับ</h3>
              <p className="text-gray-600">
                บรรจุสินค้าให้เรียบร้อยพร้อมเอกสารที่ได้รับทางอีเมล
                แล้วส่งกลับมาที่ที่อยู่ที่ระบุในอีเมล
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-12 h-12 bg-[var(--primary)] text-white rounded-full flex items-center justify-center font-bold">
              4
            </div>
            <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold mb-2">รับเงินคืน</h3>
              <p className="text-gray-600">
                หลังจากตรวจสอบสินค้าแล้ว คุณจะได้รับเงินคืนภายใน 7-14 วันทำการ
                ตามวิธีการชำระเงินเดิม
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Refund Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <Clock className="w-12 h-12 text-[var(--primary)] mb-4" />
          <h3 className="text-xl font-bold mb-2">ระยะเวลาเงินคืน</h3>
          <p className="text-gray-600">
            เงินคืนจะถูกโอนกลับไปยังบัญชีเดิมภายใน 7-14 วันทำการ
            หลังจากตรวจสอบสินค้าแล้ว
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <CheckCircle className="w-12 h-12 text-[var(--primary)] mb-4" />
          <h3 className="text-xl font-bold mb-2">ค่าจัดส่ง</h3>
          <p className="text-gray-600">
            ค่าจัดส่งสินค้ากลับจะถูกหักจากเงินคืน
            ยกเว้นกรณีสินค้ามีข้อบกพร่องหรือส่งผิด
          </p>
        </div>
      </div>

      {/* Contact */}
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">มีคำถามเพิ่มเติม?</h2>
        <p className="text-gray-600 mb-6">
          ติดต่อทีมงานของเราเพื่อขอความช่วยเหลือ
        </p>
        <a
          href="/contact"
          className="inline-block px-8 py-3 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors font-semibold"
        >
          ติดต่อเรา
        </a>
      </div>
    </div>
  )
}

