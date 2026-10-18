import React from 'react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { BorderBeam } from '../ui/border-beam';
import { ShieldCheck, Clock, Laptop, Receipt, ArrowRight, CheckCircle2 } from 'lucide-react';

export interface CorporateHighlightProps {
  onNavigate: (screen: string) => void;
  onOpenBooking: (serviceName?: string) => void;
}

export const CorporateHighlight: React.FC<CorporateHighlightProps> = ({
  onNavigate,
  onOpenBooking,
}) => {
  return (
    <section className="w-full bg-[#f8f9ff] py-12 border-t border-[#e5eeff]">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="bg-gradient-to-br from-[#213145] via-[#162744] to-[#0a2540] text-white rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xl border border-[#314865] relative overflow-hidden">
          <BorderBeam duration={12} rx={24} borderWidth={2} colorFrom="#0059bb" colorTo="#cd4811" />

          {/* Background Decorative Tech Elements */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#0059bb]/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#cd4811]/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5">
              <Badge variant="orange" size="sm" className="font-bold">
                ENTERPRISE FLEET &amp; INFRASTRUCTURE AMC
              </Badge>

              <h2 className="font-headline font-extrabold text-2xl sm:text-4xl text-white tracking-tight leading-tight">
                Zero Workforce Downtime. Guaranteed 2-Hour On-Site SLA.
              </h2>

              <p className="text-sm sm:text-base text-[#c1c6d7] leading-relaxed">
                Whether supporting 15 laptops in Indiranagar or a 200-seat multi-floor engineering hub in Koramangala, IT Kingdom delivers dedicated on-site technician dispatch, instant standby loaner machines, and quarterly preventive servicing.
              </p>

              {/* 3 Value Points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-[#ffdbd0]">
                    <Clock className="size-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">2-Hour Emergency SLA</h4>
                    <p className="text-[11px] text-[#c1c6d7]">On-site technician dispatch across all Bengaluru BBMP corridors.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-[#ffdbd0]">
                    <Laptop className="size-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Standby Hot-Swap Loaners</h4>
                    <p className="text-[11px] text-[#c1c6d7]">Immediate MacBook &amp; ThinkPad loaners so sprints never stall.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-[#ffdbd0]">
                    <Receipt className="size-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">100% GST Tax Invoicing</h4>
                    <p className="text-[11px] text-[#c1c6d7]">Full 18% input credit eligibility on all repairs &amp; hardware orders.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-[#ffdbd0]">
                    <ShieldCheck className="size-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Quarterly Thermal Audits</h4>
                    <p className="text-[11px] text-[#c1c6d7]">Kryonaut repasting &amp; dust removal to prevent chip throttling.</p>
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
                  Explore Corporate AMC Plans
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onOpenBooking('Corporate AMC Consultation')}
                  className="bg-white/10 text-white hover:bg-white/20 border border-white/20 font-semibold text-sm"
                >
                  Request Custom RFP Quote
                </Button>
              </div>
            </div>

            {/* Right Card / Interactive Preview */}
            <div className="lg:col-span-5 bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="text-xs font-bold text-[#ffdbd0] uppercase tracking-wider">
                  Corporate SLA Matrix
                </div>
                <Badge variant="navy" size="sm" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                  Active Dispatch
                </Badge>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-white/5 p-3 rounded-xl flex items-center justify-between">
                  <span className="text-[#c1c6d7]">Starting Base Rate:</span>
                  <span className="font-headline font-bold text-white text-sm">₹499 / Seat / Month</span>
                </div>
                <div className="bg-white/5 p-3 rounded-xl flex items-center justify-between">
                  <span className="text-[#c1c6d7]">Doorstep Tech Arrival:</span>
                  <span className="font-bold text-emerald-400">Under 120 Minutes</span>
                </div>
                <div className="bg-white/5 p-3 rounded-xl flex items-center justify-between">
                  <span className="text-[#c1c6d7]">Chip-Level Lab Access:</span>
                  <span className="font-bold text-white">Priority Cleanroom Bench</span>
                </div>
                <div className="bg-white/5 p-3 rounded-xl flex items-center justify-between">
                  <span className="text-[#c1c6d7]">Account Manager:</span>
                  <span className="font-bold text-white">Dedicated Single POC</span>
                </div>
              </div>

              <div className="p-3 bg-[#0059bb]/20 border border-[#0059bb]/40 rounded-xl text-[11px] text-[#adc7ff] leading-relaxed flex items-start gap-2">
                <CheckCircle2 className="size-4 text-[#adc7ff] shrink-0 mt-0.5" />
                <span>
                  Trusted by growing startups, clinical practices, creative studios, and commercial offices across Bengaluru.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
