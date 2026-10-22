import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Icon } from '../ui/Icon';
import { Icon3D } from '../icons3d';
import type { ServiceItem } from '../../types';
import { MagicCard } from '../ui/magic-card';
import { cn } from '../../lib/utils';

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
        'specular-shine relative overflow-hidden bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-xs border border-[#e2edff] hover:border-[#0059bb]/50 hover:shadow-[0_20px_40px_-15px_rgba(0,89,187,0.16)] hover:-translate-y-1.5 transition-all duration-300 ease-out flex flex-col justify-between group h-full transform-gpu',
        className
      )}
    >
      <div>
        {/* Card Header: Icon & Badges */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#eff4ff] to-[#dce9ff] flex items-center justify-center p-1.5 shadow-2xs border border-[#d8e2ff] group-hover:scale-110 group-hover:rotate-1 group-hover:border-[#0059bb]/50 transition-all duration-300 ease-out">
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
        <h3 className="font-headline font-bold text-lg text-[#0b1c30] group-hover:text-[#0059bb] transition-colors duration-200 mb-2 leading-snug">
          <Link to={`/services/${detailSlug}`} className="hover:underline focus:outline-hidden">
            {service.title}
          </Link>
        </h3>

        {/* Short Description */}
        <p className="text-sm text-[#414754] mb-4 leading-relaxed font-normal">
          {service.shortDesc}
        </p>

        {/* Highlights (if enabled) */}
        {showHighlights && service.highlights && service.highlights.length > 0 && (
          <ul className="space-y-1.5 mb-4 pt-2.5 border-t border-[#f0f4fa] text-xs text-[#314865]">
            {service.highlights.slice(0, 3).map((item, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <Icon name="check_circle" className="text-[15px] text-emerald-600 shrink-0" />
                <span className="truncate">{item}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Pricing display */}
        <div className="flex items-baseline justify-between mb-5">
          <div className="font-headline font-bold text-base text-[#0059bb]">
            {service.priceDisplay || (service.price && service.price.trim() !== '' ? (service.price.includes('GST') ? service.price : `₹${service.price.replace(/^₹/, '')} (incl. GST)`) : 'Contact us for a quote')}
          </div>
          {service.warranty && (
            <span className="text-[11px] font-semibold text-[#0059bb] bg-[#eff4ff] px-2 py-0.5 rounded-md border border-[#d8e2ff]">
              {service.warranty}
            </span>
          )}
        </div>
      </div>

      {/* Card Footer: Action CTAs */}
      <div className="flex items-center justify-between pt-3 bg-gradient-to-r from-[#f8faff] to-[#eff4ff] -mx-6 -mb-6 px-6 py-3.5 rounded-b-2xl border-t border-[#e5eeff]">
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
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0059bb] hover:text-[#004493] transition-colors group/link py-1 px-2 rounded hover:bg-[#eff4ff]"
        >
          <span>Details</span>
          <Icon name="arrow_forward" className="text-[16px] transition-transform duration-200 group-hover/link:translate-x-1" />
        </Link>
      </div>
    </MagicCard>
  );
};
