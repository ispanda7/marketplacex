/**
 * Coach Marks Hook
 * Manages coach marks state and provides utilities for showing feature tours
 */

import { useState, useEffect } from 'react'
import { isOnboardingCompleted } from '@/utils/appStorage'

const COACH_MARKS_SHOWN_KEY = '@marketplacex:coach_marks_shown'

/**
 * Check if coach marks have been shown
 */
export async function hasShownCoachMarks(): Promise<boolean> {
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default
    const value = await AsyncStorage.getItem(COACH_MARKS_SHOWN_KEY)
    return value === 'true'
  } catch (error) {
    console.error('Error checking coach marks status:', error)
    return false
  }
}

/**
 * Mark coach marks as shown
 */
export async function markCoachMarksShown(): Promise<void> {
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default
    await AsyncStorage.setItem(COACH_MARKS_SHOWN_KEY, 'true')
  } catch (error) {
    console.error('Error marking coach marks as shown:', error)
  }
}

/**
 * Reset coach marks (for testing)
 */
export async function resetCoachMarks(): Promise<void> {
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default
    await AsyncStorage.removeItem(COACH_MARKS_SHOWN_KEY)
  } catch (error) {
    console.error('Error resetting coach marks:', error)
  }
}

/**
 * Hook to manage coach marks
 */
export function useCoachMarks() {
  const [shouldShow, setShouldShow] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const checkCoachMarks = async () => {
      try {
        const onboardingCompleted = await isOnboardingCompleted()
        const coachMarksShown = await hasShownCoachMarks()
        
        // Show coach marks if:
        // 1. Onboarding is completed (user has seen intro)
        // 2. Coach marks haven't been shown yet
        if (onboardingCompleted && !coachMarksShown) {
          setShouldShow(true)
        }
      } catch (error) {
        console.error('Error checking coach marks:', error)
      } finally {
        setIsChecking(false)
      }
    }

    checkCoachMarks()
  }, [])

  const markAsShown = async () => {
    try {
      await markCoachMarksShown()
      setShouldShow(false)
      console.log('Coach marks marked as shown successfully')
    } catch (error) {
      console.error('Error marking coach marks as shown:', error)
      // Still hide the coach marks even if saving fails
      setShouldShow(false)
    }
  }

  return {
    shouldShow,
    isChecking,
    markAsShown,
  }
}

