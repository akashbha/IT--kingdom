import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';
import { Loader2, ArrowRight } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'orange' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success';
  size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm';
  isLoading?: boolean;
  showArrow?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  default:
    'bg-[#0059bb] hover:bg-[#004493] text-white shadow-xs hover:shadow-md hover:shadow-[#0059bb]/20 dark:bg-[#2563eb] dark:hover:bg-[#1d4ed8] dark:shadow-none focus-visible:ring-[#0059bb] dark:focus-visible:ring-[#38bdf8]',
  primary:
    'bg-[#0059bb] hover:bg-[#004493] text-white shadow-xs hover:shadow-md hover:shadow-[#0059bb]/20 dark:bg-[#2563eb] dark:hover:bg-[#1d4ed8] dark:shadow-none focus-visible:ring-[#0059bb] dark:focus-visible:ring-[#38bdf8]',
  orange:
    'bg-[#ea580c] hover:bg-[#c2410c] text-white shadow-xs hover:shadow-md hover:shadow-[#ea580c]/25 focus-visible:ring-[#ea580c]',
  secondary:
    'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200/80 dark:bg-[#1a273e] dark:hover:bg-[#243552] dark:text-slate-100 dark:border-[#223552] focus-visible:ring-slate-400 dark:focus-visible:ring-slate-500',
  outline:
    'border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 shadow-2xs dark:border-[#2a3c58] dark:hover:border-[#3b5278] dark:bg-[#111a2c] dark:hover:bg-[#182337] dark:text-slate-200 focus-visible:ring-[#0059bb] dark:focus-visible:ring-[#38bdf8]',
  ghost:
    'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-[#182337] focus-visible:ring-slate-400',
  destructive:
    'bg-[#dc2626] hover:bg-[#b91c1c] text-white shadow-xs hover:shadow-md hover:shadow-red-500/20 focus-visible:ring-[#dc2626]',
  success:
    'bg-[#16a34a] hover:bg-[#15803d] text-white shadow-xs hover:shadow-md hover:shadow-emerald-500/20 focus-visible:ring-[#16a34a]',
};

const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
  default: 'h-10 px-4 py-2 text-sm rounded-xl gap-2',
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  lg: 'h-12 px-6 text-base rounded-xl gap-2.5',
  icon: 'size-9 p-0 rounded-xl justify-center',
  'icon-sm': 'size-8 p-0 rounded-lg justify-center',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'default',
      size = 'default',
      isLoading = false,
      showArrow = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading ? 'true' : undefined}
        className={cn(
          'group relative inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-150 ease-out select-none cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0b111e]',
          'active:scale-[0.98]',
          'disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="size-4 animate-spin shrink-0" />}
        {!isLoading && leftIcon && (
          <span className="shrink-0 transition-transform duration-150 group-hover:scale-105">{leftIcon}</span>
        )}
        {children && <span>{children}</span>}
        {!isLoading && rightIcon && (
          <span className="shrink-0 transition-transform duration-150 group-hover:scale-105">{rightIcon}</span>
        )}
        {!isLoading && showArrow && (
          <ArrowRight className="size-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-1" />
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
