/**
 * Product Quick View Modal
 * Shopee-like quick view with shared element transition
 */

import React, { useState } from 'react'
import { View, Text, StyleSheet, Modal, ScrollView, TouchableOpacity, Image, ActivityIndicator, Dimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Product } from '@/hooks/useProducts'
import { useAddToCart } from '@/hooks/useCart'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'expo-router'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'

const { height: SCREEN_HEIGHT } = Dimensions.get('window')

interface ProductQuickViewProps {
  visible: boolean
  product: Product | null
  onClose: () => void
  sharedImageRef?: any
}

export function ProductQuickView({ visible, product, onClose, sharedImageRef }: ProductQuickViewProps) {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const addToCart = useAddToCart()
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)

  const translateY = useSharedValue(0)
  const opacity = useSharedValue(0)

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY > 0) {
        translateY.value = e.translationY
        opacity.value = 1 - Math.min(e.translationY / 300, 0.5)
      }
    })
    .onEnd((e) => {
      if (e.translationY > 150) {
        translateY.value = withTiming(SCREEN_HEIGHT, { duration: 300 }, () => {
          opacity.value = withTiming(0)
          onClose()
          translateY.value = 0
          opacity.value = 1
        })
      } else {
        translateY.value = withSpring(0)
        opacity.value = withSpring(1)
      }
    })

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    }
  })

  const handleAddToCart = async () => {
    if (!product || !isAuthenticated) {
      router.push('/(auth)/login')
      return
    }

    setAddingToCart(true)
    try {
      await addToCart.mutateAsync({ productId: product.id, quantity })
      setAddingToCart(false)
      // Close modal after adding
      setTimeout(() => {
        onClose()
      }, 500)
    } catch (error) {
      setAddingToCart(false)
    }
  }

  const handleViewFullDetails = () => {
    onClose()
    router.push(`/(tabs)/products/${product?.id}`)
  }

  if (!product) return null

  const imageUri = product.images?.[0] || product.image || 'https://via.placeholder.com/400'
  const price = typeof product.price === 'number' ? product.price : parseFloat(String(product.price || 0)) || 0
  const originalPrice = typeof product.originalPrice === 'number' ? product.originalPrice : parseFloat(String(product.originalPrice)) || 0

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Animated.View
        entering={FadeIn.duration(300)}
        exiting={FadeOut.duration(200)}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={styles.overlayTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
        <GestureDetector gesture={panGesture}>
          <Animated.View
            entering={SlideInDown.springify()}
            exiting={SlideOutDown.duration(200)}
            style={[styles.modalContainer, animatedStyle]}
          >
            {/* Handle bar */}
            <View style={styles.handleBar} />

            {/* Product Image */}
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: imageUri }}
                style={styles.productImage}
                resizeMode="cover"
              />
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {/* Product Info */}
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productDescription} numberOfLines={3}>
                  {product.description || 'ไม่มีรายละเอียด'}
                </Text>

                {/* Price */}
                <View style={styles.priceContainer}>
                  <Text style={styles.price}>฿{price.toLocaleString()}</Text>
                  {originalPrice > price && (
                    <>
                      <Text style={styles.originalPrice}>฿{originalPrice.toLocaleString()}</Text>
                      <View style={styles.discountBadge}>
                        <Text style={styles.discountText}>
                          -{Math.round(((originalPrice - price) / originalPrice) * 100)}%
                        </Text>
                      </View>
                    </>
                  )}
                </View>

                {/* Rating */}
                {product.rating !== undefined && product.rating !== null && (
                  <View style={styles.ratingContainer}>
                    <Ionicons name="star" size={16} color="#ffc107" />
                    <Text style={styles.ratingText}>
                      {typeof product.rating === 'number' ? product.rating.toFixed(1) : '0.0'} ({product.reviewCount || 0} รีวิว)
                    </Text>
                  </View>
                )}

                {/* Stock */}
                <View style={styles.stockContainer}>
                  <Ionicons name="cube-outline" size={16} color="#28a745" />
                  <Text style={styles.stockText}>มีสินค้าในสต็อก</Text>
                </View>
              </View>

              {/* Quantity Selector */}
              <View style={styles.quantitySection}>
                <Text style={styles.quantityLabel}>จำนวน:</Text>
                <View style={styles.quantityControls}>
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Ionicons name="remove" size={20} color="#333" />
                  </TouchableOpacity>
                  <Text style={styles.quantityValue}>{quantity}</Text>
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => setQuantity(quantity + 1)}
                  >
                    <Ionicons name="add" size={20} color="#333" />
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.viewDetailsButton}
                onPress={handleViewFullDetails}
              >
                <Text style={styles.viewDetailsText}>ดูรายละเอียด</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addToCartButton, addingToCart && styles.addToCartButtonDisabled]}
                onPress={handleAddToCart}
                disabled={addingToCart}
              >
                {addingToCart ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="cart" size={20} color="#fff" />
                    <Text style={styles.addToCartText}>เพิ่มลงตะกร้า</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    flex: 1,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_HEIGHT * 0.85,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#ddd',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  imageContainer: {
    width: '100%',
    height: 300,
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0',
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  productInfo: {
    padding: 16,
  },
  productName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  productDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ee4d2d',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 16,
    color: '#999',
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  discountBadge: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockText: {
    fontSize: 14,
    color: '#28a745',
    marginLeft: 4,
  },
  quantitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  quantityValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 16,
    minWidth: 30,
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    gap: 12,
  },
  viewDetailsButton: {
    flex: 1,
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ee4d2d',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewDetailsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ee4d2d',
  },
  addToCartButton: {
    flex: 2,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#ee4d2d',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  addToCartButtonDisabled: {
    opacity: 0.6,
  },
  addToCartText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
})

