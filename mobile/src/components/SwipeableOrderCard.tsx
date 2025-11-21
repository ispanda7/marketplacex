/**
 * Swipeable Order Card Component
 * Order card with swipe gestures for actions (like Shopee/Grab)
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
import { Order } from '@/hooks/useOrders'

interface SwipeableOrderCardProps {
  order: Order
  onPress?: () => void
  onCancel?: () => void
  onTrack?: () => void
  onReorder?: () => void
  onContactSeller?: () => void
}

const SWIPE_THRESHOLD = 100

export function SwipeableOrderCard({
  order,
  onPress,
  onCancel,
  onTrack,
  onReorder,
  onContactSeller,
}: SwipeableOrderCardProps) {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#ffc107'
      case 'confirmed':
        return '#17a2b8'
      case 'shipped':
        return '#007bff'
      case 'delivered':
        return '#28a745'
      case 'cancelled':
        return '#dc3545'
      default:
        return '#666'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'รอการยืนยัน'
      case 'confirmed':
        return 'ยืนยันแล้ว'
      case 'shipped':
        return 'กำลังจัดส่ง'
      case 'delivered':
        return 'จัดส่งแล้ว'
      case 'cancelled':
        return 'ยกเลิก'
      default:
        return status
    }
  }

  const firstItem = order.items?.[0]
  const itemCount = order.items?.length || 0
  const total = typeof order.total === 'number' ? order.total : parseFloat(String(order.total || 0)) || 0

  return (
    <View style={styles.container}>
      {/* Swipe Actions */}
      <Animated.View style={[styles.actionsContainer, actionStyle]}>
        {order.status === 'pending' && onCancel && (
          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={() => {
              translateX.value = withSpring(0)
              onCancel()
            }}
          >
            <Ionicons name="close-circle" size={24} color="#fff" />
            <Text style={styles.actionText}>ยกเลิก</Text>
          </TouchableOpacity>
        )}
        {order.status === 'shipped' && onTrack && (
          <TouchableOpacity
            style={[styles.actionButton, styles.trackButton]}
            onPress={() => {
              translateX.value = withSpring(0)
              onTrack()
            }}
          >
            <Ionicons name="location" size={24} color="#fff" />
            <Text style={styles.actionText}>ติดตาม</Text>
          </TouchableOpacity>
        )}
        {order.status === 'delivered' && onReorder && (
          <TouchableOpacity
            style={[styles.actionButton, styles.reorderButton]}
            onPress={() => {
              translateX.value = withSpring(0)
              onReorder()
            }}
          >
            <Ionicons name="repeat" size={24} color="#fff" />
            <Text style={styles.actionText}>สั่งซ้ำ</Text>
          </TouchableOpacity>
        )}
        {onContactSeller && (
          <TouchableOpacity
            style={[styles.actionButton, styles.contactButton]}
            onPress={() => {
              translateX.value = withSpring(0)
              onContactSeller()
            }}
          >
            <Ionicons name="chatbubble" size={24} color="#fff" />
            <Text style={styles.actionText}>แชท</Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Order Card */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.card, cardStyle]}>
          <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
            {/* Order Header */}
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <Text style={styles.orderNumber}>
                  #{order.orderNumber || order.id.slice(0, 8)}
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(order.status) },
                  ]}
                >
                  <Text style={styles.statusText}>{getStatusText(order.status)}</Text>
                </View>
              </View>
              <Text style={styles.orderDate}>
                {new Date(order.createdAt).toLocaleDateString('th-TH')}
              </Text>
            </View>

            {/* Order Items Preview */}
            <View style={styles.itemsContainer}>
              {firstItem && (
                <Image
                  source={{
                    uri:
                      firstItem.product.images?.[0] ||
                      firstItem.product.image ||
                      'https://via.placeholder.com/80',
                  }}
                  style={styles.itemImage}
                  resizeMode="cover"
                />
              )}
              <View style={styles.itemsInfo}>
                <Text style={styles.itemsText} numberOfLines={1}>
                  {firstItem?.product.name || 'สินค้า'}
                </Text>
                {itemCount > 1 && (
                  <Text style={styles.moreItemsText}>และอีก {itemCount - 1} รายการ</Text>
                )}
              </View>
              <View style={styles.totalContainer}>
                <Text style={styles.totalLabel}>ยอดรวม</Text>
                <Text style={styles.totalAmount}>฿{total.toLocaleString()}</Text>
              </View>
            </View>

            {/* Order Footer */}
            <View style={styles.footer}>
              {order.trackingNumber && (
                <View style={styles.trackingContainer}>
                  <Ionicons name="cube-outline" size={16} color="#666" />
                  <Text style={styles.trackingText}>
                    ติดตาม: {order.trackingNumber}
                  </Text>
                </View>
              )}
              <View style={styles.footerActions}>
                {order.status === 'pending' && onCancel && (
                  <TouchableOpacity
                    style={styles.footerButton}
                    onPress={onCancel}
                  >
                    <Text style={styles.footerButtonText}>ยกเลิกคำสั่งซื้อ</Text>
                  </TouchableOpacity>
                )}
                {order.status === 'shipped' && onTrack && (
                  <TouchableOpacity
                    style={styles.footerButton}
                    onPress={onTrack}
                  >
                    <Text style={styles.footerButtonText}>ติดตามพัสดุ</Text>
                  </TouchableOpacity>
                )}
                {order.status === 'delivered' && onReorder && (
                  <TouchableOpacity
                    style={styles.footerButton}
                    onPress={onReorder}
                  >
                    <Text style={styles.footerButtonText}>สั่งซ้ำ</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[styles.footerButton, styles.primaryButton]}
                  onPress={onPress}
                >
                  <Text style={[styles.footerButtonText, styles.primaryButtonText]}>
                    ดูรายละเอียด
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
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
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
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
    paddingRight: 16,
  },
  actionButton: {
    width: 70,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: '#dc3545',
  },
  trackButton: {
    backgroundColor: '#007bff',
  },
  reorderButton: {
    backgroundColor: '#28a745',
  },
  contactButton: {
    backgroundColor: '#17a2b8',
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  orderDate: {
    fontSize: 12,
    color: '#999',
  },
  itemsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginRight: 12,
  },
  itemsInfo: {
    flex: 1,
  },
  itemsText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  moreItemsText: {
    fontSize: 12,
    color: '#999',
  },
  totalContainer: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ee4d2d',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  trackingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  trackingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  footerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  footerButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  footerButtonText: {
    fontSize: 14,
    color: '#666',
  },
  primaryButton: {
    backgroundColor: '#ee4d2d',
    borderColor: '#ee4d2d',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
})

