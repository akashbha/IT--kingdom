import React from 'react';
import { SectionHeading } from './SectionHeading';
import { AnimatedGroup } from '../ui/animated-group';
import { ShieldCheck, ShieldAlert, Cpu, Truck, Lock, CheckCircle2 } from 'lucide-react';

export const WarrantyReliabilitySection: React.FC = () => {
  const pillars = [
    {
      icon: <ShieldCheck className="size-6 text-[#0059bb]" />,
      badge: 'Up to 1-Year Guarantee',
      title: 'Genuine OEM Parts & Written Warranty',
      description:
        'All display panels, batteries, keyboards, and logic board ICs are sourced directly from verified OEM distributors. Backed by up to 1-year replacement warranty with zero hidden repair copays.',
      accent: 'border-l-4 border-l-[#0059bb]',
    },
    {
      icon: <Cpu className="size-6 text-[#cd4811]" />,
      badge: 'Class-10,000 Cleanroom',
      title: 'Precision BGA & Micro-Soldering Lab',
      description:
        'Our ESD-safe diagnostics lab in Bengaluru features infrared BGA rework stations, 45X optical stereo microscopes, and high-resolution thermal cameras to trace 0.05V short circuits on complex motherboards.',
      accent: 'border-l-4 border-l-[#cd4811]',
    },
    {
      icon: <Lock className="size-6 text-[#0059bb]" />,
      badge: 'Zero-Data-Loss Protocol',
      title: 'Air-Gapped Privacy & Strict NDA',
      description:
        'Your NVMe SSD and sensitive client documents remain air-gapped and untouched during screen, power rail, and thermal paste repairs. We follow corporate confidentiality protocols and never ask for OS passwords.',
      accent: 'border-l-4 border-l-[#0059bb]',
    },
    {
      icon: <Truck className="size-6 text-[#cd4811]" />,
      badge: 'Free Doorstep Transit',
      title: 'Insured Chain-of-Custody Pickup',
      description:
        'Mobile dispatch vans collect and return devices across West, South, East, and North Bengaluru. Devices travel in anti-static, shockproof transit cases with instant digital tracking receipts issued at pickup.',
      accent: 'border-l-4 border-l-[#cd4811]',
    },
  ];

  return (
    <section className="w-full bg-white py-12 border-t border-[#e5eeff]">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <SectionHeading
          badge="WARRANTY &amp; LAB STANDARDS"
          badgeVariant="orange"
          title="Engineered for Reliability. Backed by Written Warranty."
          subtitle="From precision micro-soldering down to the component level to insured doorstep transit, every repair is conducted with zero compromise."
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
              className={`bg-[#f8f9ff] p-6 rounded-2xl border border-[#e5eeff] shadow-xs hover:shadow-lg hover:border-[#0059bb]/30 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group ${pillar.accent}`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-white shadow-2xs border border-[#e5eeff] flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                    {pillar.icon}
                  </div>
                  <span className="text-[10px] font-bold text-[#49607e] uppercase tracking-wider bg-white px-2 py-0.5 rounded border border-[#e5eeff]">
                    {pillar.badge}
                  </span>
                </div>

                <h3 className="font-headline font-bold text-base text-[#0b1c30] mb-2 leading-snug group-hover:text-[#0059bb] transition-colors">
                  {pillar.title}
                </h3>

                <p className="text-xs text-[#414754] leading-relaxed font-normal">
                  {pillar.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#eff4ff] flex items-center gap-1.5 text-[11px] font-semibold text-[#0059bb]">
                <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                <span>Verified Service Standard</span>
              </div>
            </div>
          ))}
        </AnimatedGroup>
      </div>
    </section>
  );
};
