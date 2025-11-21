import { useState } from 'react'
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAddresses, useDeleteAddress, useSetDefaultAddress, Address } from '@/hooks/useAddresses'
import { useAuth } from '@/hooks/useAuth'

export default function AddressesScreen() {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const { data: addresses, isLoading } = useAddresses()
  const deleteAddress = useDeleteAddress()
  const setDefaultAddress = useSetDefaultAddress()

  const handleDelete = (address: Address) => {
    Alert.alert(
      'ยืนยันการลบ',
      `คุณต้องการลบที่อยู่ "${address.name}" หรือไม่?`,
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'ลบ',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAddress.mutateAsync(address.id)
            } catch (error: any) {
              Alert.alert('เกิดข้อผิดพลาด', error?.response?.data?.message || 'ไม่สามารถลบที่อยู่ได้')
            }
          },
        },
      ]
    )
  }

  const handleSetDefault = async (addressId: string) => {
    try {
      await setDefaultAddress.mutateAsync(addressId)
    } catch (error: any) {
      Alert.alert('เกิดข้อผิดพลาด', error?.response?.data?.message || 'ไม่สามารถตั้งเป็นที่อยู่หลักได้')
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

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ที่อยู่จัดส่ง</Text>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/addresses/add')}
          style={styles.addButton}
        >
          <Ionicons name="add" size={24} color="#ee4d2d" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {addresses && addresses.length > 0 ? (
          addresses.map((address) => (
            <View key={address.id} style={styles.addressCard}>
              <View style={styles.addressHeader}>
                <View style={styles.addressHeaderLeft}>
                  <Text style={styles.addressName}>{address.name}</Text>
                  {address.isDefault && (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultBadgeText}>ที่อยู่หลัก</Text>
                    </View>
                  )}
                </View>
                <View style={styles.addressActions}>
                  {!address.isDefault && (
                    <TouchableOpacity
                      onPress={() => handleSetDefault(address.id)}
                      style={styles.actionButton}
                    >
                      <Ionicons name="star-outline" size={20} color="#ee4d2d" />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => router.push(`/(tabs)/addresses/${address.id}/edit`)}
                    style={styles.actionButton}
                  >
                    <Ionicons name="create-outline" size={20} color="#666" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDelete(address)}
                    style={styles.actionButton}
                  >
                    <Ionicons name="trash-outline" size={20} color="#ff4444" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.addressContent}>
                <View style={styles.addressRow}>
                  <Ionicons name="call-outline" size={16} color="#666" />
                  <Text style={styles.addressText}>{address.phone}</Text>
                </View>
                <View style={styles.addressRow}>
                  <Ionicons name="location-outline" size={16} color="#666" />
                  <Text style={styles.addressText}>
                    {address.address} {address.district} {address.province} {address.postalCode}
                  </Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="location-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>ยังไม่มีที่อยู่จัดส่ง</Text>
            <Text style={styles.emptySubtext}>เพิ่มที่อยู่จัดส่งเพื่อความสะดวกในการสั่งซื้อ</Text>
            <TouchableOpacity
              style={styles.addFirstButton}
              onPress={() => router.push('/(tabs)/addresses/add')}
            >
              <Text style={styles.addFirstButtonText}>เพิ่มที่อยู่จัดส่ง</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {addresses && addresses.length > 0 && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.addAddressButton}
            onPress={() => router.push('/(tabs)/addresses/add')}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addAddressButtonText}>เพิ่มที่อยู่ใหม่</Text>
          </TouchableOpacity>
        </View>
      )}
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
  addButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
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
  addressCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  addressName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  defaultBadge: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  addressActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  addressContent: {
    marginTop: 8,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 24,
  },
  addFirstButton: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addFirstButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  addAddressButton: {
    backgroundColor: '#ee4d2d',
    height: 50,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addAddressButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
})

