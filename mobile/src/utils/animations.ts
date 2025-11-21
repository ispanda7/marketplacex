/**
 * Animation Utilities
 * Reusable animation configurations and helpers
 */

import { Easing } from 'react-native-reanimated'

// Common animation durations
export const ANIMATION_DURATION = {
  fast: 200,
  normal: 300,
  slow: 500,
  verySlow: 800,
}

// Common easing functions
export const EASING = {
  easeIn: Easing.in(Easing.ease),
  easeOut: Easing.out(Easing.ease),
  easeInOut: Easing.inOut(Easing.ease),
  spring: Easing.elastic(1),
  bounce: Easing.bounce,
  linear: Easing.linear,
}

// Animation presets
export const ANIMATION_PRESETS = {
  fadeIn: {
    opacity: { from: 0, to: 1 },
    duration: ANIMATION_DURATION.normal,
    easing: EASING.easeOut,
  },
  fadeOut: {
    opacity: { from: 1, to: 0 },
    duration: ANIMATION_DURATION.normal,
    easing: EASING.easeIn,
  },
  slideUp: {
    translateY: { from: 50, to: 0 },
    opacity: { from: 0, to: 1 },
    duration: ANIMATION_DURATION.normal,
    easing: EASING.easeOut,
  },
  slideDown: {
    translateY: { from: -50, to: 0 },
    opacity: { from: 0, to: 1 },
    duration: ANIMATION_DURATION.normal,
    easing: EASING.easeOut,
  },
  slideLeft: {
    translateX: { from: 50, to: 0 },
    opacity: { from: 0, to: 1 },
    duration: ANIMATION_DURATION.normal,
    easing: EASING.easeOut,
  },
  slideRight: {
    translateX: { from: -50, to: 0 },
    opacity: { from: 0, to: 1 },
    duration: ANIMATION_DURATION.normal,
    easing: EASING.easeOut,
  },
  scale: {
    scale: { from: 0.9, to: 1 },
    opacity: { from: 0, to: 1 },
    duration: ANIMATION_DURATION.normal,
    easing: EASING.easeOut,
  },
  scaleIn: {
    scale: { from: 0, to: 1 },
    opacity: { from: 0, to: 1 },
    duration: ANIMATION_DURATION.normal,
    easing: EASING.easeOut,
  },
  bounce: {
    scale: { from: 0, to: 1 },
    opacity: { from: 0, to: 1 },
    duration: ANIMATION_DURATION.slow,
    easing: EASING.bounce,
  },
}

// Stagger animation delay
export const STAGGER_DELAY = 50

