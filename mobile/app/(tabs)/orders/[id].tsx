/**
 * Order Detail Screen with Tracking
 */

import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useOrder } from '@/hooks/useOrders'
import { useAuth } from '@/hooks/useAuth'
import Animated, { FadeInDown } from 'react-native-reanimated'

interface TrackingEvent {
  id: string
  status: string
  description: string
  timestamp: string
  location?: string
}

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const { data: order, isLoading } = useOrder(id || '')

  // Mock tracking events - replace with API call
  const [trackingEvents] = useState<TrackingEvent[]>([
    {
      id: '1',
      status: 'delivered',
      description: 'จัดส่งสำเร็จ',
      timestamp: new Date().toISOString(),
      location: 'กรุงเทพมหานคร',
    },
    {
      id: '2',
      status: 'shipped',
      description: 'ออกจากศูนย์กระจายสินค้า',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      location: 'กรุงเทพมหานคร',
    },
    {
      id: '3',
      status: 'confirmed',
      description: 'ยืนยันคำสั่งซื้อ',
      timestamp: new Date(Date.now() - 172800000).toISOString(),
    },
  ])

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

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>กรุณาเข้าสู่ระบบ</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#ee4d2d" />
          <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>ไม่พบคำสั่งซื้อ</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.back()}>
            <Text style={styles.buttonText}>กลับ</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  const total = typeof order.total === 'number' ? order.total : parseFloat(String(order.total || 0)) || 0

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>รายละเอียดคำสั่งซื้อ</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Order Status */}
        <View style={styles.statusSection}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(order.status) },
            ]}
          >
            <Ionicons name="checkmark-circle" size={24} color="#fff" />
            <Text style={styles.statusText}>{getStatusText(order.status)}</Text>
          </View>
          <Text style={styles.orderNumber}>
            คำสั่งซื้อ #{order.orderNumber || order.id.slice(0, 8)}
          </Text>
          <Text style={styles.orderDate}>
            {new Date(order.createdAt).toLocaleString('th-TH')}
          </Text>
        </View>

        {/* Tracking Timeline */}
        {order.status === 'shipped' || order.status === 'delivered' ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>สถานะการจัดส่ง</Text>
            {order.trackingNumber && (
              <View style={styles.trackingNumberContainer}>
                <Ionicons name="cube-outline" size={20} color="#666" />
                <Text style={styles.trackingNumber}>
                  เลขพัสดุ: {order.trackingNumber}
                </Text>
              </View>
            )}
            <View style={styles.timeline}>
              {trackingEvents.map((event, index) => (
                <Animated.View
                  key={event.id}
                  entering={FadeInDown.delay(index * 100)}
                  style={styles.timelineItem}
                >
                  <View style={styles.timelineDot} />
                  {index < trackingEvents.length - 1 && (
                    <View style={styles.timelineLine} />
                  )}
                  <View style={styles.timelineContent}>
                    <Text style={styles.timelineDescription}>{event.description}</Text>
                    {event.location && (
                      <Text style={styles.timelineLocation}>
                        <Ionicons name="location" size={14} color="#999" /> {event.location}
                      </Text>
                    )}
                    <Text style={styles.timelineTime}>
                      {new Date(event.timestamp).toLocaleString('th-TH')}
                    </Text>
                  </View>
                </Animated.View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Shipping Address */}
        {order.shippingAddress && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ที่อยู่จัดส่ง</Text>
            <View style={styles.addressCard}>
              <Ionicons name="location" size={20} color="#ee4d2d" />
              <View style={styles.addressContent}>
                <Text style={styles.addressName}>{order.shippingAddress.name}</Text>
                <Text style={styles.addressPhone}>{order.shippingAddress.phone}</Text>
                <Text style={styles.addressText}>
                  {order.shippingAddress.address} {order.shippingAddress.district}{' '}
                  {order.shippingAddress.province} {order.shippingAddress.postalCode}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>สินค้าในคำสั่งซื้อ</Text>
          {order.items?.map((item, index) => {
            const itemPrice = typeof item.price === 'number' ? item.price : parseFloat(String(item.price || 0)) || 0
            const itemQuantity = typeof item.quantity === 'number' ? item.quantity : 0
            return (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay(index * 50)}
                style={styles.orderItem}
              >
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
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {item.product.name}
                  </Text>
                  <Text style={styles.itemQuantity}>จำนวน: {itemQuantity} ชิ้น</Text>
                  <Text style={styles.itemPrice}>
                    ฿{(itemPrice * itemQuantity).toLocaleString()}
                  </Text>
                </View>
              </Animated.View>
            )
          })}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>สรุปคำสั่งซื้อ</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>ยอดรวมสินค้า</Text>
            <Text style={styles.summaryValue}>฿{total.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>ค่าจัดส่ง</Text>
            <Text style={styles.summaryValue}>ฟรี</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>ยอดรวมทั้งสิ้น</Text>
            <Text style={styles.totalValue}>฿{total.toLocaleString()}</Text>
          </View>
        </View>
      </ScrollView>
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
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusSection: {
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    marginBottom: 12,
    gap: 8,
  },
  statusText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: '#999',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  trackingNumberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  trackingNumber: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    fontWeight: '500',
  },
  timeline: {
    marginLeft: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 20,
    position: 'relative',
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ee4d2d',
    marginRight: 16,
    marginTop: 4,
  },
  timelineLine: {
    position: 'absolute',
    left: 5,
    top: 16,
    width: 2,
    height: '100%',
    backgroundColor: '#e0e0e0',
  },
  timelineContent: {
    flex: 1,
  },
  timelineDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  timelineLocation: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  timelineTime: {
    fontSize: 12,
    color: '#999',
  },
  addressCard: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  addressContent: {
    flex: 1,
    marginLeft: 12,
  },
  addressName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  addressPhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  orderItem: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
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
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ee4d2d',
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
    color: '#333',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#f0f0f0',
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
})

