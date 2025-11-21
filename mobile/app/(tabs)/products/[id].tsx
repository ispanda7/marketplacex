import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Image, TouchableOpacity, Alert, useWindowDimensions } from 'react-native'
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router'
import { useProduct } from '@/hooks/useProducts'
import { useAddToCart } from '@/hooks/useCart'
import { useAuth } from '@/hooks/useAuth'
import { useState, useLayoutEffect, useRef, useEffect } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useAnalytics } from '@/hooks/useAnalytics'
import { EventType } from '@/services/analytics'

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: product, isLoading } = useProduct(id)
  const { isAuthenticated } = useAuth()
  const addToCart = useAddToCart()
  const [quantity, setQuantity] = useState(1)
  const navigation = useNavigation()
  const router = useRouter()
  const { width } = useWindowDimensions()
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const scrollViewRef = useRef<ScrollView>(null)

  const images = product?.images && product.images.length > 0 
    ? product.images 
    : product?.image 
      ? [product.image] 
      : ['https://via.placeholder.com/400']

  useLayoutEffect(() => {
    navigation.setOptions({
      title: product?.name || 'รายละเอียดสินค้า',
      headerShown: true,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/search')}
          style={{ marginRight: 16 }}
        >
          <Ionicons name="search" size={24} color="#333" />
        </TouchableOpacity>
      ),
    })
  }, [navigation, product?.name, router])

  const analytics = useAnalytics()

  // Track product view (only once when product loads)
  useEffect(() => {
    if (product?.id) {
      analytics.trackProductView(
        product.id,
        product.name,
        product.categoryId,
        product.price
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]) // Only track when product ID changes, not entire product object

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      Alert.alert('กรุณาเข้าสู่ระบบ', 'คุณต้องเข้าสู่ระบบก่อนเพิ่มสินค้าลงตะกร้า')
      return
    }

    try {
      await addToCart.mutateAsync({ productId: id, quantity })
      analytics.trackCartAction(
        EventType.CART_ITEM_ADDED,
        id,
        quantity,
        undefined
      )
      Alert.alert('สำเร็จ', 'เพิ่มสินค้าลงตะกร้าแล้ว')
    } catch (error: any) {
      analytics.trackError(error, { action: 'add_to_cart', productId: id })
      Alert.alert('เกิดข้อผิดพลาด', error.message || 'ไม่สามารถเพิ่มสินค้าลงตะกร้าได้')
    }
  }

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#ee4d2d" />
      </View>
    )
  }

  if (!product) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>ไม่พบสินค้า</Text>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container}>
      {/* Image Gallery */}
      <View style={styles.imageGalleryContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width)
            setCurrentImageIndex(index)
          }}
          style={styles.imageGallery}
        >
          {images.map((image, index) => (
            <Image
              key={index}
              source={{ uri: image }}
              style={[styles.productImage, { width }]}
              resizeMode="cover"
            />
          ))}
        </ScrollView>
        {images.length > 1 && (
          <View style={styles.imageIndicators}>
            {images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.imageIndicator,
                  index === currentImageIndex && styles.imageIndicatorActive,
                ]}
              />
            ))}
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.productName}>{product.name}</Text>
        <Text style={styles.productDescription}>{product.description}</Text>

        <View style={styles.priceContainer}>
          <Text style={styles.price}>
            ฿{(() => {
              const price = typeof product.price === 'number' ? product.price : parseFloat(String(product.price || 0)) || 0
              return price.toLocaleString()
            })()}
          </Text>
          {product.originalPrice && typeof product.originalPrice === 'number' && product.originalPrice > (typeof product.price === 'number' ? product.price : parseFloat(String(product.price || 0)) || 0) && (
            <Text style={styles.originalPrice}>฿{product.originalPrice.toLocaleString()}</Text>
          )}
        </View>

        {product.rating != null && (
          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>
              ⭐ {(() => {
                const rating = typeof product.rating === 'number' ? product.rating : parseFloat(String(product.rating)) || 0
                return rating.toFixed(1)
              })()}
            </Text>
            {product.reviewCount && (
              <Text style={styles.reviewCount}>({product.reviewCount} รีวิว)</Text>
            )}
          </View>
        )}

        <View style={styles.stockContainer}>
          <Text style={styles.stock}>มีสินค้า {product.stock} ชิ้น</Text>
        </View>

        <View style={styles.quantityContainer}>
          <Text style={styles.quantityLabel}>จำนวน:</Text>
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => setQuantity(Math.max(1, quantity - 1))}
            >
              <Text style={styles.quantityButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.quantityValue}>{quantity}</Text>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => setQuantity(Math.min(product.stock, quantity + 1))}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={handleAddToCart}
          disabled={addToCart.isPending}
        >
          <Text style={styles.addToCartButtonText}>
            {addToCart.isPending ? 'กำลังเพิ่ม...' : 'เพิ่มลงตะกร้า'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageGalleryContainer: {
    position: 'relative',
  },
  imageGallery: {
    height: 400,
  },
  productImage: {
    height: 400,
    backgroundColor: '#f0f0f0',
  },
  imageIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
  },
  imageIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  imageIndicatorActive: {
    backgroundColor: '#fff',
    width: 24,
  },
  content: {
    padding: 16,
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  productDescription: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
    lineHeight: 24,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ee4d2d',
    marginRight: 12,
  },
  originalPrice: {
    fontSize: 18,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rating: {
    fontSize: 16,
    color: '#333',
    marginRight: 8,
  },
  reviewCount: {
    fontSize: 14,
    color: '#666',
  },
  stockContainer: {
    marginBottom: 16,
  },
  stock: {
    fontSize: 14,
    color: '#666',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  quantityLabel: {
    fontSize: 16,
    marginRight: 16,
    color: '#333',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
  },
  quantityButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  quantityButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  quantityValue: {
    width: 60,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
  },
  addToCartButton: {
    backgroundColor: '#ee4d2d',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  addToCartButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
  },
})

