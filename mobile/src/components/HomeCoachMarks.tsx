/**
 * Home Screen Coach Marks
 * Interactive feature tour for home screen elements
 */

import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  Dimensions,
  LayoutRectangle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const { width, height } = Dimensions.get('window')

interface CoachMarkStep {
  id: string
  title: string
  description: string
  targetRef?: React.RefObject<View>
  targetLayout?: LayoutRectangle
  position: 'top' | 'bottom' | 'left' | 'right'
  icon?: keyof typeof Ionicons.glyphMap
}

interface HomeCoachMarksProps {
  visible: boolean
  onFinish: () => void
  searchBarRef?: React.RefObject<View>
  categoriesRef?: React.RefObject<View>
  tabBarRef?: React.RefObject<View>
}

export function HomeCoachMarks({
  visible,
  onFinish,
  searchBarRef,
  categoriesRef,
  tabBarRef,
}: HomeCoachMarksProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [targetLayout, setTargetLayout] = useState<LayoutRectangle | null>(null)
  const insets = useSafeAreaInsets()
  const opacity = useSharedValue(0)
  const scale = useSharedValue(0.8)

  // Coach marks steps
  const steps: CoachMarkStep[] = [
    {
      id: 'search',
      title: 'ค้นหาสินค้า',
      description: 'ใช้ช่องค้นหานี้เพื่อหาสินค้าที่คุณต้องการได้อย่างรวดเร็ว',
      position: 'bottom',
      icon: 'search',
    },
    {
      id: 'categories',
      title: 'หมวดหมู่สินค้า',
      description: 'เลือกดูสินค้าตามหมวดหมู่ที่คุณสนใจ',
      position: 'bottom',
      icon: 'grid',
    },
    {
      id: 'tabs',
      title: 'เมนูหลัก',
      description: 'ใช้เมนูด้านล่างเพื่อเข้าถึงหน้าต่างๆ ของแอป เช่น หน้าแรก, หมวดหมู่, ตะกร้า, แชท, และโปรไฟล์',
      position: 'top',
      icon: 'apps',
    },
  ]

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 300 })
      scale.value = withSpring(1, { damping: 15, stiffness: 100 })
      // Delay measurement to ensure layout is ready
      setTimeout(() => {
        measureTarget(currentStep)
      }, 300)
    } else {
      opacity.value = withTiming(0, { duration: 200 })
      setCurrentStep(0)
      setTargetLayout(null)
    }
  }, [visible, currentStep])

  const useFallbackPosition = (stepId: string) => {
    const fallbackPositions: Record<string, LayoutRectangle> = {
      search: { x: 20, y: insets.top + 60, width: width - 40, height: 50 },
      categories: { x: 20, y: insets.top + 280, width: width - 40, height: 120 },
      // Bottom tabs position - ensure it's at the bottom
      tabs: { x: 0, y: height - (60 + insets.bottom), width: width, height: 60 },
    }
    setTargetLayout(fallbackPositions[stepId] || { x: 0, y: 0, width: 0, height: 0 })
  }

  const measureTarget = (stepIndex: number) => {
    const step = steps[stepIndex]
    let ref: React.RefObject<View> | undefined

    switch (step.id) {
      case 'search':
        ref = searchBarRef
        break
      case 'categories':
        ref = categoriesRef
        break
      case 'tabs':
        ref = tabBarRef
        break
    }

    if (ref?.current) {
      // Try to measure the element
      ref.current.measure((x, y, w, h, pageX, pageY) => {
        if (pageX !== 0 || pageY !== 0 || w > 0 || h > 0) {
          setTargetLayout({
            x: pageX,
            y: pageY,
            width: w,
            height: h,
          })
        } else {
          // If measurement fails, use fallback
          useFallbackPosition(step.id)
        }
      })
    } else {
      // Fallback positions if refs are not available
      useFallbackPosition(step.id)
    }
  }

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      scale.value = withSpring(0.8, { damping: 15, stiffness: 100 })
      setTimeout(() => {
        setCurrentStep(currentStep + 1)
        scale.value = withSpring(1, { damping: 15, stiffness: 100 })
      }, 200)
    } else {
      handleFinish()
    }
  }

  const handleSkip = () => {
    handleFinish()
  }

  const finishCallback = () => {
    try {
      onFinish()
    } catch (error) {
      console.error('Error in onFinish callback:', error)
      // Still try to hide the modal even if onFinish fails
      setCurrentStep(0)
      setTargetLayout(null)
    }
  }

  const handleFinish = () => {
    try {
      // Fade out animation, then call onFinish on JS thread
      opacity.value = withTiming(0, { duration: 300 }, (finished) => {
        if (finished) {
          runOnJS(finishCallback)()
        }
      })
    } catch (error) {
      console.error('Error in handleFinish:', error)
      // Fallback: hide immediately if animation fails
      try {
        finishCallback()
      } catch (finishError) {
        console.error('Error calling finishCallback:', finishError)
      }
    }
  }

  // Hooks must be called before any early returns
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  const tooltipStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }))

  // Early return after all hooks
  if (!visible || !targetLayout) return null

  const currentStepData = steps[currentStep]
  // For tabs (bottom menu), ensure tooltip is positioned well above
  const tooltipPosition = getTooltipPosition(
    targetLayout, 
    currentStepData.position, 
    insets,
    currentStepData.id === 'tabs' // Pass flag for tabs
  )

  return (
    <Modal 
      visible={visible} 
      transparent 
      animationType="none" 
      onRequestClose={handleSkip}
      statusBarTranslucent
    >
      <Pressable style={styles.container} onPress={handleSkip}>
        <Animated.View style={[styles.overlay, overlayStyle]}>
          {/* Highlighted area - using border to show the element underneath */}
          <View
            style={[
              styles.highlight,
              {
                top: targetLayout.y - 4,
                left: targetLayout.x - 4,
                width: targetLayout.width + 8,
                height: targetLayout.height + 8,
              },
            ]}
          />

          {/* Tooltip */}
          <Animated.View
            style={[
              styles.tooltip,
              {
                top: tooltipPosition.top,
                left: tooltipPosition.left,
              },
              tooltipStyle,
            ]}
          >
            {currentStepData.icon && (
              <View style={styles.iconContainer}>
                <Ionicons name={currentStepData.icon} size={32} color="#ee4d2d" />
              </View>
            )}
            <Text style={styles.tooltipTitle}>{currentStepData.title}</Text>
            <Text style={styles.tooltipDescription}>{currentStepData.description}</Text>

            {/* Actions */}
            <View style={styles.tooltipActions}>
              {currentStep < steps.length - 1 && (
                <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                  <Text style={styles.skipText}>ข้าม</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={handleNext} style={styles.nextButton}>
                <Text style={styles.nextText}>
                  {currentStep === steps.length - 1 ? 'เข้าใจแล้ว' : 'ถัดไป'}
                </Text>
                <Ionicons
                  name={currentStep === steps.length - 1 ? 'checkmark' : 'arrow-forward'}
                  size={16}
                  color="#fff"
                />
              </TouchableOpacity>
            </View>

            {/* Progress indicator */}
            <View style={styles.progressContainer}>
              {steps.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.progressDot,
                    index === currentStep && styles.progressDotActive,
                  ]}
                />
              ))}
            </View>
          </Animated.View>
        </Animated.View>
      </Pressable>
    </Modal>
  )
}

function getTooltipPosition(
  target: LayoutRectangle,
  position: 'top' | 'bottom' | 'left' | 'right',
  insets: { top: number; bottom: number },
  isBottomTabs: boolean = false
) {
  const tooltipWidth = width - 80
  const tooltipHeight = 180
  const spacing = 20

  switch (position) {
    case 'top':
      // For bottom tabs, show tooltip well above with more spacing to avoid covering the menu
      const minSpacing = isBottomTabs ? 120 : spacing // Extra spacing for bottom tabs
      const topPosition = Math.max(
        insets.top + 20,
        target.y - tooltipHeight - minSpacing
      )
      return {
        top: topPosition,
        left: Math.max(40, Math.min(target.x + target.width / 2 - tooltipWidth / 2, width - tooltipWidth - 40)),
      }
    case 'bottom':
      return {
        top: Math.min(target.y + target.height + spacing, height - tooltipHeight - insets.bottom - 20),
        left: Math.max(40, Math.min(target.x + target.width / 2 - tooltipWidth / 2, width - tooltipWidth - 40)),
      }
    case 'left':
      return {
        top: target.y + target.height / 2 - tooltipHeight / 2,
        left: Math.max(20, target.x - tooltipWidth - spacing),
      }
    case 'right':
      return {
        top: target.y + target.height / 2 - tooltipHeight / 2,
        left: Math.min(target.x + target.width + spacing, width - tooltipWidth - 20),
      }
    default:
      return {
        top: target.y + target.height + spacing,
        left: 40,
      }
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  highlight: {
    position: 'absolute',
    backgroundColor: 'transparent',
    borderWidth: 3,
    borderColor: '#ee4d2d',
    borderRadius: 12,
    shadowColor: '#ee4d2d',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
    zIndex: 2,
  },
  tooltip: {
    position: 'absolute',
    width: width - 80,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  tooltipTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  tooltipDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  tooltipActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  skipButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  skipText: {
    fontSize: 14,
    color: '#999',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ee4d2d',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  nextText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  progressDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ddd',
  },
  progressDotActive: {
    backgroundColor: '#ee4d2d',
    width: 20,
  },
})

