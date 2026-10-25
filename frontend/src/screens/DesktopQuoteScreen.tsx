import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { SEO } from '../components/SEO';
import { useSettings } from '../context/SettingsContext';
import {
  submitDesktopQuote,
  getWhatsAppFallbackUrl,
  isSheetConnected,
} from '../services/sheetService';
import type { DesktopQuotePayload, AssembledDesktopCategory } from '../types';
import { DesktopQuotePdfView, QuotePdfData } from '../components/quote/DesktopQuotePdfView';
import { OfficeBusinessQuoteForm, OfficeBusinessFormData } from '../components/quote/OfficeBusinessQuoteForm';
import { GamingQuoteForm, GamingFormData } from '../components/quote/GamingQuoteForm';
import { WorkstationQuoteForm, WorkstationFormData } from '../components/quote/WorkstationQuoteForm';
import { CorporateBulkQuoteForm, CorporateBulkFormData } from '../components/quote/CorporateBulkQuoteForm';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  Cpu,
  Monitor,
  HardDrive,
  Gamepad2,
  Briefcase,
  Building2,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  MessageSquare,
  FileText,
  Printer,
  AlertCircle,
  Check,
  RotateCcw,
} from 'lucide-react';

export const DesktopQuoteScreen: React.FC = () => {
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active Category: null = show 4 cards only, string = show that specific category form only
  const [activeCategory, setActiveCategory] = useState<AssembledDesktopCategory | null>(null);

  // Submission States
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);
  const [submissionError, setSubmissionError] = useState<string>('');
  const [quoteRef, setQuoteRef] = useState<string>('');
  const [submittedQuoteData, setSubmittedQuoteData] = useState<QuotePdfData | null>(null);
  const [showPdfView, setShowPdfView] = useState<boolean>(false);

  // Preserved Form States (Prevents accidental loss of entered info when navigating between cards)
  const [officeFormData, setOfficeFormData] = useState<Partial<OfficeBusinessFormData>>({});
  const [gamingFormData, setGamingFormData] = useState<Partial<GamingFormData>>({});
  const [workstationFormData, setWorkstationFormData] = useState<Partial<WorkstationFormData>>({});
  const [corporateFormData, setCorporateFormData] = useState<Partial<CorporateBulkFormData>>({});

  // Sync active category and prefill model/budget from URL parameters on mount & change
  useEffect(() => {
    const cat = searchParams.get('category')?.toLowerCase();
    const budgetParam = searchParams.get('budget');
    const modelParam = searchParams.get('model');

    if (cat) {
      if (cat.includes('game') || cat === 'gaming-pc') {
        setActiveCategory('gaming-pc');
      } else if (cat.includes('office') || cat.includes('business') || cat === 'office-business') {
        setActiveCategory('office-business');
      } else if (cat.includes('workstation') || cat.includes('design') || cat.includes('cad') || cat === 'design-workstation') {
        setActiveCategory('design-workstation');
      } else if (cat.includes('bulk') || cat.includes('corporate') || cat === 'bulk-corporate') {
        setActiveCategory('bulk-corporate');
      }
    } else if (modelParam || budgetParam) {
      setActiveCategory('gaming-pc');
    } else {
      setActiveCategory(null);
    }

    if (modelParam || budgetParam) {
      const referencedNote = modelParam ? `[Referenced Catalog Model]: ${modelParam}` : '';
      if (referencedNote) {
        setGamingFormData((prev) => ({
          ...prev,
          additionalNotes: prev.additionalNotes ? `${prev.additionalNotes}\n${referencedNote}` : referencedNote,
          ...(budgetParam ? { budgetPreference: budgetParam } : {}),
        }));
        setOfficeFormData((prev) => ({
          ...prev,
          additionalNotes: prev.additionalNotes ? `${prev.additionalNotes}\n${referencedNote}` : referencedNote,
          ...(budgetParam ? { budgetPreference: budgetParam } : {}),
        }));
        setWorkstationFormData((prev) => ({
          ...prev,
          additionalNotes: prev.additionalNotes ? `${prev.additionalNotes}\n${referencedNote}` : referencedNote,
          ...(budgetParam ? { budgetPreference: budgetParam } : {}),
        }));
        setCorporateFormData((prev) => ({
          ...prev,
          additionalNotes: prev.additionalNotes ? `${prev.additionalNotes}\n${referencedNote}` : referencedNote,
          ...(budgetParam ? { budgetPreference: budgetParam } : {}),
        }));
      }
    }
  }, [searchParams]);

  const handleSelectCard = (cat: AssembledDesktopCategory) => {
    setActiveCategory(cat);
    setSubmissionError('');
    setSearchParams({ category: cat });
    const targetEl = document.getElementById('quotation-form-section');
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBackToCategories = () => {
    setActiveCategory(null);
    setSubmissionError('');
    setSearchParams({});
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleResetEverything = () => {
    setActiveCategory(null);
    setSubmissionSuccess(false);
    setSubmissionError('');
    setSubmittedQuoteData(null);
    setQuoteRef('');
    setOfficeFormData({});
    setGamingFormData({});
    setWorkstationFormData({});
    setCorporateFormData({});
    setSearchParams({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Submit Handlers for each form
  const handleOfficeSubmit = async (data: OfficeBusinessFormData) => {
    setSubmissionError('');
    setIsSubmitting(true);

    const payload: DesktopQuotePayload = {
      kind: 'desktop_quote',
      category: 'office-business',
      budget: data.budgetPreference,
      primaryUsage: data.primaryUsage,
      configPref: data.configPref,
      workloadTier: data.budgetPreference,
      cpuBrand: data.cpuBrand,
      cpuModel: data.cpuModel || undefined,
      motherboard: data.motherboard || undefined,
      ramCapacity: data.ramCapacity,
      ramType: data.ramType,
      primaryStorage: data.primaryStorage,
      secondaryStorage: data.secondaryStorage !== 'None' ? data.secondaryStorage : undefined,
      gpuRequirement: 'Integrated graphics',
      psu: 'Standard suitable PSU',
      cabinet: 'Standard office chassis',
      cooling: 'Stock / included cooling',
      monitor: data.monitor,
      peripherals: data.peripherals,
      connectivity: data.connectivity,
      os: data.os,
      quantity: data.quantity,
      warranty: data.warranty,
      delivery: data.delivery,
      additionalNotes: data.additionalNotes || undefined,
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email.trim().toLowerCase(),
      company: data.company.trim() || undefined,
      location: data.location.trim(),
      gst: data.gst.trim() || undefined,
      consent: true,
      website: '',
    };

    try {
      const res = await submitDesktopQuote(payload);
      if (!res.ok) {
        setSubmissionError(res.error || 'Failed to register quotation request. Please try again.');
        setIsSubmitting(false);
        return;
      }

      const ref = res.ref || `PCQ-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-1001`;
      setQuoteRef(ref);

      const quotePdf: QuotePdfData = {
        ref,
        received: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
        status: 'New',
        name: data.name,
        phone: data.phone,
        email: data.email,
        company: data.company,
        location: data.location,
        primaryUsage: data.primaryUsage,
        configPref: data.configPref,
        workloadTier: data.budgetPreference,
        quantity: data.quantity,
        cpu: `${data.cpuBrand}${data.cpuModel ? ` (${data.cpuModel})` : ''}`,
        motherboard: data.motherboard || 'Recommend compatible motherboard',
        ram: `${data.ramCapacity} (${data.ramType})`,
        primaryStorage: data.primaryStorage,
        secondaryStorage: data.secondaryStorage || 'None',
        gpu: 'Integrated graphics',
        psu: 'Standard suitable PSU',
        cabinet: 'Standard office chassis',
        cooling: 'Stock / included cooling',
        monitor: data.monitor,
        peripherals: data.peripherals,
        connectivity: data.connectivity,
        osSoftware: data.os,
        warranty: data.warranty,
        delivery: data.delivery,
        additionalNotes: data.additionalNotes,
        gst: data.gst,
      };

      setSubmittedQuoteData(quotePdf);
      setSubmissionSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Submission failed:', err);
      setSubmissionError('We could not send your request to the backend. Please check your network connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGamingSubmit = async (data: GamingFormData) => {
    setSubmissionError('');
    setIsSubmitting(true);

    const payload: DesktopQuotePayload = {
      kind: 'desktop_quote',
      category: 'gaming-pc',
      budget: data.budgetPreference,
      primaryUsage: data.gamingResolution,
      configPref: data.configPref,
      workloadTier: data.budgetPreference,
      cpuBrand: data.cpuBrand,
      cpuModel: data.cpuModel || undefined,
      ramCapacity: data.ramCapacity,
      ramType: data.ramType,
      primaryStorage: data.primaryStorage,
      secondaryStorage: data.secondaryStorage !== 'None' ? data.secondaryStorage : undefined,
      gpuRequirement: data.gpuRequirement,
      gpuModel: data.gpuModel || undefined,
      psu: data.psu,
      cabinet: data.cabinet,
      cooling: data.cooling,
      monitor: data.monitor,
      peripherals: data.peripherals,
      connectivity: 'Dual Band Wi-Fi + Bluetooth',
      os: 'Windows 11 Home / Pro licence required',
      quantity: data.quantity,
      warranty: data.warranty,
      delivery: data.delivery,
      additionalNotes: data.additionalNotes || undefined,
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email.trim().toLowerCase(),
      location: data.location.trim(),
      consent: true,
      website: '',
    };

    try {
      const res = await submitDesktopQuote(payload);
      if (!res.ok) {
        setSubmissionError(res.error || 'Failed to register quotation request. Please try again.');
        setIsSubmitting(false);
        return;
      }

      const ref = res.ref || `PCQ-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-1001`;
      setQuoteRef(ref);

      const quotePdf: QuotePdfData = {
        ref,
        received: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
        status: 'New',
        name: data.name,
        phone: data.phone,
        email: data.email,
        location: data.location,
        primaryUsage: data.gamingResolution,
        configPref: data.configPref,
        workloadTier: data.budgetPreference,
        quantity: data.quantity,
        cpu: `${data.cpuBrand}${data.cpuModel ? ` (${data.cpuModel})` : ''}`,
        motherboard: 'Gaming Grade Chipset (B650 / B760 / Z790)',
        ram: `${data.ramCapacity} (${data.ramType})`,
        primaryStorage: data.primaryStorage,
        secondaryStorage: data.secondaryStorage || 'None',
        gpu: `${data.gpuRequirement}${data.gpuModel ? ` (${data.gpuModel})` : ''}`,
        psu: data.psu,
        cabinet: data.cabinet,
        cooling: data.cooling,
        monitor: data.monitor,
        peripherals: data.peripherals,
        connectivity: 'Dual Band Wi-Fi + Bluetooth',
        osSoftware: 'Windows 11 Gaming Ready',
        warranty: data.warranty,
        delivery: data.delivery,
        additionalNotes: data.additionalNotes,
      };

      setSubmittedQuoteData(quotePdf);
      setSubmissionSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Submission failed:', err);
      setSubmissionError('We could not send your request to the backend. Please check your network connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWorkstationSubmit = async (data: WorkstationFormData) => {
    setSubmissionError('');
    setIsSubmitting(true);

    const payload: DesktopQuotePayload = {
      kind: 'desktop_quote',
      category: 'design-workstation',
      budget: data.budgetPreference,
      primaryUsage: data.primaryWorkload,
      configPref: data.configPref,
      workloadTier: data.budgetPreference,
      cpuBrand: data.cpuBrand,
      cpuModel: data.cpuModel || undefined,
      ramCapacity: data.ramCapacity,
      ramType: 'DDR5 ECC / High Bandwidth Workstation Memory',
      primaryStorage: data.primaryStorage,
      secondaryStorage: data.secondaryStorage !== 'None' ? data.secondaryStorage : undefined,
      gpuRequirement: data.gpuRequirement,
      gpuModel: data.gpuModel || undefined,
      psu: data.psu,
      cabinet: 'Custom High-Airflow Silent Workstation Chassis',
      cooling: data.cooling,
      monitor: data.monitor,
      peripherals: data.peripherals,
      connectivity: 'Dual Band Wi-Fi + 2.5GbE / 10GbE LAN',
      os: 'Windows 11 Pro for Workstations',
      quantity: data.quantity,
      warranty: data.warranty,
      delivery: data.delivery,
      additionalNotes: data.additionalNotes || undefined,
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email.trim().toLowerCase(),
      company: data.company.trim() || undefined,
      location: data.location.trim(),
      gst: data.gst.trim() || undefined,
      consent: true,
      website: '',
    };

    try {
      const res = await submitDesktopQuote(payload);
      if (!res.ok) {
        setSubmissionError(res.error || 'Failed to register quotation request. Please try again.');
        setIsSubmitting(false);
        return;
      }

      const ref = res.ref || `PCQ-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-1001`;
      setQuoteRef(ref);

      const quotePdf: QuotePdfData = {
        ref,
        received: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
        status: 'New',
        name: data.name,
        phone: data.phone,
        email: data.email,
        company: data.company,
        location: data.location,
        primaryUsage: data.primaryWorkload,
        configPref: data.configPref,
        workloadTier: data.budgetPreference,
        quantity: data.quantity,
        cpu: `${data.cpuBrand}${data.cpuModel ? ` (${data.cpuModel})` : ''}`,
        motherboard: 'Workstation Grade High-End Chipset',
        ram: data.ramCapacity,
        primaryStorage: data.primaryStorage,
        secondaryStorage: data.secondaryStorage || 'None',
        gpu: `${data.gpuRequirement}${data.gpuModel ? ` (${data.gpuModel})` : ''}`,
        psu: data.psu,
        cabinet: 'Custom High-Airflow Silent Workstation Chassis',
        cooling: data.cooling,
        monitor: data.monitor,
        peripherals: data.peripherals,
        connectivity: 'Dual Band Wi-Fi + 2.5GbE LAN',
        osSoftware: 'Windows 11 Pro for Workstations',
        warranty: data.warranty,
        delivery: data.delivery,
        additionalNotes: data.additionalNotes,
        gst: data.gst,
      };

      setSubmittedQuoteData(quotePdf);
      setSubmissionSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Submission failed:', err);
      setSubmissionError('We could not send your request to the backend. Please check your network connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCorporateSubmit = async (data: CorporateBulkFormData) => {
    setSubmissionError('');
    setIsSubmitting(true);

    const payload: DesktopQuotePayload = {
      kind: 'desktop_quote',
      category: 'bulk-corporate',
      budget: data.budgetPreference,
      primaryUsage: `Corporate Fleet: ${data.configurationRequirement}`,
      configPref: data.quantityTier,
      workloadTier: data.budgetPreference,
      cpuBrand: 'Enterprise Verified Multi-Core CPU',
      ramCapacity: '16GB / 32GB Enterprise Spec',
      ramType: 'DDR4 / DDR5 Commercial',
      primaryStorage: '512GB / 1TB NVMe SSD',
      gpuRequirement: 'Integrated / Dedicated as per fleet requirement',
      psu: 'Commercial 80+ Certified PSU',
      cabinet: 'Enterprise Micro-Tower / Small Form Factor',
      cooling: 'High-Reliability Air Cooling',
      monitor: data.monitorRequirement,
      peripherals: data.peripheralsRequirement,
      connectivity: 'Gigabit Ethernet + Optional Wi-Fi',
      os: 'Windows 11 Pro Enterprise Licence',
      quantity: data.exactQuantity,
      warranty: data.warrantyExpectation,
      delivery: data.deploymentRequirement,
      requiredDate: data.requiredDate,
      additionalNotes: data.additionalNotes || undefined,
      name: data.contactPerson.trim(),
      phone: data.phone.trim(),
      email: data.email.trim().toLowerCase(),
      company: data.companyName.trim(),
      location: data.location.trim(),
      gst: data.gst.trim() || undefined,
      consent: true,
      website: '',
    };

    try {
      const res = await submitDesktopQuote(payload);
      if (!res.ok) {
        setSubmissionError(res.error || 'Failed to register quotation request. Please try again.');
        setIsSubmitting(false);
        return;
      }

      const ref = res.ref || `PCQ-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-1001`;
      setQuoteRef(ref);

      const quotePdf: QuotePdfData = {
        ref,
        received: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
        status: 'New',
        name: data.contactPerson,
        phone: data.phone,
        email: data.email,
        company: data.companyName,
        location: data.location,
        primaryUsage: data.configurationRequirement,
        configPref: data.quantityTier,
        workloadTier: data.budgetPreference,
        quantity: data.exactQuantity,
        cpu: 'Commercial Multi-Core CPU Fleet',
        motherboard: 'Commercial Enterprise Chipset',
        ram: 'Commercial Dual-Channel Memory',
        primaryStorage: 'High-End NVMe Commercial SSD',
        gpu: 'Integrated Commercial Graphics / GPU',
        psu: 'Commercial 80+ Certified PSU',
        cabinet: 'Commercial Workstation Chassis',
        cooling: 'Commercial Silent Cooling',
        monitor: data.monitorRequirement,
        peripherals: data.peripheralsRequirement,
        connectivity: 'Gigabit Ethernet LAN',
        osSoftware: 'Windows 11 Pro Enterprise',
        warranty: data.warrantyExpectation,
        delivery: data.deploymentRequirement,
        requiredDate: data.requiredDate,
        additionalNotes: data.additionalNotes,
        gst: data.gst,
      };

      setSubmittedQuoteData(quotePdf);
      setSubmissionSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Submission failed:', err);
      setSubmissionError('We could not send your request to the backend. Please check your network connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappPhone = (settings.whatsappNumber || settings.whatsapp || '919620969619').replace(/\D/g, '');
  const whatsappUrl = quoteRef
    ? getWhatsAppFallbackUrl(
        whatsappPhone,
        `Hi IT Kingdom, I have submitted a desktop quote request (Reference: ${quoteRef}). Please provide availability, verified component specifications, and quotation details.`
      )
    : getWhatsAppFallbackUrl(
        whatsappPhone,
        `Hi IT Kingdom, I would like to inquire about an assembled desktop PC build.`
      );

  // If user requested to view printable PDF view directly
  if (showPdfView && submittedQuoteData) {
    return (
      <DesktopQuotePdfView
        quote={submittedQuoteData}
        onBack={() => setShowPdfView(false)}
        showBack={true}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#071324] text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white">
      <SEO
        title="Build Custom PC & Desktop Quote | IT Kingdom Bengaluru"
        description="Build your custom desktop PC tailored to your performance needs and budget. Choose between Office PCs, Gaming PCs, Workstations, and Bulk Corporate Orders with official GST invoices."
        canonicalPath="/assembled-desktop-quote"
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#112137] via-[#0d1a2c] to-[#071324] text-white pt-12 pb-16 sm:pt-16 sm:pb-20 px-4 sm:px-6 lg:px-8 border-b border-[#2C3E55]/80">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-radial from-blue-600/15 via-transparent to-transparent pointer-events-none blur-3xl" />

        <div className="max-w-5xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles className="size-3.5 text-blue-400" />
            <span>Custom PC Assembly &amp; Workstations</span>
          </div>

          <h1 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            Build Your Desktop. <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-[#ff9871]">Get the Right Quote.</span>
          </h1>

          <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed mb-8">
            Get a custom-built desktop PC tailored to your budget, performance needs, and preferred
            components. Individual builds and high-volume corporate fleets delivered with verified
            component compatibility and official GST tax invoices.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto mb-10 text-xs text-slate-300 font-medium">
            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
              <span>Customized to your budget</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
              <span>Component and warranty details</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
              <span>Individual and corporate enquiries</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('category-selection-cards');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0059bb] hover:bg-[#004799] text-white font-bold text-sm px-7 py-3.5 rounded-xl transition-all shadow-lg hover:shadow-blue-500/25 cursor-pointer"
            >
              <span>Get My Desktop Quote</span>
              <ArrowRight className="size-4" />
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-all shadow-md cursor-pointer"
            >
              <MessageSquare className="size-4" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main Quotation Workflow Area */}
      <main id="quotation-form-section" className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto scroll-mt-16">
        {/* State A: Submission Success Screen */}
        {submissionSuccess && submittedQuoteData ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-12 text-center max-w-3xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-5 shadow-sm">
              <CheckCircle2 className="size-8" />
            </div>

            <Badge variant="surface" size="default" className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-bold mb-3 border border-emerald-200 dark:border-emerald-800">
              Quotation Request Received &amp; Registered
            </Badge>

            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              Thank You, {submittedQuoteData.name}!
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto mb-6">
              Your custom desktop specifications have been recorded in our database. Our hardware engineers
              are actively checking component availability, socket compatibility, and wholesale pricing.
            </p>

            <div className="max-w-md mx-auto bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 mb-8 text-left space-y-2">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Quote Reference</span>
                <span className="font-mono font-bold text-base text-[#0059bb] dark:text-blue-400">{quoteRef}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-500 dark:text-slate-400">Primary Workload</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{submittedQuoteData.primaryUsage}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-500 dark:text-slate-400">Target Tier</span>
                <span className="font-bold text-[#0059bb] dark:text-blue-400">{submittedQuoteData.workloadTier}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-500 dark:text-slate-400">Quantity</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{submittedQuoteData.quantity} Unit(s)</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-500 dark:text-slate-400">Confirmation Sent To</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{submittedQuoteData.email}</span>
              </div>
            </div>

            {/* Actions for Customer */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-3 rounded-xl transition-all shadow-md cursor-pointer"
              >
                <MessageSquare className="size-4" />
                <span>Message with Reference {quoteRef}</span>
              </a>

              <Button
                type="button"
                variant="outline"
                onClick={() => setShowPdfView(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl text-xs font-semibold px-5 py-3 border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <Printer className="size-4" />
                <span>Print / Save PDF</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleResetEverything}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl text-xs font-semibold px-5 py-3 border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <RotateCcw className="size-4" />
                <span>Submit Another Quote</span>
              </Button>
            </div>
          </div>
        ) : activeCategory === null ? (
          /* State B: Category Selection Cards ONLY (All forms hidden by default) */
          <div id="category-selection-cards" className="space-y-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                Choose Your Build Category
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Click any card below to open its dedicated quotation form. Each form contains tailored questions suited to your workload.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card 1: Office & Business PCs */}
              <div
                onClick={() => handleSelectCard('office-business')}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/50 flex items-center justify-center group-hover:scale-105 transition-transform text-[#0059bb] dark:text-blue-400">
                      <Briefcase className="size-6" />
                    </div>
                    <Badge variant="surface" size="sm" className="bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-400 font-bold text-[10px] border border-blue-100 dark:border-blue-900/40">
                      PRODUCTIVITY
                    </Badge>
                  </div>

                  <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors mb-2">
                    Office &amp; Business PCs
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                    Dependable workstation desktops for accounting, Tally, retail POS, ERP, and everyday business computing.
                  </p>

                  <div className="space-y-2 mb-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Intel Core i3 / i5 &amp; Ryzen 3 / 5</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Ultra-fast NVMe SSD boot drives</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Silent &amp; low power consumption</span>
                    </div>
                  </div>
                </div>

                <div
                  className="w-full bg-blue-50 dark:bg-blue-950/60 group-hover:bg-[#0059bb] text-[#0059bb] dark:text-blue-300 group-hover:text-white rounded-xl text-xs font-bold py-2.5 px-3 transition-all duration-200 border border-blue-200 dark:border-blue-800/80 group-hover:border-transparent flex items-center justify-center gap-1.5 shadow-2xs select-none"
                >
                  <span className="font-bold tracking-tight">Configure Office PC</span>
                  <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 2: Gaming PCs */}
              <div
                onClick={() => handleSelectCard('gaming-pc')}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-orange-400 dark:hover:border-orange-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/50 border border-orange-100 dark:border-orange-900/50 flex items-center justify-center group-hover:scale-105 transition-transform text-[#cd4811] dark:text-orange-400">
                      <Gamepad2 className="size-6" />
                    </div>
                    <Badge variant="surface" size="sm" className="bg-orange-50 dark:bg-orange-950/40 text-[#cd4811] dark:text-orange-400 font-bold text-[10px] border border-orange-100 dark:border-orange-900/40">
                      HIGH FPS
                    </Badge>
                  </div>

                  <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-[#cd4811] dark:group-hover:text-orange-400 transition-colors mb-2">
                    Gaming PCs
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                    High frame rate rigs with ray tracing, dual-chamber glass or airflow chassis for 1080p, 1440p &amp; 4K gaming.
                  </p>

                  <div className="space-y-2 mb-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-[#cd4811] dark:text-orange-400 shrink-0" />
                      <span>GeForce RTX &amp; AMD Radeon GPUs</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-[#cd4811] dark:text-orange-400 shrink-0" />
                      <span>Dual-chamber &amp; ARGB liquid cooling</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-[#cd4811] dark:text-orange-400 shrink-0" />
                      <span>24h Bench-Tested under full load</span>
                    </div>
                  </div>
                </div>

                <div
                  className="w-full bg-orange-50 dark:bg-orange-950/60 group-hover:bg-[#cd4811] text-[#cd4811] dark:text-orange-300 group-hover:text-white rounded-xl text-xs font-bold py-2.5 px-3 transition-all duration-200 border border-orange-200 dark:border-orange-800/80 group-hover:border-transparent flex items-center justify-center gap-1.5 shadow-2xs select-none"
                >
                  <span className="font-bold tracking-tight">Configure Gaming PC</span>
                  <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 3: Design & Workstations */}
              <div
                onClick={() => handleSelectCard('design-workstation')}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/50 border border-purple-100 dark:border-purple-900/50 flex items-center justify-center group-hover:scale-105 transition-transform text-purple-600 dark:text-purple-400">
                      <Cpu className="size-6" />
                    </div>
                    <Badge variant="surface" size="sm" className="bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold text-[10px] border border-purple-100 dark:border-purple-900/40">
                      PRO CREATIVE
                    </Badge>
                  </div>

                  <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors mb-2">
                    Design &amp; Workstations
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                    Heavy-duty workstations for DaVinci Resolve, Premiere, Blender 3D, AutoCAD, Revit, and AI compilation.
                  </p>

                  <div className="space-y-2 mb-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                      <span>Intel Core i9, Ryzen 9 &amp; Xeon</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                      <span>32GB / 64GB / 128GB High-Bandwidth RAM</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                      <span>ISV Certified Studio GPU Drivers</span>
                    </div>
                  </div>
                </div>

                <div
                  className="w-full bg-purple-50 dark:bg-purple-950/60 group-hover:bg-purple-600 text-purple-700 dark:text-purple-300 group-hover:text-white rounded-xl text-xs font-bold py-2.5 px-3 transition-all duration-200 border border-purple-200 dark:border-purple-800/80 group-hover:border-transparent flex items-center justify-center gap-1.5 shadow-2xs select-none"
                >
                  <span className="font-bold tracking-tight">Configure Workstation</span>
                  <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 4: Bulk Corporate Orders */}
              <div
                onClick={() => handleSelectCard('bulk-corporate')}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-center group-hover:scale-105 transition-transform text-emerald-600 dark:text-emerald-400">
                      <Building2 className="size-6" />
                    </div>
                    <Badge variant="surface" size="sm" className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-[10px] border border-emerald-100 dark:border-emerald-900/40">
                      ENTERPRISE B2B
                    </Badge>
                  </div>

                  <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors mb-2">
                    Bulk Corporate Orders
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                    5 to 500+ unit desktop fleets for tech parks, training facilities, call centers, and institutions across Bengaluru.
                  </p>

                  <div className="space-y-2 mb-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Direct wholesale component pricing</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>On-site staging &amp; deployment SLA</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>18% GST Input Credit Tax Invoices</span>
                    </div>
                  </div>
                </div>

                <div
                  className="w-full bg-emerald-50 dark:bg-emerald-950/60 group-hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 group-hover:text-white rounded-xl text-xs font-bold py-2.5 px-3 transition-all duration-200 border border-emerald-200 dark:border-emerald-800/80 group-hover:border-transparent flex items-center justify-center gap-1.5 shadow-2xs select-none"
                >
                  <span className="font-bold tracking-tight">Configure Fleet</span>
                  <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* State C: Dedicated Form View (Only the chosen card's form is rendered) */
          <div className="max-w-4xl mx-auto">
            <AnimatePresence mode="wait">
              {activeCategory === 'office-business' && (
                <motion.div
                  key="office"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.3 }}
                >
                  <OfficeBusinessQuoteForm
                    initialData={officeFormData}
                    onDataChange={(d) => setOfficeFormData(d)}
                    onSubmit={handleOfficeSubmit}
                    onBack={handleBackToCategories}
                    isSubmitting={isSubmitting}
                    errorMessage={submissionError}
                  />
                </motion.div>
              )}

              {activeCategory === 'gaming-pc' && (
                <motion.div
                  key="gaming"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.3 }}
                >
                  <GamingQuoteForm
                    initialData={gamingFormData}
                    onDataChange={(d) => setGamingFormData(d)}
                    onSubmit={handleGamingSubmit}
                    onBack={handleBackToCategories}
                    isSubmitting={isSubmitting}
                    errorMessage={submissionError}
                  />
                </motion.div>
              )}

              {activeCategory === 'design-workstation' && (
                <motion.div
                  key="workstation"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.3 }}
                >
                  <WorkstationQuoteForm
                    initialData={workstationFormData}
                    onDataChange={(d) => setWorkstationFormData(d)}
                    onSubmit={handleWorkstationSubmit}
                    onBack={handleBackToCategories}
                    isSubmitting={isSubmitting}
                    errorMessage={submissionError}
                  />
                </motion.div>
              )}

              {activeCategory === 'bulk-corporate' && (
                <motion.div
                  key="corporate"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.3 }}
                >
                  <CorporateBulkQuoteForm
                    initialData={corporateFormData}
                    onDataChange={(d) => setCorporateFormData(d)}
                    onSubmit={handleCorporateSubmit}
                    onBack={handleBackToCategories}
                    isSubmitting={isSubmitting}
                    errorMessage={submissionError}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
};
