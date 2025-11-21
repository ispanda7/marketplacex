import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { Product, ProductStatus } from '../modules/products/entities/product.entity';
import { User, UserRole } from '../modules/users/entities/user.entity';
import { Seller } from '../modules/sellers/entities/seller.entity';
import * as bcrypt from 'bcrypt';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST === 'localhost' ? '127.0.0.1' : (process.env.DB_HOST || '127.0.0.1'),
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'marketplacex',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: false,
  logging: false,
});

// Category definitions with product templates
const categoryTemplates: Record<string, Array<{ name: string; price: number; originalPrice: number; description: string }>> = {
  beauty: [
    { name: 'ครีมบำรุงหน้า SPF50+', price: 890, originalPrice: 1290, description: 'ครีมบำรุงหน้าพร้อมกันแดด SPF50+ ป้องกันรังสี UV' },
    { name: 'เซรั่มวิตามินซี', price: 1290, originalPrice: 1790, description: 'เซรั่มวิตามินซีเข้มข้น 20% กระชับรูขุมขน' },
    { name: 'มาส์กหน้าด้วยโคลน', price: 490, originalPrice: 790, description: 'มาส์กหน้าด้วยโคลนธรรมชาติ ทำความสะอาดลึก' },
    { name: 'โทนเนอร์ปรับสภาพผิว', price: 690, originalPrice: 990, description: 'โทนเนอร์ปรับสภาพผิวให้เรียบเนียน' },
    { name: 'ครีมลดรอยดำ', price: 1190, originalPrice: 1590, description: 'ครีมลดรอยดำและจุดด่างดำ' },
    { name: 'อายครีมลดริ้วรอย', price: 1490, originalPrice: 1990, description: 'อายครีมลดริ้วรอยรอบดวงตา' },
    { name: 'ลิปสติกแมท', price: 390, originalPrice: 590, description: 'ลิปสติกแมทติดทนนาน 12 ชั่วโมง' },
    { name: 'รองพื้นครีม', price: 890, originalPrice: 1290, description: 'รองพื้นครีมปกปิดดี เนื้อบางเบา' },
    { name: 'มาสคาร่า', price: 490, originalPrice: 790, description: 'มาสคาร่าทำขนตายาวและหนา' },
    { name: 'อายแชโดว์พาเลท', price: 1290, originalPrice: 1790, description: 'อายแชโดว์พาเลท 12 สี' },
  ],
  health: [
    { name: 'วิตามินรวม', price: 890, originalPrice: 1290, description: 'วิตามินรวมสำหรับผู้ใหญ่' },
    { name: 'วิตามินดี3', price: 690, originalPrice: 990, description: 'วิตามินดี3 เสริมแคลเซียม' },
    { name: 'โปรไบโอติก', price: 1190, originalPrice: 1590, description: 'โปรไบโอติกสำหรับระบบย่อยอาหาร' },
    { name: 'น้ำมันปลาโอเมก้า3', price: 1290, originalPrice: 1790, description: 'น้ำมันปลาโอเมก้า3 บำรุงสมอง' },
    { name: 'แคลเซียมเม็ด', price: 490, originalPrice: 790, description: 'แคลเซียมเม็ดเสริมกระดูก' },
    { name: 'วิตามินซีเม็ด', price: 390, originalPrice: 590, description: 'วิตามินซีเม็ด 1000mg' },
    { name: 'กลูต้าไธโอน', price: 1490, originalPrice: 1990, description: 'กลูต้าไธโอนผิวขาวใส' },
    { name: 'คอลลาเจนผง', price: 1190, originalPrice: 1590, description: 'คอลลาเจนผงบำรุงผิว' },
    { name: 'เครื่องวัดความดัน', price: 1990, originalPrice: 2990, description: 'เครื่องวัดความดันอัตโนมัติ' },
    { name: 'เครื่องวัดอุณหภูมิ', price: 390, originalPrice: 590, description: 'เครื่องวัดอุณหภูมิดิจิตอล' },
  ],
  'mens-fashion': [
    { name: 'เสื้อโปโล', price: 890, originalPrice: 1290, description: 'เสื้อโปโลผ้าคอตตอน 100%' },
    { name: 'เสื้อเชิ้ต', price: 1190, originalPrice: 1590, description: 'เสื้อเชิ้ตผ้าคอตตอน' },
    { name: 'กางเกงยีนส์', price: 1990, originalPrice: 2990, description: 'กางเกงยีนส์สลิมฟิต' },
    { name: 'กางเกงขาสั้น', price: 690, originalPrice: 990, description: 'กางเกงขาสั้นผ้าคอตตอน' },
    { name: 'เสื้อแจ็คเก็ต', price: 2490, originalPrice: 3490, description: 'เสื้อแจ็คเก็ตกันลม' },
    { name: 'เสื้อฮู้ด', price: 1490, originalPrice: 1990, description: 'เสื้อฮู้ดผ้าฝ้าย' },
    { name: 'กางเกงวอร์ม', price: 1190, originalPrice: 1590, description: 'กางเกงวอร์มออกกำลังกาย' },
    { name: 'เสื้อทีเชิ้ต', price: 490, originalPrice: 790, description: 'เสื้อทีเชิ้ตผ้าคอตตอน' },
    { name: 'กางเกงขายาว', price: 1290, originalPrice: 1790, description: 'กางเกงขายาวผ้าคอตตอน' },
    { name: 'เสื้อสูท', price: 4990, originalPrice: 6990, description: 'เสื้อสูทผ้าขนสัตว์' },
  ],
  'womens-fashion': [
    { name: 'เดรส', price: 1290, originalPrice: 1790, description: 'เดรสผ้าคอตตอน' },
    { name: 'เสื้อบลouse', price: 990, originalPrice: 1390, description: 'เสื้อบลouseผ้าคอตตอน' },
    { name: 'กระโปรง', price: 890, originalPrice: 1290, description: 'กระโปรงผ้าคอตตอน' },
    { name: 'กางเกงยีนส์', price: 1790, originalPrice: 2490, description: 'กางเกงยีนส์สลิมฟิต' },
    { name: 'เสื้อแจ็คเก็ต', price: 2190, originalPrice: 2990, description: 'เสื้อแจ็คเก็ตเดนิม' },
    { name: 'เสื้อฮู้ด', price: 1390, originalPrice: 1890, description: 'เสื้อฮู้ดผ้าฝ้าย' },
    { name: 'กางเกงขาสั้น', price: 690, originalPrice: 990, description: 'กางเกงขาสั้นผ้าคอตตอน' },
    { name: 'เสื้อทีเชิ้ต', price: 490, originalPrice: 790, description: 'เสื้อทีเชิ้ตผ้าคอตตอน' },
    { name: 'กางเกงขายาว', price: 1190, originalPrice: 1590, description: 'กางเกงขายาวผ้าคอตตอน' },
    { name: 'เสื้อคลุม', price: 1490, originalPrice: 1990, description: 'เสื้อคลุมผ้าคอตตอน' },
  ],
  bags: [
    { name: 'กระเป๋าเป้', price: 1290, originalPrice: 1790, description: 'กระเป๋าเป้ผ้าแคนวาส' },
    { name: 'กระเป๋าถือ', price: 990, originalPrice: 1390, description: 'กระเป๋าถือหนังแท้' },
    { name: 'กระเป๋าโท้ท', price: 1490, originalPrice: 1990, description: 'กระเป๋าโท้ทหนังแท้' },
    { name: 'กระเป๋าเป้สะพายหลัง', price: 1190, originalPrice: 1590, description: 'กระเป๋าเป้สะพายหลังกันน้ำ' },
    { name: 'กระเป๋าแฟชั่น', price: 890, originalPrice: 1290, description: 'กระเป๋าแฟชั่นผ้าแคนวาส' },
    { name: 'กระเป๋าเดินทาง', price: 2490, originalPrice: 3490, description: 'กระเป๋าเดินทางล้อลาก' },
    { name: 'กระเป๋าเป้คอมพิวเตอร์', price: 1790, originalPrice: 2490, description: 'กระเป๋าเป้คอมพิวเตอร์ 15 นิ้ว' },
    { name: 'กระเป๋าเล็ก', price: 690, originalPrice: 990, description: 'กระเป๋าเล็กสำหรับใส่ของใช้' },
    { name: 'กระเป๋าเป้กีฬา', price: 1390, originalPrice: 1890, description: 'กระเป๋าเป้กีฬากันน้ำ' },
    { name: 'กระเป๋าแฟชั่น', price: 1090, originalPrice: 1490, description: 'กระเป๋าแฟชั่นหนังเทียม' },
  ],
  'mens-shoes': [
    { name: 'รองเท้าผ้าใบ', price: 1990, originalPrice: 2990, description: 'รองเท้าผ้าใบสปอร์ต' },
    { name: 'รองเท้าผ้าใบคลาสสิก', price: 1490, originalPrice: 1990, description: 'รองเท้าผ้าใบคลาสสิก' },
    { name: 'รองเท้าผ้าใบวิ่ง', price: 2490, originalPrice: 3490, description: 'รองเท้าผ้าใบวิ่งกันกระแทก' },
    { name: 'รองเท้าหนัง', price: 2990, originalPrice: 3990, description: 'รองเท้าหนังสำหรับงาน' },
    { name: 'รองเท้าผ้าใบแฟชั่น', price: 1790, originalPrice: 2490, description: 'รองเท้าผ้าใบแฟชั่น' },
    { name: 'รองเท้าผ้าใบสปอร์ต', price: 2190, originalPrice: 2990, description: 'รองเท้าผ้าใบสปอร์ต' },
    { name: 'รองเท้าผ้าใบแฟชั่น', price: 1690, originalPrice: 2290, description: 'รองเท้าผ้าใบแฟชั่น' },
    { name: 'รองเท้าผ้าใบคลาสสิก', price: 1390, originalPrice: 1890, description: 'รองเท้าผ้าใบคลาสสิก' },
    { name: 'รองเท้าผ้าใบสปอร์ต', price: 1990, originalPrice: 2790, description: 'รองเท้าผ้าใบสปอร์ต' },
    { name: 'รองเท้าผ้าใบแฟชั่น', price: 1590, originalPrice: 2190, description: 'รองเท้าผ้าใบแฟชั่น' },
  ],
  'womens-shoes': [
    { name: 'รองเท้าส้นสูง', price: 1290, originalPrice: 1790, description: 'รองเท้าส้นสูง 5 นิ้ว' },
    { name: 'รองเท้าผ้าใบ', price: 1790, originalPrice: 2490, description: 'รองเท้าผ้าใบแฟชั่น' },
    { name: 'รองเท้าแตะ', price: 490, originalPrice: 790, description: 'รองเท้าแตะผ้าใบ' },
    { name: 'รองเท้าบูท', price: 2490, originalPrice: 3490, description: 'รองเท้าบูทหนังแท้' },
    { name: 'รองเท้าส้นเตี้ย', price: 990, originalPrice: 1390, description: 'รองเท้าส้นเตี้ยแฟชั่น' },
    { name: 'รองเท้าผ้าใบวิ่ง', price: 2190, originalPrice: 2990, description: 'รองเท้าผ้าใบวิ่งกันกระแทก' },
    { name: 'รองเท้าส้นสูง', price: 1190, originalPrice: 1690, description: 'รองเท้าส้นสูง 3 นิ้ว' },
    { name: 'รองเท้าผ้าใบแฟชั่น', price: 1590, originalPrice: 2190, description: 'รองเท้าผ้าใบแฟชั่น' },
    { name: 'รองเท้าแตะ', price: 390, originalPrice: 590, description: 'รองเท้าแตะผ้าใบ' },
    { name: 'รองเท้าบูท', price: 2290, originalPrice: 3190, description: 'รองเท้าบูทหนังเทียม' },
  ],
  jewelry: [
    { name: 'สร้อยคอทองคำ', price: 8990, originalPrice: 12990, description: 'สร้อยคอทองคำ 18K' },
    { name: 'แหวนทองคำ', price: 4990, originalPrice: 6990, description: 'แหวนทองคำ 18K' },
    { name: 'ต่างหูทองคำ', price: 3990, originalPrice: 5990, description: 'ต่างหูทองคำ 18K' },
    { name: 'สร้อยข้อมือ', price: 2990, originalPrice: 3990, description: 'สร้อยข้อมือเงินแท้' },
    { name: 'แหวนเงิน', price: 1990, originalPrice: 2990, description: 'แหวนเงินแท้' },
    { name: 'ต่างหูเงิน', price: 1490, originalPrice: 1990, description: 'ต่างหูเงินแท้' },
    { name: 'สร้อยคอเงิน', price: 2490, originalPrice: 3490, description: 'สร้อยคอเงินแท้' },
    { name: 'แหวนทองคำ', price: 4490, originalPrice: 6490, description: 'แหวนทองคำ 14K' },
    { name: 'ต่างหูทองคำ', price: 3490, originalPrice: 4990, description: 'ต่างหูทองคำ 14K' },
    { name: 'สร้อยคอทองคำ', price: 7990, originalPrice: 10990, description: 'สร้อยคอทองคำ 14K' },
  ],
  watches: [
    { name: 'นาฬิกาข้อมือ', price: 2990, originalPrice: 3990, description: 'นาฬิกาข้อมือดิจิตอล' },
    { name: 'นาฬิกาข้อมือ', price: 4990, originalPrice: 6990, description: 'นาฬิกาข้อมืออะนาล็อก' },
    { name: 'นาฬิกาสมาร์ท', price: 3990, originalPrice: 5990, description: 'นาฬิกาสมาร์ทฟิตเนส' },
    { name: 'แว่นตากันแดด', price: 1290, originalPrice: 1790, description: 'แว่นตากันแดด UV400' },
    { name: 'แว่นสายตา', price: 1990, originalPrice: 2990, description: 'แว่นสายตาพร้อมเลนส์' },
    { name: 'นาฬิกาข้อมือ', price: 3490, originalPrice: 4990, description: 'นาฬิกาข้อมือสปอร์ต' },
    { name: 'นาฬิกาสมาร์ท', price: 4490, originalPrice: 6490, description: 'นาฬิกาสมาร์ทสุขภาพ' },
    { name: 'แว่นตากันแดด', price: 1090, originalPrice: 1590, description: 'แว่นตากันแดดแฟชั่น' },
    { name: 'แว่นสายตา', price: 1790, originalPrice: 2490, description: 'แว่นสายตาพร้อมเลนส์' },
    { name: 'นาฬิกาข้อมือ', price: 2490, originalPrice: 3490, description: 'นาฬิกาข้อมือคลาสสิก' },
  ],
  home: [
    { name: 'หมอนหนุน', price: 890, originalPrice: 1290, description: 'หมอนหนุนยางพารา' },
    { name: 'ผ้านวม', price: 1990, originalPrice: 2990, description: 'ผ้านวมผ้าคอตตอน' },
    { name: 'ผ้าปูที่นอน', price: 1290, originalPrice: 1790, description: 'ผ้าปูที่นอนผ้าคอตตอน' },
    { name: 'โคมไฟ', price: 1490, originalPrice: 1990, description: 'โคมไฟตั้งโต๊ะ LED' },
    { name: 'กระถางต้นไม้', price: 490, originalPrice: 790, description: 'กระถางต้นไม้เซรามิก' },
    { name: 'พรม', price: 2490, originalPrice: 3490, description: 'พรมผ้าแคนวาส' },
    { name: 'ผ้าม่าน', price: 1790, originalPrice: 2490, description: 'ผ้าม่านกันแสง' },
    { name: 'โคมไฟ', price: 1190, originalPrice: 1690, description: 'โคมไฟแขวน LED' },
    { name: 'กระถางต้นไม้', price: 390, originalPrice: 590, description: 'กระถางต้นไม้พลาสติก' },
    { name: 'พรม', price: 2190, originalPrice: 3090, description: 'พรมผ้าแคนวาส' },
  ],
  electronics: [
    { name: 'หูฟังบลูทูธ', price: 1290, originalPrice: 1790, description: 'หูฟังบลูทูธไร้สาย' },
    { name: 'ลำโพงบลูทูธ', price: 1990, originalPrice: 2990, description: 'ลำโพงบลูทูธพกพา' },
    { name: 'สายชาร์จ', price: 390, originalPrice: 590, description: 'สายชาร์จ USB-C' },
    { name: 'พาวเวอร์แบงค์', price: 1290, originalPrice: 1790, description: 'พาวเวอร์แบงค์ 20000mAh' },
    { name: 'เมาส์ไร้สาย', price: 890, originalPrice: 1290, description: 'เมาส์ไร้สายบลูทูธ' },
    { name: 'คีย์บอร์ดไร้สาย', price: 1490, originalPrice: 1990, description: 'คีย์บอร์ดไร้สายบลูทูธ' },
    { name: 'หูฟังบลูทูธ', price: 1090, originalPrice: 1590, description: 'หูฟังบลูทูธสปอร์ต' },
    { name: 'ลำโพงบลูทูธ', price: 1790, originalPrice: 2490, description: 'ลำโพงบลูทูธเสียงดัง' },
    { name: 'สายชาร์จ', price: 290, originalPrice: 490, description: 'สายชาร์จ Lightning' },
    { name: 'พาวเวอร์แบงค์', price: 1190, originalPrice: 1690, description: 'พาวเวอร์แบงค์ 10000mAh' },
  ],
  mobile: [
    { name: 'สมาร์ทโฟน', price: 8990, originalPrice: 12990, description: 'สมาร์ทโฟน 128GB' },
    { name: 'แท็บเล็ต', price: 5990, originalPrice: 8990, description: 'แท็บเล็ต 10 นิ้ว' },
    { name: 'สมาร์ทโฟน', price: 7990, originalPrice: 10990, description: 'สมาร์ทโฟน 64GB' },
    { name: 'แท็บเล็ต', price: 4990, originalPrice: 7990, description: 'แท็บเล็ต 8 นิ้ว' },
    { name: 'สมาร์ทโฟน', price: 6990, originalPrice: 9990, description: 'สมาร์ทโฟน 32GB' },
    { name: 'แท็บเล็ต', price: 4490, originalPrice: 6990, description: 'แท็บเล็ต 7 นิ้ว' },
    { name: 'สมาร์ทโฟน', price: 5990, originalPrice: 8990, description: 'สมาร์ทโฟน 16GB' },
    { name: 'แท็บเล็ต', price: 3990, originalPrice: 5990, description: 'แท็บเล็ต 9 นิ้ว' },
    { name: 'สมาร์ทโฟน', price: 4990, originalPrice: 7990, description: 'สมาร์ทโฟน 8GB' },
    { name: 'แท็บเล็ต', price: 3490, originalPrice: 5490, description: 'แท็บเล็ต 6 นิ้ว' },
  ],
  appliances: [
    { name: 'พัดลม', price: 1490, originalPrice: 1990, description: 'พัดลมตั้งพื้น' },
    { name: 'ตู้เย็น', price: 12990, originalPrice: 17990, description: 'ตู้เย็น 2 ประตู' },
    { name: 'เครื่องซักผ้า', price: 8990, originalPrice: 12990, description: 'เครื่องซักผ้าอัตโนมัติ' },
    { name: 'เตาไมโครเวฟ', price: 2990, originalPrice: 3990, description: 'เตาไมโครเวฟ 20L' },
    { name: 'เครื่องปั่น', price: 1990, originalPrice: 2990, description: 'เครื่องปั่นน้ำผลไม้' },
    { name: 'เครื่องทำน้ำอุ่น', price: 3990, originalPrice: 5990, description: 'เครื่องทำน้ำอุ่นไฟฟ้า' },
    { name: 'พัดลม', price: 1290, originalPrice: 1790, description: 'พัดลมติดผนัง' },
    { name: 'ตู้เย็น', price: 10990, originalPrice: 14990, description: 'ตู้เย็น 1 ประตู' },
    { name: 'เครื่องซักผ้า', price: 7990, originalPrice: 11990, description: 'เครื่องซักผ้าครึ่งอัตโนมัติ' },
    { name: 'เตาไมโครเวฟ', price: 2490, originalPrice: 3490, description: 'เตาไมโครเวฟ 15L' },
  ],
  computers: [
    { name: 'แล็ปท็อป', price: 19990, originalPrice: 24990, description: 'แล็ปท็อป 15 นิ้ว' },
    { name: 'คอมพิวเตอร์ตั้งโต๊ะ', price: 24990, originalPrice: 29990, description: 'คอมพิวเตอร์ตั้งโต๊ะ' },
    { name: 'แล็ปท็อป', price: 17990, originalPrice: 22990, description: 'แล็ปท็อป 14 นิ้ว' },
    { name: 'คอมพิวเตอร์ตั้งโต๊ะ', price: 21990, originalPrice: 26990, description: 'คอมพิวเตอร์ตั้งโต๊ะ' },
    { name: 'แล็ปท็อป', price: 15990, originalPrice: 20990, description: 'แล็ปท็อป 13 นิ้ว' },
    { name: 'คอมพิวเตอร์ตั้งโต๊ะ', price: 19990, originalPrice: 24990, description: 'คอมพิวเตอร์ตั้งโต๊ะ' },
    { name: 'แล็ปท็อป', price: 13990, originalPrice: 18990, description: 'แล็ปท็อป 12 นิ้ว' },
    { name: 'คอมพิวเตอร์ตั้งโต๊ะ', price: 17990, originalPrice: 22990, description: 'คอมพิวเตอร์ตั้งโต๊ะ' },
    { name: 'แล็ปท็อป', price: 11990, originalPrice: 16990, description: 'แล็ปท็อป 11 นิ้ว' },
    { name: 'คอมพิวเตอร์ตั้งโต๊ะ', price: 15990, originalPrice: 20990, description: 'คอมพิวเตอร์ตั้งโต๊ะ' },
  ],
  cameras: [
    { name: 'กล้องดิจิตอล', price: 8990, originalPrice: 12990, description: 'กล้องดิจิตอล 20MP' },
    { name: 'กล้องแอคชั่น', price: 4990, originalPrice: 7990, description: 'กล้องแอคชั่นกันน้ำ' },
    { name: 'เลนส์กล้อง', price: 5990, originalPrice: 8990, description: 'เลนส์กล้อง 50mm' },
    { name: 'ขาตั้งกล้อง', price: 1990, originalPrice: 2990, description: 'ขาตั้งกล้องอลูมิเนียม' },
    { name: 'กล้องดิจิตอล', price: 7990, originalPrice: 11990, description: 'กล้องดิจิตอล 16MP' },
    { name: 'กล้องแอคชั่น', price: 4490, originalPrice: 7490, description: 'กล้องแอคชั่นกันน้ำ' },
    { name: 'เลนส์กล้อง', price: 5490, originalPrice: 8490, description: 'เลนส์กล้อง 35mm' },
    { name: 'ขาตั้งกล้อง', price: 1790, originalPrice: 2790, description: 'ขาตั้งกล้องคาร์บอน' },
    { name: 'กล้องดิจิตอล', price: 6990, originalPrice: 10990, description: 'กล้องดิจิตอล 12MP' },
    { name: 'กล้องแอคชั่น', price: 3990, originalPrice: 6990, description: 'กล้องแอคชั่นกันน้ำ' },
  ],
  food: [
    { name: 'ขนมขบเคี้ยว', price: 90, originalPrice: 150, description: 'ขนมขบเคี้ยว 100g' },
    { name: 'เครื่องดื่ม', price: 50, originalPrice: 80, description: 'เครื่องดื่ม 500ml' },
    { name: 'ขนมขบเคี้ยว', price: 80, originalPrice: 130, description: 'ขนมขบเคี้ยว 80g' },
    { name: 'เครื่องดื่ม', price: 40, originalPrice: 70, description: 'เครื่องดื่ม 350ml' },
    { name: 'ขนมขบเคี้ยว', price: 70, originalPrice: 120, description: 'ขนมขบเคี้ยว 60g' },
    { name: 'เครื่องดื่ม', price: 30, originalPrice: 60, description: 'เครื่องดื่ม 250ml' },
    { name: 'ขนมขบเคี้ยว', price: 60, originalPrice: 110, description: 'ขนมขบเคี้ยว 50g' },
    { name: 'เครื่องดื่ม', price: 20, originalPrice: 50, description: 'เครื่องดื่ม 200ml' },
    { name: 'ขนมขบเคี้ยว', price: 50, originalPrice: 100, description: 'ขนมขบเคี้ยว 40g' },
    { name: 'เครื่องดื่ม', price: 10, originalPrice: 40, description: 'เครื่องดื่ม 150ml' },
  ],
  toys: [
    { name: 'ของเล่นเด็ก', price: 490, originalPrice: 790, description: 'ของเล่นเด็ก 3+ ปี' },
    { name: 'ตุ๊กตา', price: 690, originalPrice: 990, description: 'ตุ๊กตาผ้า' },
    { name: 'ของเล่นเด็ก', price: 390, originalPrice: 690, description: 'ของเล่นเด็ก 2+ ปี' },
    { name: 'ตุ๊กตา', price: 590, originalPrice: 890, description: 'ตุ๊กตาพลาสติก' },
    { name: 'ของเล่นเด็ก', price: 290, originalPrice: 590, description: 'ของเล่นเด็ก 1+ ปี' },
    { name: 'ตุ๊กตา', price: 490, originalPrice: 790, description: 'ตุ๊กตาผ้า' },
    { name: 'ของเล่นเด็ก', price: 190, originalPrice: 490, description: 'ของเล่นเด็ก 0+ ปี' },
    { name: 'ตุ๊กตา', price: 390, originalPrice: 690, description: 'ตุ๊กตาพลาสติก' },
    { name: 'ของเล่นเด็ก', price: 90, originalPrice: 390, description: 'ของเล่นเด็กแรกเกิด' },
    { name: 'ตุ๊กตา', price: 290, originalPrice: 590, description: 'ตุ๊กตาผ้า' },
  ],
  sports: [
    { name: 'รองเท้าวิ่ง', price: 2490, originalPrice: 3490, description: 'รองเท้าวิ่งสปอร์ต' },
    { name: 'ลูกบอล', price: 490, originalPrice: 790, description: 'ลูกบอลฟุตบอล' },
    { name: 'รองเท้าวิ่ง', price: 2290, originalPrice: 3290, description: 'รองเท้าวิ่งกันกระแทก' },
    { name: 'ลูกบอล', price: 390, originalPrice: 690, description: 'ลูกบอลบาสเก็ตบอล' },
    { name: 'รองเท้าวิ่ง', price: 2090, originalPrice: 3090, description: 'รองเท้าวิ่งสปอร์ต' },
    { name: 'ลูกบอล', price: 290, originalPrice: 590, description: 'ลูกบอลวอลเลย์บอล' },
    { name: 'รองเท้าวิ่ง', price: 1890, originalPrice: 2890, description: 'รองเท้าวิ่งกันกระแทก' },
    { name: 'ลูกบอล', price: 190, originalPrice: 490, description: 'ลูกบอลเทนนิส' },
    { name: 'รองเท้าวิ่ง', price: 1690, originalPrice: 2690, description: 'รองเท้าวิ่งสปอร์ต' },
    { name: 'ลูกบอล', price: 90, originalPrice: 390, description: 'ลูกบอลปิงปอง' },
  ],
  pets: [
    { name: 'อาหารสุนัข', price: 490, originalPrice: 790, description: 'อาหารสุนัข 1kg' },
    { name: 'อาหารแมว', price: 390, originalPrice: 690, description: 'อาหารแมว 1kg' },
    { name: 'ของเล่นสุนัข', price: 290, originalPrice: 490, description: 'ของเล่นสุนัข' },
    { name: 'ของเล่นแมว', price: 190, originalPrice: 390, description: 'ของเล่นแมว' },
    { name: 'อาหารสุนัข', price: 390, originalPrice: 690, description: 'อาหารสุนัข 500g' },
    { name: 'อาหารแมว', price: 290, originalPrice: 590, description: 'อาหารแมว 500g' },
    { name: 'ของเล่นสุนัข', price: 190, originalPrice: 390, description: 'ของเล่นสุนัข' },
    { name: 'ของเล่นแมว', price: 90, originalPrice: 290, description: 'ของเล่นแมว' },
    { name: 'อาหารสุนัข', price: 290, originalPrice: 590, description: 'อาหารสุนัข 250g' },
    { name: 'อาหารแมว', price: 190, originalPrice: 490, description: 'อาหารแมว 250g' },
  ],
  games: [
    { name: 'เกมบอร์ด', price: 1290, originalPrice: 1790, description: 'เกมบอร์ดสำหรับครอบครัว' },
    { name: 'เกมการ์ด', price: 490, originalPrice: 790, description: 'เกมการ์ด 52 ใบ' },
    { name: 'เกมบอร์ด', price: 1190, originalPrice: 1690, description: 'เกมบอร์ดสำหรับเด็ก' },
    { name: 'เกมการ์ด', price: 390, originalPrice: 690, description: 'เกมการ์ด 36 ใบ' },
    { name: 'เกมบอร์ด', price: 1090, originalPrice: 1590, description: 'เกมบอร์ดสำหรับผู้ใหญ่' },
    { name: 'เกมการ์ด', price: 290, originalPrice: 590, description: 'เกมการ์ด 24 ใบ' },
    { name: 'เกมบอร์ด', price: 990, originalPrice: 1490, description: 'เกมบอร์ดสำหรับครอบครัว' },
    { name: 'เกมการ์ด', price: 190, originalPrice: 490, description: 'เกมการ์ด 18 ใบ' },
    { name: 'เกมบอร์ด', price: 890, originalPrice: 1390, description: 'เกมบอร์ดสำหรับเด็ก' },
    { name: 'เกมการ์ด', price: 90, originalPrice: 390, description: 'เกมการ์ด 12 ใบ' },
  ],
  automotive: [
    { name: 'ยางรถยนต์', price: 2990, originalPrice: 3990, description: 'ยางรถยนต์ 15 นิ้ว' },
    { name: 'แบตเตอรี่รถยนต์', price: 3990, originalPrice: 5990, description: 'แบตเตอรี่รถยนต์ 12V' },
    { name: 'ยางรถยนต์', price: 2790, originalPrice: 3790, description: 'ยางรถยนต์ 14 นิ้ว' },
    { name: 'แบตเตอรี่รถยนต์', price: 3790, originalPrice: 5790, description: 'แบตเตอรี่รถยนต์ 12V' },
    { name: 'ยางรถยนต์', price: 2590, originalPrice: 3590, description: 'ยางรถยนต์ 13 นิ้ว' },
    { name: 'แบตเตอรี่รถยนต์', price: 3590, originalPrice: 5590, description: 'แบตเตอรี่รถยนต์ 12V' },
    { name: 'ยางรถยนต์', price: 2390, originalPrice: 3390, description: 'ยางรถยนต์ 12 นิ้ว' },
    { name: 'แบตเตอรี่รถยนต์', price: 3390, originalPrice: 5390, description: 'แบตเตอรี่รถยนต์ 12V' },
    { name: 'ยางรถยนต์', price: 2190, originalPrice: 3190, description: 'ยางรถยนต์ 11 นิ้ว' },
    { name: 'แบตเตอรี่รถยนต์', price: 3190, originalPrice: 5190, description: 'แบตเตอรี่รถยนต์ 12V' },
  ],
  books: [
    { name: 'หนังสือ', price: 390, originalPrice: 590, description: 'หนังสือทั่วไป' },
    { name: 'สมุดบันทึก', price: 190, originalPrice: 290, description: 'สมุดบันทึก 100 หน้า' },
    { name: 'หนังสือ', price: 290, originalPrice: 490, description: 'หนังสือเด็ก' },
    { name: 'สมุดบันทึก', price: 90, originalPrice: 190, description: 'สมุดบันทึก 50 หน้า' },
    { name: 'หนังสือ', price: 190, originalPrice: 390, description: 'หนังสือการ์ตูน' },
    { name: 'สมุดบันทึก', price: 50, originalPrice: 90, description: 'สมุดบันทึก 25 หน้า' },
    { name: 'หนังสือ', price: 90, originalPrice: 290, description: 'หนังสือเรียน' },
    { name: 'สมุดบันทึก', price: 30, originalPrice: 50, description: 'สมุดบันทึก 10 หน้า' },
    { name: 'หนังสือ', price: 50, originalPrice: 190, description: 'หนังสือพิมพ์' },
    { name: 'สมุดบันทึก', price: 10, originalPrice: 30, description: 'สมุดบันทึก 5 หน้า' },
  ],
  tickets: [
    { name: 'บัตรกำนัล', price: 500, originalPrice: 500, description: 'บัตรกำนัล 500 บาท' },
    { name: 'บัตรกำนัล', price: 1000, originalPrice: 1000, description: 'บัตรกำนัล 1000 บาท' },
    { name: 'บัตรกำนัล', price: 1500, originalPrice: 1500, description: 'บัตรกำนัล 1500 บาท' },
    { name: 'บัตรกำนัล', price: 2000, originalPrice: 2000, description: 'บัตรกำนัล 2000 บาท' },
    { name: 'บัตรกำนัล', price: 2500, originalPrice: 2500, description: 'บัตรกำนัล 2500 บาท' },
    { name: 'บัตรกำนัล', price: 3000, originalPrice: 3000, description: 'บัตรกำนัล 3000 บาท' },
    { name: 'บัตรกำนัล', price: 3500, originalPrice: 3500, description: 'บัตรกำนัล 3500 บาท' },
    { name: 'บัตรกำนัล', price: 4000, originalPrice: 4000, description: 'บัตรกำนัล 4000 บาท' },
    { name: 'บัตรกำนัล', price: 4500, originalPrice: 4500, description: 'บัตรกำนัล 4500 บาท' },
    { name: 'บัตรกำนัล', price: 5000, originalPrice: 5000, description: 'บัตรกำนัล 5000 บาท' },
  ],
};

// Generate 100 products per category
function generateProductsForCategory(category: string): Array<{
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  stock: number;
  images: string[];
  categories: string[];
  status: ProductStatus;
  rating: number;
  reviewCount: number;
  sales: number;
}> {
  const templates = categoryTemplates[category] || [];
  const products: Array<{
    name: string;
    description: string;
    price: number;
    originalPrice: number;
    stock: number;
    images: string[];
    categories: string[];
    status: ProductStatus;
    rating: number;
    reviewCount: number;
    sales: number;
  }> = [];

  // Use templates and create variations to reach 100 products
  for (let i = 0; i < 100; i++) {
    const template = templates[i % templates.length];
    const variation = Math.floor(i / templates.length);
    
    let name = template.name;
    if (variation > 0) {
      name = `${template.name} (รุ่น ${variation + 1})`;
    }

    const rating = 3.5 + Math.random() * 1.5;
    const reviewCount = Math.floor(Math.random() * 5000);
    const sales = Math.floor(Math.random() * 10000);
    const stock = Math.floor(Math.random() * 100) + 10;
    
    // Add some price variation
    const priceVariation = 1 + (Math.random() - 0.5) * 0.2; // ±10%
    const price = Math.round(template.price * priceVariation);
    const originalPrice = Math.round(template.originalPrice * priceVariation);

    products.push({
      name,
      description: `${template.description}\n\nสินค้าคุณภาพสูงจากแบรนด์ชั้นนำ\n\nคุณสมบัติเด่น:\n- คุณภาพดีเยี่ยม\n- ราคาคุ้มค่า\n- ส่งฟรีทั่วประเทศ`,
      price,
      originalPrice,
      stock,
      images: [`https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800`],
      categories: [category],
      status: ProductStatus.ACTIVE,
      rating: Math.round(rating * 10) / 10,
      reviewCount,
      sales,
    });
  }

  return products;
}

async function seedProductsByCategory() {
  try {
    await AppDataSource.initialize();
    console.log('Database connected');

    const userRepository = AppDataSource.getRepository(User);
    const sellerRepository = AppDataSource.getRepository(Seller);
    const productRepository = AppDataSource.getRepository(Product);

    // Create or get admin user
    let adminUser = await userRepository.findOne({ where: { email: 'admin@marketplacex.com' } });
    if (!adminUser) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      adminUser = userRepository.create({
        email: 'admin@marketplacex.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: UserRole.ADMIN,
        isActive: true,
      });
      adminUser = await userRepository.save(adminUser);
      console.log('Created admin user');
    }

    // Create or get seller
    let seller = await sellerRepository.findOne({ where: { userId: adminUser.id } });
    if (!seller) {
      seller = sellerRepository.create({
        userId: adminUser.id,
        shopName: 'MarketplaceX Official Store',
        description: 'Official store of MarketplaceX',
        isActive: true,
      });
      seller = await sellerRepository.save(seller);
      console.log('Created seller');
    }

    // Get existing product names to avoid duplicates
    const existingProductNames = new Set(
      (await productRepository.find({ select: ['name'] })).map(p => p.name)
    );

    const categories = Object.keys(categoryTemplates);
    let totalCreated = 0;
    let totalSkipped = 0;

    // Generate products for each category
    for (const category of categories) {
      console.log(`\nProcessing category: ${category}...`);
      const products = generateProductsForCategory(category);
      let categoryCreated = 0;
      let categorySkipped = 0;

      for (const productData of products) {
        // Skip if product with same name already exists
        if (existingProductNames.has(productData.name)) {
          categorySkipped++;
          totalSkipped++;
          continue;
        }

        const product = productRepository.create({
          ...productData,
          sellerId: seller.id,
        });
        await productRepository.save(product);
        categoryCreated++;
        totalCreated++;
        existingProductNames.add(productData.name);
      }

      console.log(`  Created: ${categoryCreated}, Skipped: ${categorySkipped}`);
    }

    const totalProducts = await productRepository.count();
    console.log(`\n✅ Successfully seeded ${totalCreated} new products!`);
    if (totalSkipped > 0) {
      console.log(`⚠️  Skipped ${totalSkipped} products (already exist).`);
    }
    console.log(`📊 Total products in database: ${totalProducts}`);
    console.log(`\n📦 Products by category:`);
    
    // Count products by category
    for (const category of categories) {
      const count = await productRepository
        .createQueryBuilder('product')
        .where('product.categories LIKE :category', { category: `%${category}%` })
        .getCount();
      console.log(`  ${category}: ${count} products`);
    }

    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error seeding products:', error);
    await AppDataSource.destroy();
    process.exit(1);
  }
}

seedProductsByCategory();

