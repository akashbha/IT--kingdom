import React, { useState } from 'react';
import { SEO } from '../components/SEO';
import { useSettings } from '../context/SettingsContext';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { motion, AnimatePresence, useReducedMotion, type Variants } from 'motion/react';
import { z } from 'zod';
import {
  Building2,
  Package,
  Wrench,
  ShieldCheck,
  FileText,
  UserCheck,
  Truck,
  CheckCircle2,
  ArrowRight,
  Recycle,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface CorporateScreenProps {
  onOpenBooking: () => void;
}

const b2bFormSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, 'Company / Organization name must be at least 2 characters')
    .max(100, 'Company name is too long'),
  contactName: z
    .string()
    .trim()
    .min(2, 'Contact person name must be at least 2 characters')
    .max(100, 'Contact person name is too long'),
  email: z
    .string()
    .trim()
    .email('Valid work email address is required'),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  requirementType: z
    .string()
    .min(1, 'Please select a requirement type'),
  projectDetails: z
    .string()
    .trim()
    .min(10, 'Project details must be at least 10 characters')
    .max(2000, 'Project details cannot exceed 2000 characters'),
});

type B2BFormData = z.infer<typeof b2bFormSchema>;
type FormErrors = Partial<Record<keyof B2BFormData, string>>;

interface PillarItem {
  id: string;
  tag: string;
  title: string;
  dropdownValue: string;
  description: string;
  icon: React.ElementType;
  features: string[];
}

const PILLARS: PillarItem[] = [
  {
    id: 'bulk-hardware',
    tag: 'Pillar 01',
    title: 'Bulk Hardware Procurement',
    dropdownValue: 'Bulk Hardware Procurement (Laptops / Desktops / Printers)',
    description:
      'Brand-new & certified refurbished enterprise laptops, developer desktops, laser printers, 4K CCTV arrays, and networking equipment at volume corporate pricing with 18% GST input credit.',
    icon: Package,
    features: [
      'Dell, HP, Lenovo enterprise fleets',
      'Pre-configured OS, BIOS, & domain joining',
      'Flexible staggered delivery schedules',
    ],
  },
  {
    id: 'amc',
    tag: 'Pillar 02',
    title: 'Annual Maintenance Contracts',
    dropdownValue: 'Annual Maintenance Contracts (AMC)',
    description:
      'Guaranteed priority SLA support, on-site certified engineers, periodic preventive cleaning, antivirus updates, thermal servicing, and standby loaner machines to keep teams productive.',
    icon: Wrench,
    features: [
      '2-hour to 4-hour emergency SLA response',
      'Unlimited breakdown visits & loaner laptops',
      'Network, firewall, & printer coverage',
    ],
  },
  {
    id: 'asset-management',
    tag: 'Pillar 03',
    title: 'IT Asset Management',
    dropdownValue: 'IT Asset Management',
    description:
      'End-to-end IT lifecycle oversight: employee onboarding deployment, asset tagging, remote telemetry tracking, DoD-grade secure data wiping, and certified green e-waste recycling.',
    icon: Recycle,
    features: [
      'NIST 800-88 compliant data wiping certificates',
      'Authorized e-waste recycling documentation',
      'Asset buyback and trade-in valuations',
    ],
  },
];

const easeCurve: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export const CorporateScreen: React.FC<CorporateScreenProps> = ({ onOpenBooking }) => {
  const { settings } = useSettings();
  const shouldReduceMotion = useReducedMotion();

  const [formData, setFormData] = useState<B2BFormData>({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    requirementType: '',
    projectDetails: '',
  });

  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [website, setWebsite] = useState(''); // honeypot
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [apiError, setApiError] = useState('');
  const [submissionSuccessData, setSubmissionSuccessData] = useState<{
    contactName: string;
    requirementType: string;
    leadId?: string;
  } | null>(null);

  const handleSelectPillar = (pillarValue: string) => {
    setFormData((prev) => ({ ...prev, requirementType: pillarValue }));
    setFormErrors((prev) => ({ ...prev, requirementType: undefined }));

    const formElement = document.getElementById('consultation-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleInputChange = (field: keyof B2BFormData, value: string) => {
    let cleanValue = value;
    if (field === 'phone') {
      // Keep only digits and max 10
      cleanValue = value.replace(/\D/g, '').slice(0, 10);
    }

    setFormData((prev) => ({ ...prev, [field]: cleanValue }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (apiError) {
      setApiError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (website) return; // Silent discard for bot submission

    setApiError('');

    const validation = b2bFormSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: FormErrors = {};
      for (const issue of validation.error.issues) {
        const fieldName = issue.path[0] as keyof B2BFormData;
        if (!fieldErrors[fieldName]) {
          fieldErrors[fieldName] = issue.message;
        }
      }
      setFormErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        company: formData.companyName.trim(),
        companyName: formData.companyName.trim(),
        contactName: formData.contactName.trim(),
        name: formData.contactName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        requirementType: formData.requirementType.trim(),
        serviceCategory: formData.requirementType.trim(),
        projectDetails: formData.projectDetails.trim(),
        message: formData.projectDetails.trim(),
        source: 'B2B',
        website: '',
      };

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success !== false) {
        setSubmissionSuccessData({
          contactName: formData.contactName.trim(),
          requirementType: formData.requirementType.trim(),
          leadId: data.leadId || data.tokenId,
        });
        setIsSubmitted(true);
      } else {
        const errMessage =
          data.message ||
          (data.errors && data.errors[0]?.message) ||
          'Failed to submit consultation request. Please check your information or try again.';
        setApiError(errMessage);
      }
    } catch {
      setApiError('Unable to submit inquiry at this moment. Please call our corporate desk directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 20 },
    visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.7,
        delay: shouldReduceMotion ? 0 : index * 0.12,
        ease: easeCurve,
      },
    }),
  };

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-[#11181E]">
      <SEO
        title="Corporate IT Procurement & Support | IT Kingdom Bengaluru"
        description="IT procurement, bulk laptops, workstations, Annual Maintenance Contracts (AMC), and IT asset lifecycle management for businesses in Bengaluru."
        canonicalPath="/corporate-b2b"
      />

      {/* HERO SECTION */}
      <section className="w-full bg-[#1A2B3C] text-white py-16 lg:py-20 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[radial-gradient(#C49A4A_1px,transparent_1px)] [background-size:24px_24px]"
        />

        <div className="max-w-7xl mx-auto px-4 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#C49A4A] border border-white/10">
              <Building2 className="size-3.5 text-[#C49A4A]" />
              <span>B2B &amp; Enterprise IT Partner</span>
            </span>

            <h1 className="font-serif font-bold text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.12]">
              IT Procurement &amp; Support for Businesses — One Partner, Zero Downtime.
            </h1>

            <p className="font-sans text-base sm:text-lg text-[#E5E1DA] leading-relaxed">
              We manage the entire technology lifecycle for startups, growing companies, and educational institutions across Bengaluru. From bulk workstation rollouts to priority on-site AMCs and certified asset disposal.
            </p>

            <div className="pt-2">
              <a
                href="#consultation-form"
                className="px-8 py-3.5 rounded-xl bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] font-bold text-sm shadow-md transition-all inline-flex items-center gap-2"
              >
                <span>Schedule a Corporate Consultation</span>
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* THREE PILLARS AS LARGE INTERACTIVE CARDS */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Enterprise Capabilities</span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#11181E]">
            Three Pillars of Business IT Support
          </h2>
          <p className="text-sm text-[#3D4F5F] font-sans">
            Modular enterprise services scaled to your company's headcount and infrastructure complexity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PILLARS.map((pillar, idx) => {
            const IconComponent = pillar.icon;
            return (
              <motion.div
                key={pillar.id}
                custom={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={cardVariants}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                onClick={() => handleSelectPillar(pillar.dropdownValue)}
                className="bg-white rounded-3xl p-8 border border-[#E5E1DA] shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col justify-between group cursor-pointer"
              >
                <div className="space-y-4">
                  <div className="size-14 rounded-2xl bg-[#1A2B3C]/5 text-[#1A2B3C] group-hover:bg-[#1A2B3C] group-hover:text-[#C49A4A] transition-colors flex items-center justify-center">
                    <IconComponent className="size-7" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">{pillar.tag}</span>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#11181E]">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3D4F5F] font-sans leading-relaxed">
                    {pillar.description}
                  </p>
                  <ul className="space-y-2 pt-2 text-xs text-[#3D4F5F]">
                    {pillar.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-center gap-2">
                        <CheckCircle2 className="size-4 text-[#C49A4A] shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectPillar(pillar.dropdownValue);
                  }}
                  className="mt-6 w-full py-2.5 px-4 rounded-xl bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <span>Request Quote / Enquire</span>
                  <ArrowRight className="size-3.5" />
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* WHY IT KINGDOM FOR BUSINESS */}
      <section className="w-full bg-[#1A2B3C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Trust Engine</span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white">
              Why IT Kingdom for Business?
            </h2>
            <p className="text-sm text-[#E5E1DA] font-sans">
              Reliable local operations in Bengaluru backed by pan-India procurement logistics.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 text-center">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <FileText className="size-8 text-[#C49A4A] mx-auto" />
              <h3 className="font-serif font-bold text-base text-white">GST-Compliant Invoicing</h3>
              <p className="text-xs text-[#E5E1DA] leading-relaxed">
                100% official tax invoicing for full 18% input credit reconciliation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <UserCheck className="size-8 text-[#C49A4A] mx-auto" />
              <h3 className="font-serif font-bold text-base text-white">Dedicated Account Manager</h3>
              <p className="text-xs text-[#E5E1DA] leading-relaxed">
                Direct phone &amp; WhatsApp escalation point for all support tickets.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <Truck className="size-8 text-[#C49A4A] mx-auto" />
              <h3 className="font-serif font-bold text-base text-white">Pan-India Logistics</h3>
              <p className="text-xs text-[#E5E1DA] leading-relaxed">
                Fast courier dispatch to remote employees and branch offices nationwide.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <Wrench className="size-8 text-[#C49A4A] mx-auto" />
              <h3 className="font-serif font-bold text-base text-white">Experienced Technicians</h3>
              <p className="text-xs text-[#E5E1DA] leading-relaxed">
                Cleanroom-trained hardware engineers with chip-level diagnostic skills.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <ShieldCheck className="size-8 text-[#C49A4A] mx-auto" />
              <h3 className="font-serif font-bold text-base text-white">Secure Data Handling</h3>
              <p className="text-xs text-[#E5E1DA] leading-relaxed">
                Binding non-disclosure agreements (NDAs) and cleanroom storage privacy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONSULTATION FORM SECTION */}
      <section className="max-w-4xl mx-auto px-4 lg:px-8 py-16 scroll-mt-24">
        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-12 border border-[#E5E1DA] shadow-lg space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Get In Touch</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#11181E]">
              Schedule a Corporate Consultation
            </h2>
            <p className="text-xs sm:text-sm text-[#3D4F5F] font-sans">
              Share your business requirements and our enterprise team will provide an itemized proposal within 4 business hours.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {isSubmitted && submissionSuccessData ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -16 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: easeCurve }}
                className="p-8 sm:p-10 bg-emerald-50/90 border border-emerald-200 rounded-2xl text-center space-y-4 text-emerald-950"
              >
                <div className="size-14 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="size-8" />
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#11181E]">
                  Consultation Request Received!
                </h3>
                <p className="text-xs sm:text-sm text-[#3D4F5F] max-w-lg mx-auto leading-relaxed">
                  Thank you, <span className="font-semibold text-[#11181E]">{submissionSuccessData.contactName}</span>. Your request for <span className="font-semibold text-[#11181E]">{submissionSuccessData.requirementType}</span> has been received. Our enterprise team will respond within 4 business hours.
                </p>
                {submissionSuccessData.leadId && (
                  <div className="pt-2">
                    <div className="text-xs font-mono font-bold text-emerald-800 bg-white py-2 px-4 rounded-xl inline-block border border-emerald-200 shadow-xs">
                      Reference ID: {submissionSuccessData.leadId}
                    </div>
                  </div>
                )}
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false);
                      setSubmissionSuccessData(null);
                      setFormData({
                        companyName: '',
                        contactName: '',
                        email: '',
                        phone: '',
                        requirementType: '',
                        projectDetails: '',
                      });
                    }}
                    className="text-xs text-[#3D4F5F] hover:text-[#11181E] underline font-medium cursor-pointer"
                  >
                    Submit another consultation enquiry
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                id="consultation-form"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -16 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: easeCurve }}
                className="space-y-6"
                noValidate
              >
                {/* Honeypot field */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                {apiError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0 text-rose-600" />
                    <span>{apiError}</span>
                  </div>
                )}

                {/* Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="b2b-company-name" className="block text-xs font-semibold text-[#11181E] mb-1.5">
                      Company / Organization Name *
                    </label>
                    <input
                      id="b2b-company-name"
                      name="companyName"
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      placeholder="e.g. Acme Technologies Pvt Ltd"
                      className={`w-full px-4 py-2.5 bg-[#F7F5F2] border rounded-xl text-xs text-[#11181E] placeholder:text-[#6B7A88] focus:outline-none focus:ring-1 focus:ring-[#C49A4A] transition-colors ${
                        formErrors.companyName ? 'border-rose-400 focus:ring-rose-400' : 'border-[#E5E1DA]'
                      }`}
                    />
                    {formErrors.companyName && (
                      <p className="text-rose-600 text-xs mt-1">{formErrors.companyName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="b2b-contact-name" className="block text-xs font-semibold text-[#11181E] mb-1.5">
                      Contact Person Name *
                    </label>
                    <input
                      id="b2b-contact-name"
                      name="contactName"
                      type="text"
                      value={formData.contactName}
                      onChange={(e) => handleInputChange('contactName', e.target.value)}
                      placeholder="e.g. Rajesh Kumar"
                      className={`w-full px-4 py-2.5 bg-[#F7F5F2] border rounded-xl text-xs text-[#11181E] placeholder:text-[#6B7A88] focus:outline-none focus:ring-1 focus:ring-[#C49A4A] transition-colors ${
                        formErrors.contactName ? 'border-rose-400 focus:ring-rose-400' : 'border-[#E5E1DA]'
                      }`}
                    />
                    {formErrors.contactName && (
                      <p className="text-rose-600 text-xs mt-1">{formErrors.contactName}</p>
                    )}
                  </div>
                </div>

                {/* Row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="b2b-email" className="block text-xs font-semibold text-[#11181E] mb-1.5">
                      Work Email Address *
                    </label>
                    <input
                      id="b2b-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="rajesh@company.com"
                      className={`w-full px-4 py-2.5 bg-[#F7F5F2] border rounded-xl text-xs text-[#11181E] placeholder:text-[#6B7A88] focus:outline-none focus:ring-1 focus:ring-[#C49A4A] transition-colors ${
                        formErrors.email ? 'border-rose-400 focus:ring-rose-400' : 'border-[#E5E1DA]'
                      }`}
                    />
                    {formErrors.email && (
                      <p className="text-rose-600 text-xs mt-1">{formErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="b2b-phone" className="block text-xs font-semibold text-[#11181E] mb-1.5">
                      Phone Number (10 digits) *
                    </label>
                    <input
                      id="b2b-phone"
                      name="phone"
                      type="tel"
                      maxLength={10}
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="9876543210"
                      className={`w-full px-4 py-2.5 bg-[#F7F5F2] border rounded-xl text-xs text-[#11181E] placeholder:text-[#6B7A88] focus:outline-none focus:ring-1 focus:ring-[#C49A4A] transition-colors ${
                        formErrors.phone ? 'border-rose-400 focus:ring-rose-400' : 'border-[#E5E1DA]'
                      }`}
                    />
                    {formErrors.phone && (
                      <p className="text-rose-600 text-xs mt-1">{formErrors.phone}</p>
                    )}
                  </div>
                </div>

                {/* Row 3 */}
                <div>
                  <label htmlFor="requirement-type-select" className="block text-xs font-semibold text-[#11181E] mb-1.5">
                    Requirement Type *
                  </label>
                  <select
                    id="requirement-type-select"
                    name="requirementType"
                    value={formData.requirementType}
                    onChange={(e) => handleInputChange('requirementType', e.target.value)}
                    className={`w-full px-4 py-2.5 bg-[#F7F5F2] border rounded-xl text-xs text-[#11181E] focus:outline-none focus:ring-1 focus:ring-[#C49A4A] transition-colors ${
                      formErrors.requirementType ? 'border-rose-400 focus:ring-rose-400' : 'border-[#E5E1DA]'
                    }`}
                  >
                    <option value="">Select a category...</option>
                    <option value="Bulk Hardware Procurement (Laptops / Desktops / Printers)">
                      Bulk Hardware Procurement (Laptops / Desktops / Printers)
                    </option>
                    <option value="Annual Maintenance Contracts (AMC)">
                      Annual Maintenance Contracts (AMC)
                    </option>
                    <option value="IT Asset Management">IT Asset Management</option>
                    <option value="Other">Other</option>
                  </select>
                  {formErrors.requirementType && (
                    <p className="text-rose-600 text-xs mt-1">{formErrors.requirementType}</p>
                  )}
                </div>

                {/* Row 4 */}
                <div>
                  <label htmlFor="b2b-project-details" className="block text-xs font-semibold text-[#11181E] mb-1.5">
                    Project Details or Quantities *
                  </label>
                  <textarea
                    id="b2b-project-details"
                    name="projectDetails"
                    rows={4}
                    value={formData.projectDetails}
                    onChange={(e) => handleInputChange('projectDetails', e.target.value)}
                    placeholder="Specify device counts, office locations, timelines or specific models..."
                    className={`w-full px-4 py-2.5 bg-[#F7F5F2] border rounded-xl text-xs text-[#11181E] placeholder:text-[#6B7A88] focus:outline-none focus:ring-1 focus:ring-[#C49A4A] transition-colors resize-y ${
                      formErrors.projectDetails ? 'border-rose-400 focus:ring-rose-400' : 'border-[#E5E1DA]'
                    }`}
                  />
                  {formErrors.projectDetails && (
                    <p className="text-rose-600 text-xs mt-1">{formErrors.projectDetails}</p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="size-4 animate-spin text-[#1A2B3C]" />
                      <span>Submitting...</span>
                    </span>
                  ) : (
                    <span>Schedule Corporate Consultation</span>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>

      <ContactCTASection onOpenBooking={onOpenBooking} />
    </div>
  );
};

export default CorporateScreen;
