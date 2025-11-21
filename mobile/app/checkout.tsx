import { useState, useEffect } from 'react'
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, Image, Alert, ActivityIndicator, Modal } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCart } from '@/hooks/useCart'
import { useCreateOrder, ShippingAddress, CreateOrderDto } from '@/hooks/useOrders'
import { useAddresses, Address } from '@/hooks/useAddresses'
import { useAuth } from '@/hooks/useAuth'
import { useAnalytics } from '@/hooks/useAnalytics'
import { CheckoutStepper } from '@/components/CheckoutStepper'
import { VoucherPromoStack, Voucher, Promo } from '@/components/VoucherPromoStack'

export default function CheckoutScreen() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const { data: cart, isLoading: cartLoading, error: cartError } = useCart()
  const { data: addresses } = useAddresses()
  const createOrder = useCreateOrder()
  const analytics = useAnalytics()

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [useSavedAddress, setUseSavedAddress] = useState(true)
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    name: '',
    phone: '',
    address: '',
    district: '',
    province: '',
    postalCode: '',
  })

  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingAddress, string>>>({})
  const [showAddressModal, setShowAddressModal] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [vouchers, setVouchers] = useState<Voucher[]>([])
  const [promos, setPromos] = useState<Promo[]>([])

  const checkoutSteps = [
    { id: 'address', label: 'ที่อยู่', icon: 'location' },
    { id: 'payment', label: 'ชำระเงิน', icon: 'card' },
    { id: 'confirm', label: 'ยืนยัน', icon: 'checkmark-circle' },
  ]

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/(auth)/login')
    }
  }, [isAuthenticated, authLoading, router])

  // Redirect if cart is empty
  useEffect(() => {
    if (cart && (!cart.items || cart.items.length === 0)) {
      router.replace('/(tabs)/cart')
    }
  }, [cart, router])

  // Load default address if available
  useEffect(() => {
    if (addresses && addresses.length > 0) {
      const defaultAddress = addresses.find((addr) => addr.isDefault) || addresses[0]
      if (defaultAddress && useSavedAddress) {
        setSelectedAddressId(defaultAddress.id)
        setShippingAddress({
          name: defaultAddress.name,
          phone: defaultAddress.phone,
          address: defaultAddress.address,
          district: defaultAddress.district,
          province: defaultAddress.province,
          postalCode: defaultAddress.postalCode,
        })
      }
    }
  }, [addresses, useSavedAddress])

  const handleSelectAddress = (address: Address) => {
    setSelectedAddressId(address.id)
    setShippingAddress({
      name: address.name,
      phone: address.phone,
      address: address.address,
      district: address.district,
      province: address.province,
      postalCode: address.postalCode,
    })
    setShowAddressModal(false)
    setUseSavedAddress(true)
    // Clear errors
    setErrors({})
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ShippingAddress, string>> = {}

    if (!shippingAddress.name.trim()) {
      newErrors.name = 'กรุณากรอกชื่อ-นามสกุล'
    }
    if (!shippingAddress.phone.trim()) {
      newErrors.phone = 'กรุณากรอกเบอร์โทรศัพท์'
    } else if (!/^[0-9]{9,10}$/.test(shippingAddress.phone.replace(/-/g, ''))) {
      newErrors.phone = 'เบอร์โทรศัพท์ไม่ถูกต้อง'
    }
    if (!shippingAddress.address.trim()) {
      newErrors.address = 'กรุณากรอกที่อยู่'
    }
    if (!shippingAddress.district.trim()) {
      newErrors.district = 'กรุณากรอกอำเภอ/เขต'
    }
    if (!shippingAddress.province.trim()) {
      newErrors.province = 'กรุณากรอกจังหวัด'
    }
    if (!shippingAddress.postalCode.trim()) {
      newErrors.postalCode = 'กรุณากรอกรหัสไปรษณีย์'
    } else if (!/^[0-9]{5}$/.test(shippingAddress.postalCode)) {
      newErrors.postalCode = 'รหัสไปรษณีย์ไม่ถูกต้อง (ต้องเป็นตัวเลข 5 หลัก)'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) {
      return
    }

    if (!cart || !cart.items || cart.items.length === 0) {
      Alert.alert('ตะกร้าสินค้าว่างเปล่า', 'กรุณาเพิ่มสินค้าในตะกร้าก่อน', [
        { text: 'ตกลง', onPress: () => router.replace('/(tabs)/cart') },
      ])
      return
    }

    const subtotal = cart.total || 0
    const shippingFee = subtotal >= 500 ? 0 : 50
    const discount = 0

    const orderData: CreateOrderDto = {
      shippingAddress,
      shippingFee,
      discount,
      notes: notes.trim() || undefined,
    }

    try {
      const order = await createOrder.mutateAsync(orderData)
      analytics.trackCartAction('cart.checkout' as any, undefined, undefined, order.total)
      router.replace(`/(tabs)/orders`)
      Alert.alert('สำเร็จ', 'คำสั่งซื้อของคุณถูกสร้างเรียบร้อยแล้ว', [
        { text: 'ตกลง', onPress: () => {} },
      ])
    } catch (error: any) {
      console.error('Failed to create order:', error)
      Alert.alert(
        'เกิดข้อผิดพลาด',
        error?.response?.data?.message || 'ไม่สามารถสร้างคำสั่งซื้อได้ กรุณาลองใหม่อีกครั้ง'
      )
    }
  }

  const handleInputChange = (field: keyof ShippingAddress, value: string) => {
    setShippingAddress((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  // Show loading while checking authentication or loading cart
  if (authLoading || cartLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#ee4d2d" />
          <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
        </View>
      </SafeAreaView>
    )
  }

  // Don't render if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null
  }

  if (cartError) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle" size={64} color="#ff4444" />
          <Text style={styles.errorText}>เกิดข้อผิดพลาดในการโหลดตะกร้า</Text>
          <Text style={styles.errorDetail}>{cartError.message}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.replace('/(tabs)/cart')}
          >
            <Text style={styles.buttonText}>กลับไปที่ตะกร้า</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>ตะกร้าสินค้าว่างเปล่า</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.replace('/(tabs)/products')}
          >
            <Text style={styles.buttonText}>ไปช้อปปิ้ง</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  const subtotal = cart.total || 0
  const shipping = subtotal >= 500 ? 0 : 50
  
  // Calculate total discount from vouchers and promos
  const calculateDiscount = (): number => {
    let totalDiscount = 0
    let remainingAmount = subtotal

    // Apply promos first (sorted by priority)
    const sortedPromos = [...promos].sort((a, b) => b.priority - a.priority)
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
      if (voucher.minPurchase && subtotal < voucher.minPurchase) continue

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

    return Math.min(totalDiscount, subtotal)
  }

  const discount = calculateDiscount()
  const total = subtotal + shipping - discount

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ยืนยันคำสั่งซื้อ</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Checkout Stepper */}
        <View style={styles.stepperContainer}>
          <CheckoutStepper currentStep={currentStep} steps={checkoutSteps} />
        </View>

        {/* Shipping Address Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="location" size={24} color="#ee4d2d" />
            <Text style={styles.sectionTitle}>ที่อยู่จัดส่ง</Text>
          </View>

          {/* Address Selection */}
          {addresses && addresses.length > 0 && (
            <View style={styles.addressSelection}>
              <TouchableOpacity
                style={styles.selectAddressButton}
                onPress={() => setShowAddressModal(true)}
              >
                <Ionicons name="location" size={20} color="#ee4d2d" />
                <Text style={styles.selectAddressText}>
                  {selectedAddressId
                    ? `ที่อยู่: ${addresses.find((a) => a.id === selectedAddressId)?.name || 'เลือกที่อยู่'}`
                    : 'เลือกที่อยู่จัดส่ง'}
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.manageAddressButton}
                onPress={() => router.push('/(tabs)/addresses')}
              >
                <Text style={styles.manageAddressText}>จัดการที่อยู่</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Toggle between saved address and manual input */}
          {addresses && addresses.length > 0 && (
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={styles.toggleButton}
                onPress={() => {
                  setUseSavedAddress(!useSavedAddress)
                  if (!useSavedAddress && addresses.length > 0) {
                    const defaultAddress = addresses.find((addr) => addr.isDefault) || addresses[0]
                    if (defaultAddress) {
                      handleSelectAddress(defaultAddress)
                    }
                  }
                }}
              >
                <Ionicons
                  name={useSavedAddress ? 'checkbox' : 'checkbox-outline'}
                  size={20}
                  color={useSavedAddress ? '#ee4d2d' : '#999'}
                />
                <Text style={styles.toggleText}>ใช้ที่อยู่ที่บันทึกไว้</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Manual Address Form */}
          {(!useSavedAddress || !addresses || addresses.length === 0) && (
            <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                ชื่อ-นามสกุล <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                value={shippingAddress.name}
                onChangeText={(value) => handleInputChange('name', value)}
                placeholder="กรุณากรอกชื่อ-นามสกุล"
              />
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                เบอร์โทรศัพท์ <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.phone && styles.inputError]}
                value={shippingAddress.phone}
                onChangeText={(value) => handleInputChange('phone', value)}
                placeholder="0812345678"
                keyboardType="phone-pad"
              />
              {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                ที่อยู่ <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.textArea, errors.address && styles.inputError]}
                value={shippingAddress.address}
                onChangeText={(value) => handleInputChange('address', value)}
                placeholder="เลขที่ บ้าน หมู่ที่ ถนน"
                multiline
                numberOfLines={3}
              />
              {errors.address && <Text style={styles.errorText}>{errors.address}</Text>}
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>
                  อำเภอ/เขต <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, errors.district && styles.inputError]}
                  value={shippingAddress.district}
                  onChangeText={(value) => handleInputChange('district', value)}
                  placeholder="อำเภอ/เขต"
                />
                {errors.district && <Text style={styles.errorText}>{errors.district}</Text>}
              </View>

              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>
                  จังหวัด <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, errors.province && styles.inputError]}
                  value={shippingAddress.province}
                  onChangeText={(value) => handleInputChange('province', value)}
                  placeholder="จังหวัด"
                />
                {errors.province && <Text style={styles.errorText}>{errors.province}</Text>}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                รหัสไปรษณีย์ <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.postalCode && styles.inputError]}
                value={shippingAddress.postalCode}
                onChangeText={(value) => handleInputChange('postalCode', value)}
                placeholder="10110"
                keyboardType="number-pad"
                maxLength={5}
              />
              {errors.postalCode && <Text style={styles.errorText}>{errors.postalCode}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>หมายเหตุ (ถ้ามี)</Text>
              <TextInput
                style={styles.textArea}
                value={notes}
                onChangeText={setNotes}
                placeholder="เช่น ระบุเวลาจัดส่ง หรือคำแนะนำอื่นๆ"
                multiline
                numberOfLines={2}
              />
            </View>
          </View>
          )}

          {/* Display Selected Address */}
          {useSavedAddress && selectedAddressId && addresses && (
            <View style={styles.selectedAddressCard}>
              <View style={styles.selectedAddressHeader}>
                <Text style={styles.selectedAddressName}>
                  {addresses.find((a) => a.id === selectedAddressId)?.name}
                </Text>
                {addresses.find((a) => a.id === selectedAddressId)?.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>ที่อยู่หลัก</Text>
                  </View>
                )}
              </View>
              <View style={styles.selectedAddressContent}>
                <Text style={styles.selectedAddressText}>
                  {addresses.find((a) => a.id === selectedAddressId)?.phone}
                </Text>
                <Text style={styles.selectedAddressText}>
                  {(() => {
                    const addr = addresses.find((a) => a.id === selectedAddressId)
                    return `${addr?.address} ${addr?.district} ${addr?.province} ${addr?.postalCode}`
                  })()}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Voucher/Promo Stack */}
        <VoucherPromoStack
          vouchers={vouchers}
          promos={promos}
          subtotal={subtotal}
          onVouchersChange={setVouchers}
          onPromosChange={setPromos}
        />

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>สินค้าในคำสั่งซื้อ</Text>
          {cart.items.map((item) => {
            const productImage = item.product.images?.[0] || item.product.image || 'https://via.placeholder.com/100'
            return (
              <View key={item.id} style={styles.orderItem}>
                <Image source={{ uri: productImage }} style={styles.orderItemImage} resizeMode="cover" />
                <View style={styles.orderItemInfo}>
                  <Text style={styles.orderItemName} numberOfLines={2}>
                    {item.product.name}
                  </Text>
                  <Text style={styles.orderItemQuantity}>จำนวน: {item.quantity} ชิ้น</Text>
                  <Text style={styles.orderItemPrice}>
                    ฿{(() => {
                      const price = typeof item.price === 'number' ? item.price : parseFloat(String(item.price || 0)) || 0
                      return (price * item.quantity).toLocaleString()
                    })()}
                  </Text>
                </View>
              </View>
            )
          })}
        </View>
      </ScrollView>

      {/* Order Summary Footer */}
      <View style={styles.footer}>
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>ยอดรวมสินค้า</Text>
            <Text style={styles.summaryValue}>฿{subtotal.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>ค่าจัดส่ง</Text>
            <Text style={styles.summaryValue}>
              {shipping === 0 ? (
                <Text style={styles.freeShipping}>ฟรี</Text>
              ) : (
                `฿${shipping.toLocaleString()}`
              )}
            </Text>
          </View>
          {(discount > 0 || vouchers.length > 0 || promos.length > 0) && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, styles.discount]}>ส่วนลด</Text>
              <Text style={[styles.summaryValue, styles.discount]}>
                -฿{discount.toLocaleString()}
              </Text>
            </View>
          )}
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>ยอดรวมทั้งสิ้น</Text>
            <Text style={styles.totalValue}>฿{total.toLocaleString()}</Text>
          </View>
        </View>

        {subtotal < 500 && (
          <View style={styles.freeShippingBanner}>
            <Text style={styles.freeShippingText}>
              ซื้อเพิ่มอีก ฿{(500 - subtotal).toLocaleString()} เพื่อรับการจัดส่งฟรี!
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.submitButton, createOrder.isPending && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={createOrder.isPending}
        >
          {createOrder.isPending ? (
            <>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.submitButtonText}>กำลังดำเนินการ...</Text>
            </>
          ) : (
            <Text style={styles.submitButtonText}>ยืนยันคำสั่งซื้อ</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.securityText}>🔒 การชำระเงินปลอดภัย 100%</Text>
      </View>

      {/* Address Selection Modal */}
      <Modal
        visible={showAddressModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddressModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>เลือกที่อยู่จัดส่ง</Text>
              <TouchableOpacity onPress={() => setShowAddressModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScrollView}>
              {addresses && addresses.length > 0 ? (
                addresses.map((address) => (
                  <TouchableOpacity
                    key={address.id}
                    style={[
                      styles.modalAddressCard,
                      selectedAddressId === address.id && styles.modalAddressCardSelected,
                    ]}
                    onPress={() => handleSelectAddress(address)}
                  >
                    <View style={styles.modalAddressHeader}>
                      <Text style={styles.modalAddressName}>{address.name}</Text>
                      {address.isDefault && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultBadgeText}>ที่อยู่หลัก</Text>
                        </View>
                      )}
                      {selectedAddressId === address.id && (
                        <Ionicons name="checkmark-circle" size={24} color="#ee4d2d" />
                      )}
                    </View>
                    <Text style={styles.modalAddressText}>{address.phone}</Text>
                    <Text style={styles.modalAddressText}>
                      {address.address} {address.district} {address.province} {address.postalCode}
                    </Text>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.modalEmptyContainer}>
                  <Text style={styles.modalEmptyText}>ยังไม่มีที่อยู่จัดส่ง</Text>
                  <TouchableOpacity
                    style={styles.modalAddButton}
                    onPress={() => {
                      setShowAddressModal(false)
                      router.push('/(tabs)/addresses/add')
                    }}
                  >
                    <Text style={styles.modalAddButtonText}>เพิ่มที่อยู่ใหม่</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalAddNewButton}
                onPress={() => {
                  setShowAddressModal(false)
                  router.push('/(tabs)/addresses/add')
                }}
              >
                <Ionicons name="add" size={20} color="#ee4d2d" />
                <Text style={styles.modalAddNewButtonText}>เพิ่มที่อยู่ใหม่</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  scrollView: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#ff4444',
    marginTop: 16,
    textAlign: 'center',
  },
  errorDetail: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  form: {
    marginTop: 8,
  },
  inputGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#ff4444',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#ff4444',
  },
  textArea: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    textAlignVertical: 'top',
  },
  orderItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  orderItemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginRight: 12,
  },
  orderItemInfo: {
    flex: 1,
  },
  orderItemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  orderItemQuantity: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  orderItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ee4d2d',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  summary: {
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    color: '#666',
  },
  freeShipping: {
    color: '#22c55e',
    fontWeight: 'bold',
  },
  discount: {
    color: '#22c55e',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ee4d2d',
  },
  freeShippingBanner: {
    backgroundColor: '#fff3cd',
    borderWidth: 1,
    borderColor: '#ffc107',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  freeShippingText: {
    fontSize: 12,
    color: '#856404',
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#ee4d2d',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  securityText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})

