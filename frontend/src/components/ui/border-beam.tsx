import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils';

interface BorderBeamProps {
  className?: string;
  duration?: number;
  borderWidth?: number;
  colorFrom?: string;
  colorTo?: string;
  rx?: number | string;
  delay?: number;
}

/**
 * BorderBeam - Magic UI inspired traveling perimeter border animation
 * Uses SVG stroke-dashoffset with motion/react for cross-browser hardware-accelerated smoothness.
 * Fully respects prefers-reduced-motion.
 */
export const BorderBeam: React.FC<BorderBeamProps> = ({
  className,
  duration = 8,
  borderWidth = 2,
  colorFrom = '#0059bb',
  colorTo = '#cd4811',
  rx = 12,
  delay = 0,
}) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return null;

  const gradientId = React.useId();

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-20',
        className
      )}
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colorFrom} stopOpacity="1" />
            <stop offset="50%" stopColor={colorTo} stopOpacity="0.8" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.rect
          x={borderWidth / 2}
          y={borderWidth / 2}
          width={`calc(100% - ${borderWidth}px)`}
          height={`calc(100% - ${borderWidth}px)`}
          rx={rx}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={borderWidth}
          strokeDasharray="140 320"
          initial={{ strokeDashoffset: 460 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{
            duration,
            repeat: Infinity,
            ease: 'linear',
            delay,
          }}
        />
      </svg>
    </div>
  );
};
