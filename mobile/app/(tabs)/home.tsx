import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Image, RefreshControl, useWindowDimensions, Dimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useHomeFeed, Product } from '@/hooks/useProducts'
import { useCategories } from '@/hooks/useCategories'
import { Link, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useState, useRef, useEffect, useMemo, memo } from 'react'
import { useAnalytics } from '@/hooks/useAnalytics'
import { AnimatedView } from '@/components/AnimatedView'
import { AnimatedPressableComponent } from '@/components/AnimatedPressable'
import { FloatingCart } from '@/components/FloatingCart'
import { ProductQuickView } from '@/components/ProductQuickView'
import { HomeCoachMarks } from '@/components/HomeCoachMarks'
import { useCoachMarks } from '@/hooks/useCoachMarks'
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated'

const ProductCard = memo(function ProductCard({ 
  product, 
  index = 0,
  onQuickView 
}: { 
  product: Product
  index?: number
  onQuickView?: (product: Product) => void
}) {
  const imageUri = product.images?.[0] || product.image || 'https://via.placeholder.com/200'
  
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).springify()}
      style={styles.productCardWrapper}
    >
      <View style={styles.productCard}>
        <Link href={`/(tabs)/products/${product.id}`} asChild>
          <AnimatedPressableComponent style={styles.productImageContainer}>
            <Image
              source={{ uri: imageUri }}
              style={styles.productImage}
              resizeMode="cover"
              onError={() => {
                // Silently handle error
              }}
            />
          </AnimatedPressableComponent>
        </Link>
        <View style={styles.productInfo}>
          <Link href={`/(tabs)/products/${product.id}`} asChild>
            <AnimatedPressableComponent>
              <Text style={styles.productName} numberOfLines={2}>
                {product.name || 'No name'}
              </Text>
            </AnimatedPressableComponent>
          </Link>
          <Text style={styles.productPrice}>
            ฿{typeof product.price === 'number' ? product.price.toLocaleString() : '0'}
          </Text>
          {product.originalPrice && typeof product.originalPrice === 'number' && product.originalPrice > product.price && (
            <Text style={styles.originalPrice}>฿{product.originalPrice.toLocaleString()}</Text>
          )}
          {onQuickView && (
            <TouchableOpacity
              style={styles.quickViewButton}
              onPress={() => onQuickView(product)}
            >
              <Ionicons name="eye-outline" size={16} color="#ee4d2d" />
              <Text style={styles.quickViewText}>ดูด่วน</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Animated.View>
  )
})

export default function HomeScreen() {
  const router = useRouter()
  const windowWidth = useWindowDimensions().width
  const screenWidth = Dimensions.get('window').width
  const width = windowWidth || screenWidth
  const { data: homeFeed, isLoading: isLoadingFeed, error: homeFeedError, refetch: refetchHomeFeed } = useHomeFeed()
  const { data: categories, isLoading: isLoadingCategories, error: categoriesError, refetch: refetchCategories } = useCategories(true)
  const [refreshing, setRefreshing] = useState(false)
  const scrollViewRef = useRef<ScrollView>(null)
  const analytics = useAnalytics()
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null)
  const searchBarRef = useRef<View>(null)
  const categoriesRef = useRef<View>(null)
  const { shouldShow: showCoachMarks, markAsShown } = useCoachMarks()

  useEffect(() => {
    analytics.trackPageView('/(tabs)/home', 'หน้าแรก')
  }, [])
  
  // Mock banner images - replace with API data later
  // Using Lorem Picsum which is reliable and works in mobile apps
  const banners = [
    'https://picsum.photos/400/200?random=1',
    'https://picsum.photos/400/200?random=2',
    'https://picsum.photos/400/200?random=3',
  ]
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0)


  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([refetchHomeFeed(), refetchCategories()])
    setRefreshing(false)
  }

  // Memoize product lists to prevent unnecessary re-renders
  const newProducts = useMemo(() => {
    return homeFeed?.newProducts?.slice(0, 6) || []
  }, [homeFeed?.newProducts])

  const topSellers = useMemo(() => {
    return homeFeed?.topSellers?.slice(0, 6) || []
  }, [homeFeed?.topSellers])

  const flashSaleProducts = useMemo(() => {
    return homeFeed?.flashSale?.slice(0, 6) || []
  }, [homeFeed?.flashSale])

  if (isLoadingFeed || isLoadingCategories) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#ee4d2d" />
        <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
      </View>
    )
  }

  // Show error state
  if (homeFeedError || categoriesError) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>เกิดข้อผิดพลาดในการโหลดข้อมูล</Text>
        <Text style={styles.errorDetail}>
          {homeFeedError?.message || categoriesError?.message || 'Unknown error'}
        </Text>
      </View>
    )
  }

  const hasCategories = categories?.data && categories.data.length > 0
  const hasNewProducts = homeFeed?.newProducts && homeFeed.newProducts.length > 0
  const hasTopSellers = homeFeed?.topSellers && homeFeed.topSellers.length > 0
  const hasFlashSale = homeFeed?.flashSale && homeFeed.flashSale.length > 0
  const hasProducts = hasNewProducts || hasTopSellers || hasFlashSale

  // Show empty state
  if (!hasCategories && !hasProducts) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>ไม่มีข้อมูล</Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Search Bar - Sticky Header */}
      <View ref={searchBarRef} style={styles.searchBarContainer}>
        <TouchableOpacity 
          style={styles.searchBar}
          onPress={() => router.push('/(tabs)/search')}
        >
          <Ionicons name="search" size={20} color="#999" />
          <Text style={styles.searchBarText}>ค้นหาสินค้า...</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        ref={scrollViewRef}
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ee4d2d" />
        }
      >

      {/* Banner Carousel */}
      <View style={styles.bannerContainer}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width)
            setCurrentBannerIndex(index)
          }}
          style={styles.bannerScrollView}
          contentContainerStyle={{ width: width * banners.length }}
          nestedScrollEnabled={true}
          scrollEventThrottle={16}
        >
          {banners.map((banner, index) => {
            return (
              <View key={`banner-${index}`} style={{ width }}>
                <Image
                  source={{ uri: banner }}
                  style={styles.bannerImage}
                  resizeMode="cover"
                  onError={() => {
                    // Silently handle error - image will show background color
                  }}
                />
              </View>
            )
          })}
        </ScrollView>
        {banners.length > 1 && (
          <View style={styles.bannerIndicators}>
            {banners.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.bannerIndicator,
                  index === currentBannerIndex && styles.bannerIndicatorActive,
                ]}
              />
            ))}
          </View>
        )}
      </View>

      {/* Categories */}
      {hasCategories && (
        <View ref={categoriesRef} style={styles.section}>
          <Text style={styles.sectionTitle}>หมวดหมู่</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
            {categories.data.map((category) => (
              <Link
                key={category.id}
                href={`/(tabs)/products?category=${category.slug}`}
                asChild
              >
                <TouchableOpacity style={styles.categoryCard}>
                  <Image
                    source={{ uri: category.image || 'https://via.placeholder.com/100' }}
                    style={styles.categoryImage}
                    resizeMode="cover"
                    onError={() => {
                      // Silently handle error
                    }}
                  />
                  <Text style={styles.categoryName} numberOfLines={2}>
                    {category.name || 'No name'}
                  </Text>
                </TouchableOpacity>
              </Link>
            ))}
          </ScrollView>
        </View>
      )}

      {/* New Products */}
      {hasNewProducts && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>สินค้าใหม่</Text>
          <View style={styles.productsGrid}>
            {newProducts.map((product, index) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                index={index}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </View>
        </View>
      )}

      {/* Top Sellers */}
      {hasTopSellers && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>สินค้าขายดี</Text>
          <View style={styles.productsGrid}>
            {topSellers.map((product, index) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                index={index}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </View>
        </View>
      )}

      {/* Flash Sale */}
      {homeFeed?.flashSale && homeFeed.flashSale.length > 0 && (
        <View style={styles.section}>
          <View style={styles.flashSaleHeader}>
            <View>
              <Text style={styles.sectionTitle}>แฟลชเซลล์</Text>
              <Text style={styles.flashSaleSubtitle}>ลดราคาพิเศษ</Text>
            </View>
            <View style={styles.countdownContainer}>
              <Text style={styles.countdownLabel}>เหลือเวลา</Text>
              <Text style={styles.countdownTime}>02:30:15</Text>
            </View>
          </View>
          <View style={styles.productsGrid}>
            {flashSaleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </View>
        </View>
      )}
        </ScrollView>
        <FloatingCart />
        <ProductQuickView
          visible={!!quickViewProduct}
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
        <HomeCoachMarks
          visible={showCoachMarks}
          onFinish={markAsShown}
          searchBarRef={searchBarRef}
          categoriesRef={categoriesRef}
        />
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
  searchBarContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    zIndex: 1000,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchBarText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#999',
  },
  bannerContainer: {
    position: 'relative',
    marginBottom: 16,
    backgroundColor: '#f0f0f0',
    height: 200,
  },
  bannerScrollView: {
    height: 200,
  },
  bannerImage: {
    height: 200,
    backgroundColor: '#e0e0e0',
  },
  bannerIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
  },
  bannerIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  bannerIndicatorActive: {
    backgroundColor: '#fff',
    width: 24,
  },
  flashSaleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  flashSaleSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  countdownContainer: {
    alignItems: 'flex-end',
  },
  countdownLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  countdownTime: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ee4d2d',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginVertical: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  categoriesContainer: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  categoryCard: {
    width: 80,
    marginRight: 12,
    alignItems: 'center',
  },
  categoryImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    textAlign: 'center',
    color: '#666',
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
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImageContainer: {
    width: '100%',
  },
  quickViewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 4,
  },
  quickViewText: {
    fontSize: 12,
    color: '#ee4d2d',
    marginLeft: 4,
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
    marginBottom: 8,
    color: '#333',
    minHeight: 40,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ee4d2d',
  },
  originalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
    marginTop: 4,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#ee4d2d',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorDetail: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
})

