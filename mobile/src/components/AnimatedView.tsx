/**
 * Animated View Component
 * Wrapper component with fade-in animation
 */

import React, { useEffect } from 'react'
import { View, ViewStyle } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
} from 'react-native-reanimated'

interface AnimatedViewProps {
  children: React.ReactNode
  style?: ViewStyle
  delay?: number
  duration?: number
  animation?: 'fade' | 'slideUp' | 'slideDown' | 'scale' | 'none'
  staggerIndex?: number
}

export function AnimatedView({
  children,
  style,
  delay = 0,
  duration = 300,
  animation = 'fade',
  staggerIndex = 0,
}: AnimatedViewProps) {
  const opacity = useSharedValue(animation === 'none' ? 1 : 0)
  const translateY = useSharedValue(animation === 'slideUp' ? 50 : animation === 'slideDown' ? -50 : 0)
  const scale = useSharedValue(animation === 'scale' ? 0.9 : 1)

  useEffect(() => {
    const totalDelay = delay + staggerIndex * 50

    if (animation === 'none') {
      return
    }

    opacity.value = withDelay(
      totalDelay,
      withTiming(1, {
        duration,
        easing: Easing.out(Easing.ease),
      })
    )

    if (animation === 'slideUp' || animation === 'slideDown') {
      translateY.value = withDelay(
        totalDelay,
        withSpring(0, {
          damping: 15,
          stiffness: 100,
        })
      )
    }

    if (animation === 'scale') {
      scale.value = withDelay(
        totalDelay,
        withSpring(1, {
          damping: 12,
          stiffness: 100,
        })
      )
    }
  }, [animation, delay, duration, staggerIndex])

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [
        { translateY: translateY.value },
        { scale: scale.value },
      ],
    }
  })

  return (
    <Animated.View style={[animatedStyle, style]}>
      {children}
    </Animated.View>
  )
}

