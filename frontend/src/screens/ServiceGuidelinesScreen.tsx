import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ShieldCheck, Clock, FileText, CheckCircle2, AlertTriangle, Phone, MessageSquare } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppUrl } from '../lib/content';

interface ServiceGuidelinesScreenProps {
  onOpenBooking?: () => void;
}

export const ServiceGuidelinesScreen: React.FC<ServiceGuidelinesScreenProps> = ({ onOpenBooking }) => {
  const { settings } = useSettings();
  const whatsappUrl = buildWhatsAppUrl(settings, 'Hi IT Kingdom, I have a query regarding your service guidelines.');

  return (
    <div className="min-h-screen bg-[#f8f9ff] dark:bg-[#071324] text-[#0b1c30] dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <Helmet>
        <title>Service Guidelines &amp; Repair Protocols | IT Kingdom Bengaluru</title>
        <meta
          name="description"
          content="Review IT Kingdom's service guidelines, bench diagnostic procedures, data confidentiality policies, and hardware warranties for laptop repairs in Bengaluru."
        />
        <link rel="canonical" href="https://itkingdom.in/service-guidelines" />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-10">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 text-[#0059bb] dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="size-4" />
            <span>Customer Service Protocol</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-headline font-extrabold tracking-tight">
            IT Kingdom Service Guidelines
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Clear, transparent operational guidelines governing bench diagnostics, customer data privacy, quotation approvals, and hardware warranties across Bengaluru.
          </p>
        </div>

        {/* Section 1: Device Intake & Unique Token */}
        <div className="bg-white dark:bg-[#0f172a] rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center text-[#0059bb] dark:text-blue-400">
              <FileText className="size-5" />
            </div>
            <h2 className="text-xl font-bold font-headline">1. Device Intake &amp; Token Generation</h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Every device received at our Kengeri workshop or collected via doorstep technician dispatch is tagged with an atomic reference token (e.g. <code>ITK-YYYYMM-NNNN</code>). Customers receive an immediate confirmation via email and SMS/WhatsApp with live timeline tracking.
          </p>
          <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-5">
            <li>Physical cosmetic inspection and serial number recording are performed during intake.</li>
            <li>Customers should retain power adapters and chargers for non-standard or gaming laptops.</li>
            <li>Token reference is required for all status inquiries and device pickup handovers.</li>
          </ul>
        </div>

        {/* Section 2: Chip-Level Diagnostic & Transparent Quotation */}
        <div className="bg-white dark:bg-[#0f172a] rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-5" />
            </div>
            <h2 className="text-xl font-bold font-headline">2. Diagnostics &amp; Customer Approval</h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Our diagnostic team inspects motherboards, display rails, battery health, and storage modules. No repair work or spare part replacement commences without explicit customer approval via WhatsApp, phone, or email.
          </p>
          <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-5">
            <li>Quotation details and turnaround timeline are communicated prior to proceeding with repairs.</li>
            <li>If a customer declines the suggested repair, the device is reassembled in safe status and made available for return or workshop collection.</li>
            <li>All quotations include detailed breakdowns of genuine spares and diagnostic labor.</li>
          </ul>
        </div>

        {/* Section 3: Data Safety & Confidentiality */}
        <div className="bg-white dark:bg-[#0f172a] rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/60 flex items-center justify-center text-[#cd4811] dark:text-orange-400">
              <AlertTriangle className="size-5" />
            </div>
            <h2 className="text-xl font-bold font-headline">3. Customer Data Protection &amp; Confidentiality</h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            In compliance with the Digital Personal Data Protection (DPDP) Act, customer storage media (SSD, NVMe, HDD) is strictly respected. Technicians do not access, copy, or browse personal files unless specifically requested for OS recovery or verified data migration.
          </p>
          <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-5">
            <li>Customers are strongly encouraged to maintain backups of crucial files prior to handing over hardware.</li>
            <li>For severe OS corruption or storage degradation, backup options are discussed before formatting.</li>
            <li>Storage drives can be detached during walk-in diagnostics upon customer request whenever technically feasible.</li>
          </ul>
        </div>

        {/* Section 4: Warranty & Service Areas */}
        <div className="bg-white dark:bg-[#0f172a] rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Clock className="size-5" />
            </div>
            <h2 className="text-xl font-bold font-headline">4. Warranties &amp; Service Coverage</h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Genuine spare parts carry manufacturer warranty periods (typically 3 months to 3 years depending on component). We service Kengeri (560060), Nagarabhavi (560072), RR Nagar (560098), Ullal (560056), and wider Bengaluru zones.
          </p>
          <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-5">
            <li>Warranty stickers must remain intact on replaced internal parts.</li>
            <li>Warranty excludes subsequent physical shock, liquid ingress, or unauthorized third-party tampering.</li>
            <li>Completed devices should be claimed within 30 days of readiness notification.</li>
          </ul>
        </div>

        {/* Contact Desk CTA */}
        <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-blue-900 to-[#0059bb] text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg font-bold">Have Questions About a Repair or Warranty?</h3>
            <p className="text-xs text-blue-100 max-w-md">
              Speak directly with our technical team in Kengeri, Bengaluru.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 justify-center">
            {onOpenBooking && (
              <button
                type="button"
                onClick={onOpenBooking}
                className="px-5 py-2.5 rounded-xl bg-white text-[#0059bb] text-xs font-bold hover:bg-blue-50 transition-colors shadow-xs cursor-pointer"
              >
                Book Diagnostic
              </button>
            )}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-emerald-600 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
            >
              <MessageSquare className="size-4" />
              <span>WhatsApp Tech Desk</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceGuidelinesScreen;
