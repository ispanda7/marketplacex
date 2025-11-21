import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TextInput, TouchableOpacity, Image, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useState, useEffect, useMemo, memo } from 'react'
import { useProducts, Product } from '@/hooks/useProducts'
import { useCategories } from '@/hooks/useCategories'
import { Link, useLocalSearchParams, useRouter } from 'expo-router'
import { AnimatedView } from '@/components/AnimatedView'
import { AnimatedPressableComponent } from '@/components/AnimatedPressable'
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated'
import { Ionicons } from '@expo/vector-icons'
import { getCategoryIcon } from '@/utils/categoryIcons'

const ProductCard = memo(function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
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
            ฿{(() => {
              const price = typeof product.price === 'number' ? product.price : parseFloat(String(product.price || 0)) || 0
              return price.toLocaleString()
            })()}
          </Text>
          {product.originalPrice && typeof product.originalPrice === 'number' && product.originalPrice > product.price && (
            <Text style={styles.originalPrice}>฿{product.originalPrice.toLocaleString()}</Text>
          )}
        </View>
      </View>
    </Animated.View>
  )
}, (prevProps, nextProps) => {
  // Custom comparison function to prevent unnecessary re-renders
  return (
    prevProps.product.id === nextProps.product.id &&
    prevProps.product.name === nextProps.product.name &&
    prevProps.product.price === nextProps.product.price &&
    prevProps.product.originalPrice === nextProps.product.originalPrice &&
    prevProps.product.images?.[0] === nextProps.product.images?.[0] &&
    prevProps.product.image === nextProps.product.image
  )
})

export default function ProductsScreen() {
  const router = useRouter()
  const params = useLocalSearchParams()
  const [searchQuery, setSearchQuery] = useState('')
  const category = params.category as string | undefined

  const { data, isLoading, error, refetch } = useProducts({
    category,
    search: searchQuery || undefined,
    limit: 20,
  })

  const { data: categoriesData } = useCategories(true)

  // Memoize products array calculation with stable reference
  const products = useMemo(() => {
    // Handle different response structures
    let productsArray: Product[] = []
    if (Array.isArray(data)) {
      productsArray = data
    } else if (data?.data && Array.isArray(data.data)) {
      productsArray = data.data
    }
    
    // Return a new array only if data actually changed
    return productsArray
  }, [data])

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#ee4d2d" />
          <Text style={styles.loadingText}>กำลังโหลดสินค้า...</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>เกิดข้อผิดพลาดในการโหลดสินค้า</Text>
          <Text style={styles.errorDetail}>{error.message || 'Unknown error'}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>ลองอีกครั้ง</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="ค้นหาสินค้า..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => refetch()}
          />
        </View>

        <ScrollView 
          style={styles.scrollView}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={() => refetch()} tintColor="#ee4d2d" />
          }
        >
          {/* Categories Section - Show when no category selected */}
          {!category && !searchQuery && categoriesData?.data && categoriesData.data.length > 0 && (
            <AnimatedView entering="fade" delay={100} style={styles.section}>
              <Text style={styles.sectionTitle}>เลือกหมวดหมู่</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                style={styles.categoriesContainer}
                contentContainerStyle={styles.categoriesContent}
              >
                {categoriesData.data.map((cat, index) => {
                  const iconName = getCategoryIcon(cat.name, cat.slug)
                  return (
                    <Animated.View 
                      key={cat.id} 
                      entering={FadeInRight.delay(index * 50).springify()}
                    >
                      <Link
                        href={`/(tabs)/products?category=${cat.slug}`}
                        asChild
                      >
                        <AnimatedPressableComponent style={styles.categoryCard}>
                          <View style={styles.categoryIconContainer}>
                            {cat.image ? (
                              <Image
                                source={{ uri: cat.image }}
                                style={styles.categoryIconImage}
                                resizeMode="cover"
                                onError={() => {
                                  // Fallback to icon if image fails
                                }}
                              />
                            ) : (
                              <Ionicons name={iconName} size={32} color="#ee4d2d" />
                            )}
                          </View>
                          <Text style={styles.categoryName} numberOfLines={2}>
                            {cat.name || 'No name'}
                          </Text>
                        </AnimatedPressableComponent>
                      </Link>
                    </Animated.View>
                  )
                })}
              </ScrollView>
            </AnimatedView>
          )}

          {/* Products Section */}
          {products.length > 0 ? (
            <View style={styles.section}>
              {category && (
                <Text style={styles.sectionTitle}>หมวดหมู่: {category}</Text>
              )}
              {searchQuery && !category && (
                <Text style={styles.sectionTitle}>ผลการค้นหา: {searchQuery}</Text>
              )}
              {!category && !searchQuery && (
                <Text style={styles.sectionTitle}>สินค้าทั้งหมด</Text>
              )}
              <View style={styles.productsGrid}>
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="cube-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>ไม่พบสินค้า</Text>
              {!category && !searchQuery && (
                <Text style={styles.emptySubtext}>ลองค้นหาสินค้าที่คุณต้องการ</Text>
              )}
              <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
                <Text style={styles.retryButtonText}>รีเฟรช</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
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
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    height: 40,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 8,
    textAlign: 'center',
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
    marginBottom: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  categoriesContainer: {
    flexDirection: 'row',
  },
  categoriesContent: {
    paddingRight: 16,
  },
  categoryCard: {
    width: 80,
    marginRight: 12,
    alignItems: 'center',
  },
  categoryIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#ffe0e0',
  },
  categoryIconImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  categoryName: {
    fontSize: 12,
    textAlign: 'center',
    color: '#555',
    fontWeight: '500',
  },
})

