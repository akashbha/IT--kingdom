import React, { useState } from 'react';
import {
  Briefcase,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  HardDrive,
  Monitor,
  ShieldCheck,
  Building2,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  AlertCircle,
  Truck,
  Wrench,
  Check,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { isValidIndianMobile, sanitizeIndianPhone } from '../../services/sheetService';

export interface OfficeBusinessFormData {
  primaryUsage: string;
  budgetPreference: string;
  configPref: string;
  cpuBrand: string;
  cpuModel: string;
  motherboard: string;
  ramCapacity: string;
  ramType: string;
  primaryStorage: string;
  secondaryStorage: string;
  monitor: string;
  peripherals: string;
  connectivity: string;
  os: string;
  quantity: number;
  warranty: string;
  delivery: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  company: string;
  gst: string;
  additionalNotes: string;
}

interface OfficeBusinessQuoteFormProps {
  initialData?: Partial<OfficeBusinessFormData>;
  onDataChange?: (data: OfficeBusinessFormData) => void;
  onSubmit: (data: OfficeBusinessFormData) => Promise<void>;
  onBack: () => void;
  isSubmitting: boolean;
  errorMessage?: string;
}

export const OfficeBusinessQuoteForm: React.FC<OfficeBusinessQuoteFormProps> = ({
  initialData,
  onDataChange,
  onSubmit,
  onBack,
  isSubmitting,
  errorMessage,
}) => {
  const [formData, setFormData] = useState<OfficeBusinessFormData>({
    primaryUsage: initialData?.primaryUsage || 'Office / Business',
    budgetPreference: initialData?.budgetPreference || 'Standard Business Tier',
    configPref: initialData?.configPref || 'Recommend a complete build for my workload',
    cpuBrand: initialData?.cpuBrand || 'Recommend the best option',
    cpuModel: initialData?.cpuModel || '',
    motherboard: initialData?.motherboard || '',
    ramCapacity: initialData?.ramCapacity || '16GB',
    ramType: initialData?.ramType || 'DDR4 / DDR5 Compatible',
    primaryStorage: initialData?.primaryStorage || '512GB NVMe SSD',
    secondaryStorage: initialData?.secondaryStorage || 'None',
    monitor: initialData?.monitor || '24-inch monitor',
    peripherals: initialData?.peripherals || 'Keyboard + mouse',
    connectivity: initialData?.connectivity || 'Wi-Fi required',
    os: initialData?.os || 'Windows 11 Pro licence required',
    quantity: initialData?.quantity || 1,
    warranty: initialData?.warranty || '3 Years On-Site Warranty',
    delivery: initialData?.delivery || 'Safe delivery in Bengaluru',
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    location: initialData?.location || 'Bengaluru',
    company: initialData?.company || '',
    gst: initialData?.gst || '',
    additionalNotes: initialData?.additionalNotes || '',
  });

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (key: keyof OfficeBusinessFormData, value: any) => {
    const updated = { ...formData, [key]: value };
    setFormData(updated);
    if (onDataChange) onDataChange(updated);
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateStep = (step: number): boolean => {
    const errs: Record<string, string> = {};

    if (step === 1) {
      if (!formData.primaryUsage) errs.primaryUsage = 'Please select primary usage.';
      if (!formData.budgetPreference) errs.budgetPreference = 'Please select a budget preference.';
    } else if (step === 2) {
      if (!formData.ramCapacity) errs.ramCapacity = 'Please select RAM capacity.';
      if (!formData.primaryStorage) errs.primaryStorage = 'Please select primary storage.';
    } else if (step === 3) {
      if (!formData.warranty) errs.warranty = 'Please select warranty preference.';
      if (!formData.delivery) errs.delivery = 'Please select delivery option.';
    } else if (step === 4) {
      if (!formData.name.trim() || formData.name.trim().length < 2) {
        errs.name = 'Full name is required (minimum 2 characters).';
      }
      const cleanPhone = sanitizeIndianPhone(formData.phone);
      if (!isValidIndianMobile(cleanPhone)) {
        errs.phone = 'Valid 10-digit Indian mobile number is required.';
      }
      if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        errs.email = 'Please provide a valid email address.';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(5, prev + 1));
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) {
      setCurrentStep(4);
      return;
    }
    await onSubmit(formData);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-8 lg:p-10 transition-all">
      {/* Top Bar with Back Button & Category Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-slate-100 dark:border-slate-800 gap-4">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBack}
            className="rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="size-3.5 mr-1.5" />
            <span>Back to Categories</span>
          </Button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-[#0059bb] dark:text-blue-400">
              <Briefcase className="size-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Office &amp; Business PCs
              </h2>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Tailored for productivity, accounting, billing &amp; office fleets
              </span>
            </div>
          </div>
        </div>

        <Badge variant="surface" size="sm" className="bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-400 font-bold text-xs border border-blue-100 dark:border-blue-900/40 self-start sm:self-auto">
          Form Step {currentStep} of 5
        </Badge>
      </div>

      {/* Mobile Step Indicator (< sm) */}
      <div className="block sm:hidden mb-6 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#0059bb] text-white flex items-center justify-center text-[10px] font-bold">
              {currentStep}
            </span>
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {[
                'Usage & Budget',
                'Hardware Specs',
                'Peripherals',
                'Contact Details',
                'Review & Send',
              ][currentStep - 1]}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 font-mono">
            {currentStep}/5
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-2">
          <div
            className="h-full bg-[#0059bb] transition-all duration-300"
            style={{ width: `${(currentStep / 5) * 100}%` }}
          />
        </div>
        <div className="flex justify-between gap-1">
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => {
                if (num < currentStep || validateStep(currentStep)) {
                  setCurrentStep(num);
                }
              }}
              className={`flex-1 h-1.5 rounded-full transition-colors cursor-pointer ${
                currentStep === num
                  ? 'bg-[#0059bb]'
                  : currentStep > num
                  ? 'bg-emerald-500'
                  : 'bg-slate-200 dark:bg-slate-700'
              }`}
              aria-label={`Go to step ${num}`}
            />
          ))}
        </div>
      </div>

      {/* Desktop/Tablet Step Indicators (sm+) */}
      <div className="hidden sm:grid sm:grid-cols-5 gap-2 mb-8">
        {[
          { num: 1, title: 'Usage & Budget' },
          { num: 2, title: 'Hardware Specs' },
          { num: 3, title: 'Peripherals' },
          { num: 4, title: 'Contact Details' },
          { num: 5, title: 'Review & Send' },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => {
              if (s.num < currentStep || validateStep(currentStep)) {
                setCurrentStep(s.num);
              }
            }}
            className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
              currentStep === s.num
                ? 'bg-blue-50 dark:bg-blue-950/40 border-[#0059bb] dark:border-blue-500'
                : currentStep > s.num
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
            }`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              {currentStep > s.num ? (
                <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <span className={`text-[10px] font-bold ${currentStep === s.num ? 'text-[#0059bb] dark:text-blue-400' : 'text-slate-500'}`}>
                  0{s.num}
                </span>
              )}
            </div>
            <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">
              {s.title}
            </p>
          </button>
        ))}
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs flex items-center gap-2 mb-6">
          <AlertCircle className="size-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmitForm} className="space-y-6">
        {/* STEP 1: Usage & Budget */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Primary Office Usage <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'Office / Business', label: 'Office / Business Productivity', desc: 'MS Office, Google Workspace, multi-tab browsing & reports' },
                  { id: 'Accounting / Tally / ERP', label: 'Accounting / Tally Prime / ERP', desc: 'Secure database, multi-user accounting & tax filing' },
                  { id: 'POS / Retail Billing', label: 'POS / Retail Billing Counter', desc: 'Compact fast billing, barcode scanners & receipt printers' },
                  { id: 'Reception / Front Desk', label: 'Reception & Front Desk Display', desc: 'Stylish quiet chassis, visitor management & email' },
                  { id: 'Corporate Workstation', label: 'Corporate General Workstation', desc: 'Enterprise domain joining, data security & 8h daily duty' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateField('primaryUsage', item.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      formData.primaryUsage === item.id
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-[#0059bb] dark:border-blue-400 ring-2 ring-blue-500/20'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{item.label}</span>
                      {formData.primaryUsage === item.id && <Check className="size-3.5 text-[#0059bb] dark:text-blue-400" />}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.desc}</p>
                  </button>
                ))}
              </div>
              {errors.primaryUsage && <p className="text-xs text-red-500 mt-1.5">{errors.primaryUsage}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Budget Preference per Desktop <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { id: 'Value Productivity Tier', title: 'Value Productivity', desc: 'Budget-conscious builds for basic tasks and retail counters' },
                  { id: 'Standard Business Tier', title: 'Standard Business', desc: 'Most popular: smooth multitasking, fast NVMe, Intel Core i3 / i5' },
                  { id: 'High-Performance Business Tier', title: 'High-Performance Business', desc: 'Heavy spreadsheets, large ERP databases & multi-monitor setup' },
                  { id: 'Flexible - Recommend Best Value', title: 'Flexible / Best Value', desc: 'Recommend highest reliability build with balanced components' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => updateField('budgetPreference', tier.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      formData.budgetPreference === tier.id
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-[#0059bb] dark:border-blue-400 ring-2 ring-blue-500/20'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100 block mb-1">{tier.title}</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{tier.desc}</p>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 italic">
                * Note: Budget selection indicates your target tier. Final verified quotation depends on component availability and confirmed specs.
              </p>
              {errors.budgetPreference && <p className="text-xs text-red-500 mt-1.5">{errors.budgetPreference}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Configuration Preference
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  'Recommend a complete build for my workload',
                  'I want to specify exact processors & RAM',
                  'I have an existing quotation to match/better',
                ].map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => updateField('configPref', pref)}
                    className={`p-3 rounded-xl border text-xs text-left transition-all cursor-pointer ${
                      formData.configPref === pref
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-[#0059bb] dark:border-blue-400 font-semibold text-slate-900 dark:text-slate-100'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Hardware Specs */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Processor Brand Preference
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Intel', 'AMD', 'Recommend the best option'].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => updateField('cpuBrand', b)}
                      className={`p-2.5 rounded-xl border text-xs text-center transition-all cursor-pointer ${
                        formData.cpuBrand === b
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-[#0059bb] dark:border-blue-400 font-bold text-slate-900 dark:text-slate-100'
                          : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Preferred Processor Model (Optional)
                </label>
                <input
                  type="text"
                  value={formData.cpuModel}
                  onChange={(e) => updateField('cpuModel', e.target.value)}
                  placeholder="e.g. Core i3 12100 / i5 13400 / Ryzen 5 5600G"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Motherboard Preference (Optional)
              </label>
              <input
                type="text"
                value={formData.motherboard}
                onChange={(e) => updateField('motherboard', e.target.value)}
                placeholder="e.g. ASUS / Gigabyte / MSI H610 / B760 with HDMI & VGA display outs"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                * Note: The final motherboard must support the selected CPU socket, memory generation, and required display interfaces.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  RAM Capacity <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['8GB', '16GB', '32GB'].map((ram) => (
                    <button
                      key={ram}
                      type="button"
                      onClick={() => updateField('ramCapacity', ram)}
                      className={`p-2.5 rounded-xl border text-xs text-center transition-all cursor-pointer ${
                        formData.ramCapacity === ram
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-[#0059bb] dark:border-blue-400 font-bold text-slate-900 dark:text-slate-100'
                          : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {ram}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Primary Storage (OS Drive) <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.primaryStorage}
                  onChange={(e) => updateField('primaryStorage', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="256GB SSD">256GB Fast SSD (Entry Level)</option>
                  <option value="512GB NVMe SSD">512GB High-Speed NVMe SSD (Recommended)</option>
                  <option value="1TB NVMe SSD">1TB Ultra-Fast NVMe SSD</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Secondary Data Storage (Optional)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['None', '1TB HDD (Data Backup)', '2TB HDD (Data Backup)'].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => updateField('secondaryStorage', sec)}
                    className={`p-2.5 rounded-xl border text-xs text-center transition-all cursor-pointer ${
                      formData.secondaryStorage === sec
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-[#0059bb] dark:border-blue-400 font-bold text-slate-900 dark:text-slate-100'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Monitor & Peripherals */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Monitor Requirement
                </label>
                <select
                  value={formData.monitor}
                  onChange={(e) => updateField('monitor', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Not required">Not required (CPU only)</option>
                  <option value="22-inch monitor">21.5 / 22-inch Full HD Monitor</option>
                  <option value="24-inch monitor">24-inch Full HD IPS Monitor (Recommended)</option>
                  <option value="27-inch monitor">27-inch Full HD Monitor</option>
                  <option value="Dual 24-inch monitors">Dual 24-inch Monitors (Multi-Screen Setup)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Keyboard &amp; Mouse
                </label>
                <select
                  value={formData.peripherals}
                  onChange={(e) => updateField('peripherals', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Not required">Not required</option>
                  <option value="Keyboard + mouse">Standard USB Keyboard + Optical Mouse (Dell/Logitech)</option>
                  <option value="Wireless combo">Wireless Keyboard + Mouse Combo</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Wi-Fi &amp; Bluetooth
                </label>
                <select
                  value={formData.connectivity}
                  onChange={(e) => updateField('connectivity', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Not required">Not required (Ethernet LAN cable only)</option>
                  <option value="Wi-Fi required">Wi-Fi adapter required</option>
                  <option value="Wi-Fi + Bluetooth required">Dual Band Wi-Fi + Bluetooth required</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Operating System Licence
                </label>
                <select
                  value={formData.os}
                  onChange={(e) => updateField('os', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Windows 11 Pro licence required">Windows 11 Pro Genuine Licence</option>
                  <option value="Windows 11 Home licence required">Windows 11 Home Genuine Licence</option>
                  <option value="Ubuntu / Linux (Free OS)">Ubuntu / Free Linux OS Preloaded</option>
                  <option value="No OS required">No OS required (I will install my own licence)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Number of Desktops
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={formData.quantity}
                  onChange={(e) => updateField('quantity', Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Warranty Preference
                </label>
                <select
                  value={formData.warranty}
                  onChange={(e) => updateField('warranty', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="1 Year Standard manufacturer warranty">1 Year Standard Component Warranty</option>
                  <option value="2 Years Extended warranty">2 Years Extended Warranty</option>
                  <option value="3 Years On-Site Warranty">3 Years On-Site Support (Recommended)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Fulfillment &amp; Setup
                </label>
                <select
                  value={formData.delivery}
                  onChange={(e) => updateField('delivery', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Pickup at Bengaluru Hub">Pickup at Bengaluru Hub (Malleshwaram)</option>
                  <option value="Safe delivery in Bengaluru">Safe Van Delivery in Bengaluru</option>
                  <option value="On-site unboxing and setup">On-Site Unboxing, Cable Setup &amp; Testing</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Customer Contact Details */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Contact Person Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Phone Number (WhatsApp) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-mono font-bold">+91</span>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono"
                  />
                </div>
                {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Email Address (For Quote PDF) <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="your.email@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Business / Company Name (Optional)
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => updateField('company', e.target.value)}
                  placeholder="e.g. Apex Enterprises / Self"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Delivery Location / Area in Bengaluru
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="e.g. Malleshwaram, Indiranagar, Whitefield"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  GSTIN for 18% Tax Credit (Optional)
                </label>
                <input
                  type="text"
                  value={formData.gst}
                  onChange={(e) => updateField('gst', e.target.value)}
                  placeholder="29AAAAA0000A1Z5"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Additional Requirements or Notes
              </label>
              <textarea
                rows={3}
                value={formData.additionalNotes}
                onChange={(e) => updateField('additionalNotes', e.target.value)}
                placeholder="Any special software requirements, backup UPS preference, printer connectivity, etc."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>
        )}

        {/* STEP 5: Review & Send */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/40">
              <h3 className="font-bold text-sm text-[#0059bb] dark:text-blue-400 mb-3 flex items-center gap-2">
                <CheckCircle2 className="size-4" />
                <span>Review Your Office Desktop Quotation Request</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div><span className="text-slate-500">Usage:</span> <strong>{formData.primaryUsage}</strong></div>
                <div><span className="text-slate-500">Budget Tier:</span> <strong>{formData.budgetPreference}</strong></div>
                <div><span className="text-slate-500">CPU:</span> <strong>{formData.cpuBrand} {formData.cpuModel && `(${formData.cpuModel})`}</strong></div>
                <div><span className="text-slate-500">RAM:</span> <strong>{formData.ramCapacity}</strong></div>
                <div><span className="text-slate-500">Storage:</span> <strong>{formData.primaryStorage} {formData.secondaryStorage !== 'None' ? `+ ${formData.secondaryStorage}` : ''}</strong></div>
                <div><span className="text-slate-500">Monitor:</span> <strong>{formData.monitor}</strong></div>
                <div><span className="text-slate-500">Peripherals:</span> <strong>{formData.peripherals}</strong></div>
                <div><span className="text-slate-500">Quantity:</span> <strong>{formData.quantity} Unit(s)</strong></div>
                <div><span className="text-slate-500">Warranty:</span> <strong>{formData.warranty}</strong></div>
                <div><span className="text-slate-500">Delivery:</span> <strong>{formData.delivery}</strong></div>
                <div><span className="text-slate-500">Customer:</span> <strong>{formData.name} ({formData.phone})</strong></div>
                <div><span className="text-slate-500">Email:</span> <strong>{formData.email}</strong></div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5">
              <ShieldCheck className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <div>
                <p className="font-bold">100% Verified Hardware &amp; Official Invoicing</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                  Submitting this request will generate an official quotation reference (PCQ-). Our technicians will verify stock and deliver a detailed component and warranty breakdown to your email and WhatsApp.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Form Navigation Controls */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-6 border-t border-slate-100 dark:border-slate-800">
          {currentStep > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={handlePrev}
              disabled={isSubmitting}
              className="w-full sm:w-auto rounded-xl border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer justify-center"
            >
              <ArrowLeft className="size-3.5 mr-1.5" />
              <span>Previous Step</span>
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              onClick={onBack}
              disabled={isSubmitting}
              className="w-full sm:w-auto text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer justify-center"
            >
              Cancel
            </Button>
          )}

          {currentStep < 5 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="w-full sm:w-auto bg-[#0059bb] hover:bg-[#004799] text-white rounded-xl text-xs font-bold px-6 py-2.5 cursor-pointer shadow-md justify-center"
            >
              <span>Continue</span>
              <ArrowRight className="size-3.5 ml-1.5" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold px-8 py-3 cursor-pointer shadow-lg disabled:opacity-50 justify-center"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Recording Quotation Request...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>Submit Office PC Quote Request</span>
                  <CheckCircle2 className="size-4" />
                </div>
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};
