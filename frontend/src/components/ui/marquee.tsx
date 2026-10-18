import React from 'react';
import { cn } from '../../lib/utils';
import { useReducedMotion } from 'motion/react';

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  children: React.ReactNode;
  repeat?: number;
}

/**
 * Marquee - Magic UI inspired infinite loop ticker.
 * Provides smooth, continuous motion for OEM brand badges and verified highlights.
 * Honors prefers-reduced-motion by keeping items stationary with horizontal scroll.
 */
export const Marquee: React.FC<MarqueeProps> = ({
  className,
  reverse = false,
  pauseOnHover = true,
  children,
  repeat = 3,
  ...props
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div
        {...props}
        className={cn('flex overflow-x-auto gap-4 p-2 scrollbar-none', className)}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      {...props}
      className={cn(
        'group flex overflow-hidden p-2 [--gap:1.5rem] [gap:var(--gap)] select-none',
        className
      )}
    >
      {Array.from({ length: repeat }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'flex shrink-0 justify-around [gap:var(--gap)] animate-marquee flex-row',
            {
              'group-hover:[animation-play-state:paused]': pauseOnHover,
              '[animation-direction:reverse]': reverse,
            }
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
};
