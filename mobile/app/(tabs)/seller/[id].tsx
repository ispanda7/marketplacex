/**
 * Seller Storefront Screen
 * Shopee-like seller page with rating, shipping options, and products
 */

import React, { useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Image, FlatList, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useProducts, Product } from '@/hooks/useProducts'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { AnimatedPressableComponent } from '@/components/AnimatedPressable'

interface Seller {
  id: string
  shopName: string
  description?: string
  avatar?: string
  rating?: number
  reviewCount?: number
  followerCount?: number
  productCount?: number
  responseTime?: string
  shippingOptions?: ShippingOption[]
  verified?: boolean
  joinedDate?: string
}

interface ShippingOption {
  id: string
  name: string
  price: number
  estimatedDays: string
  freeShippingThreshold?: number
}

// Mock seller data - replace with API call
const getSellerData = (sellerId: string): Seller => ({
  id: sellerId,
  shopName: 'ร้านค้าตัวอย่าง',
  description: 'ร้านค้าคุณภาพ สินค้าดี ราคาเป็นมิตร',
  avatar: 'https://ui-avatars.com/api/?name=Shop&background=ee4d2d&color=fff&size=200',
  rating: 4.8,
  reviewCount: 1250,
  followerCount: 5600,
  productCount: 234,
  responseTime: 'ภายใน 1 ชั่วโมง',
  verified: true,
  joinedDate: '2020-01-15',
  shippingOptions: [
    {
      id: '1',
      name: 'จัดส่งธรรมดา',
      price: 30,
      estimatedDays: '3-5 วัน',
      freeShippingThreshold: 500,
    },
    {
      id: '2',
      name: 'จัดส่งด่วน',
      price: 50,
      estimatedDays: '1-2 วัน',
    },
  ],
})

const ProductCard = ({ product, index }: { product: Product; index: number }) => {
  const router = useRouter()
  const imageUri = product.images?.[0] || product.image || 'https://via.placeholder.com/200'
  const price = typeof product.price === 'number' ? product.price : parseFloat(String(product.price || 0)) || 0

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).springify()}
      style={styles.productCardWrapper}
    >
      <AnimatedPressableComponent
        style={styles.productCard}
        onPress={() => router.push(`/(tabs)/products/${product.id}`)}
      >
        <Image
          source={{ uri: imageUri }}
          style={styles.productImage}
          resizeMode="cover"
        />
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={styles.productPrice}>฿{price.toLocaleString()}</Text>
          {product.rating && (
            <View style={styles.productRating}>
              <Ionicons name="star" size={12} color="#ffc107" />
              <Text style={styles.productRatingText}>
                {typeof product.rating === 'number' ? product.rating.toFixed(1) : '0.0'}
              </Text>
            </View>
          )}
        </View>
      </AnimatedPressableComponent>
    </Animated.View>
  )
}

export default function SellerStorefrontScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'products' | 'about' | 'reviews'>('products')
  const [refreshing, setRefreshing] = useState(false)

  const seller = getSellerData(id || '')
  const { data: productsData, isLoading, refetch } = useProducts({
    sellerId: id,
    limit: 20,
  })

  const products = productsData?.data || []

  const onRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, index) => (
      <Ionicons
        key={index}
        name={index < Math.floor(rating) ? 'star' : 'star-outline'}
        size={16}
        color="#ffc107"
      />
    ))
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {seller.shopName}
        </Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ee4d2d" />
        }
      >
        {/* Seller Header */}
        <View style={styles.sellerHeader}>
          <Image
            source={{ uri: seller.avatar }}
            style={styles.sellerAvatar}
            resizeMode="cover"
          />
          <View style={styles.sellerInfo}>
            <View style={styles.sellerNameRow}>
              <Text style={styles.sellerName}>{seller.shopName}</Text>
              {seller.verified && (
                <Ionicons name="checkmark-circle" size={20} color="#007bff" />
              )}
            </View>
            {seller.rating && (
              <View style={styles.ratingRow}>
                <View style={styles.starsContainer}>
                  {renderStars(seller.rating)}
                </View>
                <Text style={styles.ratingText}>
                  {seller.rating.toFixed(1)} ({seller.reviewCount?.toLocaleString()} รีวิว)
                </Text>
              </View>
            )}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{seller.followerCount?.toLocaleString()}</Text>
                <Text style={styles.statLabel}>ผู้ติดตาม</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{seller.productCount}</Text>
                <Text style={styles.statLabel}>สินค้า</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{seller.responseTime}</Text>
                <Text style={styles.statLabel}>ตอบกลับ</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Shipping Options */}
        {seller.shippingOptions && seller.shippingOptions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ตัวเลือกการจัดส่ง</Text>
            {seller.shippingOptions.map((option) => (
              <View key={option.id} style={styles.shippingOption}>
                <Ionicons name="car" size={20} color="#666" />
                <View style={styles.shippingInfo}>
                  <Text style={styles.shippingName}>{option.name}</Text>
                  <Text style={styles.shippingDetails}>
                    ฿{option.price.toLocaleString()} • {option.estimatedDays}
                    {option.freeShippingThreshold && (
                      <Text style={styles.freeShippingText}>
                        {' '}• ฟรีเมื่อซื้อเกิน ฿{option.freeShippingThreshold.toLocaleString()}
                      </Text>
                    )}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'products' && styles.tabActive]}
            onPress={() => setActiveTab('products')}
          >
            <Text style={[styles.tabText, activeTab === 'products' && styles.tabTextActive]}>
              สินค้า
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'about' && styles.tabActive]}
            onPress={() => setActiveTab('about')}
          >
            <Text style={[styles.tabText, activeTab === 'about' && styles.tabTextActive]}>
              เกี่ยวกับร้าน
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'reviews' && styles.tabActive]}
            onPress={() => setActiveTab('reviews')}
          >
            <Text style={[styles.tabText, activeTab === 'reviews' && styles.tabTextActive]}>
              รีวิว
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'products' && (
          <View style={styles.tabContent}>
            {isLoading ? (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#ee4d2d" />
              </View>
            ) : products.length > 0 ? (
              <View style={styles.productsGrid}>
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </View>
            ) : (
              <View style={styles.centerContainer}>
                <Ionicons name="cube-outline" size={64} color="#ccc" />
                <Text style={styles.emptyText}>ไม่มีสินค้า</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'about' && (
          <View style={styles.tabContent}>
            <View style={styles.aboutSection}>
              <Text style={styles.aboutTitle}>เกี่ยวกับร้าน</Text>
              <Text style={styles.aboutDescription}>
                {seller.description || 'ไม่มีรายละเอียด'}
              </Text>
              {seller.joinedDate && (
                <View style={styles.aboutInfo}>
                  <Ionicons name="calendar-outline" size={16} color="#666" />
                  <Text style={styles.aboutInfoText}>
                    เข้าร่วมเมื่อ {new Date(seller.joinedDate).toLocaleDateString('th-TH')}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {activeTab === 'reviews' && (
          <View style={styles.tabContent}>
            <View style={styles.centerContainer}>
              <Ionicons name="star-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>ยังไม่มีรีวิว</Text>
            </View>
          </View>
        )}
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
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginHorizontal: 8,
  },
  scrollView: {
    flex: 1,
  },
  sellerHeader: {
    backgroundColor: '#fff',
    padding: 20,
    flexDirection: 'row',
    marginBottom: 12,
  },
  sellerAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f0f0',
    marginRight: 16,
  },
  sellerInfo: {
    flex: 1,
  },
  sellerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  sellerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontSize: 14,
    color: '#666',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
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
    marginBottom: 12,
  },
  shippingOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  shippingInfo: {
    flex: 1,
    marginLeft: 12,
  },
  shippingName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  shippingDetails: {
    fontSize: 12,
    color: '#666',
  },
  freeShippingText: {
    color: '#28a745',
    fontWeight: '500',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#ee4d2d',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#ee4d2d',
    fontWeight: 'bold',
  },
  tabContent: {
    backgroundColor: '#fff',
    minHeight: 400,
    padding: 16,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productCardWrapper: {
    width: '48%',
    marginBottom: 12,
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: {
    width: '100%',
    aspectRatio: 1, // ทำให้รูปเป็นสี่เหลี่ยมจัตุรัส
    backgroundColor: '#f0f0f0',
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
    minHeight: 40,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ee4d2d',
    marginBottom: 4,
  },
  productRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  productRatingText: {
    fontSize: 12,
    color: '#666',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  aboutSection: {
    padding: 16,
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  aboutDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 24,
    marginBottom: 16,
  },
  aboutInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aboutInfoText: {
    fontSize: 14,
    color: '#666',
  },
})

