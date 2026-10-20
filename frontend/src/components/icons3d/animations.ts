import { Transition } from 'motion/react';

export const ICON_3D_TRANSITIONS = {
  hover: {
    type: 'spring',
    stiffness: 400,
    damping: 25,
    mass: 0.8,
  } as Transition,

  gentleFloat: {
    duration: 3.6,
    repeat: Infinity,
    repeatType: 'reverse',
    ease: 'easeInOut',
  } as Transition,

  softPulse: {
    duration: 2.8,
    repeat: Infinity,
    repeatType: 'reverse',
    ease: 'easeInOut',
  } as Transition,

  slowSpin: {
    duration: 12,
    repeat: Infinity,
    ease: 'linear',
  } as Transition,
};

export const SIZE_PRESETS: Record<string, number> = {
  xs: 20,
  sm: 28,
  md: 40,
  lg: 52,
  xl: 68,
  '2xl': 88,
};
