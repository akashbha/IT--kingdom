import React from 'react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { BorderBeam } from '../ui/border-beam';
import { Icon3D } from '../icons3d';
import { ShieldCheck, Clock, Laptop, Receipt, CheckCircle2 } from 'lucide-react';

export interface CorporateHighlightProps {
  onNavigate: (screen: string) => void;
  onOpenBooking: (serviceName?: string) => void;
}

export const CorporateHighlight: React.FC<CorporateHighlightProps> = ({
  onNavigate,
  onOpenBooking,
}) => {
  return (
    <section className="w-full bg-[#f8f9ff] dark:bg-[#080d17] py-12 border-t border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="bg-gradient-to-br from-[#213145] via-[#162744] to-[#0a2540] text-white rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xl border border-[#314865] dark:border-slate-800 relative overflow-hidden">
          <BorderBeam duration={12} rx={24} borderWidth={2} colorFrom="#0059bb" colorTo="#cd4811" />

          {/* Background Decorative Elements */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#0059bb]/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#cd4811]/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5">
              <Badge variant="orange" size="sm" className="font-bold">
                BUSINESS IT INFRASTRUCTURE &amp; MAINTENANCE
              </Badge>

              <h2 className="font-headline font-extrabold text-2xl sm:text-4xl text-white tracking-tight leading-tight">
                Workstation Uptime &amp; Responsive Office IT Support
              </h2>

              <p className="text-sm sm:text-base text-[#c1c6d7] leading-relaxed">
                Whether supporting 15 laptops or multi-floor office workstations in Bengaluru, IT Kingdom delivers on-site technician assistance, standby machines, and periodic preventive servicing.
              </p>

              {/* 4 Value Points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/15 shadow-inner">
                    <Icon3D name="speed" size={24} interactive={false} alt="Responsive On-Site Visits" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Responsive On-Site Visits</h4>
                    <p className="text-[11px] text-[#c1c6d7]">On-site technician dispatch across Bengaluru commercial corridors.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/15 shadow-inner">
                    <Icon3D name="laptop" size={24} interactive={false} alt="Standby Support Units" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Standby Support Units</h4>
                    <p className="text-[11px] text-[#c1c6d7]">Temporary backup laptops to keep work moving during repairs.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/15 shadow-inner">
                    <Icon3D name="invoice" size={24} interactive={false} alt="Commercial Invoicing" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Commercial Invoicing</h4>
                    <p className="text-[11px] text-[#c1c6d7]">Itemized tax invoices for office hardware and maintenance support.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/15 shadow-inner">
                    <Icon3D name="fan" size={24} interactive={false} alt="Periodic Thermal Maintenance" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Periodic Thermal Maintenance</h4>
                    <p className="text-[11px] text-[#c1c6d7]">Internal cleaning &amp; dust removal to prevent thermal throttling.</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-4">
                <Button
                  variant="orange"
                  size="lg"
                  onClick={() => onNavigate('corporate-b2b')}
                  showArrow
                  className="font-bold text-sm shadow-md"
                >
                  Explore Corporate Support Plans
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onOpenBooking('Corporate Support Consultation')}
                  className="bg-white/10 text-white hover:bg-white/20 border border-white/20 font-semibold text-sm"
                >
                  Request Business Quote
                </Button>
              </div>
            </div>

            {/* Right Card / Interactive Preview */}
            <div className="lg:col-span-5 bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="text-xs font-bold text-[#ffdbd0] uppercase tracking-wider">
                  Corporate Service Details
                </div>
                <Badge variant="navy" size="sm" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                  Bengaluru Support
                </Badge>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-white/5 p-3 rounded-xl flex items-center justify-between">
                  <span className="text-[#c1c6d7]">Pricing Structure:</span>
                  <span className="font-headline font-bold text-white text-sm">Contact us for a quote</span>
                </div>
                <div className="bg-white/5 p-3 rounded-xl flex items-center justify-between">
                  <span className="text-[#c1c6d7]">Technician Arrival:</span>
                  <span className="font-bold text-emerald-400">Scheduled Dispatch</span>
                </div>
                <div className="bg-white/5 p-3 rounded-xl flex items-center justify-between">
                  <span className="text-[#c1c6d7]">Diagnostics Desk:</span>
                  <span className="font-bold text-white">Priority Support Queue</span>
                </div>
                <div className="bg-white/5 p-3 rounded-xl flex items-center justify-between">
                  <span className="text-[#c1c6d7]">Account Point:</span>
                  <span className="font-bold text-white">Dedicated Single POC</span>
                </div>
              </div>

              <div className="p-3 bg-[#0059bb]/20 border border-[#0059bb]/40 rounded-xl text-[11px] text-[#adc7ff] leading-relaxed flex items-start gap-2">
                <CheckCircle2 className="size-4 text-[#adc7ff] shrink-0 mt-0.5" />
                <span>
                  Supporting startups, clinical practices, creative studios, and commercial offices across Bengaluru.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
