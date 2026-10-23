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
      title: <div className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">Bengaluru IT Support</div>,
      subtitle: 'Doorstep pickup & on-site visits',
      bg: 'bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] dark:from-blue-950/60 dark:to-blue-900/40 border border-[#bfdbfe] dark:border-blue-800/60',
    },
    {
      icon: <Icon3D name="support" size={32} glow glowColor="#cd4811" alt="Diagnostic Updates" />,
      title: <div className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">Diagnostic Updates</div>,
      subtitle: 'Technical inspection updates',
      bg: 'bg-gradient-to-br from-[#fff7ed] to-[#ffedd5] dark:from-orange-950/60 dark:to-orange-900/40 border border-[#fed7aa] dark:border-orange-800/60',
    },
    {
      icon: <Icon3D name="tools" size={32} glow glowColor="#0059bb" alt="Tested Components" />,
      title: <div className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">Tested Components</div>,
      subtitle: 'Itemized hardware replacement',
      bg: 'bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] dark:from-blue-950/60 dark:to-blue-900/40 border border-[#bfdbfe] dark:border-blue-800/60',
    },
    {
      icon: <Icon3D name="invoice" size={32} glow glowColor="#cd4811" alt="Clear Billing" />,
      title: <div className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">Clear Billing</div>,
      subtitle: 'Itemized commercial invoices',
      bg: 'bg-gradient-to-br from-[#fff7ed] to-[#ffedd5] dark:from-orange-950/60 dark:to-orange-900/40 border border-[#fed7aa] dark:border-orange-800/60',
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
          className="glass-card-interactive specular-shine relative overflow-hidden p-4.5 rounded-2xl shadow-xs border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#111a2c]/90 flex items-center gap-4 hover:shadow-lg hover:border-[#0059bb]/40 dark:hover:border-blue-500/40 hover:-translate-y-1 transition-all duration-300 group cursor-default"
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
            <div className="text-xs text-slate-600 dark:text-slate-400 font-medium truncate mt-0.5">{item.subtitle}</div>
          </div>
          {/* Subtle Ambient Specular Accent */}
          <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-white/40 dark:from-white/5 to-transparent rounded-bl-full pointer-events-none opacity-50" />
        </div>
      ))}
    </AnimatedGroup>
  );
};
