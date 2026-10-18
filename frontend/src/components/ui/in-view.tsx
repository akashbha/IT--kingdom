'use client';
import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion, type Transition, type Variants } from 'motion/react';
import { cn } from '@/lib/utils';
import { TRANSITION_EASE, MOTION_DURATIONS } from '@/lib/motion';

export type InViewPreset = 'slide-up' | 'fade' | 'scale' | 'blur';

export interface InViewProps {
  children: React.ReactNode;
  variants?: Variants;
  preset?: InViewPreset;
  transition?: Transition;
  viewOptions?: {
    once?: boolean;
    margin?: string;
    amount?: 'some' | 'all' | number;
  };
  as?: 'div' | 'section' | 'article' | 'span' | 'p' | 'header' | 'footer' | 'nav';
  className?: string;
}

const presetVariantsMap: Record<InViewPreset, Variants> = {
  'slide-up': {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: MOTION_DURATIONS.reveal,
        ease: TRANSITION_EASE,
      },
    },
  },
  fade: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: MOTION_DURATIONS.normal,
        ease: TRANSITION_EASE,
      },
    },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: MOTION_DURATIONS.reveal,
        ease: TRANSITION_EASE,
      },
    },
  },
  blur: {
    hidden: { opacity: 0, filter: 'blur(8px)', y: 10 },
    visible: {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      transition: {
        duration: MOTION_DURATIONS.reveal,
        ease: TRANSITION_EASE,
      },
    },
  },
};

export const InView: React.FC<InViewProps> = ({
  children,
  variants,
  preset = 'slide-up',
  transition,
  viewOptions = { once: true, margin: '-50px' },
  as = 'div',
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, {
    once: viewOptions.once ?? true,
    margin: (viewOptions.margin ?? '-50px') as any,
    amount: viewOptions.amount,
  });
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const activeVariants = variants || presetVariantsMap[preset] || presetVariantsMap['slide-up'];
  const MotionTag = (motion[as] || motion.div) as typeof motion.div;

  return (
    <MotionTag
      ref={ref as any}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={activeVariants}
      transition={transition}
      className={cn(className)}
    >
      {children}
    </MotionTag>
  );
};

export default InView;
