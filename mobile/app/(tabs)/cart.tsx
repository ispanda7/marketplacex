import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useCart, useUpdateCartItem, useRemoveCartItem, CartItem } from '@/hooks/useCart'
import { useAuth } from '@/hooks/useAuth'
import { Link, useRouter } from 'expo-router'
import { useAnalytics } from '@/hooks/useAnalytics'
import { AnimatedView } from '@/components/AnimatedView'
import { AnimatedPressableComponent } from '@/components/AnimatedPressable'
import { SwipeableCartItem } from '@/components/SwipeableCartItem'
import { useProducts } from '@/hooks/useProducts'
import Animated, { FadeInRight, SlideInRight } from 'react-native-reanimated'
import { Ionicons } from '@expo/vector-icons'
import { useState, useMemo } from 'react'

export default function CartScreen() {
  const { isAuthenticated } = useAuth()
  const { data: cart, isLoading } = useCart()
  const updateCartItem = useUpdateCartItem()
  const removeCartItem = useRemoveCartItem()
  const router = useRouter()
  const analytics = useAnalytics()
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())

  // Initialize: select all items by default
  useMemo(() => {
    if (cart?.items && cart.items.length > 0 && selectedItems.size === 0) {
      setSelectedItems(new Set(cart.items.map((item) => item.id)))
    }
  }, [cart?.items])

  const handleToggleSelect = (itemId: string) => {
    setSelectedItems((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(itemId)) {
        newSet.delete(itemId)
      } else {
        newSet.add(itemId)
      }
      return newSet
    })
  }

  const handleSelectAll = () => {
    if (!cart?.items) return
    
    if (selectedItems.size === cart.items.length) {
      // Deselect all
      setSelectedItems(new Set())
    } else {
      // Select all
      setSelectedItems(new Set(cart.items.map((item) => item.id)))
    }
  }

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return
    try {
      await updateCartItem.mutateAsync({ itemId, quantity: newQuantity })
    } catch (error: any) {
      Alert.alert('เกิดข้อผิดพลาด', error.message || 'ไม่สามารถอัปเดตจำนวนสินค้าได้')
    }
  }

  const handleRemoveItem = async (itemId: string) => {
    Alert.alert(
      'ยืนยันการลบ',
      'คุณต้องการลบสินค้านี้ออกจากตะกร้าหรือไม่?',
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'ลบ',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeCartItem.mutateAsync(itemId)
              // Remove from selected items if it was selected
              setSelectedItems((prev) => {
                const newSet = new Set(prev)
                newSet.delete(itemId)
                return newSet
              })
              analytics.trackCartAction('cart.remove_item' as any, itemId)
            } catch (error: any) {
              Alert.alert('เกิดข้อผิดพลาด', error.message || 'ไม่สามารถลบสินค้าได้')
            }
          },
        },
      ]
    )
  }

  const handleViewSimilar = (item: CartItem) => {
    // Navigate to products page with category filter
    const category = item.product.categories?.[0]
    if (category) {
      router.push(`/(tabs)/products?category=${category}`)
    } else {
      // Fallback: search by product name
      router.push(`/(tabs)/search?q=${encodeURIComponent(item.product.name)}`)
    }
  }

  // Calculate total for selected items only
  const selectedTotal = useMemo(() => {
    if (!cart?.items) return 0
    return cart.items
      .filter((item) => selectedItems.has(item.id))
      .reduce((sum, item) => {
        const price = typeof item.price === 'number' ? item.price : parseFloat(String(item.price || 0)) || 0
        return sum + price * item.quantity
      }, 0)
  }, [cart?.items, selectedItems])

  const allSelected = cart?.items && selectedItems.size === cart.items.length && cart.items.length > 0

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>กรุณาเข้าสู่ระบบเพื่อดูตะกร้าสินค้า</Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity style={styles.loginButton}>
              <Text style={styles.loginButtonText}>เข้าสู่ระบบ</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </SafeAreaView>
    )
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#ee4d2d" />
      </View>
      </SafeAreaView>
    )
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>ตะกร้าของคุณว่างเปล่า</Text>
        <Link href="/(tabs)/products" asChild>
          <TouchableOpacity style={styles.shopButton}>
            <Text style={styles.shopButtonText}>ไปช้อปปิ้ง</Text>
          </TouchableOpacity>
        </Link>
      </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Select All Header */}
        <View style={styles.selectAllHeader}>
          <TouchableOpacity
            style={styles.selectAllButton}
            onPress={handleSelectAll}
          >
            <View style={[styles.checkbox, allSelected && styles.checkboxChecked]}>
              {allSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
            </View>
            <Text style={styles.selectAllText}>
              {allSelected ? 'ยกเลิกเลือกทั้งหมด' : 'เลือกทั้งหมด'}
            </Text>
          </TouchableOpacity>
          <Text style={styles.selectedCount}>
            เลือกแล้ว {selectedItems.size} รายการ
          </Text>
        </View>

        <ScrollView style={styles.scrollView}>
          {cart.items.map((item, index) => (
            <SwipeableCartItem
              key={item.id}
              item={item}
              isSelected={selectedItems.has(item.id)}
              onToggleSelect={handleToggleSelect}
              onDelete={() => handleRemoveItem(item.id)}
              onViewSimilar={() => handleViewSimilar(item)}
              onUpdateQuantity={handleUpdateQuantity}
            />
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>ยอดรวม ({selectedItems.size} รายการ):</Text>
            <Text style={styles.totalAmount}>฿{selectedTotal.toLocaleString()}</Text>
          </View>
          <TouchableOpacity 
            style={[
              styles.checkoutButton,
              selectedItems.size === 0 && styles.checkoutButtonDisabled
            ]}
            onPress={() => {
              if (selectedItems.size === 0) {
                Alert.alert('กรุณาเลือกสินค้า', 'กรุณาเลือกสินค้าที่ต้องการชำระเงิน')
                return
              }
              analytics.trackCartAction(
                'cart.checkout' as any,
                undefined,
                undefined,
                selectedTotal
              )
              // TODO: Pass selected items to checkout
              router.push('/checkout')
            }}
            disabled={selectedItems.size === 0}
          >
            <Text style={styles.checkoutButtonText}>
              {selectedItems.size === 0 
                ? 'กรุณาเลือกสินค้า' 
                : `ดำเนินการชำระเงิน (${selectedItems.size} รายการ)`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  selectAllHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: {
    backgroundColor: '#ee4d2d',
    borderColor: '#ee4d2d',
  },
  selectAllText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  selectedCount: {
    fontSize: 14,
    color: '#666',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '500',
    color: '#333',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ee4d2d',
  },
  checkoutButton: {
    backgroundColor: '#ee4d2d',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 20,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  shopButton: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})

