/**
 * Animated Pressable Component
 * Pressable with scale animation on press (like Shopee/Grab)
 */

import React from 'react'
import { Pressable, PressableProps, StyleSheet, ViewStyle } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

interface AnimatedPressableProps extends Omit<PressableProps, 'style'> {
  style?: ViewStyle | ViewStyle[]
  children: React.ReactNode
  scaleValue?: number
}

export function AnimatedPressableComponent({
  children,
  style,
  scaleValue = 0.95,
  onPressIn,
  onPressOut,
  ...props
}: AnimatedPressableProps) {
  const scale = useSharedValue(1)
  const opacity = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    }
  })

  const handlePressIn = (e: any) => {
    scale.value = withSpring(scaleValue, {
      damping: 15,
      stiffness: 300,
    })
    opacity.value = withTiming(0.8, { duration: 100 })
    onPressIn?.(e)
  }

  const handlePressOut = (e: any) => {
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 300,
    })
    opacity.value = withTiming(1, { duration: 100 })
    onPressOut?.(e)
  }

  return (
    <AnimatedPressable
      {...props}
      style={[style, animatedStyle]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      {children}
    </AnimatedPressable>
  )
}

