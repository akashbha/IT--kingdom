import React from 'react';
import { NumberTicker } from '../ui/number-ticker';
import { AnimatedGroup } from '../ui/animated-group';
import { cn } from '../../lib/utils';
import { Icon3D } from '../icons3d';

export interface TrustBadgeBarProps {
  className?: string;
}

export const TrustBadgeBar: React.FC<TrustBadgeBarProps> = ({ className }) => {
  const items = [
    {
      icon: <Icon3D name="building" size={32} glow glowColor="#0059bb" alt="Bengaluru IT Support" />,
      title: <div className="font-headline font-bold text-lg text-[#0b1c30]">Bengaluru IT Support</div>,
      subtitle: 'Doorstep pickup & on-site visits',
      bg: 'bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] border border-[#bfdbfe]',
    },
    {
      icon: <Icon3D name="support" size={32} glow glowColor="#cd4811" alt="Diagnostic Updates" />,
      title: <div className="font-headline font-bold text-lg text-[#0b1c30]">Diagnostic Updates</div>,
      subtitle: 'Technical inspection updates',
      bg: 'bg-gradient-to-br from-[#fff7ed] to-[#ffedd5] border border-[#fed7aa]',
    },
    {
      icon: <Icon3D name="tools" size={32} glow glowColor="#0059bb" alt="Tested Components" />,
      title: <div className="font-headline font-bold text-lg text-[#0b1c30]">Tested Components</div>,
      subtitle: 'Itemized hardware replacement',
      bg: 'bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] border border-[#bfdbfe]',
    },
    {
      icon: <Icon3D name="invoice" size={32} glow glowColor="#cd4811" alt="Clear Billing" />,
      title: <div className="font-headline font-bold text-lg text-[#0b1c30]">Clear Billing</div>,
      subtitle: 'Itemized commercial invoices',
      bg: 'bg-gradient-to-br from-[#fff7ed] to-[#ffedd5] border border-[#fed7aa]',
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
          className="glass-card-interactive specular-shine relative overflow-hidden p-4.5 rounded-2xl shadow-xs border border-[#e2edff] flex items-center gap-4 hover:shadow-lg hover:border-[#0059bb]/40 hover:-translate-y-1 transition-all duration-300 group cursor-default"
        >
          <div
            className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 shadow-2xs transition-transform duration-300',
              item.bg
            )}
          >
            {item.icon}
          </div>
          <div className="min-w-0">
            {item.title}
            <div className="text-xs text-[#414754] font-medium truncate mt-0.5">{item.subtitle}</div>
          </div>
          {/* Subtle Ambient Specular Accent */}
          <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-white/40 to-transparent rounded-bl-full pointer-events-none opacity-50" />
        </div>
      ))}
    </AnimatedGroup>
  );
};
