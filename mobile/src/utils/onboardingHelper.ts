/**
 * Onboarding Helper Utilities
 * Helper functions for testing and managing onboarding flow
 */

import { resetOnboarding, resetFirstTimeUser, resetAllAppStates } from './appStorage'

/**
 * Reset all onboarding and first-time user flags
 * Use this to test onboarding flow in Expo
 */
export async function resetOnboardingForTesting(): Promise<void> {
  try {
    await resetOnboarding()
    await resetFirstTimeUser()
    console.log('✅ Onboarding reset successfully! Restart the app to see onboarding.')
  } catch (error) {
    console.error('❌ Error resetting onboarding:', error)
  }
}

/**
 * Reset all app initialization states including splash screen
 * This resets: Onboarding Flow, Splash Screen, First Time User, Coach Marks
 * Use this to fully reset the app's initial experience
 */
export async function resetAllAppInitialStates(): Promise<void> {
  await resetAllAppStates()
}

/**
 * Check if onboarding should be shown after login
 * This should be called after successful login/registration
 */
export async function shouldShowOnboardingAfterAuth(): Promise<boolean> {
  const { isOnboardingCompleted } = await import('./appStorage')
  const completed = await isOnboardingCompleted()
  return !completed
}

