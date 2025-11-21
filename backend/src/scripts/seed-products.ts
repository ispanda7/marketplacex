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
  logging: true,
});

const sampleProducts = [
  {
    name: 'iPhone 15 Pro Max 256GB Titanium Blue',
    description: `iPhone 15 Pro Max นำเสนอประสบการณ์ที่เหนือกว่า ด้วยชิป A17 Pro ที่ทรงพลัง
กล้องระบบ 48MP ที่ถ่ายภาพได้สวยงาม และหน้าจอ Super Retina XDR ขนาด 6.7 นิ้ว

คุณสมบัติเด่น:
- ชิป A17 Pro 3nm
- กล้องหลัก 48MP พร้อมระบบ Optical Zoom
- หน้าจอ Super Retina XDR 6.7 นิ้ว
- ระบบป้องกันน้ำและฝุ่น IP68
- ระบบชาร์จไร้สาย MagSafe
- ระบบ Face ID ที่รวดเร็วและปลอดภัย`,
    price: 45900,
    originalPrice: 49900,
    stock: 50,
    images: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
    ],
    categories: ['electronics', 'smartphones'],
    status: ProductStatus.ACTIVE,
    rating: 4.5,
    reviewCount: 1234,
    sales: 12500,
  },
  {
    name: 'Samsung Galaxy S24 Ultra 512GB',
    description: `Samsung Galaxy S24 Ultra มาพร้อมกับ S Pen และกล้อง 200MP ที่ถ่ายภาพได้คมชัด
หน้าจอ Dynamic AMOLED 2X ขนาด 6.8 นิ้ว และชิป Snapdragon 8 Gen 3

คุณสมบัติเด่น:
- กล้องหลัก 200MP
- S Pen ในตัว
- หน้าจอ Dynamic AMOLED 2X 6.8 นิ้ว
- ชิป Snapdragon 8 Gen 3
- แบตเตอรี่ 5000 mAh`,
    price: 42900,
    originalPrice: 45900,
    stock: 30,
    images: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800',
    ],
    categories: ['electronics', 'smartphones'],
    status: ProductStatus.ACTIVE,
    rating: 4.7,
    reviewCount: 856,
    sales: 8900,
  },
  {
    name: 'MacBook Pro 14" M3 Pro 1TB',
    description: `MacBook Pro 14 นิ้ว พร้อมชิป M3 Pro ที่ทรงพลัง เหมาะสำหรับงานที่ต้องการประสิทธิภาพสูง
หน้าจอ Liquid Retina XDR และแบตเตอรี่ที่ใช้งานได้นานถึง 18 ชั่วโมง

คุณสมบัติเด่น:
- ชิป M3 Pro
- หน้าจอ Liquid Retina XDR 14.2 นิ้ว
- หน่วยความจำ 1TB SSD
- แบตเตอรี่ใช้งานได้นาน 18 ชั่วโมง
- ระบบเสียง 6 ลำโพง`,
    price: 89900,
    originalPrice: 99900,
    stock: 25,
    images: [
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800',
    ],
    categories: ['electronics', 'laptops'],
    status: ProductStatus.ACTIVE,
    rating: 4.8,
    reviewCount: 567,
    sales: 3200,
  },
  {
    name: 'AirPods Pro 2nd Gen with USB-C',
    description: `AirPods Pro รุ่นที่ 2 พร้อมช่องเสียบ USB-C
ระบบ Active Noise Cancellation และ Spatial Audio ที่ให้ประสบการณ์การฟังที่ดีเยี่ยม

คุณสมบัติเด่น:
- Active Noise Cancellation
- Spatial Audio
- ช่องเสียบ USB-C
- ใช้งานได้นาน 6 ชั่วโมง (ANC เปิด)
- กล่องชาร์จ MagSafe`,
    price: 8900,
    originalPrice: 9900,
    stock: 100,
    images: [
      'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=800',
    ],
    categories: ['electronics', 'audio'],
    status: ProductStatus.ACTIVE,
    rating: 4.6,
    reviewCount: 2341,
    sales: 15600,
  },
  {
    name: 'iPad Pro 12.9" M2 256GB',
    description: `iPad Pro 12.9 นิ้ว พร้อมชิป M2 ที่ทรงพลัง
หน้าจอ Liquid Retina XDR และรองรับ Apple Pencil และ Magic Keyboard

คุณสมบัติเด่น:
- ชิป M2
- หน้าจอ Liquid Retina XDR 12.9 นิ้ว
- หน่วยความจำ 256GB
- รองรับ Apple Pencil 2
- รองรับ Magic Keyboard`,
    price: 39900,
    originalPrice: 42900,
    stock: 40,
    images: [
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800',
    ],
    categories: ['electronics', 'tablets'],
    status: ProductStatus.ACTIVE,
    rating: 4.7,
    reviewCount: 1234,
    sales: 5600,
  },
  {
    name: 'Sony WH-1000XM5 Wireless Headphones',
    description: `หูฟังไร้สาย Sony WH-1000XM5 พร้อมระบบ Active Noise Cancellation ที่ดีที่สุด
เสียงคุณภาพสูงและใช้งานได้นาน 30 ชั่วโมง

คุณสมบัติเด่น:
- Active Noise Cancellation
- ใช้งานได้นาน 30 ชั่วโมง
- รองรับ Quick Charge
- ระบบเสียง Hi-Res Audio
- Touch Control`,
    price: 12900,
    originalPrice: 14900,
    stock: 60,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
    ],
    categories: ['electronics', 'audio'],
    status: ProductStatus.ACTIVE,
    rating: 4.9,
    reviewCount: 3456,
    sales: 18900,
  },
  {
    name: 'Apple Watch Series 9 GPS 45mm',
    description: `Apple Watch Series 9 พร้อมชิป S9 SiP ที่เร็วขึ้น
หน้าจอ Always-On Retina และฟีเจอร์สุขภาพที่ครบถ้วน

คุณสมบัติเด่น:
- ชิป S9 SiP
- หน้าจอ Always-On Retina
- ระบบวัดออกซิเจนในเลือด
- ECG และ Fall Detection
- ใช้งานได้นาน 18 ชั่วโมง`,
    price: 14900,
    originalPrice: 16900,
    stock: 45,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
    ],
    categories: ['electronics', 'wearables'],
    status: ProductStatus.ACTIVE,
    rating: 4.8,
    reviewCount: 2345,
    sales: 11200,
  },
  {
    name: 'Canon EOS R6 Mark II Mirrorless Camera',
    description: `กล้อง Mirrorless Canon EOS R6 Mark II พร้อมเซ็นเซอร์ Full-Frame 24.2MP
ระบบ Auto Focus ที่เร็วและแม่นยำ และถ่ายวิดีโอ 4K 60fps

คุณสมบัติเด่น:
- เซ็นเซอร์ Full-Frame 24.2MP
- ระบบ Auto Focus 1053 จุด
- ถ่ายวิดีโอ 4K 60fps
- Image Stabilization 5-Axis
- รองรับ Dual Pixel CMOS AF`,
    price: 89900,
    originalPrice: 99900,
    stock: 15,
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
    ],
    categories: ['electronics', 'cameras'],
    status: ProductStatus.ACTIVE,
    rating: 4.9,
    reviewCount: 456,
    sales: 890,
  },
  {
    name: 'Nike Air Max 90 Premium',
    description: `รองเท้าผ้าใบ Nike Air Max 90 Premium
ดีไซน์คลาสสิกที่โดดเด่น พร้อมเทคโนโลยี Air Max ที่ให้ความนุ่มสบาย

คุณสมบัติเด่น:
- เทคโนโลยี Air Max
- วัสดุคุณภาพสูง
- ดีไซน์คลาสสิก
- สี Premium`,
    price: 4900,
    originalPrice: 5900,
    stock: 80,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
    ],
    categories: ['fashion', 'shoes'],
    status: ProductStatus.ACTIVE,
    rating: 4.6,
    reviewCount: 1234,
    sales: 5600,
  },
  {
    name: 'Adidas Ultraboost 22 Running Shoes',
    description: `รองเท้าวิ่ง Adidas Ultraboost 22
เทคโนโลยี Boost ที่ให้พลังงานคืนตัวและความนุ่มสบายสูงสุด

คุณสมบัติเด่น:
- เทคโนโลยี Boost
- Primeknit Upper
- Continental Rubber Outsole
- ดีไซน์สำหรับการวิ่ง`,
    price: 5900,
    originalPrice: 6900,
    stock: 70,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
    ],
    categories: ['fashion', 'shoes', 'sports'],
    status: ProductStatus.ACTIVE,
    rating: 4.7,
    reviewCount: 2345,
    sales: 8900,
  },
  {
    name: 'Samsung 55" QLED 4K Smart TV',
    description: `ทีวี Samsung QLED 4K ขนาด 55 นิ้ว
เทคโนโลยี Quantum Dot ที่ให้สีสันสวยงามและคมชัด

คุณสมบัติเด่น:
- หน้าจอ QLED 4K 55 นิ้ว
- เทคโนโลยี Quantum Dot
- Smart TV Platform
- HDR10+ Support
- ระบบเสียง Dolby Atmos`,
    price: 29900,
    originalPrice: 34900,
    stock: 20,
    images: [
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800',
    ],
    categories: ['electronics', 'home'],
    status: ProductStatus.ACTIVE,
    rating: 4.8,
    reviewCount: 1234,
    sales: 3400,
  },
  {
    name: 'Dyson V15 Detect Cordless Vacuum',
    description: `เครื่องดูดฝุ่นไร้สาย Dyson V15 Detect
เทคโนโลยี Laser ที่แสดงฝุ่นที่มองไม่เห็น และมอเตอร์ Hyperdymium

คุณสมบัติเด่น:
- เทคโนโลยี Laser Detection
- มอเตอร์ Hyperdymium
- ใช้งานได้นาน 60 นาที
- ระบบกรอง HEPA
- ดีไซน์ไร้สาย`,
    price: 24900,
    originalPrice: 27900,
    stock: 35,
    images: [
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800',
    ],
    categories: ['home', 'electronics'],
    status: ProductStatus.ACTIVE,
    rating: 4.9,
    reviewCount: 2345,
    sales: 4500,
  },
];

// Generate more products to reach 100+
function generateMoreProducts(): typeof sampleProducts {
  const moreProducts: typeof sampleProducts = [];
  const imageIds = [
    '1592750475338-74b7b21085ab',
    '1610945265064-0e34e5519bbf',
    '1541807084-5c52b6b3adef',
    '1606220945770-b5b6c2c55bf1',
    '1544244015-0df4b3ffc6b0',
    '1505740420928-5e560c06d30e',
    '1523275335684-37898b6baf30',
    '1511707171634-5f897ff02aa9',
    '1498049794561-7780e7231661',
    '1542291026-7eec264c27ff',
    '1593359677879-a4bb92f829d1',
    '1556911220-bff31c812dba',
  ];

  // Electronics - Smartphones variations
  const phoneModels = [
    { name: 'iPhone 15 Pro 128GB', price: 39900, originalPrice: 42900 },
    { name: 'iPhone 15 Plus 256GB', price: 35900, originalPrice: 38900 },
    { name: 'iPhone 15 128GB', price: 32900, originalPrice: 35900 },
    { name: 'Samsung Galaxy S24+ 256GB', price: 34900, originalPrice: 37900 },
    { name: 'Samsung Galaxy S24 128GB', price: 27900, originalPrice: 30900 },
    { name: 'Google Pixel 8 Pro 256GB', price: 32900, originalPrice: 35900 },
    { name: 'Google Pixel 8 128GB', price: 24900, originalPrice: 27900 },
    { name: 'Xiaomi 14 Pro 256GB', price: 27900, originalPrice: 30900 },
    { name: 'OnePlus 12 256GB', price: 25900, originalPrice: 28900 },
    { name: 'OPPO Find X6 Pro 512GB', price: 34900, originalPrice: 37900 },
  ];

  // Electronics - Laptops variations
  const laptopModels = [
    { name: 'MacBook Pro 16" M3 Max 1TB', price: 109900, originalPrice: 119900 },
    { name: 'MacBook Pro 14" M3 Pro 512GB', price: 79900, originalPrice: 89900 },
    { name: 'MacBook Air 15" M2 256GB', price: 42900, originalPrice: 47900 },
    { name: 'Dell XPS 15 512GB', price: 59900, originalPrice: 69900 },
    { name: 'HP Spectre x360 14" 1TB', price: 54900, originalPrice: 64900 },
    { name: 'Lenovo ThinkPad X1 Carbon 512GB', price: 59900, originalPrice: 69900 },
    { name: 'ASUS ROG Zephyrus G14 1TB', price: 69900, originalPrice: 79900 },
    { name: 'Acer Predator Helios 16 1TB', price: 64900, originalPrice: 74900 },
    { name: 'MSI Stealth 15M 512GB', price: 57900, originalPrice: 67900 },
    { name: 'Razer Blade 15 1TB', price: 89900, originalPrice: 99900 },
  ];

  // Electronics - Tablets variations
  const tabletModels = [
    { name: 'iPad Pro 11" M2 256GB', price: 34900, originalPrice: 37900 },
    { name: 'iPad Air 256GB', price: 22900, originalPrice: 25900 },
    { name: 'iPad 10th Gen 256GB', price: 14900, originalPrice: 17900 },
    { name: 'Samsung Galaxy Tab S9+ 256GB', price: 32900, originalPrice: 35900 },
    { name: 'Samsung Galaxy Tab S9 128GB', price: 24900, originalPrice: 27900 },
    { name: 'Microsoft Surface Pro 9 256GB', price: 44900, originalPrice: 49900 },
    { name: 'Lenovo Tab P12 Pro 256GB', price: 19900, originalPrice: 22900 },
  ];

  // Electronics - Audio variations
  const audioModels = [
    { name: 'AirPods 3rd Gen', price: 6900, originalPrice: 7900 },
    { name: 'AirPods Max Space Gray', price: 19900, originalPrice: 22900 },
    { name: 'Sony WH-1000XM4 Wireless', price: 10900, originalPrice: 12900 },
    { name: 'Bose QuietComfort 45', price: 11900, originalPrice: 13900 },
    { name: 'Bose 700 Headphones', price: 12900, originalPrice: 14900 },
    { name: 'JBL Flip 6 Bluetooth Speaker', price: 3900, originalPrice: 4900 },
    { name: 'Sonos Move Portable Speaker', price: 19900, originalPrice: 22900 },
  ];

  // Fashion - Shoes variations
  const shoeModels = [
    { name: 'Nike Air Force 1 White', price: 3900, originalPrice: 4900 },
    { name: 'Nike Dunk Low Retro', price: 4900, originalPrice: 5900 },
    { name: 'Adidas Stan Smith White', price: 2900, originalPrice: 3900 },
    { name: 'Adidas Superstar Black', price: 3400, originalPrice: 4400 },
    { name: 'Puma RS-X White', price: 3900, originalPrice: 4900 },
    { name: 'Converse Chuck Taylor All Star', price: 2400, originalPrice: 3400 },
    { name: 'Vans Old Skool Black', price: 2900, originalPrice: 3900 },
    { name: 'New Balance 550 White', price: 3900, originalPrice: 4900 },
  ];

  // Fashion - Clothing variations
  const clothingModels = [
    { name: 'Basic Cotton T-Shirt White', price: 490, originalPrice: 790 },
    { name: 'Premium Polo Shirt Navy', price: 1290, originalPrice: 1790 },
    { name: 'Slim Fit Jeans Blue', price: 1990, originalPrice: 2990 },
    { name: 'Regular Fit Jeans Black', price: 2190, originalPrice: 3190 },
    { name: 'Hoodie Pullover Gray', price: 1490, originalPrice: 2490 },
    { name: 'Zip-Up Hoodie Black', price: 1790, originalPrice: 2790 },
    { name: 'Denim Jacket Blue', price: 2990, originalPrice: 3990 },
    { name: 'Bomber Jacket Black', price: 2490, originalPrice: 3490 },
  ];

  // Home & Kitchen variations
  const homeModels = [
    { name: 'Breville Barista Express Coffee Maker', price: 24900, originalPrice: 29900 },
    { name: 'Keurig K-Elite Coffee Maker', price: 6900, originalPrice: 8900 },
    { name: 'Vitamix 5200 Blender', price: 19900, originalPrice: 24900 },
    { name: 'Ninja Professional Blender', price: 6900, originalPrice: 8900 },
    { name: 'Ninja Foodi Air Fryer 5L', price: 6900, originalPrice: 8900 },
    { name: 'Philips Air Fryer XXL', price: 8900, originalPrice: 10900 },
    { name: 'Instant Pot Duo 6Qt', price: 4900, originalPrice: 6900 },
    { name: 'KitchenAid Stand Mixer', price: 19900, originalPrice: 24900 },
  ];

  // Beauty & Personal Care variations
  const beautyModels = [
    { name: 'La Roche-Posay Skincare Set', price: 2490, originalPrice: 3490 },
    { name: 'CeraVe Complete Skincare Kit', price: 1990, originalPrice: 2990 },
    { name: 'Chanel No. 5 Eau de Parfum 50ml', price: 3990, originalPrice: 4990 },
    { name: 'Dior Sauvage Eau de Toilette 100ml', price: 3490, originalPrice: 4490 },
    { name: 'Tom Ford Black Orchid 50ml', price: 4990, originalPrice: 5990 },
    { name: 'The Ordinary Skincare Bundle', price: 1490, originalPrice: 2490 },
  ];

  // Sports & Outdoors variations
  const sportsModels = [
    { name: 'Premium Yoga Mat Purple', price: 1290, originalPrice: 1990 },
    { name: 'Adjustable Dumbbells Set 20kg', price: 3990, originalPrice: 4990 },
    { name: 'Nike Running Shoes Trail', price: 4900, originalPrice: 5900 },
    { name: 'Asics Running Shoes Road', price: 3900, originalPrice: 4900 },
    { name: 'Resistance Bands Set', price: 990, originalPrice: 1490 },
    { name: 'Yoga Block Set 2pcs', price: 590, originalPrice: 990 },
  ];

  // Books variations
  const bookModels = [
    { name: 'The Psychology of Money', price: 490, originalPrice: 690 },
    { name: 'Atomic Habits', price: 590, originalPrice: 790 },
    { name: 'Sapiens: A Brief History', price: 690, originalPrice: 890 },
    { name: 'The Lean Startup', price: 590, originalPrice: 790 },
    { name: 'Thinking, Fast and Slow', price: 690, originalPrice: 890 },
  ];

  // Toys & Games variations
  const toyModels = [
    { name: 'LEGO Star Wars Set', price: 2990, originalPrice: 3990 },
    { name: 'LEGO City Set', price: 1990, originalPrice: 2990 },
    { name: 'Monopoly Board Game', price: 990, originalPrice: 1490 },
    { name: 'Catan Board Game', price: 1490, originalPrice: 1990 },
    { name: 'Uno Card Game', price: 290, originalPrice: 490 },
    { name: 'Jenga Classic Game', price: 590, originalPrice: 890 },
    { name: 'Scrabble Board Game', price: 1290, originalPrice: 1790 },
    { name: 'Chess Set Premium', price: 1990, originalPrice: 2990 },
    { name: 'Puzzle 1000 Pieces', price: 490, originalPrice: 790 },
    { name: 'LEGO Technic Set', price: 3990, originalPrice: 4990 },
  ];

  // Additional Electronics
  const moreElectronics = [
    { name: 'Logitech MX Master 3 Mouse', price: 3990, originalPrice: 4990 },
    { name: 'Logitech MX Keys Keyboard', price: 3990, originalPrice: 4990 },
    { name: 'Apple Magic Keyboard', price: 5990, originalPrice: 6990 },
    { name: 'Apple Magic Mouse', price: 2990, originalPrice: 3990 },
    { name: 'Samsung 27" 4K Monitor', price: 12900, originalPrice: 14900 },
    { name: 'LG 32" UltraWide Monitor', price: 14900, originalPrice: 17900 },
    { name: 'Webcam 4K Pro', price: 3990, originalPrice: 4990 },
    { name: 'USB-C Hub 7-in-1', price: 1990, originalPrice: 2990 },
    { name: 'External SSD 1TB', price: 3990, originalPrice: 4990 },
    { name: 'Wireless Charger Stand', price: 1490, originalPrice: 1990 },
  ];

  // Additional Fashion
  const moreFashion = [
    { name: 'Leather Wallet Brown', price: 1990, originalPrice: 2990 },
    { name: 'Backpack Laptop 15"', price: 2490, originalPrice: 3490 },
    { name: 'Sunglasses Aviator', price: 1990, originalPrice: 2990 },
    { name: 'Watch Smart Fitness', price: 3990, originalPrice: 4990 },
    { name: 'Belt Leather Black', price: 990, originalPrice: 1490 },
    { name: 'Cap Baseball Black', price: 590, originalPrice: 990 },
    { name: 'Scarf Wool Winter', price: 790, originalPrice: 1290 },
    { name: 'Gloves Leather', price: 1290, originalPrice: 1990 },
  ];

  // Additional Home
  const moreHome = [
    { name: 'Smart Light Bulb Set', price: 1290, originalPrice: 1990 },
    { name: 'Robot Vacuum Cleaner', price: 12900, originalPrice: 14900 },
    { name: 'Smart Thermostat', price: 5990, originalPrice: 7990 },
    { name: 'Air Purifier HEPA', price: 8990, originalPrice: 10900 },
    { name: 'Humidifier Ultrasonic', price: 2990, originalPrice: 3990 },
    { name: 'Electric Kettle Glass', price: 1490, originalPrice: 1990 },
    { name: 'Rice Cooker 5.5L', price: 2990, originalPrice: 3990 },
    { name: 'Microwave Oven 20L', price: 3990, originalPrice: 4990 },
  ];

  // Combine all models
  const allModels = [
    ...phoneModels.map(m => ({ ...m, category: 'electronics', subcategory: 'smartphones' })),
    ...laptopModels.map(m => ({ ...m, category: 'electronics', subcategory: 'laptops' })),
    ...tabletModels.map(m => ({ ...m, category: 'electronics', subcategory: 'tablets' })),
    ...audioModels.map(m => ({ ...m, category: 'electronics', subcategory: 'audio' })),
    ...moreElectronics.map(m => ({ ...m, category: 'electronics', subcategory: 'accessories' })),
    ...shoeModels.map(m => ({ ...m, category: 'fashion', subcategory: 'shoes' })),
    ...clothingModels.map(m => ({ ...m, category: 'fashion', subcategory: 'clothing' })),
    ...moreFashion.map(m => ({ ...m, category: 'fashion', subcategory: 'accessories' })),
    ...homeModels.map(m => ({ ...m, category: 'home', subcategory: 'kitchen' })),
    ...moreHome.map(m => ({ ...m, category: 'home', subcategory: 'appliances' })),
    ...beautyModels.map(m => ({ ...m, category: 'beauty', subcategory: 'personal-care' })),
    ...sportsModels.map(m => ({ ...m, category: 'sports', subcategory: 'fitness' })),
    ...bookModels.map(m => ({ ...m, category: 'books', subcategory: 'non-fiction' })),
    ...toyModels.map(m => ({ ...m, category: 'toys', subcategory: 'games' })),
  ];

  // Generate products from models
  for (const model of allModels) {
    const randomImageId = imageIds[Math.floor(Math.random() * imageIds.length)];
    const rating = 3.5 + Math.random() * 1.5;
    const reviewCount = Math.floor(Math.random() * 5000);
    const sales = Math.floor(Math.random() * 10000);
    const stock = Math.floor(Math.random() * 100) + 10;

    moreProducts.push({
      name: model.name,
      description: `${model.name}\n\nสินค้าคุณภาพสูงจากแบรนด์ชั้นนำ\n\nคุณสมบัติเด่น:\n- คุณภาพดีเยี่ยม\n- ราคาคุ้มค่า\n- ส่งฟรีทั่วประเทศ`,
      price: model.price,
      originalPrice: model.originalPrice,
      stock,
      images: [`https://images.unsplash.com/photo-${randomImageId}?w=800`],
      categories: [model.category, model.subcategory],
      status: ProductStatus.ACTIVE,
      rating: Math.round(rating * 10) / 10,
      reviewCount,
      sales,
    });
  }

  return moreProducts;
}

// Combine original products with generated products
const allProducts = [...sampleProducts, ...generateMoreProducts()];

async function seedProducts() {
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

    // Check if products already exist
    const existingProducts = await productRepository.count();
    if (existingProducts > 0) {
      console.log(`Found ${existingProducts} existing products.`);
      console.log('Adding new products to existing ones...');
    }

    // Get existing product names to avoid duplicates
    const existingProductNames = new Set(
      (await productRepository.find({ select: ['name'] })).map(p => p.name)
    );

    // Create products (skip if name already exists)
    console.log('Creating products...');
    let createdCount = 0;
    let skippedCount = 0;
    
    for (const productData of allProducts) {
      // Skip if product with same name already exists
      if (existingProductNames.has(productData.name)) {
        skippedCount++;
        continue;
      }

      const product = productRepository.create({
        ...productData,
        sellerId: seller.id,
      });
      await productRepository.save(product);
      console.log(`Created product: ${product.name}`);
      createdCount++;
    }

    console.log(`\nSuccessfully seeded ${createdCount} new products!`);
    if (skippedCount > 0) {
      console.log(`Skipped ${skippedCount} products (already exist).`);
    }
    console.log(`Total products in database: ${existingProducts + createdCount}`);
    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error seeding products:', error);
    await AppDataSource.destroy();
    process.exit(1);
  }
}

seedProducts();

