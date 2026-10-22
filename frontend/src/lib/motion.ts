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

/**
 * OneTake Continuous Motion & Cinematic Storytelling Presets
 * Inspired by continuous camera motion, visual carry, and natural physical momentum.
 */
export const CINEMATIC_SPRING = {
  type: 'spring',
  damping: 24,
  stiffness: 240,
  mass: 0.9,
} as const;

export const CAMERA_REVEAL_VARIANTS = {
  hidden: { opacity: 0, scale: 0.96, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export const VISUAL_CARRY_VARIANTS = {
  initial: { opacity: 0, scale: 0.92, filter: 'blur(8px)' },
  animate: {
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      type: 'spring',
      damping: 22,
      stiffness: 200,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    filter: 'blur(4px)',
    transition: { duration: 0.2 },
  },
};

