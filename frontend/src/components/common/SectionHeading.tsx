import React from 'react';
import { cn } from '../../lib/utils';
import { Badge } from '../ui/badge';

export interface SectionHeadingProps {
  badge?: string;
  badgeVariant?: 'default' | 'primary' | 'orange' | 'navy' | 'surface';
  title: string | React.ReactNode;
  subtitle?: string | React.ReactNode;
  align?: 'left' | 'center' | 'between';
  action?: React.ReactNode;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  badge,
  badgeVariant = 'orange',
  title,
  subtitle,
  align = 'left',
  action,
  className,
}) => {
  if (align === 'between') {
    return (
      <div className={cn('flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8', className)}>
        <div className="max-w-2xl">
          {badge && (
            <Badge variant={badgeVariant} size="sm" className="mb-2 uppercase tracking-wider font-bold">
              {badge}
            </Badge>
          )}
          <h2 className="font-headline font-bold text-2xl md:text-3xl text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed font-normal">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'max-w-3xl mb-8',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className
      )}
    >
      {badge && (
        <Badge
          variant={badgeVariant}
          size="sm"
          className="mb-2 uppercase tracking-wider font-bold inline-flex"
        >
          {badge}
        </Badge>
      )}
      <h2 className="font-headline font-bold text-2xl md:text-3xl text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed font-normal">
          {subtitle}
        </p>
      )}
      {action && <div className={cn('mt-4', align === 'center' ? 'flex justify-center' : '')}>{action}</div>}
    </div>
  );
};
