/**
 * Voucher/Promo Stacking Component
 * Shopee-like voucher and promo code management with clear precedence
 */

import React, { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Animated, { FadeInDown, SlideInRight } from 'react-native-reanimated'

export interface Voucher {
  id: string
  code: string
  title: string
  description: string
  discount: number
  discountType: 'percentage' | 'fixed'
  minPurchase?: number
  maxDiscount?: number
  expiryDate?: string
  applicableTo?: string[]
}

export interface Promo {
  id: string
  title: string
  description: string
  discount: number
  discountType: 'percentage' | 'fixed'
  priority: number // Higher priority = applied first
}

interface VoucherPromoStackProps {
  vouchers: Voucher[]
  promos: Promo[]
  subtotal: number
  onVouchersChange: (vouchers: Voucher[]) => void
  onPromosChange: (promos: Promo[]) => void
}

export function VoucherPromoStack({
  vouchers,
  promos,
  subtotal,
  onVouchersChange,
  onPromosChange,
}: VoucherPromoStackProps) {
  const [promoCode, setPromoCode] = useState('')
  const [showPromoInput, setShowPromoInput] = useState(false)

  // Sort promos by priority (highest first)
  const sortedPromos = [...promos].sort((a, b) => b.priority - a.priority)

  // Calculate total discount with precedence
  const calculateDiscount = (): number => {
    let totalDiscount = 0
    let remainingAmount = subtotal

    // Apply promos first (higher priority)
    for (const promo of sortedPromos) {
      if (promo.discountType === 'percentage') {
        const discount = (remainingAmount * promo.discount) / 100
        totalDiscount += discount
        remainingAmount -= discount
      } else {
        totalDiscount += promo.discount
        remainingAmount -= promo.discount
      }
    }

    // Then apply vouchers
    for (const voucher of vouchers) {
      if (voucher.minPurchase && subtotal < voucher.minPurchase) {
        continue // Skip if minimum purchase not met
      }

      if (voucher.discountType === 'percentage') {
        const discount = Math.min(
          (remainingAmount * voucher.discount) / 100,
          voucher.maxDiscount || Infinity
        )
        totalDiscount += discount
        remainingAmount -= discount
      } else {
        totalDiscount += voucher.discount
        remainingAmount -= voucher.discount
      }
    }

    return Math.min(totalDiscount, subtotal) // Can't discount more than subtotal
  }

  const totalDiscount = calculateDiscount()

  const handleApplyPromoCode = () => {
    if (!promoCode.trim()) {
      Alert.alert('กรุณากรอกรหัสโปรโมชัน')
      return
    }

    // Mock voucher application - replace with API call
    const mockVoucher: Voucher = {
      id: `voucher-${Date.now()}`,
      code: promoCode.trim().toUpperCase(),
      title: `ส่วนลด ${promoCode}`,
      description: 'ส่วนลดพิเศษ',
      discount: 50,
      discountType: 'fixed',
      minPurchase: 500,
    }

    // Check if voucher already applied
    if (vouchers.find((v) => v.code === mockVoucher.code)) {
      Alert.alert('รหัสโปรโมชันนี้ถูกใช้แล้ว')
      return
    }

    // Check minimum purchase
    if (mockVoucher.minPurchase && subtotal < mockVoucher.minPurchase) {
      Alert.alert(
        'ไม่สามารถใช้รหัสนี้ได้',
        `ต้องซื้อขั้นต่ำ ฿${mockVoucher.minPurchase.toLocaleString()}`
      )
      return
    }

    onVouchersChange([...vouchers, mockVoucher])
    setPromoCode('')
    setShowPromoInput(false)
    Alert.alert('ใช้รหัสโปรโมชันสำเร็จ')
  }

  const handleRemoveVoucher = (voucherId: string) => {
    onVouchersChange(vouchers.filter((v) => v.id !== voucherId))
  }

  const handleRemovePromo = (promoId: string) => {
    onPromosChange(promos.filter((p) => p.id !== promoId))
  }

  return (
    <View style={styles.container}>
      {/* Active Promos */}
      {sortedPromos.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>โปรโมชันที่ใช้งาน</Text>
          {sortedPromos.map((promo, index) => (
            <Animated.View
              key={promo.id}
              entering={SlideInRight.delay(index * 50)}
              style={styles.promoCard}
            >
              <View style={styles.promoInfo}>
                <Ionicons name="gift" size={20} color="#ee4d2d" />
                <View style={styles.promoDetails}>
                  <Text style={styles.promoTitle}>{promo.title}</Text>
                  <Text style={styles.promoDescription}>{promo.description}</Text>
                  <Text style={styles.promoDiscount}>
                    -฿{promo.discountType === 'percentage' 
                      ? ((subtotal * promo.discount) / 100).toLocaleString()
                      : promo.discount.toLocaleString()}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => handleRemovePromo(promo.id)}>
                <Ionicons name="close-circle" size={24} color="#999" />
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      )}

      {/* Active Vouchers */}
      {vouchers.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>โค้ดส่วนลดที่ใช้งาน</Text>
          {vouchers.map((voucher, index) => (
            <Animated.View
              key={voucher.id}
              entering={SlideInRight.delay(index * 50)}
              style={styles.voucherCard}
            >
              <View style={styles.voucherInfo}>
                <Ionicons name="ticket" size={20} color="#28a745" />
                <View style={styles.voucherDetails}>
                  <Text style={styles.voucherCode}>{voucher.code}</Text>
                  <Text style={styles.voucherTitle}>{voucher.title}</Text>
                  <Text style={styles.voucherDescription}>{voucher.description}</Text>
                  <Text style={styles.voucherDiscount}>
                    -฿{voucher.discountType === 'percentage'
                      ? Math.min(
                          ((subtotal * voucher.discount) / 100),
                          voucher.maxDiscount || Infinity
                        ).toLocaleString()
                      : voucher.discount.toLocaleString()}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => handleRemoveVoucher(voucher.id)}>
                <Ionicons name="close-circle" size={24} color="#999" />
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      )}

      {/* Promo Code Input */}
      <View style={styles.section}>
        {!showPromoInput ? (
          <TouchableOpacity
            style={styles.addPromoButton}
            onPress={() => setShowPromoInput(true)}
          >
            <Ionicons name="add-circle-outline" size={20} color="#ee4d2d" />
            <Text style={styles.addPromoText}>เพิ่มรหัสโปรโมชัน</Text>
          </TouchableOpacity>
        ) : (
          <Animated.View entering={FadeInDown} style={styles.promoInputContainer}>
            <TextInput
              style={styles.promoInput}
              placeholder="กรอกรหัสโปรโมชัน"
              value={promoCode}
              onChangeText={setPromoCode}
              autoCapitalize="characters"
            />
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApplyPromoCode}
            >
              <Text style={styles.applyButtonText}>ใช้</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setShowPromoInput(false)
                setPromoCode('')
              }}
            >
              <Ionicons name="close" size={20} color="#999" />
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>

      {/* Total Discount Summary */}
      {totalDiscount > 0 && (
        <View style={styles.discountSummary}>
          <Text style={styles.discountLabel}>ส่วนลดรวม:</Text>
          <Text style={styles.discountAmount}>-฿{totalDiscount.toLocaleString()}</Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  promoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ffe0e0',
  },
  promoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  promoDetails: {
    marginLeft: 12,
    flex: 1,
  },
  promoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  promoDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  promoDiscount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ee4d2d',
  },
  voucherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0fff4',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#d0f0d0',
  },
  voucherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  voucherDetails: {
    marginLeft: 12,
    flex: 1,
  },
  voucherCode: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#28a745',
    marginBottom: 4,
  },
  voucherTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  voucherDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  voucherDiscount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#28a745',
  },
  addPromoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ee4d2d',
    borderStyle: 'dashed',
  },
  addPromoText: {
    fontSize: 14,
    color: '#ee4d2d',
    marginLeft: 8,
    fontWeight: '500',
  },
  promoInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  promoInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  applyButton: {
    paddingHorizontal: 20,
    height: 44,
    backgroundColor: '#ee4d2d',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  cancelButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  discountSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9f9f9',
  },
  discountLabel: {
    fontSize: 16,
    color: '#666',
  },
  discountAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#28a745',
  },
})

