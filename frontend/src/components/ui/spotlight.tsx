'use client';
import React, { useRef, useState, useCallback } from 'react';
import { motion, useSpring, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface SpotlightProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
  fill?: string;
  size?: number;
}

export const Spotlight: React.FC<SpotlightProps> = ({
  children,
  className,
  fill = 'rgba(0, 89, 187, 0.12)',
  size = 300,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useSpring(0, { stiffness: 350, damping: 30 });
  const mouseY = useSpring(0, { stiffness: 350, damping: 30 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!containerRef.current || shouldReduceMotion) return;
      const rect = containerRef.current.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    },
    [mouseX, mouseY, shouldReduceMotion]
  );

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn('relative overflow-hidden', className)}
      {...props}
    >
      {!shouldReduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-0"
        >
          <motion.div
            className="absolute rounded-full -translate-x-1/2 -translate-y-1/2 blur-2xl transition-opacity duration-300 pointer-events-none"
            style={{
              width: size,
              height: size,
              left: mouseX,
              top: mouseY,
              background: fill,
              opacity: isHovered ? 0.15 : 0,
            }}
          />
        </div>
      )}
      {children}
    </div>
  );
};

export default Spotlight;
