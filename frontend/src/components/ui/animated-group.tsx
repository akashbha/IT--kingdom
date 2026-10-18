'use client';
import React, { Children, isValidElement, useRef } from 'react';
import { motion, useInView, useReducedMotion, type Variants } from 'motion/react';
import { cn } from '@/lib/utils';
import { TRANSITION_EASE, MOTION_DURATIONS } from '@/lib/motion';

export type AnimatedGroupPreset = 'fade' | 'slide' | 'scale' | 'blur' | 'blur-slide';

export interface AnimatedGroupProps {
  children: React.ReactNode;
  className?: string;
  variants?: {
    container?: Variants;
    item?: Variants;
  };
  preset?: AnimatedGroupPreset;
  as?: 'div' | 'ul' | 'ol' | 'section' | 'article' | 'nav';
  stagger?: number;
  delay?: number;
  once?: boolean;
  inViewMargin?: string;
}

const presetVariants: Record<AnimatedGroupPreset, Variants> = {
  fade: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: MOTION_DURATIONS.normal, ease: TRANSITION_EASE },
    },
  },
  slide: {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: MOTION_DURATIONS.normal, ease: TRANSITION_EASE },
    },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.92 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: MOTION_DURATIONS.normal, ease: TRANSITION_EASE },
    },
  },
  blur: {
    hidden: { opacity: 0, filter: 'blur(8px)' },
    visible: {
      opacity: 1,
      filter: 'blur(0px)',
      transition: { duration: MOTION_DURATIONS.normal, ease: TRANSITION_EASE },
    },
  },
  'blur-slide': {
    hidden: { opacity: 0, filter: 'blur(6px)', y: 14 },
    visible: {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      transition: { duration: MOTION_DURATIONS.normal, ease: TRANSITION_EASE },
    },
  },
};

export const AnimatedGroup: React.FC<AnimatedGroupProps> = ({
  children,
  className,
  variants,
  preset = 'blur-slide',
  as = 'div',
  stagger = 0.08,
  delay = 0,
  once = true,
  inViewMargin = '-40px',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, margin: inViewMargin as any });
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const containerVariants: Variants = variants?.container || {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };

  const itemVariants: Variants = variants?.item || presetVariants[preset];
  const MotionTag = (motion[as] || motion.div) as typeof motion.div;

  return (
    <MotionTag
      ref={ref as any}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={containerVariants}
      className={className}
    >
      {Children.map(children, (child, index) => {
        if (!isValidElement(child)) return child;

        return (
          <motion.div key={child.key ?? index} variants={itemVariants} className="h-full flex flex-col">
            {child}
          </motion.div>
        );
      })}
    </MotionTag>
  );
};

export default AnimatedGroup;
