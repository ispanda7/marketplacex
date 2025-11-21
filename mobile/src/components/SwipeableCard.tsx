/**
 * Swipeable Card Component
 * Card with swipe gestures (like Instagram stories)
 */

import React, { ReactNode } from 'react'
import { View, StyleSheet, ViewStyle } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated'

interface SwipeableCardProps {
  children: ReactNode
  style?: ViewStyle
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
  swipeThreshold?: number
}

export function SwipeableCard({
  children,
  style,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  swipeThreshold = 100,
}: SwipeableCardProps) {
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)
  const scale = useSharedValue(1)
  const opacity = useSharedValue(1)

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX
      translateY.value = e.translationY
      
      // Scale down slightly when swiping
      const distance = Math.sqrt(e.translationX ** 2 + e.translationY ** 2)
      scale.value = 1 - Math.min(distance / 1000, 0.1)
      opacity.value = 1 - Math.min(distance / 500, 0.3)
    })
    .onEnd((e) => {
      const absX = Math.abs(e.translationX)
      const absY = Math.abs(e.translationY)

      if (absX > swipeThreshold || absY > swipeThreshold) {
        if (absX > absY) {
          // Horizontal swipe
          if (e.translationX > 0 && onSwipeRight) {
            runOnJS(onSwipeRight)()
          } else if (e.translationX < 0 && onSwipeLeft) {
            runOnJS(onSwipeLeft)()
          }
        } else {
          // Vertical swipe
          if (e.translationY > 0 && onSwipeDown) {
            runOnJS(onSwipeDown)()
          } else if (e.translationY < 0 && onSwipeUp) {
            runOnJS(onSwipeUp)()
          }
        }
      }

      // Reset position
      translateX.value = withSpring(0)
      translateY.value = withSpring(0)
      scale.value = withSpring(1)
      opacity.value = withSpring(1)
    })

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
      ],
      opacity: opacity.value,
    }
  })

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.container, style, animatedStyle]}>
        {children}
      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
})

