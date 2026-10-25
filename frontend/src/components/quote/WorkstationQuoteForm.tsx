import React, { useState } from 'react';
import {
  Cpu,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HardDrive,
  Monitor,
  Sparkles,
  ShieldCheck,
  Building2,
  AlertCircle,
  Check,
  Layers,
  Wrench,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { isValidIndianMobile, sanitizeIndianPhone } from '../../services/sheetService';

export interface WorkstationFormData {
  primaryWorkload: string;
  budgetPreference: string;
  configPref: string;
  cpuBrand: string;
  cpuModel: string;
  ramCapacity: string;
  primaryStorage: string;
  secondaryStorage: string;
  gpuRequirement: string;
  gpuModel: string;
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
  company: string;
  location: string;
  gst: string;
  additionalNotes: string;
}

interface WorkstationQuoteFormProps {
  initialData?: Partial<WorkstationFormData>;
  onDataChange?: (data: WorkstationFormData) => void;
  onSubmit: (data: WorkstationFormData) => Promise<void>;
  onBack: () => void;
  isSubmitting: boolean;
  errorMessage?: string;
}

export const WorkstationQuoteForm: React.FC<WorkstationQuoteFormProps> = ({
  initialData,
  onDataChange,
  onSubmit,
  onBack,
  isSubmitting,
  errorMessage,
}) => {
  const [formData, setFormData] = useState<WorkstationFormData>({
    primaryWorkload: initialData?.primaryWorkload || 'CAD & 3D Engineering (AutoCAD, Revit, SolidWorks)',
    budgetPreference: initialData?.budgetPreference || 'Production Pro Workstation Tier',
    configPref: initialData?.configPref || 'Recommend a workstation optimized for my software suite',
    cpuBrand: initialData?.cpuBrand || 'Intel Core i7 / i9 / Xeon',
    cpuModel: initialData?.cpuModel || '',
    ramCapacity: initialData?.ramCapacity || '64GB High-Speed RAM',
    primaryStorage: initialData?.primaryStorage || '1TB Ultra-Fast Gen4 NVMe SSD',
    secondaryStorage: initialData?.secondaryStorage || '2TB HDD (Project Archive)',
    gpuRequirement: initialData?.gpuRequirement || 'GeForce RTX Studio / NVIDIA RTX Workstation GPU',
    gpuModel: initialData?.gpuModel || '',
    cooling: initialData?.cooling || 'Dual-Tower High Performance Cooler / 360mm Liquid',
    psu: initialData?.psu || '850W 80+ Gold certified',
    monitor: initialData?.monitor || '27-inch 4K Color-Accurate 100% sRGB Studio Monitor',
    peripherals: initialData?.peripherals || 'Workstation keyboard + precision optical mouse',
    quantity: initialData?.quantity || 1,
    warranty: initialData?.warranty || '3 Years Professional On-Site SLA',
    delivery: initialData?.delivery || 'Safe delivery & testing in Bengaluru',
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    company: initialData?.company || '',
    location: initialData?.location || 'Bengaluru',
    gst: initialData?.gst || '',
    additionalNotes: initialData?.additionalNotes || '',
  });

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (key: keyof WorkstationFormData, value: any) => {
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
      if (!formData.primaryWorkload) errs.primaryWorkload = 'Please select your primary workload / software.';
      if (!formData.budgetPreference) errs.budgetPreference = 'Please select a budget preference.';
    } else if (step === 2) {
      if (!formData.ramCapacity) errs.ramCapacity = 'Please select RAM capacity.';
      if (!formData.gpuRequirement) errs.gpuRequirement = 'Please select GPU requirements.';
    } else if (step === 3) {
      if (!formData.cooling) errs.cooling = 'Please select cooling solution.';
      if (!formData.psu) errs.psu = 'Please select PSU requirement.';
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
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/50 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Cpu className="size-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Design &amp; Workstations Quote
              </h2>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Engineered for 4K video, CAD, 3D rendering, animation &amp; simulation
              </span>
            </div>
          </div>
        </div>

        <Badge variant="surface" size="sm" className="bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold text-xs border border-purple-100 dark:border-purple-900/40 self-start sm:self-auto">
          Form Step {currentStep} of 5
        </Badge>
      </div>

      {/* Mobile Step Indicator (< sm) */}
      <div className="block sm:hidden mb-6 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px] font-bold">
              {currentStep}
            </span>
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {[
                'Workload & Budget',
                'CPU, RAM & GPU',
                'Storage & Cooling',
                'Studio Details',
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
            className="h-full bg-purple-600 transition-all duration-300"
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
                  ? 'bg-purple-600'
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
          { num: 1, title: 'Workload & Budget' },
          { num: 2, title: 'CPU, RAM & GPU' },
          { num: 3, title: 'Storage & Cooling' },
          { num: 4, title: 'Studio Details' },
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
                ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-600 dark:border-purple-500'
                : currentStep > s.num
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
            }`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              {currentStep > s.num ? (
                <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <span className={`text-[10px] font-bold ${currentStep === s.num ? 'text-purple-600 dark:text-purple-400' : 'text-slate-500'}`}>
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
        {/* STEP 1: Workload & Budget */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Primary Software / Workload <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'Video Editing (Premiere, DaVinci Resolve)', label: '4K/8K Video Editing & Color Grading', desc: 'Adobe Premiere Pro, DaVinci Resolve Studio, After Effects' },
                  { id: '3D Animation & VFX (Blender, Maya, Unreal)', label: '3D Animation, VFX & Game Engine', desc: 'Blender, Cinema 4D, Autodesk Maya, Unreal Engine 5' },
                  { id: 'CAD & 3D Engineering (AutoCAD, Revit, SolidWorks)', label: 'CAD, BIM & Mechanical Engineering', desc: 'AutoCAD, Revit, SolidWorks, CATIA, Ansys simulation' },
                  { id: 'Software Dev & Virtualization (Docker, Linux)', label: 'Development, DevOps & Virtualization', desc: 'Docker, Kubernetes, WSL2, Linux multi-OS VMs, compilation' },
                  { id: 'AI / Machine Learning & Data Science', label: 'AI, Machine Learning & Local LLMs', desc: 'PyTorch, TensorFlow, CUDA model training & inference' },
                  { id: 'Graphic Design & Print Production', label: 'Graphic Design, Illustration & Prepress', desc: 'Photoshop, Illustrator, InDesign, CorelDRAW large files' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateField('primaryWorkload', item.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      formData.primaryWorkload === item.id
                        ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-600 dark:border-purple-400 ring-2 ring-purple-500/20'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{item.label}</span>
                      {formData.primaryWorkload === item.id && <Check className="size-3.5 text-purple-600 dark:text-purple-400" />}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.desc}</p>
                  </button>
                ))}
              </div>
              {errors.primaryWorkload && <p className="text-xs text-red-500 mt-1.5">{errors.primaryWorkload}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Budget Tier Preference <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { id: 'Studio Starter Tier', title: 'Studio Starter Tier', desc: 'Entry professional rig for 1080p/2K video & CAD design' },
                  { id: 'Production Pro Workstation Tier', title: 'Production Pro Tier', desc: 'Most popular: 64GB RAM, RTX Studio, Gen4 NVMe' },
                  { id: 'Heavy 3D Render & Simulation Tier', title: 'Heavy Render / VFX Tier', desc: 'Multi-core CPU, 128GB RAM, liquid cooling, 24/7 reliability' },
                  { id: 'Enterprise Studio Tier', title: 'Enterprise Studio Tier', desc: 'Dual-GPU / Threadripper / Quadro workstation class' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => updateField('budgetPreference', tier.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      formData.budgetPreference === tier.id
                        ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-600 dark:border-purple-400 ring-2 ring-purple-500/20'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100 block mb-1">{tier.title}</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{tier.desc}</p>
                  </button>
                ))}
              </div>
              {errors.budgetPreference && <p className="text-xs text-red-500 mt-1.5">{errors.budgetPreference}</p>}
            </div>
          </div>
        )}

        {/* STEP 2: CPU, RAM & GPU */}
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="Intel Core i7 / i9 / Xeon">Intel Core i7 / i9 / Xeon (High Single & Multi-Core)</option>
                  <option value="AMD Ryzen 9 / Threadripper">AMD Ryzen 9 / Threadripper (High Multi-Core Render)</option>
                  <option value="Recommend optimal CPU for my specific software">Recommend optimal CPU for my specific software</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Specific CPU Model (Optional)
                </label>
                <input
                  type="text"
                  value={formData.cpuModel}
                  onChange={(e) => updateField('cpuModel', e.target.value)}
                  placeholder="e.g. Core i9 14900K / Ryzen 9 7950X / Threadripper"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  RAM Capacity <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['32GB RAM', '64GB High-Speed RAM', '128GB+ RAM'].map((ram) => (
                    <button
                      key={ram}
                      type="button"
                      onClick={() => updateField('ramCapacity', ram)}
                      className={`p-2.5 rounded-xl border text-xs text-center transition-all cursor-pointer ${
                        formData.ramCapacity === ram
                          ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-600 dark:border-purple-400 font-bold text-slate-900 dark:text-slate-100'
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
                  Workstation GPU Preference <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.gpuRequirement}
                  onChange={(e) => updateField('gpuRequirement', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="GeForce RTX Studio (RTX 4070 / 4080)">NVIDIA GeForce RTX Studio (RTX 4070 / 4080)</option>
                  <option value="NVIDIA RTX / Quadro Ada Workstation GPU">NVIDIA RTX / Quadro Ada Professional ISV-Certified GPU</option>
                  <option value="Dual GPU Multi-Rendering Rig">Dual GPU Multi-Rendering Rig (CUDA Acceleration)</option>
                  <option value="Recommend based on my CAD/VFX workload">Recommend based on my CAD / VFX workload</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Storage & Cooling */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Primary Scratch / OS NVMe SSD
                </label>
                <select
                  value={formData.primaryStorage}
                  onChange={(e) => updateField('primaryStorage', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="1TB Ultra-Fast Gen4 NVMe SSD">1TB PCIe Gen4 NVMe (7,000+ MB/s)</option>
                  <option value="2TB Ultra-Fast Gen4 NVMe SSD">2TB PCIe Gen4 NVMe (Large 4K Cache)</option>
                  <option value="4TB PCIe Gen4 NVMe SSD">4TB PCIe Gen4/Gen5 High-End Scratch Drive</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Secondary Project Archive Storage
                </label>
                <select
                  value={formData.secondaryStorage}
                  onChange={(e) => updateField('secondaryStorage', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="None">None (Fast NVMe only)</option>
                  <option value="2TB HDD (Project Archive)">2TB Enterprise HDD (Local Archive)</option>
                  <option value="4TB Enterprise HDD">4TB Enterprise HDD</option>
                  <option value="RAID Mirrored Storage">Dual HDD RAID 1 Mirrored Safe Array</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Cooling &amp; 24/7 Stability
                </label>
                <select
                  value={formData.cooling}
                  onChange={(e) => updateField('cooling', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="Dual-Tower High Performance Cooler / 360mm Liquid">Dual-Tower High Performance Air Cooler / 360mm Liquid</option>
                  <option value="360mm Extreme Performance AIO Liquid Cooler">360mm Extreme Performance AIO Liquid Cooler</option>
                  <option value="Custom High-Airflow Silent Workstation Chassis">Custom High-Airflow Silent Workstation Chassis</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Power Supply (PSU)
                </label>
                <select
                  value={formData.psu}
                  onChange={(e) => updateField('psu', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="850W 80+ Gold certified">850W 80+ Gold Certified Modular</option>
                  <option value="1000W 80+ Platinum ATX 3.0">1000W 80+ Platinum ATX 3.0 (Heavy GPU Duty)</option>
                  <option value="1200W+ 80+ Platinum for Multi-GPU">1200W+ 80+ Platinum for Multi-GPU / Simulation</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Studio / Color-Accurate Monitor
                </label>
                <select
                  value={formData.monitor}
                  onChange={(e) => updateField('monitor', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="Not required">Not required (Tower only)</option>
                  <option value="27-inch 4K Color-Accurate 100% sRGB Studio Monitor">27-inch 4K Color-Accurate 100% sRGB IPS Monitor</option>
                  <option value="32-inch 4K HDR Color-Calibrated Monitor">32-inch 4K HDR Color-Calibrated Display (DCI-P3 98%)</option>
                  <option value="Dual 27-inch 4K Studio Setup">Dual 27-inch 4K Studio Display Setup</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Quantity &amp; Warranty
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={formData.quantity}
                    onChange={(e) => updateField('quantity', Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 font-mono font-bold"
                  />
                  <select
                    value={formData.warranty}
                    onChange={(e) => updateField('warranty', e.target.value)}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] text-slate-900 dark:text-slate-100"
                  >
                    <option value="3 Years Professional On-Site SLA">3 Years On-Site SLA</option>
                    <option value="1 Year Standard Warranty">1 Year Standard</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Customer / Studio Contact Details */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Contact Person / Creator Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Direct Mobile / WhatsApp <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-mono font-bold">+91</span>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-mono"
                  />
                </div>
                {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Studio / Company Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@studio.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Studio / Studio Firm Name
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => updateField('company', e.target.value)}
                  placeholder="e.g. Pixel Forge Studios / Architecture Firm"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Studio Location in Bengaluru
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="e.g. Indiranagar, Koramangala, Whitefield"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  GSTIN for 18% Input Tax Credit
                </label>
                <input
                  type="text"
                  value={formData.gst}
                  onChange={(e) => updateField('gst', e.target.value)}
                  placeholder="29AAAAA0000A1Z5"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-mono uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Special Workstation Notes (e.g. 10GbE NAS networking, Thunderbolt 4, Sound Card)
              </label>
              <textarea
                rows={3}
                value={formData.additionalNotes}
                onChange={(e) => updateField('additionalNotes', e.target.value)}
                placeholder="Specific plug-ins, render engines, color calibration requirements, or external NAS connectivity..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>
        )}

        {/* STEP 5: Review & Send */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200/60 dark:border-purple-900/40">
              <h3 className="font-bold text-sm text-purple-700 dark:text-purple-300 mb-3 flex items-center gap-2">
                <CheckCircle2 className="size-4" />
                <span>Review Your Workstation Specification Request</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div><span className="text-slate-500">Workload:</span> <strong>{formData.primaryWorkload}</strong></div>
                <div><span className="text-slate-500">Budget Tier:</span> <strong>{formData.budgetPreference}</strong></div>
                <div><span className="text-slate-500">CPU:</span> <strong>{formData.cpuBrand} {formData.cpuModel && `(${formData.cpuModel})`}</strong></div>
                <div><span className="text-slate-500">RAM:</span> <strong>{formData.ramCapacity}</strong></div>
                <div><span className="text-slate-500">GPU:</span> <strong>{formData.gpuRequirement}</strong></div>
                <div><span className="text-slate-500">Primary NVMe:</span> <strong>{formData.primaryStorage}</strong></div>
                <div><span className="text-slate-500">Secondary Storage:</span> <strong>{formData.secondaryStorage}</strong></div>
                <div><span className="text-slate-500">Monitor:</span> <strong>{formData.monitor}</strong></div>
                <div><span className="text-slate-500">Quantity:</span> <strong>{formData.quantity} Unit(s)</strong></div>
                <div><span className="text-slate-500">Contact:</span> <strong>{formData.name} ({formData.phone})</strong></div>
                <div><span className="text-slate-500">Email:</span> <strong>{formData.email}</strong></div>
                {formData.company && <div><span className="text-slate-500">Studio:</span> <strong>{formData.company}</strong></div>}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5">
              <ShieldCheck className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <div>
                <p className="font-bold">ISV Certification &amp; Comprehensive Hardware Testing</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                  Our professional workstations are certified for stability in Premiere, AutoCAD, SolidWorks, and Blender. Includes full 18% GST Input Credit Tax Invoicing.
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
              className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold px-6 py-2.5 cursor-pointer shadow-md justify-center"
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
                  <span>Submitting Workstation Request...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>Submit Workstation Quote Request</span>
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
