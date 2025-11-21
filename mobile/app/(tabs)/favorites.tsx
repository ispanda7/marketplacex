import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Image, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useFavorites } from '@/hooks/useFavorites'
import { useAuth } from '@/hooks/useAuth'
import { Link } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'

export default function FavoritesScreen() {
  const { isAuthenticated } = useAuth()
  const { data: favorites, isLoading, refetch } = useFavorites()
  const [refreshing, setRefreshing] = useState(false)

  const onRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <Ionicons name="heart-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>กรุณาเข้าสู่ระบบเพื่อดูรายการโปรด</Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity style={styles.loginButton}>
              <Text style={styles.loginButtonText}>เข้าสู่ระบบ</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </SafeAreaView>
    )
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#ee4d2d" />
        </View>
      </SafeAreaView>
    )
  }

  if (!favorites || favorites.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <Ionicons name="heart-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>ยังไม่มีรายการโปรด</Text>
          <Text style={styles.emptySubtext}>เพิ่มสินค้าที่คุณชอบลงในรายการโปรด</Text>
          <Link href="/(tabs)/products" asChild>
            <TouchableOpacity style={styles.shopButton}>
              <Text style={styles.shopButtonText}>ไปช้อปปิ้ง</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ee4d2d" />
        }
      >
        <View style={styles.productsGrid}>
          {favorites.map((favorite) => (
            <Link key={favorite.id} href={`/(tabs)/products/${favorite.productId}`} asChild>
              <TouchableOpacity style={styles.productCard}>
                <Image
                  source={{
                    uri: favorite.product.images?.[0] || favorite.product.image || 'https://via.placeholder.com/200',
                  }}
                  style={styles.productImage}
                  resizeMode="cover"
                />
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={2}>
                    {favorite.product.name}
                  </Text>
                  <Text style={styles.productPrice}>
                    ฿{(() => {
                      const price = typeof favorite.product.price === 'number' ? favorite.product.price : parseFloat(String(favorite.product.price || 0)) || 0
                      return price.toLocaleString()
                    })()}
                  </Text>
                  {favorite.product.originalPrice && typeof favorite.product.originalPrice === 'number' && favorite.product.originalPrice > (typeof favorite.product.price === 'number' ? favorite.product.price : parseFloat(String(favorite.product.price || 0)) || 0) && (
                    <Text style={styles.originalPrice}>
                      ฿{favorite.product.originalPrice.toLocaleString()}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            </Link>
          ))}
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
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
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
  },
  originalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 8,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  shopButton: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  shopButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})

