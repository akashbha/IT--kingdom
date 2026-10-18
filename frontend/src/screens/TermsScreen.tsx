import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { FileCheck, Shield, AlertTriangle, Scale, Clock, Receipt, MapPin } from 'lucide-react';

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
        item: 'https://itkingdom.in/terms-and-conditions',
      },
    ],
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Terms of Service & Repair Warranties | IT Kingdom Bengaluru"
        description="Review the official service agreement, repair warranty terms, GST billing guidelines, and customer data backup policies of IT Kingdom Bengaluru."
        canonicalPath="/terms-and-conditions"
        schema={breadcrumbSchema}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#717786] font-medium">
          <Link to="/" className="hover:text-[#0059bb] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#0b1c30] font-bold">Terms &amp; Conditions</span>
        </nav>

        {/* Page Header */}
        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#eff4ff] text-[#0059bb] text-xs font-bold border border-[#dce9ff]">
            <Scale className="size-4" />
            <span>COMMERCIAL &amp; SERVICE AGREEMENT</span>
          </div>
          <h1 className="font-headline font-extrabold text-3xl sm:text-4xl text-[#0b1c30] tracking-tight">
            Terms of Service &amp; Hardware Warranty Policies
          </h1>
          <p className="text-xs sm:text-sm text-[#414754]">
            Effective Date: October 18, 2026 · IT Kingdom Bengaluru Operations
          </p>
        </header>

        {/* Highlight Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white rounded-2xl border border-[#e5eeff] shadow-2xs space-y-1.5">
            <Shield className="size-5 text-[#0059bb]" />
            <h3 className="font-headline font-bold text-xs text-[#0b1c30]">Written Warranty</h3>
            <p className="text-[11px] text-[#414754] leading-relaxed">
              Every screen, battery, and BGA rework is backed by an explicit serial-tracked warranty card.
            </p>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-[#e5eeff] shadow-2xs space-y-1.5">
            <Receipt className="size-5 text-[#0059bb]" />
            <h3 className="font-headline font-bold text-xs text-[#0b1c30]">100% GST Invoicing</h3>
            <p className="text-[11px] text-[#414754] leading-relaxed">
              Official HSN/SAC coded tax invoices enabling full 18% B2B input tax credit reimbursement.
            </p>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-[#e5eeff] shadow-2xs space-y-1.5">
            <Clock className="size-5 text-[#0059bb]" />
            <h3 className="font-headline font-bold text-xs text-[#0b1c30]">Clear Estimates</h3>
            <p className="text-[11px] text-[#414754] leading-relaxed">
              No hidden fees. Component quotes are confirmed with customers prior to micro-soldering or parts fitting.
            </p>
          </div>
        </div>

        {/* Terms Body */}
        <article className="bg-white rounded-3xl p-6 sm:p-10 border border-[#e5eeff] shadow-xs space-y-8 text-sm sm:text-base text-[#414754] leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              1. Acceptance &amp; Scope of Service
            </h2>
            <p>
              By accessing this website, booking a doorstep pickup, placing a hardware order, or submitting a device to our Indiranagar or Chandra Layout diagnostic centers, you enter into a binding service agreement with IT Kingdom.
            </p>
            <p>
              Our offerings encompass: laptop hardware diagnostics and micro-soldering; genuine component replacements (screens, keyboards, batteries, logic boards); enterprise networking installations; commercial CCTV deployment; and corporate Annual Maintenance Contracts (AMC).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              2. Diagnostic Bench Inspections &amp; Quotation Approvals
            </h2>
            <p>
              We provide free initial bench diagnostics for walk-in and pickup repairs across Bengaluru. Upon completing thermal tracing and microscopic circuit inspection:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm">
              <li>Our engineers provide an itemized repair estimate including parts, labor, and applicable GST.</li>
              <li>No repair work or component replacement commences without explicit customer approval via SMS, WhatsApp, or phone.</li>
              <li>If a customer declines the repair estimate, the device is returned intact with zero bench inspection fees (nominal doorstep transit fees may apply for outside standard coverage zones).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              3. Repair Warranties &amp; Coverage Specifications
            </h2>
            <p>
              All hardware services completed by IT Kingdom carry defined warranty terms from the date of final delivery:
            </p>
            <div className="overflow-x-auto my-4 rounded-xl border border-[#e5eeff]">
              <table className="min-w-full text-xs sm:text-sm divide-y divide-[#e5eeff]">
                <thead className="bg-[#f0f4fa] text-[#0b1c30] font-bold">
                  <tr>
                    <th className="px-4 py-3 text-left">Service / Product Category</th>
                    <th className="px-4 py-3 text-left">Standard Warranty Period</th>
                    <th className="px-4 py-3 text-left">Coverage Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f4fa] bg-white">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-[#0b1c30]">OEM Laptop Screen Replacement</td>
                    <td className="px-4 py-3 text-[#0059bb] font-bold">6 Months</td>
                    <td className="px-4 py-3">Internal display lines, backlight failure, digitizer faults.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-[#0b1c30]">Grade-A OEM Battery Swaps</td>
                    <td className="px-4 py-3 text-[#0059bb] font-bold">1 Year</td>
                    <td className="px-4 py-3">Capacity degradation (&gt;30%), cell failure, premature drain.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-[#0b1c30]">Chip-Level Logic Board BGA Rework</td>
                    <td className="px-4 py-3 text-[#0059bb] font-bold">3 Months</td>
                    <td className="px-4 py-3">Soldered power rails, PMIC chips, replaced discrete MOSFETs.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-[#0b1c30]">Certified Refurbished Laptops</td>
                    <td className="px-4 py-3 text-[#0059bb] font-bold">1 Year</td>
                    <td className="px-4 py-3">Comprehensive hardware warranty on motherboard, screen, and storage.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs sm:text-sm text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="size-4 text-amber-700 shrink-0" />
                <span>Warranty Exclusions</span>
              </div>
              <p>
                Warranties do NOT cover: physical cracking or impact damage occurring post-delivery; secondary liquid spillage; electrical surges from non-certified third-party charging bricks; or unauthorized repair attempts by third parties that break IT Kingdom warranty security seals.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              4. Customer Data Responsibility &amp; Backups
            </h2>
            <p>
              While our technicians follow strict non-disclosure procedures and air-gap customer storage drives whenever possible, hardware failures (such as dying controllers, failing read/write heads, or electrical shorts) can inherently destabilize storage media.
            </p>
            <p className="font-semibold text-[#0b1c30]">
              Customers are solely responsible for backing up all confidential, personal, and business data before submitting equipment. IT Kingdom cannot be held liable for pre-existing filesystem decay, corrupted bitlocker keys, or media degradation existing prior to lab bench intake.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              5. GST Invoicing, Payments &amp; Delivery
            </h2>
            <p>
              All retail sales, refurbished machines, parts replacements, and corporate AMCs are billed with authentic Goods and Services Tax (GST) invoices. Payment is due upon satisfactory completion of repairs or hardware delivery. We accept UPI, NEFT/RTGS, corporate bank transfer, and major credit cards.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              6. Unclaimed Equipment Policy
            </h2>
            <p>
              Repaired or diagnosed equipment must be collected within 60 days following completion notice. Devices remaining unclaimed after 60 calendar days despite repeated SMS, email, and phone contact will be moved to long-term bonded storage and may incur reasonable storage fees or disposal in accordance with Karnataka state commercial laws.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              7. Governing Law &amp; Jurisdiction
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
