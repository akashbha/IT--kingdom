import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { useSettings } from '../context/SettingsContext';
import { ShieldCheck, Lock, Eye, FileText } from 'lucide-react';

export const PrivacyPolicyScreen: React.FC = () => {
  const { settings } = useSettings();
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://itkingdom.in/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Privacy Policy',
        item: 'https://itkingdom.in/privacy',
      },
    ],
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 py-10 transition-colors duration-200">
      <SEO
        title="Privacy Policy | IT Kingdom Bengaluru"
        description="Read how IT Kingdom collects, uses, and safeguards customer data, device information, and service communications in accordance with Indian laws."
        canonicalPath="/privacy"
        schema={breadcrumbSchema}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-slate-100 font-bold">Privacy Policy</span>
        </nav>

        {/* Page Header */}
        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-400 text-xs font-bold border border-blue-100 dark:border-blue-900/50">
            <ShieldCheck className="size-4" />
            <span>CONFIDENTIALITY &amp; COMPLIANCE</span>
          </div>
          <h1 className="font-headline font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-slate-100 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Effective Date: October 18, 2026 · Registered under Karnataka Commercial Guidelines
          </p>
        </header>

        {/* Core Principles Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
            <Lock className="size-5 text-[#0059bb] dark:text-blue-400" />
            <h3 className="font-headline font-bold text-xs text-slate-900 dark:text-slate-100">Data Confidentiality</h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Storage drives remain private during hardware repair. Technicians do not browse personal files.
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
            <Eye className="size-5 text-[#0059bb] dark:text-blue-400" />
            <h3 className="font-headline font-bold text-xs text-slate-900 dark:text-slate-100">No Data Selling</h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              We never sell or rent customer phone numbers or business information to third-party telemarketers.
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
            <FileText className="size-5 text-[#0059bb] dark:text-blue-400" />
            <h3 className="font-headline font-bold text-xs text-slate-900 dark:text-slate-100">DPDP Act Compliance</h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Full compliance with India's Digital Personal Data Protection standards and customer grievance rights.
            </p>
          </div>
        </div>

        {/* Policy Body */}
        <article className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-xs space-y-8 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              1. Business Information &amp; Scope
            </h2>
            <p>
              IT Kingdom ("we", "our", or "us") operates the website{' '}
              <a href="https://itkingdom.in" className="text-[#0059bb] dark:text-blue-400 underline font-semibold">
                https://itkingdom.in
              </a>
              , providing IT hardware sales, CCTV deployments, network infrastructure cabling, and computer repair services across Bengaluru, Karnataka, India.
            </p>
            <p>
              This Privacy Policy explains how we collect, handle, protect, and process information when you interact with our website, book diagnostic appointments, request GST quotes, or contact our service desk.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              2. Information We Collect
            </h2>
            <p>We only collect information necessary to fulfill your technical service and hardware inquiries:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm">
              <li>
                <strong>Customer Contact Information:</strong> Name, 10-digit mobile phone number, email address, and pickup/delivery address across Bengaluru localities.
              </li>
              <li>
                <strong>Device &amp; Repair Details:</strong> Laptop brand, serial/service tag, fault descriptions, error symptoms, and assigned booking reference IDs.
              </li>
              <li>
                <strong>Business &amp; Tax Information:</strong> Company name and GSTIN provided for official tax invoices.
              </li>
              <li>
                <strong>Usage &amp; Interaction Data:</strong> Anonymized interaction metrics to improve site performance.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              3. Service Non-Disclosure &amp; Device Storage Confidentiality
            </h2>
            <p>
              We treat client hard drives and flash storage with utmost confidentiality:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm">
              <li>Operating system passwords are not requested for hardware repairs unless software diagnosis is specifically authorized.</li>
              <li>Customer data is never cloned, copied, or stored on external media unless explicit data recovery service has been contracted.</li>
              <li>Customer storage media is kept disconnected during routine hardware handling and board inspections.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              4. How We Use Collected Information
            </h2>
            <p>Your details are utilized strictly for technical service execution:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm">
              <li>Scheduling technician doorstep pickup and return delivery across Bengaluru.</li>
              <li>Providing status updates and diagnostic findings via SMS, WhatsApp, or phone.</li>
              <li>Generating compliant GST tax invoices and accounting documentation.</li>
              <li>Maintaining service and parts coverage records as stated on invoices.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              5. Customer Rights &amp; Grievance Redressal
            </h2>
            <p>
              In accordance with the Digital Personal Data Protection (DPDP) Act, 2023, you have the right to review, update, or request deletion of your contact records once statutory GST accounting requirements have elapsed. For privacy inquiries or data requests, contact our desk at itkingdom.support.in@gmail.com.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
};
