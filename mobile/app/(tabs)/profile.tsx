import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '@/hooks/useAuth'
import { Link } from 'expo-router'
import React, { useEffect } from 'react'
import { AnimatedView } from '@/components/AnimatedView'
import { AnimatedPressableComponent } from '@/components/AnimatedPressable'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { resetAllAppInitialStates } from '@/utils/onboardingHelper'

export default function ProfileScreen() {
  const { user, logout, isAuthenticated, refreshUser } = useAuth()
  
  // Refresh user data to get latest avatar (only once when component mounts)
  useEffect(() => {
    if (isAuthenticated) {
      refreshUser()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated])
  
  const avatarUrl = user?.avatar
  const displayName = user?.firstName && user?.lastName
    ? `${user.firstName} ${user.lastName}`
    : user?.email || 'User'
  
  // Generate avatar URL if not available
  const getAvatarUrl = () => {
    if (avatarUrl) {
      return avatarUrl
    }
    // Use UI Avatars service to generate avatar from email
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=ee4d2d&color=fff&size=200`
  }

  const handleLogout = () => {
    Alert.alert(
      'ยืนยันการออกจากระบบ',
      'คุณต้องการออกจากระบบหรือไม่?',
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'ออกจากระบบ',
          style: 'destructive',
          onPress: logout,
        },
      ]
    )
  }

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>กรุณาเข้าสู่ระบบ</Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity style={styles.loginButton}>
              <Text style={styles.loginButtonText}>เข้าสู่ระบบ</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.container}>
      <AnimatedView animation="fade" style={styles.profileHeader}>
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <Image
            source={{ 
              uri: getAvatarUrl()
            }}
            style={styles.avatar}
            onError={() => {
              // Silently handle error
            }}
          />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={styles.userName}>
            {displayName}
          </Text>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(300).springify()}>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </Animated.View>
      </AnimatedView>

      <AnimatedView animation="slideUp" style={styles.menuSection}>
        <Link href="/(tabs)/orders" asChild>
          <AnimatedPressableComponent style={styles.menuItem}>
            <Text style={styles.menuItemText}>คำสั่งซื้อของฉัน</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </AnimatedPressableComponent>
        </Link>

        <Link href="/(tabs)/favorites" asChild>
          <AnimatedPressableComponent style={styles.menuItem}>
            <Text style={styles.menuItemText}>รายการโปรด</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </AnimatedPressableComponent>
        </Link>

        <Link href="/(tabs)/addresses" asChild>
          <AnimatedPressableComponent style={styles.menuItem}>
            <Text style={styles.menuItemText}>ที่อยู่จัดส่ง</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </AnimatedPressableComponent>
        </Link>

        <AnimatedPressableComponent style={styles.menuItem}>
          <Text style={styles.menuItemText}>การตั้งค่า</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </AnimatedPressableComponent>

        {/* Debug: Reset Onboarding Flow & Splash Screen (only in development) */}
        {__DEV__ && (
          <AnimatedPressableComponent
            style={[styles.menuItem, styles.debugItem]}
            onPress={async () => {
              Alert.alert(
                'Reset App Initial States',
                'This will reset:\n• Onboarding Flow\n• Splash Screen\n• First Time User\n• Coach Marks\n\nRestart the app to see everything again.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Reset All',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await resetAllAppInitialStates()
                        Alert.alert(
                          'Success ✅',
                          'All app states have been reset!\n\nPlease restart the app to see:\n• Splash Screen\n• Onboarding Flow\n• Coach Marks',
                          [{ text: 'OK' }]
                        )
                      } catch (error) {
                        Alert.alert('Error', 'Failed to reset app states. Please try again.')
                      }
                    },
                  },
                ]
              )
            }}
          >
            <Text style={[styles.menuItemText, styles.debugText]}>🧪 Reset Onboarding & Splash (Debug)</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </AnimatedPressableComponent>
        )}
      </AnimatedView>

      <AnimatedView animation="slideUp" delay={200}>
        <AnimatedPressableComponent style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>ออกจากระบบ</Text>
        </AnimatedPressableComponent>
      </AnimatedView>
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
  profileHeader: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingVertical: 32,
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f0f0f0',
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
  },
  menuSection: {
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
  },
  menuItemArrow: {
    fontSize: 24,
    color: '#999',
  },
  logoutButton: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#ff4444',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 20,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  debugItem: {
    backgroundColor: '#fff5f5',
    borderTopWidth: 2,
    borderTopColor: '#ffcccc',
  },
  debugText: {
    color: '#ee4d2d',
    fontStyle: 'italic',
  },
})

