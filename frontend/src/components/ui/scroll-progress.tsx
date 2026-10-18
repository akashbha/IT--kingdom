'use client';
import React from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface ScrollProgressProps {
  className?: string;
  color?: string;
}

export const ScrollProgress: React.FC<ScrollProgressProps> = ({
  className,
  color = '#0059bb',
}) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 30,
    restDelta: 0.001,
  });

  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      className={cn('fixed top-0 left-0 right-0 h-0.5 z-[60] origin-left pointer-events-none', className)}
      style={{
        scaleX,
        backgroundColor: color,
      }}
    />
  );
};

export default ScrollProgress;
