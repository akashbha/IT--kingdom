'use client';
import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface TiltProps {
  children: React.ReactNode;
  className?: string;
  rotationFactor?: number;
  isReversed?: boolean;
  perspective?: number;
  glare?: boolean;
  glareOpacity?: number;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export const Tilt: React.FC<TiltProps> = ({
  children,
  className,
  rotationFactor = 12,
  isReversed = false,
  perspective = 1000,
  glare = false,
  glareOpacity = 0.14,
  style,
  onClick,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(true);

  // Check whether device supports hover to bypass 3D tilt on touch devices
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
      setCanHover(mediaQuery.matches);
      const listener = (e: MediaQueryListEvent) => setCanHover(e.matches);
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, []);

  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);

  const springConfig = { damping: 24, stiffness: 220, mass: 0.8 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  const rotateX = useTransform(
    springY,
    [0, 1],
    isReversed ? [-rotationFactor, rotationFactor] : [rotationFactor, -rotationFactor]
  );
  const rotateY = useTransform(
    springX,
    [0, 1],
    isReversed ? [rotationFactor, -rotationFactor] : [-rotationFactor, rotationFactor]
  );

  // Dynamic glare position
  const glareX = useTransform(springX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(springY, [0, 1], ['0%', '100%']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !canHover || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    if (width === 0 || height === 0) return;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    x.set(mouseX / width);
    y.set(mouseY / height);
  };

  const handleMouseLeave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  if (shouldReduceMotion || !canHover) {
    return (
      <div className={cn(className)} style={style} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transformStyle: 'preserve-3d',
        perspective: `${perspective}px`,
        rotateX,
        rotateY,
        ...style,
      }}
      className={cn('relative transform-gpu will-change-transform', className)}
    >
      {children}

      {glare && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden mix-blend-overlay transition-opacity duration-300"
          style={{
            opacity: useTransform(
              springX,
              [0, 0.45, 0.55, 1],
              [glareOpacity * 1.2, glareOpacity * 0.4, glareOpacity * 0.4, glareOpacity * 1.2]
            ),
            background: useTransform(
              [glareX, glareY],
              ([gx, gy]) =>
                `radial-gradient(circle 320px at ${gx} ${gy}, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.05) 50%, transparent 80%)`
            ),
          }}
        />
      )}
    </motion.div>
  );
};

export default Tilt;
