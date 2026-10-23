import React from 'react';
import { SectionHeading } from './SectionHeading';
import { AnimatedGroup } from '../ui/animated-group';
import { Icon3D } from '../icons3d';
import { ShieldCheck, Cpu, Truck, Lock, CheckCircle2 } from 'lucide-react';

export const WarrantyReliabilitySection: React.FC = () => {
  const pillars = [
    {
      icon: <Icon3D name="warranty" size={32} glow glowColor="#0059bb" alt="Component Quality" />,
      badge: 'Component Quality',
      title: 'Tested Replacement Hardware',
      description:
        'Replacement display panels, batteries, keyboards, and internal components sourced from dependable distributors. Invoiced with itemized details.',
      accent: 'border-l-4 border-l-[#0059bb]',
    },
    {
      icon: <Icon3D name="motherboard" size={32} glow glowColor="#cd4811" alt="Circuit Diagnostics" />,
      badge: 'Circuit Diagnostics',
      title: 'Board & Component Inspection',
      description:
        'Diagnostic tools and bench inspection to trace power issues, display faults, and component damage on laptop motherboards.',
      accent: 'border-l-4 border-l-[#cd4811]',
    },
    {
      icon: <Icon3D name="lock" size={32} glow glowColor="#0059bb" alt="Data Privacy" />,
      badge: 'Data Privacy',
      title: 'Confidentiality & Privacy',
      description:
        'Customer storage drives remain confidential during screen, battery, and power repairs. We follow data privacy practices and do not request OS passwords unless necessary for software troubleshooting.',
      accent: 'border-l-4 border-l-[#0059bb]',
    },
    {
      icon: <Icon3D name="delivery" size={32} glow glowColor="#cd4811" alt="Doorstep Pickup & Delivery" />,
      badge: 'Bengaluru Service',
      title: 'Doorstep Pickup & Delivery',
      description:
        'Technician pickup and delivery service across residential and commercial localities in Bengaluru, with digital job receipt upon handover.',
      accent: 'border-l-4 border-l-[#cd4811]',
    },
  ];

  return (
    <section className="w-full bg-white dark:bg-[#0b111e] py-12 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <SectionHeading
          badge="SERVICE STANDARDS"
          badgeVariant="orange"
          title="Careful Diagnostics & Component Care"
          subtitle="From laptop diagnostics to doorstep return, every service request is handled with attention to detail and clear communication."
          align="center"
        />

        <AnimatedGroup
          preset="blur-slide"
          stagger={0.06}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8"
        >
          {pillars.map((pillar, idx) => (
            <div
              key={idx}
              className={`bg-slate-50 dark:bg-[#111a2c] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-lg hover:border-[#0059bb]/30 dark:hover:border-blue-500/30 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group ${pillar.accent}`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 shadow-2xs border border-slate-200 dark:border-slate-700 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                    {pillar.icon}
                  </div>
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                    {pillar.badge}
                  </span>
                </div>

                <h3 className="font-headline font-bold text-base text-slate-900 dark:text-slate-100 mb-2 leading-snug group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors">
                  {pillar.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  {pillar.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-[11px] font-semibold text-[#0059bb] dark:text-blue-400">
                <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Verified Service Standard</span>
              </div>
            </div>
          ))}
        </AnimatedGroup>
      </div>
    </section>
  );
};
