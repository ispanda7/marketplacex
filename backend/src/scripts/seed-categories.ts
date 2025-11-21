import { DataSource } from 'typeorm';
import { Category } from '../modules/categories/entities/category.entity';
import * as dotenv from 'dotenv';

dotenv.config();

const categoriesData = [
  {
    slug: 'beauty',
    name: 'ความงามและของใช้ส่วนตัว',
    nameEn: 'Beauty & Personal Care',
    image: 'https://down-th.img.susercontent.com/file/dad0e4f4f94ab4a75392ebf587af5bf0',
    displayOrder: 1,
  },
  {
    slug: 'health',
    name: 'กลุ่มผลิตภัณฑ์เพื่อสุขภาพ',
    nameEn: 'Health Products',
    image: 'https://down-th.img.susercontent.com/file/c3283d2ba2ac9b209b3e09c1b1d54279',
    displayOrder: 2,
  },
  {
    slug: 'mens-fashion',
    name: 'เสื้อผ้าแฟชั่นผู้ชาย',
    nameEn: "Men's Fashion",
    image: 'https://down-th.img.susercontent.com/file/f06f0abdf6bb5a65fdc6edf73101b820',
    displayOrder: 3,
  },
  {
    slug: 'womens-fashion',
    name: 'เสื้อผ้าแฟชั่นผู้หญิง',
    nameEn: "Women's Fashion",
    image: 'https://down-th.img.susercontent.com/file/14eb48c96d2af38b43e73bd438cb4418',
    displayOrder: 4,
  },
  {
    slug: 'bags',
    name: 'กระเป๋า',
    nameEn: 'Bags',
    image: 'https://down-th.img.susercontent.com/file/a879f390f7cfe48a7e9816a3fb489e98',
    displayOrder: 5,
  },
  {
    slug: 'mens-shoes',
    name: 'รองเท้าผู้ชาย',
    nameEn: "Men's Shoes",
    image: 'https://down-th.img.susercontent.com/file/ed11c3aa687100c467130e42812e3af1',
    displayOrder: 6,
  },
  {
    slug: 'womens-shoes',
    name: 'รองเท้าผู้หญิง',
    nameEn: "Women's Shoes",
    image: 'https://down-th.img.susercontent.com/file/f84c1aede5e30931407b670435bfa3db',
    displayOrder: 7,
  },
  {
    slug: 'jewelry',
    name: 'เครื่องประดับ',
    nameEn: 'Jewelry',
    image: 'https://down-th.img.susercontent.com/file/68b87384345976cb3735b129ecec92d7',
    displayOrder: 8,
  },
  {
    slug: 'watches',
    name: 'นาฬิกาและแว่นตา',
    nameEn: 'Watches & Glasses',
    image: 'https://down-th.img.susercontent.com/file/fe6165488b5fc7910e00b99dc7188759',
    displayOrder: 9,
  },
  {
    slug: 'home',
    name: 'เครื่องใช้ในบ้าน',
    nameEn: 'Home & Living',
    image: 'https://down-th.img.susercontent.com/file/b680b0e115248f8b7cf4c1dab5240563',
    displayOrder: 10,
  },
  {
    slug: 'electronics',
    name: 'อุปกรณ์อิเล็กทรอนิกส์',
    nameEn: 'Electronics',
    image: 'https://down-th.img.susercontent.com/file/th-11134258-7r98u-lx7uy1sj276731',
    displayOrder: 11,
  },
  {
    slug: 'mobile',
    name: 'มือถือ และ แท็บเล็ต',
    nameEn: 'Mobile & Tablets',
    image: 'https://down-th.img.susercontent.com/file/398408c2f8ab9de41f1e06e75edb38bc',
    displayOrder: 12,
  },
  {
    slug: 'appliances',
    name: 'เครื่องใช้ไฟฟ้าภายในบ้าน',
    nameEn: 'Home Appliances',
    image: 'https://down-th.img.susercontent.com/file/th-11134258-7r98y-lx7uver450og9e',
    displayOrder: 13,
  },
  {
    slug: 'computers',
    name: 'คอมพิวเตอร์และแล็ปท็อป',
    nameEn: 'Computers & Laptops',
    image: 'https://down-th.img.susercontent.com/file/c1c3ef22b08e9e92a820238900edc982',
    displayOrder: 14,
  },
  {
    slug: 'cameras',
    name: 'กล้องและอุปกรณ์ถ่ายภาพ',
    nameEn: 'Cameras & Photography',
    image: 'https://down-th.img.susercontent.com/file/b34493d3548c702f96f52cbc8a937f3b',
    displayOrder: 15,
  },
  {
    slug: 'food',
    name: 'อาหารและเครื่องดื่ม',
    nameEn: 'Food & Beverages',
    image: 'https://down-th.img.susercontent.com/file/ef3225f54d2d375247837391cf743e93',
    displayOrder: 16,
  },
  {
    slug: 'toys',
    name: 'ของเล่น สินค้าแม่และเด็ก',
    nameEn: 'Toys & Baby Products',
    image: 'https://down-th.img.susercontent.com/file/82c330eb4a6202dd2e359cad3a2bc289',
    displayOrder: 17,
  },
  {
    slug: 'sports',
    name: 'กีฬาและกิจกรรมกลางแจ้ง',
    nameEn: 'Sports & Outdoors',
    image: 'https://down-th.img.susercontent.com/file/d798b34734fdbd0c5b186563453fd9db',
    displayOrder: 18,
  },
  {
    slug: 'pets',
    name: 'สัตว์เลี้ยง',
    nameEn: 'Pet Supplies',
    image: 'https://down-th.img.susercontent.com/file/6ab5237b2f3716e46ee71d0cea1a23e8',
    displayOrder: 19,
  },
  {
    slug: 'games',
    name: 'เกมและอุปกรณ์เสริม',
    nameEn: 'Games & Accessories',
    image: 'https://down-th.img.susercontent.com/file/a1e2db8724dcd09ace3371b5d0785140',
    displayOrder: 20,
  },
  {
    slug: 'automotive',
    name: 'ยานยนต์',
    nameEn: 'Automotive',
    image: 'https://down-th.img.susercontent.com/file/fa6b60d147b5611eedb1229c64e136f3',
    displayOrder: 21,
  },
  {
    slug: 'books',
    name: 'เครื่องเขียน หนังสือ และงานอดิเรก',
    nameEn: 'Books & Stationery',
    image: 'https://down-th.img.susercontent.com/file/d7a1d0618cab954e7359e0681d7d7b4c',
    displayOrder: 22,
  },
  {
    slug: 'tickets',
    name: 'ตั๋วและบัตรกำนัล',
    nameEn: 'Tickets & Vouchers',
    image: 'https://down-th.img.susercontent.com/file/36ba3d91dd50400de00d8a606491a9a7',
    displayOrder: 23,
  },
];

async function seedCategories() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'marketplacex',
    entities: [Category],
    synchronize: false,
    logging: true,
  });

  try {
    await dataSource.initialize();
    console.log('Database connection established');

    const categoryRepository = dataSource.getRepository(Category);

    let createdCount = 0;
    let skippedCount = 0;

    for (const categoryData of categoriesData) {
      const existingCategory = await categoryRepository.findOne({
        where: { slug: categoryData.slug },
      });

      if (existingCategory) {
        console.log(`Category "${categoryData.name}" (${categoryData.slug}) already exists. Skipping.`);
        skippedCount++;
        continue;
      }

      const category = categoryRepository.create({
        ...categoryData,
        isActive: true,
      });

      await categoryRepository.save(category);
      console.log(`Created category: ${categoryData.name} (${categoryData.slug})`);
      createdCount++;
    }

    console.log('\n=== Seeding Summary ===');
    console.log(`Created: ${createdCount} categories`);
    console.log(`Skipped: ${skippedCount} categories`);
    console.log(`Total: ${categoriesData.length} categories`);

    await dataSource.destroy();
    console.log('\nDatabase connection closed');
  } catch (error) {
    console.error('Error seeding categories:', error);
    process.exit(1);
  }
}

seedCategories();

