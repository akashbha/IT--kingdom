import React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'primary' | 'orange' | 'navy' | 'outline' | 'success' | 'warning' | 'surface';
  hasPing?: boolean;
  pingColor?: string;
  size?: 'sm' | 'default';
}

const variantStyles: Record<NonNullable<BadgeProps['variant']>, { container: string; dot: string }> = {
  default: {
    container: 'bg-[#dce9ff] text-[#0059bb] border-transparent',
    dot: 'bg-[#0059bb]',
  },
  primary: {
    container: 'bg-[#0059bb]/10 text-[#0059bb] border-[#0059bb]/20',
    dot: 'bg-[#0059bb]',
  },
  orange: {
    container: 'bg-[#ffdbd0] text-[#a73400] border-transparent',
    dot: 'bg-[#cd4811]',
  },
  navy: {
    container: 'bg-[#213145] text-white border-transparent',
    dot: 'bg-emerald-400',
  },
  outline: {
    container: 'bg-white text-[#414754] border-[#c1c6d7]',
    dot: 'bg-[#414754]',
  },
  success: {
    container: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  warning: {
    container: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  surface: {
    container: 'bg-[#eff4ff] text-[#49617f] border-[#dce9ff]',
    dot: 'bg-[#0059bb]',
  },
};

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  hasPing = false,
  pingColor,
  size = 'default',
  children,
  ...props
}) => {
  const currentVariant = variantStyles[variant] || variantStyles.default;
  const dotBg = pingColor || currentVariant.dot;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 font-semibold transition-colors border select-none rounded-full',
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs',
        currentVariant.container,
        className
      )}
      {...props}
    >
      {hasPing && (
        <span className="relative flex h-2 w-2 shrink-0">
          <span
            className={cn(
              'absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping',
              dotBg
            )}
          />
          <span className={cn('relative inline-flex rounded-full h-2 w-2', dotBg)} />
        </span>
      )}
      {children}
    </div>
  );
};
