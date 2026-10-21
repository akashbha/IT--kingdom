import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils';
import { SPRING_PRESETS, TRANSITION_EASE } from '../../lib/motion';

export interface PopoverProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
  className?: string;
  align?: 'left' | 'right' | 'center';
  id?: string;
  role?: string;
  ariaLabel?: string;
}

export const Popover: React.FC<PopoverProps> = ({
  isOpen,
  onClose,
  children,
  className,
  align = 'right',
  id,
  role,
  ariaLabel,
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [clampedOffset, setClampedOffset] = React.useState<number>(0);

  useEffect(() => {
    if (!isOpen) {
      setClampedOffset(0);
      return;
    }

    const checkBounds = () => {
      const el = popoverRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const padding = 12; // 12px viewport edge safety clearance
      if (rect.left < padding) {
        setClampedOffset(padding - rect.left);
      } else if (rect.right > window.innerWidth - padding) {
        setClampedOffset((window.innerWidth - padding) - rect.right);
      } else {
        setClampedOffset(0);
      }
    };

    const animId = requestAnimationFrame(checkBounds);
    window.addEventListener('resize', checkBounds);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', checkBounds);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const alignStyles = {
    right: 'right-0',
    left: 'left-0',
    center: 'left-1/2 -translate-x-1/2',
  }[align];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={popoverRef}
          id={id}
          role={role}
          aria-label={ariaLabel}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -6 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -4 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.12 }
              : { ...SPRING_PRESETS.snappy }
          }
          style={clampedOffset ? { translate: `${clampedOffset}px 0` } : undefined}
          className={cn(
            'absolute mt-2 z-50 bg-white rounded-[18px] shadow-[0_14px_40px_-6px_rgba(11,28,48,0.14),0_2px_10px_-1px_rgba(11,28,48,0.06)] border border-[#E2ECF8] p-3 sm:p-3.5 text-left origin-top',
            alignStyles,
            className
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Popover;
