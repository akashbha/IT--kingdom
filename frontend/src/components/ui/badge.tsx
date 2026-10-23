import React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'primary' | 'orange' | 'navy' | 'outline' | 'success' | 'warning' | 'surface' | 'destructive';
  hasPing?: boolean;
  pingColor?: string;
  size?: 'sm' | 'default';
}

const variantStyles: Record<NonNullable<BadgeProps['variant']>, { container: string; dot: string }> = {
  default: {
    container: 'bg-[#dce9ff] text-[#0059bb] border-transparent dark:bg-[#162844] dark:text-[#60a5fa]',
    dot: 'bg-[#0059bb] dark:bg-[#60a5fa]',
  },
  primary: {
    container: 'bg-blue-50 text-[#0059bb] border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60',
    dot: 'bg-[#0059bb] dark:bg-[#38bdf8]',
  },
  orange: {
    container: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/60',
    dot: 'bg-[#ea580c] dark:bg-[#fb923c]',
  },
  navy: {
    container: 'bg-slate-800 text-white border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-800',
    dot: 'bg-emerald-400',
  },
  outline: {
    container: 'bg-white text-slate-700 border-slate-300 dark:bg-[#111a2c] dark:text-slate-300 dark:border-[#223552]',
    dot: 'bg-slate-400',
  },
  success: {
    container: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  warning: {
    container: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  surface: {
    container: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-[#16233a] dark:text-slate-300 dark:border-[#203450]',
    dot: 'bg-[#0059bb] dark:bg-[#38bdf8]',
  },
  destructive: {
    container: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60',
    dot: 'bg-rose-500',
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
