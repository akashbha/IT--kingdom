import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';
import { Loader2, ArrowRight } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'orange' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  isLoading?: boolean;
  showArrow?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  default:
    'bg-[#0059bb] text-white hover:bg-[#004493] shadow-sm shadow-[#0059bb]/25 hover:shadow-md hover:shadow-[#0059bb]/30 hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-[#0059bb]',
  primary:
    'bg-[#0059bb] text-white hover:bg-[#004493] shadow-sm shadow-[#0059bb]/25 hover:shadow-md hover:shadow-[#0059bb]/30 hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-[#0059bb]',
  orange:
    'bg-[#cd4811] text-white hover:bg-[#a73400] shadow-md shadow-[#cd4811]/25 hover:shadow-lg hover:shadow-[#cd4811]/35 hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-[#cd4811]',
  secondary:
    'bg-[#e5eeff] text-[#0b1c30] hover:bg-[#dce9ff] hover:-translate-y-0.5 active:translate-y-0 shadow-xs hover:shadow-sm focus-visible:ring-[#0059bb]',
  outline:
    'border border-[#c1c6d7] bg-white text-[#0b1c30] hover:bg-[#eff4ff] hover:border-[#0059bb]/50 hover:-translate-y-0.5 active:translate-y-0 shadow-2xs hover:shadow-xs focus-visible:ring-[#0059bb]',
  ghost:
    'text-[#414754] hover:text-[#0b1c30] hover:bg-[#eff4ff] active:scale-[0.98] focus-visible:ring-[#0059bb]',
  destructive:
    'bg-[#ba1a1a] text-white hover:bg-[#93000a] shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-[#ba1a1a]',
};

const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
  default: 'h-10 px-4 py-2 text-sm rounded-lg gap-2',
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  lg: 'h-12 px-6 text-base rounded-xl gap-2.5',
  icon: 'size-9 p-0 rounded-lg justify-center',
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
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={cn(
          'group relative inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-200 ease-out select-none cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          'active:scale-[0.97]',
          'disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="size-4 animate-spin shrink-0" />}
        {!isLoading && leftIcon && <span className="shrink-0 transition-transform duration-200 group-hover:scale-105">{leftIcon}</span>}
        {children && <span>{children}</span>}
        {!isLoading && rightIcon && <span className="shrink-0 transition-transform duration-200 group-hover:scale-105">{rightIcon}</span>}
        {!isLoading && showArrow && (
          <ArrowRight className="size-4 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-1.5" />
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
