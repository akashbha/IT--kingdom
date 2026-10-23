import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils';
import { X } from 'lucide-react';
import { SPRING_PRESETS, TRANSITION_EASE } from '../../lib/motion';

export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  maxWidth?:
    | 'sm'
    | 'md'
    | 'lg'
    | 'xl'
    | '2xl'
    | '3xl'
    | '4xl'
    | 'max-w-sm'
    | 'max-w-md'
    | 'max-w-lg'
    | 'max-w-xl'
    | 'max-w-2xl'
    | 'max-w-3xl'
    | 'max-w-4xl';
}

const maxWidthMap: Record<string, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  'max-w-sm': 'max-w-sm',
  'max-w-md': 'max-w-md',
  'max-w-lg': 'max-w-lg',
  'max-w-xl': 'max-w-xl',
  'max-w-2xl': 'max-w-2xl',
  'max-w-3xl': 'max-w-3xl',
  'max-w-4xl': 'max-w-4xl',
};

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  children,
  className,
  maxWidth = '2xl',
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: TRANSITION_EASE }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            ref={dialogRef}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.15 }
                : { ...SPRING_PRESETS.snappy }
            }
            className={cn(
              'w-full bg-white dark:bg-[#111a2c] text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-[#223552] overflow-hidden flex flex-col max-h-[92vh]',
              maxWidthMap[maxWidth],
              className
            )}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const DialogHeader: React.FC<{
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  onClose?: () => void;
  className?: string;
  theme?: 'navy' | 'light';
}> = ({ title, subtitle, icon, onClose, className, theme = 'navy' }) => {
  const isNavy = theme === 'navy';

  return (
    <div
      className={cn(
        'p-4 sm:p-5 flex items-center justify-between border-b shrink-0',
        isNavy
          ? 'bg-[#1a293e] dark:bg-[#0f1728] text-white border-[#273d5c] dark:border-[#1e2d42]'
          : 'bg-white dark:bg-[#111a2c] text-slate-900 dark:text-slate-100 border-slate-200 dark:border-[#223552]',
        className
      )}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <div
            className={cn(
              'size-10 rounded-xl flex items-center justify-center shrink-0',
              isNavy ? 'bg-[#0059bb] text-white' : 'bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-[#38bdf8]'
            )}
          >
            {icon}
          </div>
        )}
        <div>
          <h3 className="font-headline font-bold text-base sm:text-lg leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p
              className={cn(
                'text-xs mt-0.5 leading-normal',
                isNavy ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
              )}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className={cn(
            'p-1.5 rounded-lg transition-colors cursor-pointer',
            isNavy
              ? 'text-white/80 hover:text-white hover:bg-white/10'
              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#18253b]'
          )}
          aria-label="Close dialog"
        >
          <X className="size-5" />
        </button>
      )}
    </div>
  );
};

export default Dialog;
