// Helper script to generate more product variations
// This will be used to expand the sampleProducts array

const productTemplates = [
  // Electronics - Smartphones
  { baseName: 'iPhone', variants: ['15 Pro Max', '15 Pro', '15 Plus', '15', '14 Pro Max', '14 Pro', '14', '13 Pro Max', '13 Pro', '13'], storage: ['128GB', '256GB', '512GB', '1TB'], colors: ['Titanium Blue', 'Titanium White', 'Titanium Black', 'Natural Titanium', 'Space Black', 'Gold', 'Silver'] },
  { baseName: 'Samsung Galaxy', variants: ['S24 Ultra', 'S24+', 'S24', 'S23 Ultra', 'S23+', 'S23', 'Z Fold 5', 'Z Flip 5'], storage: ['128GB', '256GB', '512GB', '1TB'], colors: ['Phantom Black', 'Cream', 'Green', 'Lavender', 'Graphite'] },
  { baseName: 'Google Pixel', variants: ['8 Pro', '8', '7 Pro', '7a', '7'], storage: ['128GB', '256GB', '512GB'], colors: ['Obsidian', 'Porcelain', 'Bay', 'Hazel', 'Snow'] },
  { baseName: 'Xiaomi', variants: ['14 Pro', '14', '13 Pro', '13', '12T Pro', '12T'], storage: ['128GB', '256GB', '512GB'], colors: ['Black', 'Blue', 'White', 'Green'] },
  
  // Electronics - Laptops
  { baseName: 'MacBook Pro', variants: ['16" M3 Max', '16" M3 Pro', '14" M3 Max', '14" M3 Pro', '13" M2'], storage: ['256GB', '512GB', '1TB', '2TB'], colors: ['Space Gray', 'Silver'] },
  { baseName: 'MacBook Air', variants: ['15" M2', '13" M2', '13" M1'], storage: ['256GB', '512GB', '1TB'], colors: ['Space Gray', 'Silver', 'Gold', 'Starlight', 'Midnight'] },
  { baseName: 'Dell XPS', variants: ['15', '13 Plus', '13'], storage: ['256GB', '512GB', '1TB', '2TB'], colors: ['Platinum Silver', 'Frost White'] },
  { baseName: 'HP Spectre', variants: ['x360 16"', 'x360 14"', '13"'], storage: ['256GB', '512GB', '1TB'], colors: ['Nightfall Black', 'Poseidon Blue'] },
  { baseName: 'Lenovo ThinkPad', variants: ['X1 Carbon', 'X1 Yoga', 'T14', 'P14s'], storage: ['256GB', '512GB', '1TB'], colors: ['Black'] },
  
  // Electronics - Tablets
  { baseName: 'iPad', variants: ['Pro 12.9"', 'Pro 11"', 'Air', '10th Gen', '9th Gen', 'Mini'], storage: ['64GB', '128GB', '256GB', '512GB', '1TB'], colors: ['Space Gray', 'Silver', 'Gold', 'Pink', 'Blue', 'Purple'] },
  { baseName: 'Samsung Galaxy Tab', variants: ['S9 Ultra', 'S9+', 'S9', 'S8 Ultra', 'S8+'], storage: ['128GB', '256GB', '512GB'], colors: ['Graphite', 'Beige'] },
  
  // Electronics - Audio
  { baseName: 'AirPods', variants: ['Pro 2nd Gen', '3rd Gen', '2nd Gen', 'Max'], colors: ['White', 'Space Gray', 'Silver', 'Pink', 'Blue', 'Green'] },
  { baseName: 'Sony WH-1000XM', variants: ['5', '4'], colors: ['Black', 'Silver', 'Blue'] },
  { baseName: 'Bose', variants: ['QuietComfort Ultra', 'QuietComfort 45', '700'], colors: ['Black', 'Silver', 'White'] },
  
  // Fashion - Shoes
  { baseName: 'Nike', variants: ['Air Max 90', 'Air Force 1', 'Dunk Low', 'Air Max 270', 'React Element 55'], sizes: ['40', '41', '42', '43', '44', '45'], colors: ['White', 'Black', 'Red', 'Blue', 'Gray'] },
  { baseName: 'Adidas', variants: ['Ultraboost 22', 'Stan Smith', 'Superstar', 'NMD R1', 'Yeezy 350'], sizes: ['40', '41', '42', '43', '44', '45'], colors: ['White', 'Black', 'Gray', 'Blue'] },
  { baseName: 'Puma', variants: ['RS-X', 'Suede Classic', 'Clyde', 'Thunder'], sizes: ['40', '41', '42', '43', '44', '45'], colors: ['Black', 'White', 'Red', 'Blue'] },
  
  // Fashion - Clothing
  { baseName: 'T-Shirt', variants: ['Basic Cotton', 'Premium Cotton', 'V-Neck', 'Polo', 'Long Sleeve'], sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['White', 'Black', 'Gray', 'Navy', 'Red', 'Blue'] },
  { baseName: 'Jeans', variants: ['Slim Fit', 'Regular Fit', 'Skinny Fit', 'Relaxed Fit'], sizes: ['28', '30', '32', '34', '36', '38'], colors: ['Blue', 'Black', 'Gray', 'Light Blue'] },
  { baseName: 'Hoodie', variants: ['Pullover', 'Zip-Up', 'Oversized', 'Cropped'], sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['Black', 'Gray', 'Navy', 'White', 'Red'] },
  
  // Home & Kitchen
  { baseName: 'Coffee Maker', variants: ['Drip', 'Espresso', 'French Press', 'Pour Over', 'Cold Brew'], brands: ['Breville', 'Keurig', 'Nespresso', 'Chemex'] },
  { baseName: 'Blender', variants: ['Personal', 'Countertop', 'Immersion', 'High-Speed'], brands: ['Vitamix', 'Ninja', 'NutriBullet', 'Oster'] },
  { baseName: 'Air Fryer', variants: ['3.5L', '5L', '6L', '8L'], brands: ['Ninja', 'Philips', 'Cosori', 'Instant Pot'] },
  
  // Beauty & Personal Care
  { baseName: 'Skincare Set', variants: ['Cleanser', 'Moisturizer', 'Serum', 'Sunscreen', 'Complete Set'], brands: ['La Roche-Posay', 'CeraVe', 'The Ordinary', 'Kiehl\'s'] },
  { baseName: 'Perfume', variants: ['Eau de Parfum', 'Eau de Toilette', 'Eau de Cologne'], brands: ['Chanel', 'Dior', 'Tom Ford', 'Creed'] },
  
  // Sports & Outdoors
  { baseName: 'Yoga Mat', variants: ['Standard', 'Premium', 'Extra Thick', 'Travel'], colors: ['Purple', 'Blue', 'Pink', 'Black', 'Gray'] },
  { baseName: 'Dumbbells', variants: ['5kg', '10kg', '15kg', '20kg', 'Set'], materials: ['Rubber', 'Neoprene', 'Cast Iron'] },
  { baseName: 'Running Shoes', variants: ['Trail', 'Road', 'Track', 'Cross-Training'], brands: ['Nike', 'Adidas', 'Asics', 'Brooks'] },
  
  // Books
  { baseName: 'Book', categories: ['Fiction', 'Non-Fiction', 'Biography', 'Self-Help', 'Business', 'Technology', 'Science', 'History'] },
  
  // Toys & Games
  { baseName: 'LEGO Set', variants: ['Star Wars', 'City', 'Technic', 'Creator', 'Architecture'], ages: ['4+', '6+', '8+', '12+', '16+'] },
  { baseName: 'Board Game', variants: ['Strategy', 'Party', 'Cooperative', 'Card Game'], players: ['2-4', '2-6', '3-8'] },
];

export function generateProductVariations() {
  const products: any[] = [];
  let productId = 1;
  
  // Generate products from templates
  for (const template of productTemplates) {
    const variants = template.variants || [''];
    const storage = template.storage || [''];
    const colors = template.colors || [''];
    const sizes = template.sizes || [''];
    const brands = template.brands || [''];
    const materials = template.materials || [''];
    const categories = template.categories || [''];
    const ages = template.ages || [''];
    const players = template.players || [''];
    
    for (const variant of variants) {
      const variations = [
        ...(storage.length > 0 ? storage : ['']),
        ...(colors.length > 0 ? colors : ['']),
        ...(sizes.length > 0 ? sizes : ['']),
        ...(brands.length > 0 ? brands : ['']),
        ...(materials.length > 0 ? materials : ['']),
        ...(categories.length > 0 ? categories : ['']),
        ...(ages.length > 0 ? ages : ['']),
        ...(players.length > 0 ? players : ['']),
      ];
      
      if (variations.length === 0) {
        variations.push('');
      }
      
      // Limit variations to avoid too many products
      const maxVariations = Math.min(variations.length, 3);
      
      for (let i = 0; i < maxVariations; i++) {
        const variation = variations[i];
        const name = variation 
          ? `${template.baseName} ${variant} ${variation}`.trim()
          : `${template.baseName} ${variant}`.trim();
        
        // Determine category
        let category = 'electronics';
        if (template.baseName.includes('Nike') || template.baseName.includes('Adidas') || template.baseName.includes('Puma') || template.baseName.includes('Shoes')) {
          category = 'fashion';
        } else if (template.baseName.includes('T-Shirt') || template.baseName.includes('Jeans') || template.baseName.includes('Hoodie')) {
          category = 'fashion';
        } else if (template.baseName.includes('Coffee') || template.baseName.includes('Blender') || template.baseName.includes('Air Fryer')) {
          category = 'home';
        } else if (template.baseName.includes('Skincare') || template.baseName.includes('Perfume')) {
          category = 'beauty';
        } else if (template.baseName.includes('Yoga') || template.baseName.includes('Dumbbells') || template.baseName.includes('Running')) {
          category = 'sports';
        } else if (template.baseName.includes('Book')) {
          category = 'books';
        } else if (template.baseName.includes('LEGO') || template.baseName.includes('Board Game')) {
          category = 'toys';
        }
        
        const basePrice = getBasePrice(template.baseName, variant);
        const price = basePrice + (Math.random() * 5000 - 2500);
        const originalPrice = price * (1.1 + Math.random() * 0.1);
        
        products.push({
          name,
          description: generateDescription(template.baseName, variant, variation),
          price: Math.round(price),
          originalPrice: Math.round(originalPrice),
          stock: Math.floor(Math.random() * 100) + 10,
          images: [getRandomImage()],
          categories: [category],
          status: 'active',
          rating: 3.5 + Math.random() * 1.5,
          reviewCount: Math.floor(Math.random() * 5000),
          sales: Math.floor(Math.random() * 10000),
        });
        
        productId++;
        if (products.length >= 150) break; // Limit to 150 products
      }
      if (products.length >= 150) break;
    }
    if (products.length >= 150) break;
  }
  
  return products;
}

function getBasePrice(baseName: string, variant: string): number {
  if (baseName.includes('iPhone') || baseName.includes('MacBook Pro')) return 30000 + Math.random() * 40000;
  if (baseName.includes('Samsung Galaxy') || baseName.includes('iPad Pro')) return 20000 + Math.random() * 30000;
  if (baseName.includes('MacBook Air') || baseName.includes('Dell') || baseName.includes('HP')) return 25000 + Math.random() * 35000;
  if (baseName.includes('AirPods Pro') || baseName.includes('Sony WH') || baseName.includes('Bose')) return 8000 + Math.random() * 8000;
  if (baseName.includes('Nike') || baseName.includes('Adidas')) return 3000 + Math.random() * 4000;
  if (baseName.includes('T-Shirt') || baseName.includes('Hoodie')) return 500 + Math.random() * 1500;
  if (baseName.includes('Jeans')) return 1500 + Math.random() * 3000;
  if (baseName.includes('Coffee') || baseName.includes('Blender')) return 2000 + Math.random() * 8000;
  if (baseName.includes('Skincare') || baseName.includes('Perfume')) return 1000 + Math.random() * 5000;
  return 500 + Math.random() * 5000;
}

function generateDescription(baseName: string, variant: string, variation: string): string {
  return `${baseName} ${variant} ${variation}`.trim() + `\n\nสินค้าคุณภาพสูงจากแบรนด์ชั้นนำ\n\nคุณสมบัติเด่น:\n- คุณภาพดีเยี่ยม\n- ราคาคุ้มค่า\n- ส่งฟรีทั่วประเทศ`;
}

function getRandomImage(): string {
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
  const randomId = imageIds[Math.floor(Math.random() * imageIds.length)];
  return `https://images.unsplash.com/photo-${randomId}?w=800`;
}

