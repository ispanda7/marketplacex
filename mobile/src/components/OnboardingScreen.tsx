/**
 * Onboarding Screen Component
 * Multi-screen onboarding flow with swipe navigation
 */

import React, { useRef, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
  ScrollView,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'

const { width, height } = Dimensions.get('window')

interface OnboardingSlide {
  id: string
  title: string
  description: string
  icon: keyof typeof Ionicons.glyphMap
  image?: string
  color: string
}

interface OnboardingScreenProps {
  onFinish: () => void
}

const onboardingSlides: OnboardingSlide[] = [
  {
    id: '1',
    title: 'ยินดีต้อนรับสู่ MarketplaceX',
    description: 'แพลตฟอร์มช้อปปิ้งออนไลน์ที่ครบครันที่สุด พร้อมสินค้าหลากหลายให้คุณเลือก',
    icon: 'storefront',
    color: '#ee4d2d',
  },
  {
    id: '2',
    title: 'ค้นหาสินค้าที่คุณต้องการ',
    description: 'ค้นหาสินค้าที่คุณต้องการได้ง่ายๆ ด้วยระบบค้นหาที่รวดเร็วและแม่นยำ',
    icon: 'search',
    color: '#007bff',
  },
  {
    id: '3',
    title: 'ช้อปปิ้งอย่างปลอดภัย',
    description: 'ระบบชำระเงินที่ปลอดภัย พร้อมการรับประกันสินค้าและบริการลูกค้าตลอด 24/7',
    icon: 'shield-checkmark',
    color: '#28a745',
  },
  {
    id: '4',
    title: 'จัดส่งรวดเร็ว',
    description: 'รับสินค้าถึงบ้านอย่างรวดเร็ว พร้อมระบบติดตามการจัดส่งแบบเรียลไทม์',
    icon: 'rocket',
    color: '#ff6b6b',
  },
]

export function OnboardingScreen({ onFinish }: OnboardingScreenProps) {
  const scrollViewRef = useRef<ScrollView>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const scrollX = useSharedValue(0)

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x
    scrollX.value = offsetX
    const index = Math.round(offsetX / width)
    setCurrentIndex(index)
  }

  const handleNext = () => {
    if (currentIndex < onboardingSlides.length - 1) {
      const nextIndex = currentIndex + 1
      scrollViewRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      })
      setCurrentIndex(nextIndex)
    } else {
      handleFinish()
    }
  }

  const handleSkip = () => {
    handleFinish()
  }

  const handleFinish = async () => {
    try {
      // Add a small delay to ensure smooth transition
      await new Promise(resolve => setTimeout(resolve, 100))
      onFinish()
    } catch (error) {
      console.error('Error finishing onboarding:', error)
      // Still call onFinish even if there's an error
      onFinish()
    }
  }

  const handleDotPress = (index: number) => {
    scrollViewRef.current?.scrollTo({
      x: index * width,
      animated: true,
    })
    setCurrentIndex(index)
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Skip Button */}
      {currentIndex < onboardingSlides.length - 1 && (
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>ข้าม</Text>
        </TouchableOpacity>
      )}

      {/* Slides */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {onboardingSlides.map((slide, index) => (
          <View key={slide.id} style={styles.slide}>
            <View style={styles.iconContainer}>
              <View style={[styles.iconCircle, { backgroundColor: `${slide.color}15` }]}>
                <Ionicons name={slide.icon} size={80} color={slide.color} />
              </View>
            </View>

            <View style={styles.content}>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.description}>{slide.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Pagination Dots */}
      <View style={styles.pagination}>
        {onboardingSlides.map((_, index) => (
          <PaginationDot
            key={index}
            index={index}
            scrollX={scrollX}
            onPress={() => handleDotPress(index)}
            isActive={index === currentIndex}
          />
        ))}
      </View>

      {/* Next/Get Started Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: onboardingSlides[currentIndex].color }]}
          onPress={handleNext}
        >
          <Text style={styles.buttonText}>
            {currentIndex === onboardingSlides.length - 1 ? 'เริ่มต้นใช้งาน' : 'ถัดไป'}
          </Text>
          <Ionicons
            name={currentIndex === onboardingSlides.length - 1 ? 'checkmark' : 'arrow-forward'}
            size={20}
            color="#fff"
            style={styles.buttonIcon}
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

interface PaginationDotProps {
  index: number
  scrollX: Animated.SharedValue<number>
  onPress: () => void
  isActive: boolean
}

function PaginationDot({ index, scrollX, onPress, isActive }: PaginationDotProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width]
    const scale = interpolate(scrollX.value, inputRange, [0.8, 1.2, 0.8], 'clamp')
    const opacity = interpolate(scrollX.value, inputRange, [0.5, 1, 0.5], 'clamp')

    return {
      transform: [{ scale }],
      opacity,
    }
  })

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Animated.View style={[styles.dot, isActive && styles.dotActive, animatedStyle]} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  skipText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 100,
  },
  iconContainer: {
    marginBottom: 60,
    alignItems: 'center',
  },
  iconCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ddd',
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: '#ee4d2d',
    width: 24,
  },
  buttonContainer: {
    paddingHorizontal: 40,
    paddingBottom: 40,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
  },
  buttonIcon: {
    marginLeft: 4,
  },
})

