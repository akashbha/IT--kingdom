import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Icon } from '../ui/Icon';
import { Icon3D } from '../icons3d';
import type { ServiceItem } from '../../types';
import { MagicCard } from '../ui/magic-card';
import { cn, formatCleanPriceDisplay } from '../../lib/utils';

export interface ServiceCardProps {
  service: ServiceItem & { slug?: string };
  onOpenBooking: (serviceName?: string) => void;
  className?: string;
  showHighlights?: boolean;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  onOpenBooking,
  className,
  showHighlights = false,
}) => {
  const detailSlug = service.slug || service.id;

  return (
    <MagicCard
      gradientColor="#0059bb"
      gradientOpacity={0.12}
      gradientSize={320}
      className={cn(
        'specular-shine relative overflow-hidden bg-white/95 dark:bg-[#111a2c]/95 backdrop-blur-sm rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 hover:shadow-[0_20px_40px_-15px_rgba(0,89,187,0.16)] dark:hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.6)] hover:-translate-y-1.5 transition-all duration-300 ease-out flex flex-col justify-between group h-full transform-gpu',
        className
      )}
    >
      <div>
        {/* Card Header: Icon & Badges */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#eff4ff] to-[#dce9ff] dark:from-slate-800 dark:to-slate-900 flex items-center justify-center p-1.5 shadow-2xs border border-slate-200 dark:border-slate-700 group-hover:scale-110 group-hover:rotate-1 group-hover:border-[#0059bb]/50 dark:group-hover:border-blue-400/50 transition-all duration-300 ease-out">
            <Icon3D
              name={service.icon || 'build'}
              size={40}
              glow={true}
              alt={service.title}
              interactive={true}
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5 justify-end">
            {service.badge && (
              <Badge variant="surface" size="sm" className="font-bold text-[10px] shadow-2xs">
                {service.badge}
              </Badge>
            )}
            {service.turnaround && (
              <Badge variant="navy" size="sm" className="text-[10px] hidden sm:inline-flex shadow-2xs">
                {service.turnaround}
              </Badge>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors duration-200 mb-2 leading-snug">
          <Link to={`/services/${detailSlug}`} className="hover:underline focus:outline-hidden">
            {service.title}
          </Link>
        </h3>

        {/* Short Description */}
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 leading-relaxed font-normal">
          {service.shortDesc}
        </p>

        {/* Highlights (if enabled) */}
        {showHighlights && service.highlights && service.highlights.length > 0 && (
          <ul className="space-y-1.5 mb-4 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
            {service.highlights.slice(0, 3).map((item, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <Icon name="check_circle" className="text-[15px] text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">{item}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Pricing display */}
        <div className="flex items-baseline justify-between mb-5">
          <div className="font-headline font-bold text-base text-[#0059bb] dark:text-blue-400">
            {service.priceDisplay
              ? formatCleanPriceDisplay(service.priceDisplay)
              : (service.price && service.price.trim() !== ''
                  ? formatCleanPriceDisplay(service.price)
                  : 'Contact us for a quote')}
          </div>
          {service.warranty && (
            <span className="text-[11px] font-semibold text-[#0059bb] dark:text-blue-300 bg-[#eff4ff] dark:bg-blue-950/60 px-2 py-0.5 rounded-md border border-slate-200 dark:border-blue-900/60">
              {service.warranty}
            </span>
          )}
        </div>
      </div>

      {/* Card Footer: Action CTAs */}
      <div className="flex items-center justify-between pt-3 bg-gradient-to-r from-slate-50 to-slate-100/70 dark:from-slate-900 dark:to-slate-900/80 -mx-6 -mb-6 px-6 py-3.5 rounded-b-2xl border-t border-slate-200/80 dark:border-slate-800">
        <Button
          variant="orange"
          size="sm"
          onClick={() => onOpenBooking(service.title)}
          className="shadow-xs"
        >
          Book Diagnostic
        </Button>
        <Link
          to={`/services/${detailSlug}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0059bb] dark:text-blue-400 hover:text-[#004493] dark:hover:text-blue-300 transition-colors group/link py-1 px-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <span>Details</span>
          <Icon name="arrow_forward" className="text-[16px] transition-transform duration-200 group-hover/link:translate-x-1" />
        </Link>
      </div>
    </MagicCard>
  );
};
