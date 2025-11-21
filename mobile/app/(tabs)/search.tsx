import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TextInput, TouchableOpacity, Image, FlatList } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useState, useEffect, useMemo } from 'react'
import { useProducts, Product } from '@/hooks/useProducts'
import { Link, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAnalytics } from '@/hooks/useAnalytics'
import { useSearchHistory } from '@/hooks/useSearchHistory'
import { AnimatedView } from '@/components/AnimatedView'
import { AnimatedPressableComponent } from '@/components/AnimatedPressable'
import Animated, { FadeInDown, SlideInRight } from 'react-native-reanimated'

function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/(tabs)/products/${product.id}`} asChild>
      <TouchableOpacity style={styles.productCard}>
        <Image
          source={{ uri: product.images?.[0] || product.image || 'https://via.placeholder.com/200' }}
          style={styles.productImage}
          resizeMode="cover"
        />
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={styles.productPrice}>
            ฿{(() => {
              const price = typeof product.price === 'number' ? product.price : parseFloat(String(product.price || 0)) || 0
              return price.toLocaleString()
            })()}
          </Text>
          {product.originalPrice && product.originalPrice > product.price && (
            <Text style={styles.originalPrice}>฿{product.originalPrice.toLocaleString()}</Text>
          )}
          {product.rating && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={12} color="#ffc107" />
              <Text style={styles.ratingText}>
                {(() => {
                  const rating = typeof product.rating === 'number' ? product.rating : parseFloat(String(product.rating)) || 0
                  return rating.toFixed(1)
                })()}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Link>
  )
}

export default function SearchScreen() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'rating' | 'price-asc' | 'price-desc' | undefined>()
  const [isSearching, setIsSearching] = useState(false)
  const analytics = useAnalytics()
  const { history, suggestions, addToHistory, removeFromHistory, clearHistory, getFilteredSuggestions } = useSearchHistory()

  const { data, isLoading, refetch } = useProducts({
    search: searchQuery || undefined,
    sortBy,
    limit: 20,
  })

  const filteredSuggestions = useMemo(() => {
    return getFilteredSuggestions(searchQuery)
  }, [searchQuery, getFilteredSuggestions])

  // Track search when query changes (debounced to prevent excessive tracking)
  useEffect(() => {
    if (searchQuery && searchQuery.length > 0 && data) {
      // Only track when we have results to avoid tracking on every keystroke
      analytics.trackSearch(searchQuery, { sortBy }, data?.data?.length)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, sortBy]) // Removed data?.data?.length to prevent loop

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    setIsSearching(true)
    if (query.trim()) {
      await addToHistory(query)
    }
    await refetch()
    setIsSearching(false)
  }

  const handleSuggestionPress = (suggestion: string) => {
    handleSearch(suggestion)
  }

  const handleHistoryPress = (item: string) => {
    handleSearch(item)
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
      <View style={styles.searchHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <TextInput
          style={styles.searchInput}
          placeholder="ค้นหาสินค้า..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={() => handleSearch(searchQuery)}
          autoFocus
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
            <Ionicons name="close-circle" size={24} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {searchQuery && (
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[styles.filterButton, !sortBy && styles.filterButtonActive]}
              onPress={() => setSortBy(undefined)}
            >
              <Text style={[styles.filterButtonText, !sortBy && styles.filterButtonTextActive]}>
                ทั้งหมด
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, sortBy === 'popular' && styles.filterButtonActive]}
              onPress={() => setSortBy('popular')}
            >
              <Text style={[styles.filterButtonText, sortBy === 'popular' && styles.filterButtonTextActive]}>
                ยอดนิยม
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, sortBy === 'newest' && styles.filterButtonActive]}
              onPress={() => setSortBy('newest')}
            >
              <Text style={[styles.filterButtonText, sortBy === 'newest' && styles.filterButtonTextActive]}>
                ใหม่ล่าสุด
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, sortBy === 'price-asc' && styles.filterButtonActive]}
              onPress={() => setSortBy('price-asc')}
            >
              <Text style={[styles.filterButtonText, sortBy === 'price-asc' && styles.filterButtonTextActive]}>
                ราคาต่ำ-สูง
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, sortBy === 'price-desc' && styles.filterButtonActive]}
              onPress={() => setSortBy('price-desc')}
            >
              <Text style={[styles.filterButtonText, sortBy === 'price-desc' && styles.filterButtonTextActive]}>
                ราคาสูง-ต่ำ
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, sortBy === 'rating' && styles.filterButtonActive]}
              onPress={() => setSortBy('rating')}
            >
              <Text style={[styles.filterButtonText, sortBy === 'rating' && styles.filterButtonTextActive]}>
                เรตติ้ง
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {isLoading || isSearching ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#ee4d2d" />
        </View>
      ) : searchQuery ? (
        <ScrollView style={styles.scrollView}>
          {data?.data && data.data.length > 0 ? (
            <View style={styles.productsGrid}>
              {data.data.map((product, index) => (
                <Animated.View
                  key={product.id}
                  entering={FadeInDown.delay(index * 50).springify()}
                >
                  <ProductCard product={product} />
                </Animated.View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>ไม่พบสินค้า</Text>
              <Text style={styles.emptySubtext}>ลองค้นหาด้วยคำอื่น</Text>
            </View>
          )}
        </ScrollView>
      ) : (
        <ScrollView style={styles.scrollView}>
          {/* Search Suggestions */}
          {filteredSuggestions.length > 0 && (
            <AnimatedView animation="slideUp" style={styles.suggestionsSection}>
              <View style={styles.sectionHeader}>
                <Ionicons name="bulb-outline" size={20} color="#ee4d2d" />
                <Text style={styles.sectionTitle}>คำแนะนำ</Text>
              </View>
              <View style={styles.suggestionsGrid}>
                {filteredSuggestions.map((suggestion, index) => (
                  <AnimatedPressableComponent
                    key={suggestion}
                    style={styles.suggestionChip}
                    onPress={() => handleSuggestionPress(suggestion)}
                  >
                    <Text style={styles.suggestionText}>{suggestion}</Text>
                  </AnimatedPressableComponent>
                ))}
              </View>
            </AnimatedView>
          )}

          {/* Recent Searches */}
          {history.length > 0 && (
            <AnimatedView animation="slideUp" style={styles.historySection}>
              <View style={styles.sectionHeader}>
                <Ionicons name="time-outline" size={20} color="#666" />
                <Text style={styles.sectionTitle}>ค้นหาล่าสุด</Text>
                <TouchableOpacity onPress={clearHistory} style={styles.clearHistoryButton}>
                  <Text style={styles.clearHistoryText}>ล้างทั้งหมด</Text>
                </TouchableOpacity>
              </View>
              {history.map((item, index) => (
                <AnimatedPressableComponent
                  key={`${item.query}-${item.timestamp}`}
                  style={styles.historyItem}
                  onPress={() => handleHistoryPress(item.query)}
                >
                  <Ionicons name="time-outline" size={16} color="#999" />
                  <Text style={styles.historyItemText}>{item.query}</Text>
                  <TouchableOpacity
                    onPress={() => removeFromHistory(item.query)}
                    style={styles.removeHistoryButton}
                  >
                    <Ionicons name="close-circle" size={18} color="#999" />
                  </TouchableOpacity>
                </AnimatedPressableComponent>
              ))}
            </AnimatedView>
          )}

          {/* Empty State */}
          {filteredSuggestions.length === 0 && history.length === 0 && (
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>ค้นหาสินค้าที่คุณต้องการ</Text>
            </View>
          )}
        </ScrollView>
      )}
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
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  clearButton: {
    marginLeft: 8,
  },
  filterContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
  },
  filterButtonActive: {
    backgroundColor: '#ee4d2d',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 16,
  },
  productCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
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
    marginBottom: 8,
    color: '#333',
    minHeight: 40,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ee4d2d',
    marginBottom: 4,
  },
  originalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 8,
  },
})

