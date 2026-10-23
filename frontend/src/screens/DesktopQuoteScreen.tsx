import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { useSettings } from '../context/SettingsContext';
import {
  submitDesktopQuote,
  isValidIndianMobile,
  sanitizeIndianPhone,
  getWhatsAppFallbackUrl,
  isSheetConnected,
} from '../services/sheetService';
import type { DesktopQuotePayload } from '../types';
import { DesktopQuotePdfView, QuotePdfData } from '../components/quote/DesktopQuotePdfView';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Icon3D } from '../components/icons3d';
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
  PhoneCall,
  MessageSquare,
  FileText,
  Clock,
  Printer,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Check,
  Layers,
  Wrench,
  HelpCircle,
  CreditCard,
} from 'lucide-react';

export const DesktopQuoteScreen: React.FC = () => {
  const { settings } = useSettings();
  const [searchParams] = useSearchParams();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Form State
  const [primaryUsage, setPrimaryUsage] = useState<string>('Office / Business');
  const [configPref, setConfigPref] = useState<string>('Recommend a complete build for my workload');
  const [workloadTier, setWorkloadTier] = useState<string>('Standard Productivity / Multitasking');

  const [cpuBrand, setCpuBrand] = useState<string>('Recommend the best option');
  const [cpuModel, setCpuModel] = useState<string>('');
  const [motherboard, setMotherboard] = useState<string>('');

  const [ramCapacity, setRamCapacity] = useState<string>('16GB');
  const [ramType, setRamType] = useState<string>('Recommend compatible RAM');
  const [primaryStorage, setPrimaryStorage] = useState<string>('512GB NVMe SSD');
  const [secondaryStorage, setSecondaryStorage] = useState<string>('None');

  const [gpuRequirement, setGpuRequirement] = useState<string>('Integrated graphics');
  const [gpuModel, setGpuModel] = useState<string>('');
  const [psu, setPsu] = useState<string>('Recommend based on components');
  const [cabinet, setCabinet] = useState<string>('Airflow cabinet');
  const [cooling, setCooling] = useState<string>('Air cooler');

  const [monitor, setMonitor] = useState<string>('24-inch monitor');
  const [peripherals, setPeripherals] = useState<string>('Keyboard + mouse');
  const [connectivity, setConnectivity] = useState<string>('Wi-Fi required');
  const [os, setOs] = useState<string>('Windows licence required');
  const [additionalSoftware, setAdditionalSoftware] = useState<string>('None');

  const [quantity, setQuantity] = useState<number>(1);
  const [warranty, setWarranty] = useState<string>('Standard manufacturer warranty');
  const [delivery, setDelivery] = useState<string>('Delivery enquiry');
  const [requiredDate, setRequiredDate] = useState<string>('');
  const [additionalNotes, setAdditionalNotes] = useState<string>('');

  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [company, setCompany] = useState<string>('');
  const [location, setLocation] = useState<string>('Bengaluru');
  const [gst, setGst] = useState<string>('');
  const [consent, setConsent] = useState<boolean>(true);
  const [honeypot, setHoneypot] = useState<string>('');

  // UI Flow & Wizard Step (1 to 5)
  // Step 1: Usage & Performance Tier
  // Step 2: CPU, Board, RAM & Storage
  // Step 3: Graphics, Power, Cooling & Peripherals
  // Step 4: Delivery, Warranty & Customer Contact
  // Step 5: Review & Confirm
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Submission States
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);
  const [submissionError, setSubmissionError] = useState<string>('');
  const [quoteRef, setQuoteRef] = useState<string>('');
  const [submittedQuoteData, setSubmittedQuoteData] = useState<QuotePdfData | null>(null);
  const [showPdfView, setShowPdfView] = useState<boolean>(false);

  // Sync category, usage, tier & model from URL query if present (e.g. ?category=gaming or ?model=...)
  useEffect(() => {
    const cat = searchParams.get('category')?.toLowerCase();
    const usage = searchParams.get('usage');
    const tierParam = searchParams.get('tier') || searchParams.get('workload');
    const model = searchParams.get('model');

    if (cat) {
      if (cat.includes('game') || cat.includes('gaming')) {
        handleSelectCategoryPreset('Gaming PCs');
      } else if (cat.includes('office') || cat.includes('business')) {
        handleSelectCategoryPreset('Office & Business PCs');
      } else if (cat.includes('workstation') || cat.includes('design') || cat.includes('cad')) {
        handleSelectCategoryPreset('Design & Workstations');
      } else if (cat.includes('bulk') || cat.includes('corporate')) {
        handleSelectCategoryPreset('Bulk Corporate Orders');
      }
    }

    if (usage) {
      setPrimaryUsage(usage);
    }
    if (tierParam) {
      setWorkloadTier(tierParam);
    }
    if (model) {
      setAdditionalNotes((prev) =>
        prev
          ? `${prev}\n[Referenced Catalog Model]: ${model}`
          : `[Referenced Catalog Model]: ${model}`
      );
    }
  }, [searchParams]);

  const handleSelectCategoryPreset = (categoryName: string) => {
    switch (categoryName) {
      case 'Office & Business PCs':
        setPrimaryUsage('Office / Business');
        setWorkloadTier('Standard Productivity / Multitasking');
        setGpuRequirement('Integrated graphics');
        setRamCapacity('16GB');
        setPrimaryStorage('512GB NVMe SSD');
        setCooling('Stock / included cooling');
        setMonitor('24-inch monitor');
        break;
      case 'Gaming PCs':
        setPrimaryUsage('Gaming');
        setWorkloadTier('Performance Gaming / 1080p & 1440p');
        setGpuRequirement('Mid-range gaming graphics card');
        setRamCapacity('16GB');
        setPrimaryStorage('1TB NVMe SSD');
        setCabinet('Airflow cabinet');
        setCooling('Air cooler');
        setMonitor('24-inch monitor');
        break;
      case 'Design & Workstations':
        setPrimaryUsage('CAD / Engineering / 3D Rendering');
        setWorkloadTier('Content Creation / 3D & 4K Rendering');
        setGpuRequirement('Professional workstation graphics card');
        setRamCapacity('32GB');
        setPrimaryStorage('1TB NVMe SSD');
        setSecondaryStorage('2TB HDD (Storage)');
        setCooling('Liquid cooling');
        setMonitor('27-inch monitor');
        break;
      case 'Bulk Corporate Orders':
        setPrimaryUsage('Corporate bulk order');
        setWorkloadTier('Standard Productivity / Multitasking');
        setQuantity(5);
        setDelivery('Delivery and installation enquiry');
        setGpuRequirement('Integrated graphics');
        setRamCapacity('16GB');
        setPrimaryStorage('512GB NVMe SSD');
        break;
    }

    const formEl = document.getElementById('desktop-quote-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const validateStep = (stepNumber: number): boolean => {
    const errs: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!primaryUsage) errs.primaryUsage = 'Please select your primary desktop usage.';
      if (!workloadTier) errs.workloadTier = 'Please select your target performance tier.';
    }

    if (stepNumber === 4) {
      if (!name || name.trim().length < 2) {
        errs.name = 'Please enter your full name (minimum 2 characters).';
      }
      if (!isValidIndianMobile(phone)) {
        errs.phone = 'Please enter a valid 10-digit Indian mobile number (e.g. 9845012345).';
      }
      if (!email || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(email.trim())) {
        errs.email = 'Please provide a valid email address for PDF and quote delivery.';
      }
      if (!location || location.trim().length < 2) {
        errs.location = 'Please specify your location or delivery area in Bengaluru.';
      }
      if (quantity < 1) {
        errs.quantity = 'Quantity must be at least 1 desktop unit.';
      }
      if (!consent) {
        errs.consent = 'You must agree to be contacted regarding this quotation.';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(5, prev + 1));
      const formEl = document.getElementById('desktop-quote-form');
      if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
    const formEl = document.getElementById('desktop-quote-form');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError('');

    // Honeypot check for spam bots
    if (honeypot.trim() !== '') {
      return;
    }

    // Final full validation
    if (!validateStep(4)) {
      setCurrentStep(4);
      return;
    }

    setIsSubmitting(true);
    const cleanPhone = sanitizeIndianPhone(phone);

    const payload: DesktopQuotePayload = {
      kind: 'desktop_quote',
      primaryUsage,
      configPref,
      workloadTier,
      cpuBrand,
      cpuModel: cpuModel.trim() || undefined,
      motherboard: motherboard.trim() || undefined,
      ramCapacity,
      ramType,
      primaryStorage,
      secondaryStorage: secondaryStorage !== 'None' ? secondaryStorage : undefined,
      gpuRequirement,
      gpuModel: gpuModel.trim() || undefined,
      psu,
      cabinet,
      cooling,
      monitor,
      peripherals,
      connectivity,
      os,
      additionalSoftware: additionalSoftware !== 'None' ? additionalSoftware : undefined,
      quantity,
      warranty,
      delivery,
      requiredDate: requiredDate || undefined,
      additionalNotes: additionalNotes.trim() || undefined,
      name: name.trim(),
      phone: cleanPhone,
      email: email.trim().toLowerCase(),
      company: company.trim() || undefined,
      location: location.trim(),
      gst: gst.trim() || undefined,
      consent,
      website: '',
    };

    try {
      let refNumber = `PCQ-${new Date().getDate().toString().padStart(2, '0')}${(new Date().getMonth() + 1).toString().padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

      const res = await submitDesktopQuote(payload);
      if (res.ok && res.ref) {
        refNumber = res.ref;
      }

      setQuoteRef(refNumber);
      const quotePdf: QuotePdfData = {
        ref: refNumber,
        received: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
        status: 'New',
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        company: payload.company,
        location: payload.location,
        primaryUsage: payload.primaryUsage,
        configPref: payload.configPref,
        workloadTier: payload.workloadTier,
        quantity: payload.quantity,
        cpu: `${payload.cpuBrand}${payload.cpuModel ? ` (${payload.cpuModel})` : ''}`,
        motherboard: payload.motherboard || 'Recommend compatible motherboard',
        ram: `${payload.ramCapacity} (${payload.ramType})`,
        primaryStorage: payload.primaryStorage,
        secondaryStorage: payload.secondaryStorage || 'None',
        gpu: `${payload.gpuRequirement}${payload.gpuModel ? ` (${payload.gpuModel})` : ''}`,
        psu: payload.psu,
        cabinet: payload.cabinet,
        cooling: payload.cooling,
        monitor: payload.monitor,
        peripherals: payload.peripherals,
        connectivity: payload.connectivity,
        osSoftware: `${payload.os}${payload.additionalSoftware ? ` + ${payload.additionalSoftware}` : ''}`,
        warranty: payload.warranty,
        delivery: payload.delivery,
        requiredDate: payload.requiredDate,
        additionalNotes: payload.additionalNotes,
        gst: payload.gst,
      };

      setSubmittedQuoteData(quotePdf);
      setSubmissionSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Submission error:', err);
      setSubmissionError('We could not send your request to the backend. Please check your internet connection or reach out via WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmissionSuccess(false);
    setSubmissionError('');
    setSubmittedQuoteData(null);
    setCurrentStep(1);
    setQuoteRef('');
  };

  const whatsappPhone = (settings.whatsappNumber || settings.whatsapp || '919620969619').replace(/\D/g, '');
  const whatsappUrl = quoteRef
    ? getWhatsAppFallbackUrl(
        whatsappPhone,
        `Hi IT Kingdom, I have submitted a custom desktop quote request (Reference: ${quoteRef}). Please provide availability, verified component specifications, and quotation details.`
      )
    : getWhatsAppFallbackUrl(
        whatsappPhone,
        `Hi IT Kingdom, I would like to inquire about a custom assembled desktop PC build.`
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <SEO
        title="Build Your Desktop | Custom PC Quotation Form | IT Kingdom Bengaluru"
        description="Build your custom desktop PC tailored to your workflow and performance needs. Get clear component and warranty quotations for Gaming, Office, Workstation, and Corporate bulk orders from IT Kingdom Bengaluru."
        canonicalPath="/assembled-desktop-quote"
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#112137] via-[#0d1a2c] to-[#071324] text-white pt-12 pb-20 sm:pt-16 sm:pb-24 px-4 sm:px-6 lg:px-8 border-b border-[#2C3E55]/80">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-radial from-blue-600/15 via-transparent to-transparent pointer-events-none blur-3xl" />

        <div className="max-w-5xl mx-auto relative z-10 text-center">
          {/* Breadcrumb & Top Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles className="size-3.5 text-blue-400" />
            <span>Custom PC Assembly &amp; Workstations</span>
          </div>

          <h1 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            Build Your Desktop. <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-[#ff9871]">Get the Right Quote.</span>
          </h1>

          <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed mb-8">
            Get a custom-built desktop PC tailored to your performance needs and preferred
            components. Individual builds and high-volume corporate fleets delivered with verified
            component compatibility and official GST tax invoices.
          </p>

          {/* Three Key Supporting Points */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto mb-10 text-xs text-slate-300 font-medium">
            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
              <span>Tailored to your requirements</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
              <span>Component &amp; warranty details</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
              <span>Individual &amp; corporate enquiries</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('desktop-quote-form');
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

          {/* Optional Google Form Link Notice */}
          {settings.desktopQuoteGoogleFormUrl && (
            <div className="mt-5 text-xs text-slate-400">
              <span>Prefer Google Forms? </span>
              <a
                href={settings.desktopQuoteGoogleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-300 hover:text-white underline underline-offset-2 font-semibold inline-flex items-center gap-1"
              >
                <span>Fill out our Google Form Alternative</span>
                <ExternalLink className="size-3" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Four Visual Category Cards Section */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto -mt-10 relative z-20">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            Choose Your Build Category
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Click any category to auto-configure optimal recommendations for your workload.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Office & Business PCs */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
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
                Dependable multi-monitor workstation desktops for accounting, ERP, Tally, browsing, and office workloads.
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
                  <span>Low-power, silent operation</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelectCategoryPreset('Office & Business PCs')}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-blue-50 dark:bg-blue-950/40 hover:bg-[#0059bb] dark:hover:bg-blue-600 text-[#0059bb] dark:text-blue-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border border-blue-100 dark:border-blue-900/40"
            >
              <span>Select for Quote</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>

          {/* Card 2: Gaming PCs */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-orange-400 dark:hover:border-orange-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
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
                Maximized frames, ray tracing, low temperatures, and stylish airflow cabinets for 1080p, 1440p &amp; 4K gaming.
              </p>

              <div className="space-y-2 mb-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#cd4811] dark:text-orange-400 shrink-0" />
                  <span>GeForce RTX &amp; AMD Radeon GPUs</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#cd4811] dark:text-orange-400 shrink-0" />
                  <span>Airflow chassis &amp; ARGB cooling</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#cd4811] dark:text-orange-400 shrink-0" />
                  <span>High-frequency DDR4 / DDR5 RAM</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelectCategoryPreset('Gaming PCs')}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-orange-50 dark:bg-orange-950/40 hover:bg-[#cd4811] dark:hover:bg-orange-600 text-[#cd4811] dark:text-orange-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border border-orange-100 dark:border-orange-900/40"
            >
              <span>Select for Quote</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>

          {/* Card 3: Design & Workstations */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/50 border border-purple-100 dark:border-purple-900/50 flex items-center justify-center group-hover:scale-105 transition-transform text-purple-600 dark:text-purple-400">
                  <Layers className="size-6" />
                </div>
                <Badge variant="surface" size="sm" className="bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 font-bold text-[10px] border border-purple-100 dark:border-purple-900/40">
                  PRO WORKSTATION
                </Badge>
              </div>

              <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors mb-2">
                Design &amp; Workstations
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Engineered for AutoCAD, Premiere Pro, DaVinci, Blender 3D rendering, machine learning, and heavy compilation.
              </p>

              <div className="space-y-2 mb-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>Intel Core i7/i9 &amp; Ryzen 7/9</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>Up to 128GB RAM &amp; Gen4 NVMe</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>ISV workstation certified GPUs</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelectCategoryPreset('Design & Workstations')}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-600 dark:hover:bg-purple-600 text-purple-700 dark:text-purple-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border border-purple-100 dark:border-purple-900/40"
            >
              <span>Select for Quote</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>

          {/* Card 4: Bulk Corporate Orders */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-center group-hover:scale-105 transition-transform text-emerald-600 dark:text-emerald-400">
                  <Building2 className="size-6" />
                </div>
                <Badge variant="surface" size="sm" className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold text-[10px] border border-emerald-100 dark:border-emerald-900/40">
                  B2B VOLUME
                </Badge>
              </div>

              <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors mb-2">
                Bulk Corporate Orders
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                5 to 500+ standard workstation rigs for IT parks, training labs, and corporate offices across Bengaluru.
              </p>

              <div className="space-y-2 mb-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Direct wholesale component pricing</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>On-site deployment &amp; setup</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>18% GST Input Credit Tax Invoices</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelectCategoryPreset('Bulk Corporate Orders')}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-emerald-700 dark:text-emerald-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border border-emerald-100 dark:border-emerald-900/40"
            >
              <span>Select for Quote</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Quotation Form Area */}
      <section id="desktop-quote-form" className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto scroll-mt-24">
        {/* If submission succeeded: show Confirmation State */}
        {submissionSuccess && submittedQuoteData ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-8 sm:p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-5 shadow-sm">
              <CheckCircle2 className="size-8" />
            </div>

            <Badge variant="surface" size="default" className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-bold mb-3 border border-emerald-200 dark:border-emerald-800">
              Quotation Request Received
            </Badge>

            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              Thank You, {submittedQuoteData.name}!
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto mb-6">
              Your custom desktop specification has been securely recorded. Our hardware engineers are
              reviewing socket compatibility, part availability, and volume pricing.
            </p>

            <div className="max-w-md mx-auto bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 mb-8 text-left space-y-2">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Quote Reference</span>
                <span className="font-mono font-bold text-base text-[#0059bb] dark:text-blue-400">{quoteRef}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-500 dark:text-slate-400">Primary Usage</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{submittedQuoteData.primaryUsage}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-500 dark:text-slate-400">Performance Tier</span>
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-6 py-3 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                <MessageSquare className="size-4" />
                <span>Message Shop on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => setShowPdfView(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0059bb] hover:bg-[#004799] text-white px-6 py-3 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                <Printer className="size-4" />
                <span>View &amp; Print PDF Specification</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                <MessageSquare className="size-4" />
                <span>Track via WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
              >
                <span>Submit Another Request</span>
              </button>
            </div>
          </div>
        ) : (
          /* Main Multi-Step Form */
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            {/* Step Progress Header */}
            <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Step {currentStep} of 5
                </span>
                <span className="text-xs font-semibold text-[#0059bb] dark:text-blue-400">
                  {currentStep === 1 && 'Usage & Performance Tier'}
                  {currentStep === 2 && 'CPU & Memory'}
                  {currentStep === 3 && 'Graphics & Cooling'}
                  {currentStep === 4 && 'Delivery & Contact'}
                  {currentStep === 5 && 'Review & Submit'}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0059bb] dark:bg-blue-500 transition-all duration-300"
                  style={{ width: `${(currentStep / 5) * 100}%` }}
                />
              </div>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8">
              {/* Honeypot field for anti-spam */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  tabIndex={-1}
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  autoComplete="off"
                />
              </div>

              {/* Error Banner */}
              {submissionError && (
                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0 text-red-600 dark:text-red-400" />
                  <span>{submissionError}</span>
                </div>
              )}

              {/* STEP 1: Requirement & Performance Tier */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                      Section 1 — Requirement &amp; Performance Tier
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Specify your expected workload and approximate investment per desktop.
                    </p>
                  </div>

                  {/* Primary usage (Required) */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Primary Usage <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        'Office / Business',
                        'Home / Student',
                        'Gaming',
                        'Graphics / Video Editing',
                        'CAD / Engineering / 3D Rendering',
                        'Programming / Development',
                        'Server / Virtualization',
                        'Corporate bulk order',
                      ].map((u) => (
                        <label
                          key={u}
                          className={`flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                            primaryUsage === u
                              ? 'bg-blue-50/70 dark:bg-blue-950/40 border-[#0059bb] dark:border-blue-500 text-[#0059bb] dark:text-blue-400 font-bold shadow-xs'
                              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="radio"
                            name="primaryUsage"
                            value={u}
                            checked={primaryUsage === u}
                            onChange={() => setPrimaryUsage(u)}
                            className="text-[#0059bb] focus:ring-[#0059bb]"
                          />
                          <span>{u}</span>
                        </label>
                      ))}
                    </div>
                    {errors.primaryUsage && (
                      <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.primaryUsage}</p>
                    )}
                  </div>

                  {/* Configuration preference */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Configuration Preference
                    </label>
                    <div className="space-y-2">
                      {[
                        {
                          val: 'Recommend a complete build for my workload',
                          desc: 'Our engineers configure balanced processor, RAM, and graphics to maximize speed and longevity.',
                        },
                        {
                          val: 'I want to select individual components',
                          desc: 'Pick your preferred processor series, GPU, and RAM options in the next steps.',
                        },
                        {
                          val: 'I have an existing component list',
                          desc: 'You can paste your Bill of Materials (BOM) or existing parts in the requirements box.',
                        },
                      ].map((cp) => (
                        <label
                          key={cp.val}
                          className={`flex items-start gap-3 p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                            configPref === cp.val
                              ? 'bg-blue-50/70 dark:bg-blue-950/40 border-[#0059bb] dark:border-blue-500 text-slate-900 dark:text-slate-100 shadow-xs'
                              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="radio"
                            name="configPref"
                            value={cp.val}
                            checked={configPref === cp.val}
                            onChange={() => setConfigPref(cp.val)}
                            className="mt-0.5 text-[#0059bb] focus:ring-[#0059bb]"
                          />
                          <div>
                            <span className="font-bold text-slate-900 dark:text-slate-100 block">{cp.val}</span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">{cp.desc}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Target Performance Tier (Required) */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Target Performance Tier <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        'Entry-Level / Essential Office',
                        'Standard Productivity / Multitasking',
                        'Performance Gaming / 1080p & 1440p',
                        'High-End Gaming & Streaming',
                        'Content Creation / 3D & 4K Rendering',
                        'Extreme Workstation / Machine Learning',
                        'Flexible — recommend the optimal configuration',
                      ].map((b) => (
                        <label
                          key={b}
                          className={`flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                            workloadTier === b
                              ? 'bg-blue-50/70 dark:bg-blue-950/40 border-[#0059bb] dark:border-blue-500 text-[#0059bb] dark:text-blue-400 font-bold shadow-xs'
                              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="radio"
                            name="workloadTier"
                            value={b}
                            checked={workloadTier === b}
                            onChange={() => setWorkloadTier(b)}
                            className="text-[#0059bb] focus:ring-[#0059bb]"
                          />
                          <span>{b}</span>
                        </label>
                      ))}
                    </div>
                    {errors.workloadTier && <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.workloadTier}</p>}
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      * Explanatory note: Our technical engineers configure balanced processors, RAM, and graphics to maximize speed and longevity for your workload.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 2: Processor, Motherboard, RAM & Storage */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                      Section 2 &amp; 3 — Core Architecture &amp; Storage
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Select your preferred CPU architecture, memory capacity, and solid-state storage.
                    </p>
                  </div>

                  {/* CPU Brand */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Processor Brand Preference
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {['Intel', 'AMD', 'Recommend the best option'].map((cb) => (
                        <label
                          key={cb}
                          className={`flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                            cpuBrand === cb
                              ? 'bg-blue-50/70 dark:bg-blue-950/40 border-[#0059bb] dark:border-blue-500 text-[#0059bb] dark:text-blue-400 font-bold'
                              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="radio"
                            name="cpuBrand"
                            value={cb}
                            checked={cpuBrand === cb}
                            onChange={() => setCpuBrand(cb)}
                            className="text-[#0059bb]"
                          />
                          <span>{cb}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* CPU Model (Optional text) */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Processor Model / Series (Optional)
                    </label>
                    <input
                      type="text"
                      value={cpuModel}
                      onChange={(e) => setCpuModel(e.target.value)}
                      placeholder="e.g. Core i5 13th/14th Gen, Ryzen 5 7600X, or leave blank for our recommendation"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                  </div>

                  {/* Motherboard Preference */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Motherboard Preference (Optional)
                    </label>
                    <input
                      type="text"
                      value={motherboard}
                      onChange={(e) => setMotherboard(e.target.value)}
                      placeholder="e.g. B760 Wi-Fi, B650, H610, or leave blank for compatible recommendation"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-lg border border-amber-200 dark:border-amber-800/60">
                      <strong>Compatibility Note:</strong> The final motherboard must support the selected CPU socket, memory generation, and required peripheral features. We verify compatibility before issuing quotes.
                    </p>
                  </div>

                  {/* RAM Capacity */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      RAM Capacity
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {['8GB', '16GB', '32GB', '64GB', '128GB or more', 'Recommend'].map((rc) => (
                        <label
                          key={rc}
                          className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                            ramCapacity === rc
                              ? 'bg-blue-50/70 dark:bg-blue-950/40 border-[#0059bb] dark:border-blue-500 text-[#0059bb] dark:text-blue-400 font-bold'
                              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="radio"
                            name="ramCapacity"
                            value={rc}
                            checked={ramCapacity === rc}
                            onChange={() => setRamCapacity(rc)}
                            className="text-[#0059bb]"
                          />
                          <span>{rc}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* RAM Type */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      RAM Generation / Type
                    </label>
                    <select
                      value={ramType}
                      onChange={(e) => setRamType(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
                    >
                      <option value="Recommend compatible RAM">Recommend compatible RAM for CPU</option>
                      <option value="DDR4 High-Speed (3200MHz)">DDR4 High-Speed (3200MHz)</option>
                      <option value="DDR5 Next-Gen (5200MHz - 6000MHz)">DDR5 Next-Gen (5200MHz - 6000MHz)</option>
                      <option value="Other compatible frequency">Other / High-frequency low-latency</option>
                    </select>
                  </div>

                  {/* Primary Storage */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Primary Storage (OS &amp; Fast Applications)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {['256GB SSD', '512GB NVMe SSD', '1TB NVMe SSD', '2TB NVMe SSD', 'Recommend'].map((ps) => (
                        <label
                          key={ps}
                          className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                            primaryStorage === ps
                              ? 'bg-blue-50/70 dark:bg-blue-950/40 border-[#0059bb] dark:border-blue-500 text-[#0059bb] dark:text-blue-400 font-bold'
                              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="radio"
                            name="primaryStorage"
                            value={ps}
                            checked={primaryStorage === ps}
                            onChange={() => setPrimaryStorage(ps)}
                            className="text-[#0059bb]"
                          />
                          <span>{ps}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Secondary Storage */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Secondary Storage (Optional Bulk Storage)
                    </label>
                    <select
                      value={secondaryStorage}
                      onChange={(e) => setSecondaryStorage(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
                    >
                      <option value="None">None (Primary SSD is sufficient)</option>
                      <option value="1TB HDD (Storage)">1TB HDD (7200 RPM Data Drive)</option>
                      <option value="2TB HDD (Storage)">2TB HDD (7200 RPM Data Drive)</option>
                      <option value="Additional 1TB NVMe SSD">Additional 1TB NVMe SSD</option>
                      <option value="Additional 2TB NVMe SSD">Additional 2TB NVMe SSD</option>
                      <option value="Other / specify in notes">Other / Specify in notes</option>
                    </select>
                  </div>
                </div>
              )}

              {/* STEP 3: Graphics, Cooling, Power & Peripherals */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                      Section 4 &amp; 5 — Graphics, Power, Cooling &amp; Display
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Configure your graphics card requirement, thermal solution, and accessory bundle.
                    </p>
                  </div>

                  {/* Graphics requirements */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Graphics (GPU) Requirements
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        'Integrated graphics',
                        'Entry-level dedicated graphics card',
                        'Mid-range gaming graphics card',
                        'High-performance graphics card',
                        'Professional workstation graphics card',
                        'Recommend for my workload',
                      ].map((gr) => (
                        <label
                          key={gr}
                          className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                            gpuRequirement === gr
                              ? 'bg-blue-50/70 dark:bg-blue-950/40 border-[#0059bb] dark:border-blue-500 text-[#0059bb] dark:text-blue-400 font-bold'
                              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="radio"
                            name="gpuRequirement"
                            value={gr}
                            checked={gpuRequirement === gr}
                            onChange={() => setGpuRequirement(gr)}
                            className="text-[#0059bb]"
                          />
                          <span>{gr}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Preferred GPU model */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Preferred Graphics Card Model (Optional)
                    </label>
                    <input
                      type="text"
                      value={gpuModel}
                      onChange={(e) => setGpuModel(e.target.value)}
                      placeholder="e.g. NVIDIA RTX 4060, RTX 4070, AMD Radeon RX 7600, or RTX A2000"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                  </div>

                  {/* Power Supply (PSU) */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Power Supply Unit (PSU)
                    </label>
                    <select
                      value={psu}
                      onChange={(e) => setPsu(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
                    >
                      <option value="Recommend based on components">Recommend based on components (Tier-1 Brand)</option>
                      <option value="Standard suitable PSU (450W - 550W 80+ Bronze)">Standard suitable PSU (450W - 550W 80+ Bronze)</option>
                      <option value="Higher-capacity PSU (650W - 850W+ Gold)">Higher-capacity PSU (650W - 850W+ Gold for dedicated GPUs)</option>
                    </select>
                  </div>

                  {/* Cabinet & Cooling */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">Cabinet / Chassis</label>
                      <select
                        value={cabinet}
                        onChange={(e) => setCabinet(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
                      >
                        <option value="Standard cabinet">Standard Office Cabinet</option>
                        <option value="Airflow cabinet">High-Airflow Mesh Cabinet</option>
                        <option value="Premium cabinet">Premium Tempered Glass / RGB Cabinet</option>
                        <option value="Recommend">Recommend Best Suited Cabinet</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">CPU Cooling</label>
                      <select
                        value={cooling}
                        onChange={(e) => setCooling(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
                      >
                        <option value="Stock / included cooling">Stock / Included CPU Cooling</option>
                        <option value="Air cooler">High-Performance Tower Air Cooler</option>
                        <option value="Liquid cooling">All-In-One Liquid Cooler (240mm/360mm)</option>
                        <option value="Recommend">Recommend Cooling for Selected CPU</option>
                      </select>
                    </div>
                  </div>

                  {/* Monitor, Peripherals & Software */}
                  <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                      Accessories, Display &amp; Software
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Monitor</label>
                        <select
                          value={monitor}
                          onChange={(e) => setMonitor(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                        >
                          <option value="Not required">Not required (Have existing monitor)</option>
                          <option value="22-inch monitor">22-inch Full HD Monitor</option>
                          <option value="24-inch monitor">24-inch Full HD IPS Monitor</option>
                          <option value="27-inch monitor">27-inch QHD / 4K Monitor</option>
                          <option value="Other / recommend">Other / Dual monitor recommendation</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Keyboard &amp; Mouse</label>
                        <select
                          value={peripherals}
                          onChange={(e) => setPeripherals(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                        >
                          <option value="Not required">Not required</option>
                          <option value="Keyboard + mouse">Standard USB Keyboard + Mouse Combo</option>
                          <option value="Premium keyboard + mouse">Wireless / Mechanical Keyboard + Mouse</option>
                          <option value="Recommend">Recommend</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Wi-Fi &amp; Bluetooth</label>
                        <select
                          value={connectivity}
                          onChange={(e) => setConnectivity(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                        >
                          <option value="Not required">Ethernet LAN only (No Wi-Fi needed)</option>
                          <option value="Wi-Fi required">High-Speed Wi-Fi required</option>
                          <option value="Wi-Fi + Bluetooth required">Dual-band Wi-Fi + Bluetooth required</option>
                          <option value="Recommend">Recommend based on motherboard</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Operating System</label>
                        <select
                          value={os}
                          onChange={(e) => setOs(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                        >
                          <option value="No OS requested">No OS requested (Self-installation)</option>
                          <option value="Windows licence required">Genuine Microsoft Windows licence required</option>
                          <option value="Linux">Linux (Ubuntu / Fedora)</option>
                          <option value="Recommend">Recommend based on software</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Additional Software (Optional)</label>
                      <select
                        value={additionalSoftware}
                        onChange={(e) => setAdditionalSoftware(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      >
                        <option value="None">None</option>
                        <option value="Office software requirement">Microsoft Office / Productivity Suite requirement</option>
                        <option value="Development software">Developer stacks (Docker, Node, Python, IDEs)</option>
                        <option value="Professional software">CAD / Adobe suite quotation</option>
                        <option value="Other / specify in notes">Other / Specify in notes</option>
                      </select>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                      * Software licences, monitors, and peripherals are quoted separately as confirmed line items in your quotation.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 4: Quantity, Warranty, Delivery & Customer Info */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                      Section 6 &amp; 7 — Quantity, Delivery &amp; Contact Details
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      We need your contact and delivery location to send your official PDF quotation.
                    </p>
                  </div>

                  {/* Quantity & Warranty */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                        Number of Desktops <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100"
                      />
                      {errors.quantity && <p className="text-[11px] text-red-600 dark:text-red-400">{errors.quantity}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">Warranty Preference</label>
                      <select
                        value={warranty}
                        onChange={(e) => setWarranty(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
                      >
                        <option value="Standard manufacturer warranty">Standard Manufacturer Warranty (1-3 yrs per part)</option>
                        <option value="Extended warranty enquiry">Extended Warranty / IT Kingdom Annual Support</option>
                        <option value="Recommend">Recommend Best Coverage</option>
                      </select>
                    </div>
                  </div>

                  {/* Delivery & Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">Delivery &amp; Installation</label>
                      <select
                        value={delivery}
                        onChange={(e) => setDelivery(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
                      >
                        <option value="Delivery enquiry">Delivery enquiry (Bengaluru doorstep)</option>
                        <option value="Delivery and installation enquiry">Delivery &amp; On-Site Installation enquiry</option>
                        <option value="Pickup from IT Kingdom">Pickup from IT Kingdom Kengeri Service Centre</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">Required Date (Optional)</label>
                      <input
                        type="date"
                        value={requiredDate}
                        onChange={(e) => setRequiredDate(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
                      />
                    </div>
                  </div>

                  {/* Additional notes */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Additional Requirements / Existing Parts to Reuse (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={additionalNotes}
                      onChange={(e) => setAdditionalNotes(e.target.value)}
                      placeholder="e.g. Existing monitor to connect via DisplayPort, special software needs, dual drive configuration, corporate procurement rules, etc."
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                  </div>

                  {/* Contact Fields */}
                  <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                      Customer Information
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        />
                        {errors.name && <p className="text-[11px] text-red-600 dark:text-red-400">{errors.name}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                          Mobile Number (10-Digit) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          maxLength={15}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="9845012345"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        />
                        {errors.phone && <p className="text-[11px] text-red-600 dark:text-red-400">{errors.phone}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                          Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        />
                        {errors.email && <p className="text-[11px] text-red-600 dark:text-red-400">{errors.email}</p>}
                        <span className="text-[10px] text-slate-400">PDF quotation and confirmation will be sent here.</span>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                          Company Name (Optional)
                        </label>
                        <input
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Company / Firm name (if corporate order)"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                          Delivery Location / Area <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="e.g. Kengeri, Whitefield, Koramangala, Bengaluru"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        />
                        {errors.location && <p className="text-[11px] text-red-600 dark:text-red-400">{errors.location}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                          GSTIN / Billing Details (Optional)
                        </label>
                        <input
                          type="text"
                          value={gst}
                          onChange={(e) => setGst(e.target.value)}
                          placeholder="e.g. 29ABCDE1234F1Z5"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    {/* Consent Checkbox */}
                    <div className="pt-2">
                      <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => setConsent(e.target.checked)}
                          className="mt-0.5 rounded text-[#0059bb] focus:ring-[#0059bb]"
                        />
                        <span>
                          I agree to be contacted by IT Kingdom regarding this quotation request and
                          confirm that the provided details are accurate.
                        </span>
                      </label>
                      {errors.consent && <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.consent}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Review Before Submission */}
              {currentStep === 5 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                      Section 5 — Review Your Desktop Specifications
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Please review all configuration details before submitting your request.
                    </p>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-4 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                          Client Profile
                        </span>
                        <strong className="text-sm text-slate-900 dark:text-slate-100">{name}</strong>
                        <p className="text-slate-600 dark:text-slate-400">{phone} &nbsp;|&nbsp; {email}</p>
                        {company && <p className="text-slate-600 dark:text-slate-400 font-medium">Company: {company}</p>}
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                          Delivery
                        </span>
                        <strong className="text-slate-900 dark:text-slate-100">{location}</strong>
                        <p className="text-slate-500 dark:text-slate-400">{delivery}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700 dark:text-slate-300">
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Primary Usage</span>
                        <span className="font-bold text-slate-900 dark:text-slate-100">{primaryUsage}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Performance Tier</span>
                        <span className="font-bold text-[#0059bb] dark:text-blue-400">{workloadTier}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Quantity</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{quantity} Desktop Unit(s)</span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Processor (CPU)</span>
                        <span className="text-slate-900 dark:text-slate-100">{cpuBrand} {cpuModel ? `(${cpuModel})` : ''}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Memory (RAM)</span>
                        <span className="text-slate-900 dark:text-slate-100">{ramCapacity} ({ramType})</span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Primary Storage</span>
                        <span className="text-slate-900 dark:text-slate-100">{primaryStorage}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Graphics (GPU)</span>
                        <span className="text-slate-900 dark:text-slate-100">{gpuRequirement} {gpuModel ? `(${gpuModel})` : ''}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Power &amp; Cooling</span>
                        <span className="text-slate-900 dark:text-slate-100">{psu} | {cooling}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Monitor &amp; Peripherals</span>
                        <span className="text-slate-900 dark:text-slate-100">{monitor} | {peripherals}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Operating System</span>
                        <span className="text-slate-900 dark:text-slate-100">{os}</span>
                      </div>
                    </div>

                    {additionalNotes && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                        <span className="text-slate-400 dark:text-slate-500 font-semibold block">Additional Notes</span>
                        <p className="text-slate-800 dark:text-slate-200 italic">{additionalNotes}</p>
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 rounded-xl text-[11px] text-blue-900 dark:text-blue-200 leading-relaxed">
                    <strong>Notice:</strong> Submitting this request sends your specifications directly to the
                    IT Kingdom database and triggers an automated quotation review. A confirmation email with
                    your reference number will be sent immediately to <strong>{email}</strong>.
                  </div>
                </div>
              )}

              {/* Form Navigation Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ChevronLeft className="size-4" />
                    <span>Back</span>
                  </button>
                ) : (
                  <div />
                )}

                {currentStep < 5 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-1.5 bg-[#0059bb] hover:bg-[#004799] text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    <span>Continue</span>
                    <ChevronRight className="size-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-400 text-white px-7 py-3 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Sending Quote Request...</span>
                      </>
                    ) : (
                      <>
                        <Check className="size-4" />
                        <span>Confirm &amp; Submit Desktop Quote</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </section>

      {/* Trust & Guarantee Section */}
      <section className="py-14 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/40">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">100% Genuine Components</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Every processor, motherboard, GPU, and PSU is sourced from verified authorized Indian distributors.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-[#cd4811] dark:text-orange-400 flex items-center justify-center shrink-0 border border-orange-100 dark:border-orange-900/40">
                <Wrench className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">Bench Stress Tested</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Every custom assembly passes thermal stress testing, memory diagnostics, and clean cable routing.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-100 dark:border-emerald-900/40">
                <FileText className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">Official GST Tax Invoice</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Tax compliant 18% GST invoices with complete serial number tracking for corporate tax input credit.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
