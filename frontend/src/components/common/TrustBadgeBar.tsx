import React from 'react';
import { NumberTicker } from '../ui/number-ticker';
import { AnimatedGroup } from '../ui/animated-group';
import { cn } from '../../lib/utils';
import { Clock, ShieldCheck, Building2, Receipt } from 'lucide-react';

export interface TrustBadgeBarProps {
  className?: string;
}

export const TrustBadgeBar: React.FC<TrustBadgeBarProps> = ({ className }) => {
  const items = [
    {
      icon: <Building2 className="size-5 text-[#0059bb]" />,
      title: <div className="font-headline font-bold text-lg text-[#0b1c30]">Bengaluru IT Support</div>,
      subtitle: 'Doorstep pickup & on-site visits',
      bg: 'bg-[#dce9ff]',
    },
    {
      icon: <Clock className="size-5 text-[#cd4811]" />,
      title: <div className="font-headline font-bold text-lg text-[#0b1c30]">Prompt Turnaround</div>,
      subtitle: 'Regular diagnostic status updates',
      bg: 'bg-[#ffdbd0]/30',
    },
    {
      icon: <ShieldCheck className="size-5 text-[#0059bb]" />,
      title: <div className="font-headline font-bold text-lg text-[#0b1c30]">Tested Components</div>,
      subtitle: 'Itemized hardware replacement',
      bg: 'bg-[#dce9ff]',
    },
    {
      icon: <Receipt className="size-5 text-[#cd4811]" />,
      title: <div className="font-headline font-bold text-lg text-[#0b1c30]">GST Invoicing</div>,
      subtitle: 'B2B input tax credit invoices',
      bg: 'bg-[#ffdbd0]/30',
    },
  ];

  return (
    <AnimatedGroup
      preset="fade"
      stagger={0.04}
      className={cn('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4', className)}
    >
      {items.map((item, idx) => (
        <div
          key={idx}
          className="bg-white p-4.5 rounded-xl shadow-xs border border-[#e5eeff] flex items-center gap-4 hover:shadow-md hover:border-[#0059bb]/30 hover:-translate-y-0.5 transition-all duration-300 group"
        >
          <div
            className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300',
              item.bg
            )}
          >
            {item.icon}
          </div>
          <div className="min-w-0">
            {item.title}
            <div className="text-xs text-[#414754] truncate">{item.subtitle}</div>
          </div>
        </div>
      ))}
    </AnimatedGroup>
  );
};
