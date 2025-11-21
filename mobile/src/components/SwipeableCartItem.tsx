/**
 * Swipeable Cart Item Component
 * Cart item with swipe gestures for delete and similar products
 */

import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated'
import { CartItem } from '@/hooks/useCart'
import { Link, useRouter } from 'expo-router'

interface SwipeableCartItemProps {
  item: CartItemType
  isSelected: boolean
  onToggleSelect: (itemId: string) => void
  onDelete?: () => void
  onViewSimilar?: () => void
  onUpdateQuantity?: (itemId: string, quantity: number) => void
}

const SWIPE_THRESHOLD = 100

export function SwipeableCartItem({
  item,
  isSelected,
  onToggleSelect,
  onDelete,
  onViewSimilar,
  onUpdateQuantity,
}: SwipeableCartItemProps) {
  const router = useRouter()
  const translateX = useSharedValue(0)
  const opacity = useSharedValue(1)

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationX < 0) {
        // Swipe left (reveal actions)
        translateX.value = Math.max(e.translationX, -200)
      } else {
        // Swipe right (reset)
        translateX.value = Math.min(e.translationX, 0)
      }
    })
    .onEnd((e) => {
      if (e.translationX < -SWIPE_THRESHOLD) {
        // Swipe left enough - show actions
        translateX.value = withSpring(-150)
      } else {
        // Reset
        translateX.value = withSpring(0)
      }
    })

  const cardStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    }
  })

  const actionStyle = useAnimatedStyle(() => {
    return {
      opacity: translateX.value < -50 ? 1 : 0,
    }
  })

  const handleDelete = () => {
    translateX.value = withSpring(0)
    onDelete?.()
  }

  const handleViewSimilar = () => {
    translateX.value = withSpring(0)
    onViewSimilar?.()
  }

  const itemPrice = typeof item.price === 'number' ? item.price : parseFloat(String(item.price || 0)) || 0
  const itemTotal = itemPrice * item.quantity

  return (
    <View style={styles.container}>
      {/* Swipe Actions */}
      <Animated.View style={[styles.actionsContainer, actionStyle]}>
        {onViewSimilar && (
          <TouchableOpacity
            style={[styles.actionButton, styles.similarButton]}
            onPress={handleViewSimilar}
          >
            <Ionicons name="search" size={24} color="#fff" />
            <Text style={styles.actionText}>คล้ายกัน</Text>
          </TouchableOpacity>
        )}
        {onDelete && (
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={handleDelete}
          >
            <Ionicons name="trash" size={24} color="#fff" />
            <Text style={styles.actionText}>ลบ</Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Cart Item Card */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.card, cardStyle]}>
          {/* Checkbox */}
          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => onToggleSelect(item.id)}
          >
            <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
              {isSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
            </View>
          </TouchableOpacity>

          {/* Product Image */}
          <Link href={`/(tabs)/products/${item.productId}`} asChild>
            <TouchableOpacity>
              <Image
                source={{
                  uri:
                    item.product.images?.[0] ||
                    item.product.image ||
                    'https://via.placeholder.com/100',
                }}
                style={styles.itemImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
          </Link>

          {/* Product Info */}
          <View style={styles.itemInfo}>
            <Link href={`/(tabs)/products/${item.productId}`} asChild>
              <TouchableOpacity>
                <Text style={styles.itemName} numberOfLines={2}>
                  {item.product.name}
                </Text>
              </TouchableOpacity>
            </Link>
            <Text style={styles.itemPrice}>฿{itemPrice.toLocaleString()}</Text>

            {/* Quantity Controls */}
            <View style={styles.quantityContainer}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => onUpdateQuantity?.(item.id, Math.max(1, item.quantity - 1))}
              >
                <Ionicons name="remove" size={18} color="#333" />
              </TouchableOpacity>
              <Text style={styles.quantityValue}>{item.quantity}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => onUpdateQuantity?.(item.id, item.quantity + 1)}
              >
                <Ionicons name="add" size={18} color="#333" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Item Total */}
          <View style={styles.itemTotalContainer}>
            <Text style={styles.itemTotal}>฿{itemTotal.toLocaleString()}</Text>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    position: 'relative',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionsContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
  },
  actionButton: {
    width: 70,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderRadius: 8,
  },
  similarButton: {
    backgroundColor: '#007bff',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  checkboxContainer: {
    marginRight: 12,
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
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    color: '#ee4d2d',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 5,
    overflow: 'hidden',
    width: 100,
  },
  quantityButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#e0e0e0',
  },
  quantityValue: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  itemTotalContainer: {
    marginLeft: 12,
    alignItems: 'flex-end',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
})

