import React, { useEffect, useRef } from 'react';
import {
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { cn } from '@/lib/utils';

export interface NumberTickerProps {
  value: number;
  direction?: 'up' | 'down';
  delay?: number;
  decimalPlaces?: number;
  className?: string;
  damping?: number;
  stiffness?: number;
}

export function NumberTicker({
  value,
  direction = 'up',
  delay = 0,
  decimalPlaces = 0,
  className,
  damping = 60,
  stiffness = 100,
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const startValue = direction === 'down' ? value : 0;
  const targetValue = direction === 'down' ? 0 : value;

  const motionValue = useMotionValue(startValue);
  const springValue = useSpring(motionValue, {
    damping,
    stiffness,
  });

  const isInView = useInView(ref, { once: true, margin: '0px' });

  // Use useTransform to format the number dynamically
  const formattedValue = useTransform(springValue, (current) =>
    Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces,
    }).format(Number(current.toFixed(decimalPlaces)))
  );

  useEffect(() => {
    if (isInView && !shouldReduceMotion) {
      const timer = setTimeout(() => {
        motionValue.set(targetValue);
      }, delay * 1000);

      return () => clearTimeout(timer);
    }
  }, [isInView, delay, targetValue, motionValue, shouldReduceMotion]);

  // Directly update textContent via ref for peak performance without React re-renders
  useEffect(() => {
    if (shouldReduceMotion) return;

    const unsubscribe = formattedValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = latest;
      }
    });

    return () => unsubscribe();
  }, [formattedValue, shouldReduceMotion]);

  // Format final value for reduced motion display
  const finalFormatted = Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(targetValue);

  if (shouldReduceMotion) {
    return (
      <span className={cn('inline-block tabular-nums', className)}>
        {finalFormatted}
      </span>
    );
  }

  const initialFormatted = Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(startValue);

  return (
    <span
      ref={ref}
      className={cn('inline-block tabular-nums', className)}
    >
      {initialFormatted}
    </span>
  );
}

export default NumberTicker;
