import React, { useState } from 'react';
import {
  Gamepad2,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Monitor,
  Flame,
  Zap,
  Fan,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Check,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { isValidIndianMobile, sanitizeIndianPhone } from '../../services/sheetService';

export interface GamingFormData {
  gamingResolution: string;
  budgetPreference: string;
  configPref: string;
  cpuBrand: string;
  cpuModel: string;
  gpuRequirement: string;
  gpuModel: string;
  ramCapacity: string;
  ramType: string;
  primaryStorage: string;
  secondaryStorage: string;
  cabinet: string;
  cooling: string;
  psu: string;
  monitor: string;
  peripherals: string;
  quantity: number;
  warranty: string;
  delivery: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  additionalNotes: string;
}

interface GamingQuoteFormProps {
  initialData?: Partial<GamingFormData>;
  onDataChange?: (data: GamingFormData) => void;
  onSubmit: (data: GamingFormData) => Promise<void>;
  onBack: () => void;
  isSubmitting: boolean;
  errorMessage?: string;
}

export const GamingQuoteForm: React.FC<GamingQuoteFormProps> = ({
  initialData,
  onDataChange,
  onSubmit,
  onBack,
  isSubmitting,
  errorMessage,
}) => {
  const [formData, setFormData] = useState<GamingFormData>({
    gamingResolution: initialData?.gamingResolution || '1440p (2K) Ultra / High Refresh Gaming',
    budgetPreference: initialData?.budgetPreference || 'High-FPS Performance Gaming Tier',
    configPref: initialData?.configPref || 'Recommend a balanced gaming build for max FPS',
    cpuBrand: initialData?.cpuBrand || 'Intel Core i5 / AMD Ryzen 5',
    cpuModel: initialData?.cpuModel || '',
    gpuRequirement: initialData?.gpuRequirement || 'Mid-range gaming graphics card (RTX 4060 / RX 7600)',
    gpuModel: initialData?.gpuModel || '',
    ramCapacity: initialData?.ramCapacity || '16GB DDR5',
    ramType: initialData?.ramType || 'High-Speed Dual-Channel DDR5',
    primaryStorage: initialData?.primaryStorage || '1TB NVMe SSD',
    secondaryStorage: initialData?.secondaryStorage || 'None',
    cabinet: initialData?.cabinet || 'Airflow cabinet with ARGB fans',
    cooling: initialData?.cooling || 'Air cooler (Dual Tower)',
    psu: initialData?.psu || '650W - 750W 80+ Gold certified',
    monitor: initialData?.monitor || '24-inch 165Hz IPS gaming monitor',
    peripherals: initialData?.peripherals || 'Mechanical keyboard + gaming mouse',
    quantity: initialData?.quantity || 1,
    warranty: initialData?.warranty || 'Standard component warranty (3 Years)',
    delivery: initialData?.delivery || 'Safe delivery in Bengaluru',
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    location: initialData?.location || 'Bengaluru',
    additionalNotes: initialData?.additionalNotes || '',
  });

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (key: keyof GamingFormData, value: any) => {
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
      if (!formData.gamingResolution) errs.gamingResolution = 'Please select your target gaming resolution.';
      if (!formData.budgetPreference) errs.budgetPreference = 'Please select a budget tier preference.';
    } else if (step === 2) {
      if (!formData.gpuRequirement) errs.gpuRequirement = 'Please select a graphics card tier.';
      if (!formData.ramCapacity) errs.ramCapacity = 'Please select RAM capacity.';
    } else if (step === 3) {
      if (!formData.cabinet) errs.cabinet = 'Please choose cabinet preference.';
      if (!formData.cooling) errs.cooling = 'Please choose cooling.';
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
            <div className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/50 flex items-center justify-center text-[#cd4811] dark:text-orange-400">
              <Gamepad2 className="size-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Gaming PC Build Quote
              </h2>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Custom high-FPS rigs, ray tracing, low temps &amp; airflow chassis
              </span>
            </div>
          </div>
        </div>

        <Badge variant="surface" size="sm" className="bg-orange-50 dark:bg-orange-950/40 text-[#cd4811] dark:text-orange-400 font-bold text-xs border border-orange-100 dark:border-orange-900/40 self-start sm:self-auto">
          Form Step {currentStep} of 5
        </Badge>
      </div>

      {/* Mobile Step Indicator (< sm) */}
      <div className="block sm:hidden mb-6 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#cd4811] text-white flex items-center justify-center text-[10px] font-bold">
              {currentStep}
            </span>
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {[
                'Resolution & Budget',
                'CPU & GPU Specs',
                'Case, Cooling & PSU',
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
            className="h-full bg-[#cd4811] transition-all duration-300"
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
                  ? 'bg-[#cd4811]'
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
          { num: 1, title: 'Resolution & Budget' },
          { num: 2, title: 'CPU & GPU Specs' },
          { num: 3, title: 'Case, Cooling & PSU' },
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
                ? 'bg-orange-50 dark:bg-orange-950/40 border-[#cd4811] dark:border-orange-500'
                : currentStep > s.num
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
            }`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              {currentStep > s.num ? (
                <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <span className={`text-[10px] font-bold ${currentStep === s.num ? 'text-[#cd4811] dark:text-orange-400' : 'text-slate-500'}`}>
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
        {/* STEP 1: Resolution & Budget */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Target Gaming Resolution &amp; Workload <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: '1080p Esports & High FPS', label: '1080p Competitive Esports', desc: 'Valorant, CS2, Apex, Fortnite at 144Hz–240Hz+ high frames' },
                  { id: '1440p (2K) Ultra / High Refresh Gaming', label: '1440p (2K) Ultra Gaming', desc: 'Cyberpunk, Black Myth Wukong, GTA V at ultra settings with DLSS / FSR' },
                  { id: '4K AAA Ultra Gaming', label: '4K AAA Ultra Gaming Rig', desc: 'Maximum fidelity ray tracing, 4K high refresh rate HDR displays' },
                  { id: 'Streaming & Content Creation + Gaming', label: 'Gaming + Live Streaming', desc: 'Simultaneous Twitch/YouTube stream encoding with zero frame drops' },
                  { id: 'VR / Sim Racing Simulator', label: 'VR & Sim Racing Simulator', desc: 'Tri-monitor setups, Meta Quest / Valve Index simulation rigs' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateField('gamingResolution', item.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      formData.gamingResolution === item.id
                        ? 'bg-orange-50 dark:bg-orange-950/50 border-[#cd4811] dark:border-orange-400 ring-2 ring-orange-500/20'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{item.label}</span>
                      {formData.gamingResolution === item.id && <Check className="size-3.5 text-[#cd4811] dark:text-orange-400" />}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.desc}</p>
                  </button>
                ))}
              </div>
              {errors.gamingResolution && <p className="text-xs text-red-500 mt-1.5">{errors.gamingResolution}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Budget Tier Preference <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { id: 'Esports Value Gaming Tier', title: 'Esports Value Tier', desc: 'Budget-friendly 1080p competitive rig' },
                  { id: 'High-FPS Performance Gaming Tier', title: 'Performance Gaming Tier', desc: 'Most popular: 1440p high-refresh RTX 4060 / 4070 series' },
                  { id: 'Enthusiast AAA Gaming Tier', title: 'Enthusiast AAA Tier', desc: 'Heavy ray tracing, 32GB RAM, liquid cooler' },
                  { id: 'Flagship Elite Gaming Tier', title: 'Flagship Elite Tier', desc: 'Top-tier RTX 4080 / 4090, 7800X3D, custom dual-chamber' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => updateField('budgetPreference', tier.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      formData.budgetPreference === tier.id
                        ? 'bg-orange-50 dark:bg-orange-950/50 border-[#cd4811] dark:border-orange-400 ring-2 ring-orange-500/20'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100 block mb-1">{tier.title}</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{tier.desc}</p>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 italic">
                * Note: Your budget tier preference helps our PC builders select the highest FPS component combination. Official itemized quotation will be provided.
              </p>
              {errors.budgetPreference && <p className="text-xs text-red-500 mt-1.5">{errors.budgetPreference}</p>}
            </div>
          </div>
        )}

        {/* STEP 2: CPU & GPU Specs */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Processor Preference
                </label>
                <select
                  value={formData.cpuBrand}
                  onChange={(e) => updateField('cpuBrand', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                >
                  <option value="Intel Core i5 / AMD Ryzen 5">Intel Core i5 / AMD Ryzen 5 (Balanced Gaming)</option>
                  <option value="AMD Ryzen 7 7800X3D (Best Gaming CPU)">AMD Ryzen 7 7800X3D (Ultimate Gaming Cache)</option>
                  <option value="Intel Core i7 14700K">Intel Core i7 14700K (Gaming + Multitasking)</option>
                  <option value="Intel Core i9 / Ryzen 9">Intel Core i9 / AMD Ryzen 9 (Elite Tier)</option>
                  <option value="Recommend best CPU for selected GPU">Recommend best CPU for selected GPU</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Preferred CPU Model (Optional)
                </label>
                <input
                  type="text"
                  value={formData.cpuModel}
                  onChange={(e) => updateField('cpuModel', e.target.value)}
                  placeholder="e.g. Ryzen 7 7800X3D / i5 14600KF"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Graphics Card Tier <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'Mid-range gaming graphics card (RTX 4060 / RX 7600)', label: 'Mid-Range (RTX 4060 / RX 7600)', desc: 'Flawless 1080p high FPS & entry 1440p gaming' },
                  { id: 'High-performance graphics card (RTX 4070 / Super)', label: 'High-Performance (RTX 4070 / Super / Ti)', desc: '1440p ultra ray tracing & 100+ FPS in modern titles' },
                  { id: 'Flagship graphics card (RTX 4080 / 4090)', label: 'Flagship (RTX 4080 / 4090 24GB)', desc: 'Ultimate 4K native ray tracing & VR performance' },
                  { id: 'Recommend for my target resolution', label: 'Recommend for my target resolution', desc: 'Let IT Kingdom hardware engineers advise best value GPU' },
                ].map((gpu) => (
                  <button
                    key={gpu.id}
                    type="button"
                    onClick={() => updateField('gpuRequirement', gpu.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      formData.gpuRequirement === gpu.id
                        ? 'bg-orange-50 dark:bg-orange-950/50 border-[#cd4811] dark:border-orange-400 ring-2 ring-orange-500/20'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100 block mb-1">{gpu.label}</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{gpu.desc}</p>
                  </button>
                ))}
              </div>
              {errors.gpuRequirement && <p className="text-xs text-red-500 mt-1.5">{errors.gpuRequirement}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  RAM Capacity <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['16GB DDR5', '32GB DDR5', '64GB DDR5'].map((ram) => (
                    <button
                      key={ram}
                      type="button"
                      onClick={() => updateField('ramCapacity', ram)}
                      className={`p-2.5 rounded-xl border text-xs text-center transition-all cursor-pointer ${
                        formData.ramCapacity === ram
                          ? 'bg-orange-50 dark:bg-orange-950/50 border-[#cd4811] dark:border-orange-400 font-bold text-slate-900 dark:text-slate-100'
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
                  Primary Storage (Fast Gen4 NVMe) <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.primaryStorage}
                  onChange={(e) => updateField('primaryStorage', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                >
                  <option value="512GB NVMe SSD">512GB Gen4 NVMe (OS + 2-3 Games)</option>
                  <option value="1TB NVMe SSD">1TB Gen4 NVMe SSD (Recommended Gaming Size)</option>
                  <option value="2TB NVMe SSD">2TB Gen4 NVMe SSD (Large Game Library)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Case, Cooling & PSU */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Chassis / Cabinet Style
                </label>
                <select
                  value={formData.cabinet}
                  onChange={(e) => updateField('cabinet', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                >
                  <option value="Airflow cabinet with ARGB fans">High-Airflow Mesh Front with ARGB Fans (Cool & Quiet)</option>
                  <option value="Dual-chamber panoramic glass chassis">Dual-Chamber Panoramic Tempered Glass (Showcase Rig)</option>
                  <option value="Compact Mini-ITX chassis">Compact Mini-ITX Small Form Factor Chassis</option>
                  <option value="Stealth non-RGB chassis">Stealth Matte Black (No RGB)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  CPU Cooling Solution
                </label>
                <select
                  value={formData.cooling}
                  onChange={(e) => updateField('cooling', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                >
                  <option value="Air cooler (Dual Tower)">Dual-Tower High Performance Air Cooler (DeepCool/Noctua)</option>
                  <option value="240mm AIO Liquid Cooler">240mm AIO Liquid Cooler with ARGB</option>
                  <option value="360mm AIO Liquid Cooler">360mm Triple-Fan AIO Liquid Cooler (Heavy Gaming/i7/i9)</option>
                  <option value="Stock / included air cooler">Stock Cooler (Budget builds)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Power Supply (PSU) Preference
                </label>
                <select
                  value={formData.psu}
                  onChange={(e) => updateField('psu', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                >
                  <option value="650W - 750W 80+ Gold certified">650W - 750W 80+ Gold (RTX 4060/4070)</option>
                  <option value="850W 80+ Gold Modular (RTX 4070Ti/4080)">850W 80+ Gold Fully Modular (RTX 4070Ti/4080)</option>
                  <option value="1000W+ 80+ Platinum ATX 3.0 (RTX 4090)">1000W+ 80+ Platinum ATX 3.0 (RTX 4090)</option>
                  <option value="Recommend based on components">Recommend safe PSU based on total TDP</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  High-Refresh Gaming Monitor
                </label>
                <select
                  value={formData.monitor}
                  onChange={(e) => updateField('monitor', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                >
                  <option value="Not required">Not required (Tower only)</option>
                  <option value="24-inch 165Hz IPS gaming monitor">24-inch 165Hz–180Hz Full HD IPS Gaming Monitor</option>
                  <option value="27-inch 180Hz 1440p (2K) IPS Gaming Monitor">27-inch 180Hz 1440p (2K) Fast IPS Gaming Monitor</option>
                  <option value="32-inch Curved 240Hz Gaming Monitor">32-inch Curved 240Hz High Refresh Monitor</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Gaming Peripherals
              </label>
              <select
                value={formData.peripherals}
                onChange={(e) => updateField('peripherals', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              >
                <option value="Not required">Not required (Have my own keyboard &amp; mouse)</option>
                <option value="Mechanical keyboard + gaming mouse">RGB Mechanical Keyboard + High-DPI Gaming Mouse</option>
                <option value="Wireless gaming combo + headset">Wireless Low-Latency Gaming Combo + 7.1 Headset</option>
              </select>
            </div>
          </div>
        )}

        {/* STEP 4: Customer Contact Details */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Customer / Gamer Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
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
                    className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-mono"
                  />
                </div>
                {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Email Address (For Quotation PDF) <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Area / Locality in Bengaluru
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="e.g. Malleshwaram, HSR Layout, Koramangala"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Preferred Games or Custom Aesthetic Notes
              </label>
              <textarea
                rows={3}
                value={formData.additionalNotes}
                onChange={(e) => updateField('additionalNotes', e.target.value)}
                placeholder="e.g. Primarily playing Cyberpunk 2077 & Valorant. Prefer all-white build with vertical GPU mount."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
          </div>
        )}

        {/* STEP 5: Review & Send */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-orange-50/60 dark:bg-orange-950/30 border border-orange-200/60 dark:border-orange-900/40">
              <h3 className="font-bold text-sm text-[#cd4811] dark:text-orange-400 mb-3 flex items-center gap-2">
                <CheckCircle2 className="size-4" />
                <span>Review Your Custom Gaming Rig Specification</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div><span className="text-slate-500">Target:</span> <strong>{formData.gamingResolution}</strong></div>
                <div><span className="text-slate-500">Tier:</span> <strong>{formData.budgetPreference}</strong></div>
                <div><span className="text-slate-500">CPU:</span> <strong>{formData.cpuBrand} {formData.cpuModel && `(${formData.cpuModel})`}</strong></div>
                <div><span className="text-slate-500">GPU:</span> <strong>{formData.gpuRequirement}</strong></div>
                <div><span className="text-slate-500">RAM:</span> <strong>{formData.ramCapacity}</strong></div>
                <div><span className="text-slate-500">Storage:</span> <strong>{formData.primaryStorage}</strong></div>
                <div><span className="text-slate-500">Case &amp; Cooling:</span> <strong>{formData.cabinet} + {formData.cooling}</strong></div>
                <div><span className="text-slate-500">PSU:</span> <strong>{formData.psu}</strong></div>
                <div><span className="text-slate-500">Customer:</span> <strong>{formData.name} ({formData.phone})</strong></div>
                <div><span className="text-slate-500">Email:</span> <strong>{formData.email}</strong></div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5">
              <ShieldCheck className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <div>
                <p className="font-bold">Bench-Tested Components &amp; Clean Cable Management</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                  Every gaming PC assembled by IT Kingdom undergoes 24-hour Cinebench and 3DMark stress tests before dispatch. Full component warranty and official 18% GST invoice included.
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
              className="w-full sm:w-auto bg-[#cd4811] hover:bg-[#b03d0e] text-white rounded-xl text-xs font-bold px-6 py-2.5 cursor-pointer shadow-md justify-center"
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
                  <span>Submitting Gaming Rig...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>Submit Gaming PC Build Quote</span>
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
