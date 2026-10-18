/**
 * Motion Primitives Design System Tokens & Configurations
 * Optimized for IT Kingdom: responsive, accessible (prefers-reduced-motion), and GPU-accelerated.
 */

export const TRANSITION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATIONS = {
  instant: 0.15,
  fast: 0.2,
  normal: 0.35,
  reveal: 0.45,
  slow: 0.6,
} as const;

export const SPRING_PRESETS = {
  snappy: { type: 'spring', damping: 20, stiffness: 300 },
  smooth: { type: 'spring', damping: 28, stiffness: 220 },
  bouncy: { type: 'spring', damping: 14, stiffness: 260 },
  gentle: { type: 'spring', damping: 32, stiffness: 180 },
} as const;

export const FADE_UP_VARIANTS = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATIONS.normal, ease: TRANSITION_EASE },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: MOTION_DURATIONS.fast, ease: TRANSITION_EASE },
  },
};

export const FADE_IN_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: MOTION_DURATIONS.fast, ease: TRANSITION_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATIONS.instant, ease: TRANSITION_EASE },
  },
};

export const SCALE_SPRING_VARIANTS = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { ...SPRING_PRESETS.snappy },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: MOTION_DURATIONS.instant, ease: TRANSITION_EASE },
  },
};

export const STAGGER_CONTAINER = (staggerChildren = 0.08, delayChildren = 0) => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});
