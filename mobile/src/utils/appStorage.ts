/**
 * App Storage Utilities
 * Handles app-level storage for first-time user detection and onboarding
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

const FIRST_TIME_USER_KEY = '@marketplacex:first_time_user'
const APP_OPENED_KEY = '@marketplacex:app_opened'
const ONBOARDING_COMPLETED_KEY = '@marketplacex:onboarding_completed'
const DEVICE_ID_KEY = '@marketplacex:device_id'

/**
 * Check if this is the first time the user opens the app
 */
export async function isFirstTimeUser(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(FIRST_TIME_USER_KEY)
    return value === null
  } catch (error) {
    console.error('Error checking first time user:', error)
    return true // Default to showing splash screen on error
  }
}

/**
 * Mark that the user has opened the app (not first time anymore)
 */
export async function markAppOpened(): Promise<void> {
  try {
    await AsyncStorage.setItem(FIRST_TIME_USER_KEY, 'false')
    await AsyncStorage.setItem(APP_OPENED_KEY, new Date().toISOString())
  } catch (error) {
    console.error('Error marking app opened:', error)
  }
}

/**
 * Check if onboarding has been completed
 * This checks device-specific storage, so it will show again if app is reinstalled
 */
export async function isOnboardingCompleted(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY)
    return value === 'true'
  } catch (error) {
    console.error('Error checking onboarding status:', error)
    return false // Default to showing onboarding on error
  }
}

/**
 * Mark onboarding as completed
 */
export async function markOnboardingCompleted(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true')
    // Also store device ID to detect reinstallations
    const deviceId = await getOrCreateDeviceId()
    await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId)
  } catch (error) {
    console.error('Error marking onboarding completed:', error)
  }
}

/**
 * Get or create a device ID
 * This helps detect if the app was reinstalled (device ID would be lost)
 */
async function getOrCreateDeviceId(): Promise<string> {
  try {
    let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY)
    if (!deviceId) {
      // Generate a simple device ID (in production, use a proper UUID library)
      deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId)
    }
    return deviceId
  } catch (error) {
    console.error('Error getting/creating device ID:', error)
    return `device_${Date.now()}`
  }
}

/**
 * Check if app was reinstalled (device ID changed)
 * If device ID doesn't exist, assume it's a new installation
 */
export async function isNewInstallation(): Promise<boolean> {
  try {
    const deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY)
    const onboardingCompleted = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY)
    
    // If onboarding is completed but device ID is missing, it's likely a reinstall
    if (onboardingCompleted === 'true' && !deviceId) {
      return true
    }
    
    // If neither exists, it's a new installation
    return !deviceId && onboardingCompleted !== 'true'
  } catch (error) {
    console.error('Error checking installation status:', error)
    return true // Default to showing onboarding
  }
}

/**
 * Reset onboarding status (for testing)
 */
export async function resetOnboarding(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ONBOARDING_COMPLETED_KEY)
    await AsyncStorage.removeItem(DEVICE_ID_KEY)
    // Also reset coach marks so they show again
    await AsyncStorage.removeItem('@marketplacex:coach_marks_shown')
  } catch (error) {
    console.error('Error resetting onboarding:', error)
  }
}

/**
 * Reset first time user flag (for testing)
 */
export async function resetFirstTimeUser(): Promise<void> {
  try {
    await AsyncStorage.removeItem(FIRST_TIME_USER_KEY)
    await AsyncStorage.removeItem(APP_OPENED_KEY)
  } catch (error) {
    console.error('Error resetting first time user:', error)
  }
}

/**
 * Reset all app initialization states (for testing)
 * This resets: Onboarding, Splash Screen, First Time User, Coach Marks
 */
export async function resetAllAppStates(): Promise<void> {
  try {
    // Reset onboarding
    await AsyncStorage.removeItem(ONBOARDING_COMPLETED_KEY)
    await AsyncStorage.removeItem(DEVICE_ID_KEY)
    
    // Reset first time user (this will show splash screen again)
    await AsyncStorage.removeItem(FIRST_TIME_USER_KEY)
    await AsyncStorage.removeItem(APP_OPENED_KEY)
    
    // Reset coach marks
    await AsyncStorage.removeItem('@marketplacex:coach_marks_shown')
    
    console.log('✅ All app states reset successfully! Restart the app to see splash screen and onboarding.')
  } catch (error) {
    console.error('❌ Error resetting all app states:', error)
  }
}

