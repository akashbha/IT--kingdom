import React from 'react';
import {
  ShieldCheck,
  Award,
  Clock,
  RotateCcw,
  CheckCircle2,
  FileCheck,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';

export const DashboardWarrantyView: React.FC = () => {
  const policies = [
    {
      title: 'Original Screen & Display Replacement',
      duration: '6 Months Replacement Warranty',
      coverage: 'Zero dead pixel guarantee, ribbon cable failure, backlight failure, digitizer touch fault.',
      sla: 'Same day replacement if defect reported within warranty period.',
      icon: Award,
    },
    {
      title: 'Lithium-Polymer Battery Packs',
      duration: '1 Year Comprehensive Warranty',
      coverage: 'Premature capacity degradation (<80% within 12 months), cell swelling, charging IC handshake error.',
      sla: 'Direct swap within 45 minutes at any Bengaluru hub.',
      icon: Clock,
    },
    {
      title: 'Motherboard BGA & Logic Board Chip-Level Repair',
      duration: '3 to 6 Months Diagnostic Warranty',
      coverage: 'Re-flowed BGA power rails, charging IC replacement, shorted capacitor repair lines.',
      sla: 'Complimentary bench re-inspection with zero labor charge.',
      icon: RotateCcw,
    },
    {
      title: 'Certified Refurbished Hardware Purchases',
      duration: '6 Months to 1 Year Comprehensive',
      coverage: 'Complete motherboard, display, memory, keyboard, and SSD warranty backed by IT Kingdom GST invoice.',
      sla: 'Loaner machine provided if repair turnaround exceeds 48 hours.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-5 shadow-lg space-y-2">
        <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
          <ShieldCheck className="size-5 text-[#ffb59d]" />
          <span>Warranty &amp; Service Level Agreement (SLA) Standards</span>
        </h2>
        <p className="text-xs text-slate-400">
          Official IT Kingdom warranty coverage terms, replacement turnaround standards, and ISO 9001:2015 diagnostic compliance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {policies.map((pol) => {
          const Icon = pol.icon;
          return (
            <div
              key={pol.title}
              className="bg-[#0b1c34] border border-[#1e3455] hover:border-[#2b4c7c] rounded-2xl p-5 shadow-md space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-[#0059bb]/20 border border-[#0059bb]/40 text-[#60a5fa] flex items-center justify-center shrink-0">
                  <Icon className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">{pol.title}</h3>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                    {pol.duration}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400 font-medium">Coverage Scope: </span>
                  <span className="text-slate-200">{pol.coverage}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Resolution SLA: </span>
                  <span className="text-slate-200">{pol.sla}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#182a45] flex items-center gap-2 text-[11px] text-slate-400">
                <CheckCircle2 className="size-3.5 text-emerald-400" />
                <span>Original Serialized Warranty Seal Affixed</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardWarrantyView;
