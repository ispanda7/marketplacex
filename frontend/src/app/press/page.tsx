import { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { Newspaper, Calendar, ExternalLink } from 'lucide-react'

export const metadata: Metadata = genMeta({
  title: 'ข่าวสาร',
  description: 'ข่าวสารและประกาศล่าสุดจาก MarketplaceX',
})

export default function PressPage() {
  const news = [
    {
      date: '2024-11-20',
      title: 'MarketplaceX เปิดตัวแพลตฟอร์มใหม่',
      excerpt: 'แพลตฟอร์ม E-commerce ที่ทันสมัยพร้อมฟีเจอร์ใหม่มากมาย',
      category: 'ประกาศ',
    },
    {
      date: '2024-11-15',
      title: 'MarketplaceX เข้าร่วมงาน E-commerce Expo 2024',
      excerpt: 'พบกับเราได้ที่งาน E-commerce Expo 2024 ระหว่างวันที่ 20-22 พฤศจิกายน',
      category: 'ข่าวสาร',
    },
    {
      date: '2024-11-10',
      title: 'เปิดรับผู้ขายใหม่ 1,000 ราย',
      excerpt: 'เรากำลังขยายฐานผู้ขายและเปิดรับสมัครผู้ขายใหม่ 1,000 ราย',
      category: 'ประกาศ',
    },
    {
      date: '2024-11-05',
      title: 'โปรโมชั่นพิเศษ Black Friday',
      excerpt: 'เตรียมพบกับโปรโมชั่นพิเศษ Black Friday ที่จะมาถึงเร็วๆ นี้',
      category: 'โปรโมชั่น',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">ข่าวสาร</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          ติดตามข่าวสารและประกาศล่าสุดจาก MarketplaceX
        </p>
      </div>

      {/* News List */}
      <div className="space-y-6">
        {news.map((item, index) => (
          <article
            key={index}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-3">
                  <span className="px-3 py-1 bg-[var(--primary)] text-white text-sm rounded-full">
                    {item.category}
                  </span>
                  <div className="flex items-center text-gray-500 text-sm">
                    <Calendar className="w-4 h-4 mr-1" />
                    {new Date(item.date).toLocaleDateString('th-TH', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{item.title}</h2>
                <p className="text-gray-600 mb-4">{item.excerpt}</p>
                <button className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-medium flex items-center">
                  อ่านเพิ่มเติม
                  <ExternalLink className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Press Kit */}
      <div className="mt-16 bg-gray-50 rounded-lg p-8">
        <div className="flex items-start space-x-4">
          <Newspaper className="w-12 h-12 text-[var(--primary)] flex-shrink-0" />
          <div>
            <h2 className="text-2xl font-bold mb-4">Press Kit</h2>
            <p className="text-gray-600 mb-4">
              สำหรับสื่อมวลชนที่ต้องการข้อมูลและโลโก้ของ MarketplaceX
            </p>
            <button className="px-6 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors">
              ดาวน์โหลด Press Kit
            </button>
          </div>
        </div>
      </div>

      {/* Contact Press */}
      <div className="mt-8 text-center">
        <p className="text-gray-600 mb-4">
          สำหรับสื่อมวลชนที่ต้องการติดต่อ กรุณาติดต่อที่
        </p>
        <a
          href="mailto:press@marketplacex.com"
          className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-medium"
        >
          press@marketplacex.com
        </a>
      </div>
    </div>
  )
}

