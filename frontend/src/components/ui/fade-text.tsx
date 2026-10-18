import React, { useMemo, useRef } from 'react';
import { motion, useInView, useReducedMotion, type Variants } from 'motion/react';
import { cn } from '@/lib/utils';

export interface FadeTextProps {
  text: string;
  className?: string;
  direction?: 'up' | 'down';
  delay?: number;
  staggerDuration?: number;
  as?: 'div' | 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  inViewMargin?: string;
}

export function FadeText({
  text,
  className,
  direction = 'up',
  delay = 0.15,
  staggerDuration = 0.04,
  as = 'div',
  inViewMargin = '-50px',
}: FadeTextProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, {
    once: true,
    margin: inViewMargin as any,
  });

  const shouldReduceMotion = useReducedMotion();
  const words = useMemo(() => (text ? text.split(' ') : []), [text]);

  if (shouldReduceMotion) {
    const Tag = as;
    return <Tag className={cn(className)}>{text}</Tag>;
  }

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: delay,
        staggerChildren: staggerDuration,
      },
    },
  };

  const yOffset = direction === 'up' ? 10 : -10;

  const wordVariants: Variants = {
    hidden: {
      opacity: 0,
      y: yOffset,
      filter: 'blur(8px)',
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 0.35,
        ease: 'easeOut',
      },
    },
  };

  const MotionComponent = motion[as] as typeof motion.div;

  return (
    <MotionComponent
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={containerVariants}
      className={cn(className)}
    >
      {words.map((word, index) => (
        <React.Fragment key={`${word}-${index}`}>
          <motion.span variants={wordVariants} className="inline-block">
            {word}
          </motion.span>
          {index < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </MotionComponent>
  );
}

export default FadeText;
