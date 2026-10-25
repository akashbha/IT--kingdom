import React, { useState } from 'react';
import {
  Building2,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Monitor,
  Calendar,
  Truck,
  ShieldCheck,
  AlertCircle,
  Check,
  Layers,
  Wrench,
  Users,
  FileText,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { isValidIndianMobile, sanitizeIndianPhone } from '../../services/sheetService';

export interface CorporateBulkFormData {
  companyName: string;
  contactPerson: string;
  designation: string;
  email: string;
  phone: string;
  location: string;
  quantityTier: string;
  exactQuantity: number;
  budgetPreference: string;
  configurationRequirement: string;
  monitorRequirement: string;
  peripheralsRequirement: string;
  deploymentRequirement: string;
  warrantyExpectation: string;
  requiredDate: string;
  gst: string;
  additionalNotes: string;
}

interface CorporateBulkQuoteFormProps {
  initialData?: Partial<CorporateBulkFormData>;
  onDataChange?: (data: CorporateBulkFormData) => void;
  onSubmit: (data: CorporateBulkFormData) => Promise<void>;
  onBack: () => void;
  isSubmitting: boolean;
  errorMessage?: string;
}

export const CorporateBulkQuoteForm: React.FC<CorporateBulkQuoteFormProps> = ({
  initialData,
  onDataChange,
  onSubmit,
  onBack,
  isSubmitting,
  errorMessage,
}) => {
  const [formData, setFormData] = useState<CorporateBulkFormData>({
    companyName: initialData?.companyName || '',
    contactPerson: initialData?.contactPerson || '',
    designation: initialData?.designation || 'IT Manager / Procurement Lead',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    location: initialData?.location || 'Bengaluru',
    quantityTier: initialData?.quantityTier || '10 to 25 Desktops',
    exactQuantity: initialData?.exactQuantity || 15,
    budgetPreference: initialData?.budgetPreference || 'Standard Business Fleet Tier',
    configurationRequirement: initialData?.configurationRequirement || 'Standard Office Productivity Rigs (Intel Core i5 / 16GB / 512GB SSD)',
    monitorRequirement: initialData?.monitorRequirement || 'Bundled 24-inch Full HD IPS Monitors',
    peripheralsRequirement: initialData?.peripheralsRequirement || 'Bundled USB Keyboard + Optical Mouse Combos',
    deploymentRequirement: initialData?.deploymentRequirement || 'Full On-Site Deployment (Unboxing, Cabling, Network Setup & OS Verification)',
    warrantyExpectation: initialData?.warrantyExpectation || '3 Years Comprehensive On-Site Corporate SLA',
    requiredDate: initialData?.requiredDate || 'Within 2 to 3 Weeks',
    gst: initialData?.gst || '',
    additionalNotes: initialData?.additionalNotes || '',
  });

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (key: keyof CorporateBulkFormData, value: any) => {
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
      if (!formData.companyName.trim()) errs.companyName = 'Company / Institution name is required.';
      if (!formData.contactPerson.trim() || formData.contactPerson.trim().length < 2) {
        errs.contactPerson = 'Contact person name is required.';
      }
      const cleanPhone = sanitizeIndianPhone(formData.phone);
      if (!isValidIndianMobile(cleanPhone)) {
        errs.phone = 'Valid 10-digit mobile number is required.';
      }
      if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        errs.email = 'Official business email is required.';
      }
    } else if (step === 2) {
      if (!formData.configurationRequirement) errs.configurationRequirement = 'Please select configuration preference.';
      if (!formData.budgetPreference) errs.budgetPreference = 'Please select a fleet budget preference.';
    } else if (step === 3) {
      if (!formData.deploymentRequirement) errs.deploymentRequirement = 'Please select deployment requirements.';
      if (!formData.warrantyExpectation) errs.warrantyExpectation = 'Please select warranty expectations.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(4, prev + 1));
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setCurrentStep(1);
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
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Building2 className="size-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Bulk Corporate &amp; Institutional Orders
              </h2>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Turnkey fleets, on-site deployment, wholesale components &amp; 18% GST Invoicing
              </span>
            </div>
          </div>
        </div>

        <Badge variant="surface" size="sm" className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-100 dark:border-emerald-900/40 self-start sm:self-auto">
          Form Step {currentStep} of 4
        </Badge>
      </div>

      {/* Mobile Step Indicator (< sm) */}
      <div className="block sm:hidden mb-6 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">
              {currentStep}
            </span>
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {[
                'Company Details',
                'Fleet Quantity & Specs',
                'Deployment & SLA',
                'Review & Submit Tender',
              ][currentStep - 1]}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 font-mono">
            {currentStep}/4
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-2">
          <div
            className="h-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${(currentStep / 4) * 100}%` }}
          />
        </div>
        <div className="flex justify-between gap-1">
          {[1, 2, 3, 4].map((num) => (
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
                  ? 'bg-emerald-600'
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
      <div className="hidden sm:grid sm:grid-cols-4 gap-2 mb-8">
        {[
          { num: 1, title: 'Company Details' },
          { num: 2, title: 'Fleet Quantity & Specs' },
          { num: 3, title: 'Deployment & SLA' },
          { num: 4, title: 'Review & Submit Tender' },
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
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 dark:border-emerald-500'
                : currentStep > s.num
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
            }`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              {currentStep > s.num ? (
                <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <span className={`text-[10px] font-bold ${currentStep === s.num ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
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
        {/* STEP 1: Company Details */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Company / Organization Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => updateField('companyName', e.target.value)}
                  placeholder="e.g. Infosys / TechVentures Pvt Ltd / College Lab"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {errors.companyName && <p className="text-xs text-red-500 mt-1">{errors.companyName}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Contact Person &amp; Role <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.contactPerson}
                  onChange={(e) => updateField('contactPerson', e.target.value)}
                  placeholder="e.g. Ramesh Kumar (IT Infrastructure Manager)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {errors.contactPerson && <p className="text-xs text-red-500 mt-1">{errors.contactPerson}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Official Corporate Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="procurement@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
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
                    className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-mono"
                  />
                </div>
                {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Office / Campus Location in Bengaluru
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="e.g. Manyata Tech Park, Electronic City Phase 1, Whitefield"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-mono uppercase"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Fleet Quantity & Specs */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Fleet Quantity Tier <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.quantityTier}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateField('quantityTier', val);
                    if (val.includes('5 to 10')) updateField('exactQuantity', 8);
                    else if (val.includes('10 to 25')) updateField('exactQuantity', 20);
                    else if (val.includes('25 to 50')) updateField('exactQuantity', 35);
                    else if (val.includes('50 to 100')) updateField('exactQuantity', 60);
                    else if (val.includes('100+')) updateField('exactQuantity', 120);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="5 to 10 Desktops">5 to 10 Desktops (Small Office / Branch)</option>
                  <option value="10 to 25 Desktops">10 to 25 Desktops (Mid-size Department / Floor)</option>
                  <option value="25 to 50 Desktops">25 to 50 Desktops (Training Lab / Call Center)</option>
                  <option value="50 to 100 Desktops">50 to 100 Desktops (Enterprise Expansion)</option>
                  <option value="100+ Desktops Fleet">100+ Desktops (Campus Procurement Tender)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Estimated Exact Units
                </label>
                <input
                  type="number"
                  min="5"
                  max="1000"
                  value={formData.exactQuantity}
                  onChange={(e) => updateField('exactQuantity', Math.max(5, parseInt(e.target.value) || 5))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Required Fleet Configuration Profile <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'Standard Office Productivity Rigs (Intel Core i5 / 16GB / 512GB SSD)', label: 'Standard Office Fleet (i5 / 16GB / NVMe)', desc: 'Optimized for MS Office, ERP, email, CRM & video conferencing' },
                  { id: 'Software Developer Workstations (Intel Core i7 / 32GB / 1TB SSD)', label: 'Developer Workstations (i7 / 32GB / 1TB)', desc: 'High CPU compile speed, Docker containerization & multi-monitor' },
                  { id: 'Mixed Fleet (Office + High-Performance Rigs)', label: 'Mixed Fleet (Standard + Workstations)', desc: 'Custom combination for admin staff plus engineering / design teams' },
                  { id: 'Custom Tender Specification (Matching Corporate RFP)', label: 'Custom Corporate RFP / Tender Specification', desc: 'Exact hardware specs defined by corporate IT head' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateField('configurationRequirement', item.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      formData.configurationRequirement === item.id
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 dark:border-emerald-400 ring-2 ring-emerald-500/20'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100 block mb-1">{item.label}</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Budget Tier Preference per Desktop <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'Economy Enterprise Tier', title: 'Economy Fleet Tier', desc: 'Cost-optimized for large labs, training centers & call centers' },
                  { id: 'Standard Business Fleet Tier', title: 'Standard Corporate Tier', desc: 'Balanced long-duty cycle with 3-year warranty' },
                  { id: 'High-Performance Workstation Fleet Tier', title: 'Power Fleet Tier', desc: 'Enterprise high-performance developer / analyst stations' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => updateField('budgetPreference', tier.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      formData.budgetPreference === tier.id
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 dark:border-emerald-400 ring-2 ring-emerald-500/20'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100 block mb-1">{tier.title}</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{tier.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Monitor Bundling Requirement
                </label>
                <select
                  value={formData.monitorRequirement}
                  onChange={(e) => updateField('monitorRequirement', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="Bundled 24-inch Full HD IPS Monitors">Bundled 24-inch Full HD IPS Monitors (Dell / HP / Acer)</option>
                  <option value="Bundled 21.5-inch Commercial Monitors">Bundled 21.5-inch Commercial Borderless Monitors</option>
                  <option value="Dual-Monitor Bundle per Desk">Dual-Monitor Bundle per Desk (Productivity)</option>
                  <option value="CPUs Only (Have Existing Monitors)">CPUs Only (We have existing screens)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Keyboards, Mice &amp; Peripherals
                </label>
                <select
                  value={formData.peripheralsRequirement}
                  onChange={(e) => updateField('peripheralsRequirement', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="Bundled USB Keyboard + Optical Mouse Combos">Bundled Durable USB Keyboard + Optical Mouse Combos</option>
                  <option value="Wireless Keyboard + Mouse Combos">Wireless Keyboard + Mouse Combos (Clean Desk Policy)</option>
                  <option value="Not Required">Not Required</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Deployment & SLA */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  On-Site Deployment &amp; Setup Requirements <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.deploymentRequirement}
                  onChange={(e) => updateField('deploymentRequirement', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="Full On-Site Deployment (Unboxing, Cabling, Network Setup & OS Verification)">Full On-Site Deployment (Unboxing, Cabling, LAN &amp; OS Testing)</option>
                  <option value="Standard Doorstep Delivery at IT Loading Dock">Standard Delivery to Loading Dock (Internal IT will deploy)</option>
                  <option value="Multi-Location Branch Delivery Across Bengaluru">Multi-Branch Staggered Delivery Across Bengaluru</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Warranty &amp; Support Expectations <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.warrantyExpectation}
                  onChange={(e) => updateField('warrantyExpectation', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="3 Years Comprehensive On-Site Corporate SLA">3 Years Comprehensive On-Site Corporate SLA (Recommended)</option>
                  <option value="1 Year Standard Manufacturer Warranty">1 Year Standard Manufacturer Warranty</option>
                  <option value="Annual Maintenance Contract (AMC) with Priority Standby Units">AMC with Priority Replacement Standby Units</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Target Deployment Timeline
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                {['Immediate (1-3 Days)', 'Within 1 Week', 'Within 2 to 3 Weeks', 'Next Month / Planning Phase'].map((date) => (
                  <button
                    key={date}
                    type="button"
                    onClick={() => updateField('requiredDate', date)}
                    className={`p-2.5 rounded-xl border text-xs text-center transition-all cursor-pointer ${
                      formData.requiredDate === date
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 dark:border-emerald-400 font-bold text-slate-900 dark:text-slate-100'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {date}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Additional RFP / Tender Instructions &amp; Enterprise Requirements
              </label>
              <textarea
                rows={3}
                value={formData.additionalNotes}
                onChange={(e) => updateField('additionalNotes', e.target.value)}
                placeholder="Specific Active Directory domain joining, custom golden master disk image cloning, asset barcode labeling, payment milestone terms, etc."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>
        )}

        {/* STEP 4: Review & Submit Tender */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40">
              <h3 className="font-bold text-sm text-emerald-800 dark:text-emerald-300 mb-3 flex items-center gap-2">
                <CheckCircle2 className="size-4" />
                <span>Review Corporate Quotation &amp; Procurement Summary</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div><span className="text-slate-500">Company:</span> <strong>{formData.companyName}</strong></div>
                <div><span className="text-slate-500">Contact:</span> <strong>{formData.contactPerson} ({formData.designation})</strong></div>
                <div><span className="text-slate-500">Direct Phone:</span> <strong>{formData.phone}</strong></div>
                <div><span className="text-slate-500">Official Email:</span> <strong>{formData.email}</strong></div>
                <div><span className="text-slate-500">Fleet Volume:</span> <strong>{formData.exactQuantity} Desktops ({formData.quantityTier})</strong></div>
                <div><span className="text-slate-500">Fleet Profile:</span> <strong>{formData.configurationRequirement}</strong></div>
                <div><span className="text-slate-500">Monitors:</span> <strong>{formData.monitorRequirement}</strong></div>
                <div><span className="text-slate-500">Deployment:</span> <strong>{formData.deploymentRequirement}</strong></div>
                <div><span className="text-slate-500">SLA Support:</span> <strong>{formData.warrantyExpectation}</strong></div>
                <div><span className="text-slate-500">Timeline:</span> <strong>{formData.requiredDate}</strong></div>
                {formData.gst && <div><span className="text-slate-500">GSTIN:</span> <strong>{formData.gst}</strong></div>}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-300 flex items-start gap-2.5">
              <ShieldCheck className="size-5 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div>
                <p className="font-bold">Enterprise Procurement Guarantee</p>
                <p className="text-[11px] text-blue-700 dark:text-blue-400 mt-0.5">
                  Direct OEM wholesale distribution pricing with official 18% GST Input Credit Tax Invoicing. Dedicated corporate account manager assigned for scheduling, on-site staging, and technician deployment.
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

          {currentStep < 4 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold px-6 py-2.5 cursor-pointer shadow-md justify-center"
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
                  <span>Submitting Corporate Tender...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>Submit Corporate Fleet Quotation Request</span>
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
