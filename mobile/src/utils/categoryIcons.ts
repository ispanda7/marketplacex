/**
 * Category Icons Mapping
 * Maps category names/slugs to Ionicons
 */

import { Ionicons } from '@expo/vector-icons'

export const getCategoryIcon = (categoryName: string, categorySlug?: string): keyof typeof Ionicons.glyphMap => {
  const name = (categoryName || '').toLowerCase()
  const slug = (categorySlug || '').toLowerCase()

  // Check by slug first (more specific)
  if (slug.includes('electronics') || slug.includes('อิเล็กทรอนิกส์') || name.includes('อิเล็กทรอนิกส์') || name.includes('electronics')) {
    return 'phone-portrait'
  }
  if (slug.includes('fashion') || slug.includes('แฟชั่น') || slug.includes('เสื้อผ้า') || name.includes('แฟชั่น') || name.includes('fashion') || name.includes('เสื้อผ้า')) {
    return 'shirt'
  }
  if (slug.includes('home') || slug.includes('บ้าน') || slug.includes('เฟอร์นิเจอร์') || name.includes('บ้าน') || name.includes('home') || name.includes('เฟอร์นิเจอร์')) {
    return 'home'
  }
  if (slug.includes('beauty') || slug.includes('ความงาม') || slug.includes('เครื่องสำอาง') || name.includes('ความงาม') || name.includes('beauty') || name.includes('เครื่องสำอาง')) {
    return 'sparkles'
  }
  if (slug.includes('sports') || slug.includes('กีฬา') || name.includes('กีฬา') || name.includes('sports')) {
    return 'football'
  }
  if (slug.includes('toys') || slug.includes('ของเล่น') || name.includes('ของเล่น') || name.includes('toys')) {
    return 'game-controller'
  }
  if (slug.includes('books') || slug.includes('หนังสือ') || name.includes('หนังสือ') || name.includes('books')) {
    return 'library'
  }
  if (slug.includes('food') || slug.includes('อาหาร') || slug.includes('เครื่องดื่ม') || name.includes('อาหาร') || name.includes('food') || name.includes('เครื่องดื่ม')) {
    return 'restaurant'
  }
  if (slug.includes('health') || slug.includes('สุขภาพ') || slug.includes('ยา') || name.includes('สุขภาพ') || name.includes('health') || name.includes('ยา')) {
    return 'medical'
  }
  if (slug.includes('automotive') || slug.includes('ยานยนต์') || slug.includes('รถ') || name.includes('ยานยนต์') || name.includes('automotive') || name.includes('รถ')) {
    return 'car'
  }
  if (slug.includes('pet') || slug.includes('สัตว์เลี้ยง') || name.includes('สัตว์เลี้ยง') || name.includes('pet')) {
    return 'paw'
  }
  if (slug.includes('baby') || slug.includes('เด็ก') || slug.includes('ทารก') || name.includes('เด็ก') || name.includes('baby') || name.includes('ทารก')) {
    return 'happy'
  }
  if (slug.includes('jewelry') || slug.includes('เครื่องประดับ') || slug.includes('อัญมณี') || name.includes('เครื่องประดับ') || name.includes('jewelry') || name.includes('อัญมณี')) {
    return 'diamond'
  }
  if (slug.includes('shoes') || slug.includes('รองเท้า') || name.includes('รองเท้า') || name.includes('shoes')) {
    return 'footsteps'
  }
  if (slug.includes('bag') || slug.includes('กระเป๋า') || name.includes('กระเป๋า') || name.includes('bag')) {
    return 'bag'
  }
  if (slug.includes('watch') || slug.includes('นาฬิกา') || name.includes('นาฬิกา') || name.includes('watch')) {
    return 'time'
  }
  if (slug.includes('computer') || slug.includes('คอมพิวเตอร์') || slug.includes('แล็ปท็อป') || name.includes('คอมพิวเตอร์') || name.includes('computer') || name.includes('แล็ปท็อป')) {
    return 'laptop'
  }
  if (slug.includes('camera') || slug.includes('กล้อง') || name.includes('กล้อง') || name.includes('camera')) {
    return 'camera'
  }
  if (slug.includes('headphone') || slug.includes('หูฟัง') || name.includes('หูฟัง') || name.includes('headphone')) {
    return 'headset'
  }

  // Default icon
  return 'grid'
}

