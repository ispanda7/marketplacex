import { useState, useEffect } from 'react'
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAddress, useUpdateAddress, UpdateAddressDto } from '@/hooks/useAddresses'
import { useAuth } from '@/hooks/useAuth'

export default function EditAddressScreen() {
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { isAuthenticated } = useAuth()
  const { data: address, isLoading } = useAddress(id || '')
  const updateAddress = useUpdateAddress()

  const [formData, setFormData] = useState<UpdateAddressDto>({
    name: '',
    phone: '',
    address: '',
    district: '',
    province: '',
    postalCode: '',
    isDefault: false,
  })

  const [errors, setErrors] = useState<Partial<Record<keyof UpdateAddressDto, string>>>({})

  useEffect(() => {
    if (address) {
      setFormData({
        name: address.name,
        phone: address.phone,
        address: address.address,
        district: address.district,
        province: address.province,
        postalCode: address.postalCode,
        isDefault: address.isDefault,
      })
    }
  }, [address])

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof UpdateAddressDto, string>> = {}

    if (!formData.name?.trim()) {
      newErrors.name = 'กรุณากรอกชื่อ-นามสกุล'
    }
    if (!formData.phone?.trim()) {
      newErrors.phone = 'กรุณากรอกเบอร์โทรศัพท์'
    } else if (formData.phone && !/^[0-9]{9,10}$/.test(formData.phone.replace(/-/g, ''))) {
      newErrors.phone = 'เบอร์โทรศัพท์ไม่ถูกต้อง'
    }
    if (!formData.address?.trim()) {
      newErrors.address = 'กรุณากรอกที่อยู่'
    }
    if (!formData.district?.trim()) {
      newErrors.district = 'กรุณากรอกอำเภอ/เขต'
    }
    if (!formData.province?.trim()) {
      newErrors.province = 'กรุณากรอกจังหวัด'
    }
    if (!formData.postalCode?.trim()) {
      newErrors.postalCode = 'กรุณากรอกรหัสไปรษณีย์'
    } else if (formData.postalCode && !/^[0-9]{5}$/.test(formData.postalCode)) {
      newErrors.postalCode = 'รหัสไปรษณีย์ไม่ถูกต้อง (ต้องเป็นตัวเลข 5 หลัก)'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !id) {
      return
    }

    try {
      await updateAddress.mutateAsync({ id, data: formData })
      Alert.alert('สำเร็จ', 'อัปเดตที่อยู่จัดส่งเรียบร้อยแล้ว', [
        { text: 'ตกลง', onPress: () => router.back() },
      ])
    } catch (error: any) {
      Alert.alert('เกิดข้อผิดพลาด', error?.response?.data?.message || 'ไม่สามารถอัปเดตที่อยู่ได้')
    }
  }

  const handleInputChange = (field: keyof UpdateAddressDto, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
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

  if (!address) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>ไม่พบที่อยู่</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.back()}>
            <Text style={styles.buttonText}>กลับ</Text>
          </TouchableOpacity>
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
        <Text style={styles.headerTitle}>แก้ไขที่อยู่จัดส่ง</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              ชื่อ-นามสกุล <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              value={formData.name}
              onChangeText={(value) => handleInputChange('name', value)}
              placeholder="กรุณากรอกชื่อ-นามสกุล"
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              เบอร์โทรศัพท์ <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.phone && styles.inputError]}
              value={formData.phone}
              onChangeText={(value) => handleInputChange('phone', value)}
              placeholder="0812345678"
              keyboardType="phone-pad"
            />
            {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              ที่อยู่ <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.textArea, errors.address && styles.inputError]}
              value={formData.address}
              onChangeText={(value) => handleInputChange('address', value)}
              placeholder="เลขที่ บ้าน หมู่ที่ ถนน"
              multiline
              numberOfLines={3}
            />
            {errors.address && <Text style={styles.errorText}>{errors.address}</Text>}
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>
                อำเภอ/เขต <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.district && styles.inputError]}
                value={formData.district}
                onChangeText={(value) => handleInputChange('district', value)}
                placeholder="อำเภอ/เขต"
              />
              {errors.district && <Text style={styles.errorText}>{errors.district}</Text>}
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>
                จังหวัด <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.province && styles.inputError]}
                value={formData.province}
                onChangeText={(value) => handleInputChange('province', value)}
                placeholder="จังหวัด"
              />
              {errors.province && <Text style={styles.errorText}>{errors.province}</Text>}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              รหัสไปรษณีย์ <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.postalCode && styles.inputError]}
              value={formData.postalCode}
              onChangeText={(value) => handleInputChange('postalCode', value)}
              placeholder="10110"
              keyboardType="number-pad"
              maxLength={5}
            />
            {errors.postalCode && <Text style={styles.errorText}>{errors.postalCode}</Text>}
          </View>

          <View style={styles.checkboxGroup}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => handleInputChange('isDefault', !formData.isDefault)}
            >
              <Ionicons
                name={formData.isDefault ? 'checkbox' : 'checkbox-outline'}
                size={24}
                color={formData.isDefault ? '#ee4d2d' : '#999'}
              />
              <Text style={styles.checkboxLabel}>ตั้งเป็นที่อยู่หลัก</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitButton, updateAddress.isPending && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={updateAddress.isPending}
        >
          {updateAddress.isPending ? (
            <>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.submitButtonText}>กำลังบันทึก...</Text>
            </>
          ) : (
            <Text style={styles.submitButtonText}>บันทึกการแก้ไข</Text>
          )}
        </TouchableOpacity>
      </View>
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
  form: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#ff4444',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#ff4444',
  },
  textArea: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    color: '#ff4444',
    marginTop: 4,
  },
  checkboxGroup: {
    marginTop: 8,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  submitButton: {
    backgroundColor: '#ee4d2d',
    height: 50,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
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
})

