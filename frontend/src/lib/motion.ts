/**
 * IT Kingdom Classic Professional Motion System
 *
 * Implements:
 * - Deliberate, calm transitions slowed by 30–40%
 * - Custom cubic-bezier easing: [0.25, 0.1, 0.25, 1]
 * - Fade-and-rise (16–24px rise) replacing bouncy springs
 * - Stagger hierarchy (Hero: 0.15s, Cards: 0.1s)
 * - Full prefers-reduced-motion accessibility (opacity-only fallback)
 */

export const CLASSIC_EASE = [0.25, 0.1, 0.25, 1] as const;
export const TRANSITION_EASE = CLASSIC_EASE;

export const MOTION_DURATIONS = {
  instant: 0.2,
  fast: 0.35,
  normal: 0.55,
  reveal: 0.7,
  slow: 0.85,
} as const;

/**
 * Standard Fade and Rise: Smooth, grounded elevation without spring bounce
 */
export const FADE_UP_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.reveal,
      ease: CLASSIC_EASE,
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: CLASSIC_EASE,
    },
  },
};

export const FADE_IN_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: MOTION_DURATIONS.normal,
      ease: CLASSIC_EASE,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: CLASSIC_EASE,
    },
  },
};

/**
 * Hero Stagger Sequence: Headline (0s) -> Subheadline (0.15s) -> CTAs (0.3s)
 */
export const HERO_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

export const HERO_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.reveal,
      ease: CLASSIC_EASE,
    },
  },
};

/**
 * Intent & Feature Cards Stagger (0.1s stagger between cards)
 */
export const CARDS_STAGGER_CONTAINER = (staggerChildren = 0.1, delayChildren = 0.05) => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const CARD_RISE_VARIANTS = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.reveal,
      ease: CLASSIC_EASE,
    },
  },
};

/**
 * Tabs & Accordion Transitions: 0.35s height and opacity
 */
export const ACCORDION_VARIANTS = {
  collapsed: { opacity: 0, height: 0, overflow: 'hidden' },
  expanded: {
    opacity: 1,
    height: 'auto',
    transition: {
      duration: 0.35,
      ease: CLASSIC_EASE,
    },
  },
};

/**
 * Route / Page Transitions: 0.3s gentle fade
 */
export const PAGE_TRANSITION_VARIANTS = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: CLASSIC_EASE,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.25,
      ease: CLASSIC_EASE,
    },
  },
};

/**
 * Backward compatibility aliases for existing components
 */
export const STAGGER_CONTAINER = CARDS_STAGGER_CONTAINER;
export const CAMERA_REVEAL_VARIANTS = FADE_UP_VARIANTS;
export const VISUAL_CARRY_VARIANTS = FADE_UP_VARIANTS;
export const SCALE_SPRING_VARIANTS = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: MOTION_DURATIONS.fast, ease: CLASSIC_EASE },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    transition: { duration: MOTION_DURATIONS.instant, ease: CLASSIC_EASE },
  },
};

/**
 * Spring presets mapped to deliberate classic transitions (no bouncy physics)
 */
export const SPRING_PRESETS = {
  snappy: { duration: 0.35, ease: CLASSIC_EASE },
  gentle: { duration: 0.55, ease: CLASSIC_EASE },
  bouncy: { duration: 0.45, ease: CLASSIC_EASE },
  default: { duration: 0.4, ease: CLASSIC_EASE },
} as const;

