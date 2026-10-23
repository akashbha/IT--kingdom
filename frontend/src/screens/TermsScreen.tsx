import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { Shield, AlertTriangle, Scale, Clock, Receipt } from 'lucide-react';

export const TermsScreen: React.FC = () => {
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
        name: 'Terms and Conditions',
        item: 'https://itkingdom.in/terms',
      },
    ],
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 py-10 transition-colors duration-200">
      <SEO
        title="Terms of Service | IT Kingdom Bengaluru"
        description="Review terms of service, payment policies, device intake terms, and service conditions for computer repairs and IT services at IT Kingdom."
        canonicalPath="/terms"
        schema={breadcrumbSchema}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-slate-100 font-bold">Terms &amp; Conditions</span>
        </nav>

        {/* Page Header */}
        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-400 text-xs font-bold border border-blue-100 dark:border-blue-900/50">
            <Scale className="size-4" />
            <span>COMMERCIAL &amp; SERVICE AGREEMENT</span>
          </div>
          <h1 className="font-headline font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-slate-100 tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Effective Date: October 18, 2026 · IT Kingdom Bengaluru Operations
          </p>
        </header>

        {/* Highlight Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
            <Shield className="size-5 text-[#0059bb] dark:text-blue-400" />
            <h3 className="font-headline font-bold text-xs text-slate-900 dark:text-slate-100">Service Documentation</h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Replaced components and service labor details are itemized on your official service receipt.
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
            <Receipt className="size-5 text-[#0059bb] dark:text-blue-400" />
            <h3 className="font-headline font-bold text-xs text-slate-900 dark:text-slate-100">100% GST Invoicing</h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Official HSN/SAC coded tax invoices enabling full 18% B2B input tax credit reimbursement.
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
            <Clock className="size-5 text-[#0059bb] dark:text-blue-400" />
            <h3 className="font-headline font-bold text-xs text-slate-900 dark:text-slate-100">Clear Estimates</h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              No hidden fees. Component quotes are confirmed with customers prior to proceeding with repair work.
            </p>
          </div>
        </div>

        {/* Terms Body */}
        <article className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-xs space-y-8 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              1. Acceptance &amp; Scope of Service
            </h2>
            <p>
              By accessing this website, booking a doorstep pickup, placing a hardware order, or submitting a device to IT Kingdom, you enter into a binding service agreement.
            </p>
            <p>
              Our offerings encompass: laptop hardware diagnostics and component replacements; enterprise networking installations; commercial CCTV deployment; and corporate IT maintenance.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              2. Diagnostic Inspections &amp; Quotation Approvals
            </h2>
            <p>
              We provide initial diagnostics for walk-in and pickup repairs across Bengaluru. Upon completing technical inspection:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm">
              <li>Our technicians provide an itemized repair estimate including parts, labor, and applicable GST.</li>
              <li>No repair work or component replacement commences without explicit customer approval via SMS, WhatsApp, or phone.</li>
              <li>If a customer declines the repair estimate, the device is returned intact with zero inspection fees (nominal doorstep transit fees may apply outside standard coverage zones).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              3. Service Terms &amp; Component Coverage
            </h2>
            <p>
              Component coverage for replaced parts and service labor is provided strictly as stated on your invoice.
            </p>
            <p>
              To claim service support, the customer must present the original invoice or booking reference. Coverage applies to defects in the specific component replaced or workmanship directly related to the service performed.
            </p>
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-800/60 text-xs sm:text-sm text-amber-900 dark:text-amber-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="size-4 text-amber-700 dark:text-amber-400 shrink-0" />
                <span>Coverage Exclusions</span>
              </div>
              <p>
                Coverage does not apply to: physical cracking or impact damage occurring post-delivery; secondary liquid spillage; electrical surges; or unauthorized repair attempts by third parties that break security tamper seals.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              4. Customer Data Responsibility &amp; Backups
            </h2>
            <p>
              While our technicians follow strict non-disclosure procedures and keep customer storage drives disconnected whenever possible, hardware failures (such as dying controllers, failing read/write heads, or electrical shorts) can inherently destabilize storage media.
            </p>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              Customers are solely responsible for backing up all confidential, personal, and business data before submitting equipment. IT Kingdom cannot be held liable for pre-existing filesystem decay, corrupted bitlocker keys, or media degradation existing prior to intake.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              5. GST Invoicing, Payments &amp; Delivery
            </h2>
            <p>
              All retail sales, refurbished machines, parts replacements, and corporate maintenance contracts are billed with authentic Goods and Services Tax (GST) invoices. Payment is due upon satisfactory completion of repairs or hardware delivery. We accept UPI, NEFT/RTGS, corporate bank transfer, and major credit cards.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              6. Unclaimed Equipment Policy
            </h2>
            <p>
              Repaired or diagnosed equipment must be collected within 60 days following completion notice. Devices remaining unclaimed after 60 calendar days despite repeated SMS, email, and phone contact will be moved to long-term storage and may incur reasonable storage fees or disposition in accordance with applicable state commercial laws.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              7. Limitation of Liability
            </h2>
            <p>
              To the maximum extent permitted by applicable Indian law, the total cumulative liability of IT Kingdom, its technicians, and directors for any claim arising out of or related to our service is limited strictly to the amount actually paid by the customer for the specific diagnostic or repair service. In no event shall we be liable for indirect, incidental, consequential, loss of profits, or business interruption damages.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
              8. Governing Law &amp; Jurisdiction
            </h2>
            <p>
              These terms are governed by and construed in accordance with the laws of India. Any disputes arising in connection with services rendered or hardware supplied shall be subject to the exclusive jurisdiction of the competent courts of Bengaluru, Karnataka, India.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
};
