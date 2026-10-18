'use client';
import React, { useMemo } from 'react';
import { motion, useReducedMotion, type TargetAndTransition, type Transition, type Variants } from 'motion/react';
import { cn } from '@/lib/utils';
import { TRANSITION_EASE } from '@/lib/motion';

export type TextEffectPreset = 'fade' | 'blur' | 'scale' | 'slide';
export type TextEffectPer = 'word' | 'char' | 'line';

export interface TextEffectProps {
  children: string;
  className?: string;
  preset?: TextEffectPreset;
  per?: TextEffectPer;
  as?: 'p' | 'span' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div';
  delay?: number;
  duration?: number;
  staggerDuration?: number;
  trigger?: boolean;
  onAnimationComplete?: () => void;
}

const defaultPresets: Record<
  TextEffectPreset,
  {
    container?: Variants;
    item: {
      hidden: TargetAndTransition;
      visible: TargetAndTransition;
    };
  }
> = {
  fade: {
    item: {
      hidden: { opacity: 0 },
      visible: { opacity: 1 },
    },
  },
  blur: {
    item: {
      hidden: { opacity: 0, filter: 'blur(8px)', y: 6 },
      visible: { opacity: 1, filter: 'blur(0px)', y: 0 },
    },
  },
  scale: {
    item: {
      hidden: { opacity: 0, scale: 0.85 },
      visible: { opacity: 1, scale: 1 },
    },
  },
  slide: {
    item: {
      hidden: { opacity: 0, y: 12 },
      visible: { opacity: 1, y: 0 },
    },
  },
};

export const TextEffect: React.FC<TextEffectProps> = ({
  children,
  className,
  preset = 'blur',
  per = 'word',
  as = 'p',
  delay = 0,
  duration = 0.35,
  staggerDuration = 0.035,
  trigger = true,
  onAnimationComplete,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const elements = useMemo(() => {
    if (!children) return [];
    if (per === 'line') return children.split('\n');
    if (per === 'word') return children.split(' ');
    return children.split('');
  }, [children, per]);

  if (shouldReduceMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const selectedPreset = defaultPresets[preset];

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDuration,
        delayChildren: delay,
      },
    },
  };

  const itemTransition: Transition = {
    duration,
    ease: TRANSITION_EASE,
  };

  const itemVariants: Variants = {
    hidden: selectedPreset.item.hidden,
    visible: {
      ...selectedPreset.item.visible,
      transition: itemTransition,
    },
  };

  const MotionTag = (motion[as] || motion.p) as typeof motion.p;

  return (
    <MotionTag
      className={cn(as === 'span' ? 'inline-block' : 'block', className)}
      initial="hidden"
      animate={trigger ? 'visible' : 'hidden'}
      variants={containerVariants}
      onAnimationComplete={onAnimationComplete}
    >
      {elements.map((segment, index) => (
        <span
          key={`${segment}-${index}`}
          className={cn(
            'inline-block whitespace-pre',
            per === 'word' && 'mr-[0.25em] last:mr-0'
          )}
        >
          <motion.span variants={itemVariants} className="inline-block">
            {segment}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
};

export default TextEffect;
