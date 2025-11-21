/**
 * Floating Cart Icon + Mini Cart Preview
 * Shopee-like floating cart button with mini cart preview on hover/press
 */

import React, { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, Image, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCart } from '@/hooks/useCart'
import { useAuth } from '@/hooks/useAuth'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity)

export function FloatingCart() {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const { data: cart } = useCart()
  const [showMiniCart, setShowMiniCart] = useState(false)
  
  const scale = useSharedValue(1)
  const translateY = useSharedValue(0)
  const opacity = useSharedValue(1)

  const itemCount = cart?.items?.length || 0
  const total = cart?.total || 0

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateY.value = e.translationY
      const progress = Math.min(Math.abs(e.translationY) / 100, 1)
      opacity.value = 1 - progress
    })
    .onEnd((e) => {
      if (Math.abs(e.translationY) > 50) {
        // Dismiss mini cart
        translateY.value = withSpring(300)
        opacity.value = withTiming(0, {}, () => {
          setShowMiniCart(false)
          translateY.value = 0
          opacity.value = 1
        })
      } else {
        // Snap back
        translateY.value = withSpring(0)
        opacity.value = withSpring(1)
      }
    })

  const buttonAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    }
  })

  const miniCartAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    }
  })

  const handlePress = () => {
    if (itemCount > 0) {
      setShowMiniCart(!showMiniCart)
    } else {
      router.push('/(tabs)/cart')
    }
  }

  const handleLongPress = () => {
    scale.value = withSpring(0.9, {}, () => {
      scale.value = withSpring(1)
    })
  }

  if (!isAuthenticated || itemCount === 0) {
    return null
  }

  return (
    <>
      <AnimatedTouchable
        style={[styles.floatingButton, buttonAnimatedStyle]}
        onPress={handlePress}
        onLongPress={handleLongPress}
        activeOpacity={0.8}
      >
        <View style={styles.cartIconContainer}>
          <Ionicons name="cart" size={24} color="#fff" />
          {itemCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{itemCount > 99 ? '99+' : itemCount}</Text>
            </View>
          )}
        </View>
        <View style={styles.cartInfo}>
          <Text style={styles.cartTotal}>฿{typeof total === 'number' ? total.toLocaleString() : '0'}</Text>
        </View>
      </AnimatedTouchable>

      {showMiniCart && (
        <Modal
          visible={showMiniCart}
          transparent
          animationType="fade"
          onRequestClose={() => setShowMiniCart(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowMiniCart(false)}
          >
            <GestureDetector gesture={panGesture}>
              <Animated.View style={[styles.miniCart, miniCartAnimatedStyle]}>
                <View style={styles.miniCartHeader}>
                  <Text style={styles.miniCartTitle}>ตะกร้าสินค้า ({itemCount})</Text>
                  <TouchableOpacity onPress={() => setShowMiniCart(false)}>
                    <Ionicons name="close" size={24} color="#333" />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.miniCartContent} showsVerticalScrollIndicator={false}>
                  {cart?.items?.slice(0, 5).map((item) => (
                    <View key={item.id} style={styles.miniCartItem}>
                      <Image
                        source={{
                          uri: item.product.images?.[0] || item.product.image || 'https://via.placeholder.com/60',
                        }}
                        style={styles.miniCartItemImage}
                        resizeMode="cover"
                      />
                      <View style={styles.miniCartItemInfo}>
                        <Text style={styles.miniCartItemName} numberOfLines={1}>
                          {item.product.name}
                        </Text>
                        <Text style={styles.miniCartItemPrice}>
                          ฿{(() => {
                            const price = typeof item.price === 'number' ? item.price : parseFloat(String(item.price || 0)) || 0
                            return price.toLocaleString()
                          })()} x {item.quantity}
                        </Text>
                      </View>
                    </View>
                  ))}
                  {itemCount > 5 && (
                    <Text style={styles.moreItemsText}>และอีก {itemCount - 5} รายการ...</Text>
                  )}
                </ScrollView>

                <View style={styles.miniCartFooter}>
                  <View style={styles.miniCartTotal}>
                    <Text style={styles.miniCartTotalLabel}>ยอดรวม:</Text>
                    <Text style={styles.miniCartTotalValue}>
                      ฿{typeof total === 'number' ? total.toLocaleString() : '0'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.checkoutButton}
                    onPress={() => {
                      setShowMiniCart(false)
                      router.push('/checkout')
                    }}
                  >
                    <Text style={styles.checkoutButtonText}>ชำระเงิน</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </GestureDetector>
          </Pressable>
        </Modal>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    bottom: 100,
    right: 16,
    backgroundColor: '#ee4d2d',
    borderRadius: 28,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  cartIconContainer: {
    position: 'relative',
    marginRight: 8,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#ee4d2d',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#ee4d2d',
  },
  cartInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartTotal: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  miniCart: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  miniCartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  miniCartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  miniCartContent: {
    maxHeight: 300,
    padding: 16,
  },
  miniCartItem: {
    flexDirection: 'row',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  miniCartItemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#f0f0f0',
  },
  miniCartItemInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  miniCartItemName: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  miniCartItemPrice: {
    fontSize: 14,
    color: '#ee4d2d',
    fontWeight: '500',
  },
  moreItemsText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
  },
  miniCartFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  miniCartTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  miniCartTotalLabel: {
    fontSize: 16,
    color: '#666',
  },
  miniCartTotalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ee4d2d',
  },
  checkoutButton: {
    backgroundColor: '#ee4d2d',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})

