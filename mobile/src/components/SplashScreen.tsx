/**
 * Splash Screen Component with Animation
 * Shows animated splash screen for first-time users
 */

import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, Dimensions } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  withSpring,
  Easing,
  runOnJS,
} from 'react-native-reanimated'
import { Ionicons } from '@expo/vector-icons'

const { width, height } = Dimensions.get('window')

interface SplashScreenProps {
  onFinish: () => void
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true)
  
  // Animation values
  const logoScale = useSharedValue(0)
  const logoOpacity = useSharedValue(0)
  const logoRotation = useSharedValue(0)
  const textOpacity = useSharedValue(0)
  const textTranslateY = useSharedValue(30)
  const backgroundOpacity = useSharedValue(1)
  const circle1Scale = useSharedValue(0)
  const circle2Scale = useSharedValue(0)
  const circle3Scale = useSharedValue(0)

  useEffect(() => {
    // Start animations
    // Logo animation - scale and fade in with rotation (slower)
    logoScale.value = withSequence(
      withTiming(1.2, { duration: 800, easing: Easing.out(Easing.cubic) }),
      withSpring(1, { damping: 12, stiffness: 80 })
    )
    logoOpacity.value = withTiming(1, { duration: 800 })
    logoRotation.value = withSequence(
      withTiming(360, { duration: 1000, easing: Easing.out(Easing.cubic) }),
      withSpring(0, { damping: 12, stiffness: 80 })
    )

    // Background circles animation (slower)
    circle1Scale.value = withDelay(
      300,
      withSpring(1, { damping: 6, stiffness: 40 })
    )
    circle2Scale.value = withDelay(
      500,
      withSpring(1, { damping: 6, stiffness: 40 })
    )
    circle3Scale.value = withDelay(
      700,
      withSpring(1, { damping: 6, stiffness: 40 })
    )

    // Text animation (slower)
    textOpacity.value = withDelay(
      1000,
      withTiming(1, { duration: 600 })
    )
    textTranslateY.value = withDelay(
      1000,
      withSpring(0, { damping: 8, stiffness: 80 })
    )

    // Fade out and finish
    // Increased duration for smoother animation (2.5 seconds)
    const finishTimeout = setTimeout(() => {
      backgroundOpacity.value = withTiming(0, { duration: 500 }, () => {
        runOnJS(handleFinish)()
      })
    }, 2500) // Total animation duration: 2.5 seconds

    return () => clearTimeout(finishTimeout)
  }, [])

  const handleFinish = () => {
    setIsVisible(false)
    onFinish()
  }

  // Animated styles
  const logoStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: logoScale.value },
        { rotate: `${logoRotation.value}deg` },
      ],
      opacity: logoOpacity.value,
    }
  })

  const textStyle = useAnimatedStyle(() => {
    return {
      opacity: textOpacity.value,
      transform: [{ translateY: textTranslateY.value }],
    }
  })

  const backgroundStyle = useAnimatedStyle(() => {
    return {
      opacity: backgroundOpacity.value,
    }
  })

  const circle1Style = useAnimatedStyle(() => {
    return {
      transform: [{ scale: circle1Scale.value }],
    }
  })

  const circle2Style = useAnimatedStyle(() => {
    return {
      transform: [{ scale: circle2Scale.value }],
    }
  })

  const circle3Style = useAnimatedStyle(() => {
    return {
      transform: [{ scale: circle3Scale.value }],
    }
  })

  if (!isVisible) return null

  return (
    <Animated.View style={[styles.container, backgroundStyle]}>
      {/* Animated Background Circles */}
      <Animated.View style={[styles.circle, styles.circle1, circle1Style]} />
      <Animated.View style={[styles.circle, styles.circle2, circle2Style]} />
      <Animated.View style={[styles.circle, styles.circle3, circle3Style]} />

      {/* Logo */}
      <Animated.View style={[styles.logoContainer, logoStyle]}>
        <View style={styles.logo}>
          <Ionicons name="storefront" size={80} color="#ee4d2d" />
        </View>
      </Animated.View>

      {/* App Name */}
      <Animated.View style={[styles.textContainer, textStyle]}>
        <Text style={styles.appName}>MarketplaceX</Text>
        <Text style={styles.tagline}>ช้อปออนไลน์ที่คุณรัก</Text>
      </Animated.View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: 9999,
  },
  circle: {
    position: 'absolute',
    borderRadius: 1000,
    opacity: 0.1,
  },
  circle1: {
    width: width * 1.5,
    height: width * 1.5,
    backgroundColor: '#ee4d2d',
    top: -width * 0.5,
    right: -width * 0.3,
  },
  circle2: {
    width: width * 1.2,
    height: width * 1.2,
    backgroundColor: '#ff6b6b',
    bottom: -width * 0.4,
    left: -width * 0.2,
  },
  circle3: {
    width: width * 0.8,
    height: width * 0.8,
    backgroundColor: '#ffa500',
    top: height * 0.3,
    left: -width * 0.1,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#fff5f5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ee4d2d',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  textContainer: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ee4d2d',
    marginBottom: 8,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
})

