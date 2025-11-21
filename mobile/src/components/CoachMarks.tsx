/**
 * Coach Marks Component
 * Interactive feature tour with highlighted elements
 */

import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Modal,
  Pressable,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'

const { width, height } = Dimensions.get('window')

interface CoachMark {
  id: string
  title: string
  description: string
  target: {
    x: number
    y: number
    width: number
    height: number
  }
  position: 'top' | 'bottom' | 'left' | 'right'
  icon?: keyof typeof Ionicons.glyphMap
}

interface CoachMarksProps {
  marks: CoachMark[]
  onFinish: () => void
  visible: boolean
}

export function CoachMarks({ marks, onFinish, visible }: CoachMarksProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [overlayVisible, setOverlayVisible] = useState(false)
  const opacity = useSharedValue(0)
  const scale = useSharedValue(0.8)

  useEffect(() => {
    if (visible && marks.length > 0) {
      setOverlayVisible(true)
      opacity.value = withTiming(1, { duration: 300 })
      scale.value = withSpring(1, { damping: 15, stiffness: 100 })
    }
  }, [visible])

  const handleNext = () => {
    if (currentIndex < marks.length - 1) {
      scale.value = withSpring(0.8, { damping: 15, stiffness: 100 })
      setTimeout(() => {
        setCurrentIndex(currentIndex + 1)
        scale.value = withSpring(1, { damping: 15, stiffness: 100 })
      }, 200)
    } else {
      handleFinish()
    }
  }

  const handleSkip = () => {
    handleFinish()
  }

  const handleFinish = () => {
    opacity.value = withTiming(0, { duration: 300 }, () => {
      setOverlayVisible(false)
      onFinish()
    })
  }

  if (!overlayVisible || marks.length === 0) return null

  const currentMark = marks[currentIndex]
  const { target, position, title, description, icon } = currentMark

  // Calculate tooltip position
  const getTooltipPosition = () => {
    const tooltipWidth = width - 80
    const tooltipHeight = 150
    const spacing = 20

    switch (position) {
      case 'top':
        return {
          top: target.y - tooltipHeight - spacing,
          left: Math.max(40, Math.min(target.x + target.width / 2 - tooltipWidth / 2, width - tooltipWidth - 40)),
        }
      case 'bottom':
        return {
          top: target.y + target.height + spacing,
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

  const tooltipPosition = getTooltipPosition()

  const overlayStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    }
  })

  const tooltipStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    }
  })

  return (
    <Modal
      visible={overlayVisible}
      transparent
      animationType="none"
      onRequestClose={handleSkip}
    >
      <Pressable style={styles.container} onPress={handleSkip}>
        <Animated.View style={[styles.overlay, overlayStyle]}>
          {/* Highlighted area */}
          <View
            style={[
              styles.highlight,
              {
                top: target.y - 4,
                left: target.x - 4,
                width: target.width + 8,
                height: target.height + 8,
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
            {icon && (
              <View style={styles.iconContainer}>
                <Ionicons name={icon} size={32} color="#ee4d2d" />
              </View>
            )}
            <Text style={styles.tooltipTitle}>{title}</Text>
            <Text style={styles.tooltipDescription}>{description}</Text>

            {/* Actions */}
            <View style={styles.tooltipActions}>
              {currentIndex < marks.length - 1 && (
                <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                  <Text style={styles.skipText}>ข้าม</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={handleNext} style={styles.nextButton}>
                <Text style={styles.nextText}>
                  {currentIndex === marks.length - 1 ? 'เข้าใจแล้ว' : 'ถัดไป'}
                </Text>
                <Ionicons
                  name={currentIndex === marks.length - 1 ? 'checkmark' : 'arrow-forward'}
                  size={16}
                  color="#fff"
                />
              </TouchableOpacity>
            </View>

            {/* Progress indicator */}
            <View style={styles.progressContainer}>
              {marks.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.progressDot,
                    index === currentIndex && styles.progressDotActive,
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
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#ee4d2d',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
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

