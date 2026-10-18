'use client';
import React from 'react';
import { AnimatePresence, motion, useReducedMotion, type Transition, type Variants } from 'motion/react';
import { cn } from '@/lib/utils';
import { TRANSITION_EASE, MOTION_DURATIONS } from '@/lib/motion';

export interface TransitionPanelProps {
  children: React.ReactNode;
  activeIndex: number | string;
  variants?: Variants;
  transition?: Transition;
  className?: string;
}

const defaultVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 18 : -18,
    opacity: 0,
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? 18 : -18,
    opacity: 0,
  }),
};

export const TransitionPanel: React.FC<TransitionPanelProps> = ({
  children,
  activeIndex,
  variants = defaultVariants,
  transition = { duration: MOTION_DURATIONS.fast, ease: TRANSITION_EASE },
  className,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={cn('relative overflow-hidden', className)}>{children}</div>;
  }

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={activeIndex}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={transition}
          className="w-full"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default TransitionPanel;
