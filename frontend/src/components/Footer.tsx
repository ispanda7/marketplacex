import Link from 'next/link'
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-xl font-bold mb-4">เกี่ยวกับ MarketplaceX</h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  เกี่ยวกับเรา
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-white transition-colors">
                  ทำงานกับเรา
                </Link>
              </li>
              <li>
                <Link href="/press" className="hover:text-white transition-colors">
                  ข่าวสาร
                </Link>
              </li>
              <li>
                <Link href="/investors" className="hover:text-white transition-colors">
                  นักลงทุน
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-xl font-bold mb-4">บริการลูกค้า</h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/help" className="hover:text-white transition-colors">
                  ศูนย์ช่วยเหลือ
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:text-white transition-colors">
                  วิธีการสั่งซื้อ
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-white transition-colors">
                  นโยบายการคืนสินค้า
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  ติดต่อเรา
                </Link>
              </li>
            </ul>
          </div>

          {/* For Sellers */}
          <div>
            <h3 className="text-xl font-bold mb-4">สำหรับผู้ขาย</h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/seller/register" className="hover:text-white transition-colors">
                  เริ่มขายกับเรา
                </Link>
              </li>
              <li>
                <Link href="/seller/guide" className="hover:text-white transition-colors">
                  คู่มือผู้ขาย
                </Link>
              </li>
              <li>
                <Link href="/seller/pricing" className="hover:text-white transition-colors">
                  อัตราค่าบริการ
                </Link>
              </li>
              <li>
                <Link href="/seller/support" className="hover:text-white transition-colors">
                  สนับสนุนผู้ขาย
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xl font-bold mb-4">ติดต่อเรา</h3>
            <ul className="space-y-3 text-gray-400">
              <li className="flex items-center space-x-2">
                <Phone className="w-5 h-5" />
                <span>02-123-4567</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-5 h-5" />
                <span>support@marketplacex.com</span>
              </li>
              <li className="pt-4">
                <div className="flex space-x-4">
                  <a
                    href="#"
                    className="hover:text-white transition-colors"
                    aria-label="Facebook"
                  >
                    <Facebook className="w-6 h-6" />
                  </a>
                  <a
                    href="#"
                    className="hover:text-white transition-colors"
                    aria-label="Twitter"
                  >
                    <Twitter className="w-6 h-6" />
                  </a>
                  <a
                    href="#"
                    className="hover:text-white transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-6 h-6" />
                  </a>
                  <a
                    href="#"
                    className="hover:text-white transition-colors"
                    aria-label="Youtube"
                  >
                    <Youtube className="w-6 h-6" />
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2024 MarketplaceX. สงวนลิขสิทธิ์
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link
                href="/terms"
                className="text-gray-400 text-sm hover:text-white transition-colors"
              >
                เงื่อนไขการใช้งาน
              </Link>
              <Link
                href="/privacy"
                className="text-gray-400 text-sm hover:text-white transition-colors"
              >
                นโยบายความเป็นส่วนตัว
              </Link>
              <Link
                href="/cookies"
                className="text-gray-400 text-sm hover:text-white transition-colors"
              >
                นโยบายคุกกี้
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

