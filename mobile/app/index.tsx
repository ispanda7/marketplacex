import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'expo-router'
import { useAuth } from '@/hooks/useAuth'
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native'
import { SplashScreen } from '@/components/SplashScreen'
import { OnboardingScreen } from '@/components/OnboardingScreen'
import {
  isFirstTimeUser,
  markAppOpened,
  isOnboardingCompleted,
  markOnboardingCompleted,
  isNewInstallation,
} from '@/utils/appStorage'

export default function Index() {
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAuth()
  const hasNavigated = useRef(false)
  const navigationTimer = useRef<NodeJS.Timeout | null>(null)
  const [showSplash, setShowSplash] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [isCheckingFirstTime, setIsCheckingFirstTime] = useState(true)
  const splashFinished = useRef(false)
  const onboardingFinished = useRef(false)

  // Check if first time user and onboarding status
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const firstTime = await isFirstTimeUser()
        const newInstall = await isNewInstallation()
        const onboardingCompleted = await isOnboardingCompleted()
        
        console.log('App status check:', { firstTime, newInstall, onboardingCompleted, isAuthenticated })
        
        // Always show splash screen on app start (for better UX)
        setShowSplash(true)
        
        // Show onboarding if:
        // 1. It's a new installation, OR
        // 2. Onboarding hasn't been completed
        // Note: We'll check again after login/register
        if (newInstall || !onboardingCompleted) {
          setShowOnboarding(true)
          console.log('Will show onboarding after splash')
        } else {
          // If onboarding is completed, mark it as finished immediately
          onboardingFinished.current = true
        }
        
        setIsCheckingFirstTime(false)
        
        if (firstTime) {
          // Mark app as opened after showing splash
          await markAppOpened()
        }
      } catch (error) {
        console.error('Error checking app status:', error)
        // On error, skip everything and go to login
        setIsCheckingFirstTime(false)
        splashFinished.current = true
        onboardingFinished.current = true
      }
    }
    
    checkStatus()
  }, [])

  // Check onboarding status after authentication
  useEffect(() => {
    const checkOnboardingAfterAuth = async () => {
      // Only check if user is authenticated and we haven't navigated yet
      if (isAuthenticated && !hasNavigated.current && splashFinished.current && !isCheckingFirstTime) {
        const onboardingCompleted = await isOnboardingCompleted()
        console.log('Checking onboarding after auth:', { 
          onboardingCompleted, 
          showOnboarding,
          isAuthenticated,
          splashFinished: splashFinished.current 
        })
        
        // If user just logged in and onboarding hasn't been completed, show it
        if (!onboardingCompleted) {
          console.log('User authenticated but onboarding not completed - showing onboarding')
          setShowOnboarding(true)
          onboardingFinished.current = false
        } else {
          // If onboarding is completed, mark it as finished
          onboardingFinished.current = true
        }
      }
    }
    
    // Check after splash finishes and user is authenticated
    if (isAuthenticated && splashFinished.current && !isCheckingFirstTime) {
      checkOnboardingAfterAuth()
    }
  }, [isAuthenticated, isCheckingFirstTime])

  const handleSplashFinish = () => {
    splashFinished.current = true
    setShowSplash(false)
  }

  const handleOnboardingFinish = async () => {
    try {
      await markOnboardingCompleted()
      onboardingFinished.current = true
      setShowOnboarding(false)
      console.log('Onboarding finished successfully')
    } catch (error) {
      console.error('Error finishing onboarding:', error)
      // Still mark as finished to prevent app from hanging
      onboardingFinished.current = true
      setShowOnboarding(false)
    }
  }

  useEffect(() => {
    // Clear any existing timer
    if (navigationTimer.current) {
      clearTimeout(navigationTimer.current)
    }

    // Wait for splash screen, onboarding, and auth check to complete
    const canNavigate = 
      !isLoading &&
      !isCheckingFirstTime &&
      !showSplash &&
      !showOnboarding &&
      splashFinished.current &&
      onboardingFinished.current &&
      !hasNavigated.current

    console.log('Navigation check:', {
      isLoading,
      isCheckingFirstTime,
      showSplash,
      showOnboarding,
      splashFinished: splashFinished.current,
      onboardingFinished: onboardingFinished.current,
      hasNavigated: hasNavigated.current,
      canNavigate,
    })

    if (canNavigate) {
      // Use setTimeout to ensure navigation container is ready
      navigationTimer.current = setTimeout(() => {
        try {
          hasNavigated.current = true
          const targetRoute = isAuthenticated ? '/(tabs)/home' : '/(auth)/login'
          console.log('Navigating to:', targetRoute)
          router.replace(targetRoute)
        } catch (error) {
          // If navigation fails, reset flag and try again
          hasNavigated.current = false
          console.error('Navigation error:', error)
        }
      }, 100) // Small delay to ensure navigation container is mounted
    }

    return () => {
      if (navigationTimer.current) {
        clearTimeout(navigationTimer.current)
      }
    }
  }, [isAuthenticated, isLoading, router, isCheckingFirstTime, showSplash, showOnboarding])

  // Show splash screen on every app start (for better UX)
  // Priority: Splash > Onboarding > Loading
  if (showSplash) {
    console.log('Showing Splash Screen')
    return <SplashScreen onFinish={handleSplashFinish} />
  }

  // Show onboarding screen for new installations or incomplete onboarding
  if (showOnboarding) {
    console.log('Showing Onboarding Screen')
    return <OnboardingScreen onFinish={handleOnboardingFinish} />
  }

  // Show loading indicator while checking first time or auth
  // Only show if splash and onboarding are not showing
  if ((isCheckingFirstTime || isLoading) && !showSplash && !showOnboarding) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ee4d2d" />
        <Text style={styles.loadingText}>กำลังโหลด...</Text>
      </View>
    )
  }

  // Fallback: if nothing is showing and navigation hasn't happened, show loading
  // This prevents white screen
  if (!showSplash && !showOnboarding && !hasNavigated.current) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ee4d2d" />
        <Text style={styles.loadingText}>กำลังเตรียมพร้อม...</Text>
      </View>
    )
  }

  // Return null while navigating (should be very brief)
  return null
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
})

