import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { useSettings } from '../context/SettingsContext';
import { ShieldCheck, Lock, Eye, FileText, CheckCircle2, AlertCircle, Mail, Phone, MapPin } from 'lucide-react';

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
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Privacy Policy & Data Protection | IT Kingdom Bengaluru"
        description="Official privacy policy and customer data protection standards for IT Kingdom Bengaluru. Learn about our repair lab data confidentiality and Google AdSense cookie disclosures."
        canonicalPath="/privacy-policy"
        schema={breadcrumbSchema}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#717786] font-medium">
          <Link to="/" className="hover:text-[#0059bb] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#0b1c30] font-bold">Privacy Policy</span>
        </nav>

        {/* Page Header */}
        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#eff4ff] text-[#0059bb] text-xs font-bold border border-[#dce9ff]">
            <ShieldCheck className="size-4" />
            <span>CONFIDENTIALITY &amp; COMPLIANCE</span>
          </div>
          <h1 className="font-headline font-extrabold text-3xl sm:text-4xl text-[#0b1c30] tracking-tight">
            Privacy Policy &amp; Data Protection Standards
          </h1>
          <p className="text-xs sm:text-sm text-[#414754]">
            Effective Date: October 18, 2026 · Registered under Karnataka Shops &amp; Commercial Establishment Act
          </p>
        </header>

        {/* Core Principles Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white rounded-2xl border border-[#e5eeff] shadow-2xs space-y-1.5">
            <Lock className="size-5 text-[#0059bb]" />
            <h3 className="font-headline font-bold text-xs text-[#0b1c30]">Zero Data Peeking</h3>
            <p className="text-[11px] text-[#414754] leading-relaxed">
              Storage drives are air-gapped during hardware bench repair. Technicians never access personal files.
            </p>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-[#e5eeff] shadow-2xs space-y-1.5">
            <Eye className="size-5 text-[#0059bb]" />
            <h3 className="font-headline font-bold text-xs text-[#0b1c30]">No Data Selling</h3>
            <p className="text-[11px] text-[#414754] leading-relaxed">
              We never sell or rent customer phone numbers or business information to third-party telemarketers.
            </p>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-[#e5eeff] shadow-2xs space-y-1.5">
            <FileText className="size-5 text-[#0059bb]" />
            <h3 className="font-headline font-bold text-xs text-[#0b1c30]">DPDP Act 2023</h3>
            <p className="text-[11px] text-[#414754] leading-relaxed">
              Full compliance with India's Digital Personal Data Protection standards and customer grievance rights.
            </p>
          </div>
        </div>

        {/* Policy Body */}
        <article className="bg-white rounded-3xl p-6 sm:p-10 border border-[#e5eeff] shadow-xs space-y-8 text-sm sm:text-base text-[#414754] leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              1. Business Information &amp; Scope
            </h2>
            <p>
              IT Kingdom ("we", "our", or "us") operates the website{' '}
              <a href="https://itkingdom.in" className="text-[#0059bb] underline font-semibold">
                https://itkingdom.in
              </a>
              , providing enterprise IT hardware sales, commercial CCTV deployments, network infrastructure cabling, and specialized chip-level laptop diagnostic services across Bengaluru, Karnataka, India.
            </p>
            <p>
              This Privacy Policy explains how we collect, handle, protect, and process information when you interact with our website, book diagnostic appointments, request GST quotes, or visit our physical hubs in Indiranagar and Chandra Layout.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              2. Information We Collect
            </h2>
            <p>We only collect information necessary to fulfill your technical service and hardware inquiries:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm">
              <li>
                <strong>Customer Contact Information:</strong> Name, 10-digit mobile phone number, email address, and pickup/delivery address across Bengaluru BBMP wards.
              </li>
              <li>
                <strong>Device &amp; Repair Details:</strong> Laptop brand, serial/service tag, fault descriptions, error symptoms, and assigned token IDs (e.g., ITK-BLR-XXXXX).
              </li>
              <li>
                <strong>Corporate Inquiries:</strong> Company legal name, GSTIN (for B2B tax invoice generation), procurement quantities, and IT infrastructure requirements.
              </li>
              <li>
                <strong>Technical Diagnostics Data:</strong> Voltages, S.M.A.R.T. drive health indicators, charging cycle counts, and logic board thermal telemetry gathered during bench inspection.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              3. Hardware Lab Non-Disclosure &amp; Device Storage Confidentiality
            </h2>
            <div className="p-4 bg-[#eff4ff] rounded-2xl border border-[#dce9ff] text-xs sm:text-sm space-y-2">
              <div className="font-bold text-[#0059bb] flex items-center gap-1.5">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>Strict Cleanroom Non-Disclosure Protocol</span>
              </div>
              <p className="text-[#213145]">
                We maintain an absolute zero-compromise policy regarding user data stored on customer laptops, workstations, and servers. During screen replacements, battery swaps, keyboard rework, and logic board micro-soldering, NVMe/SSD and SATA storage drives are physically disconnected or air-gapped where hardware architecture allows.
              </p>
              <p className="text-[#213145]">
                Technicians are contractually prohibited from opening, browsing, modifying, or copying personal or proprietary files. We strongly advise all clients to maintain independent backups prior to submitting hardware for bench repair.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              4. Cookies, Analytics &amp; Google AdSense Compliance
            </h2>
            <p>
              Our website uses cookies and similar technologies to ensure seamless site functionality, analyze web traffic, and deliver relevant technical advertising.
            </p>
            <div className="space-y-2 text-xs sm:text-sm">
              <p>
                <strong>Google AdSense &amp; DoubleClick Cookie:</strong> Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to our website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to our users based on their visit to our sites and/or other sites on the Internet.
              </p>
              <p>
                Users may opt out of personalized advertising by visiting{' '}
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0059bb] font-semibold underline"
                >
                  Google Ads Settings
                </a>
                . Alternatively, users can opt out of a third-party vendor's use of cookies for personalized advertising by visiting{' '}
                <a
                  href="https://www.aboutads.info"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0059bb] font-semibold underline"
                >
                  aboutads.info
                </a>
                .
              </p>
              <p>
                <strong>Essential Session Cookies:</strong> We utilize temporary session cookies for shopping cart memory, token lookup state, and user interface preferences. These cookies contain zero personally identifiable tracking information.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              5. How We Use and Protect Your Information
            </h2>
            <p>Collected information is used exclusively to:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm">
              <li>Coordinate doorstep technician dispatch and return delivery within Bengaluru.</li>
              <li>Communicate live diagnostic results, component quotations, and repair tokens.</li>
              <li>Generate authentic GST tax invoices compliant with Indian tax laws.</li>
              <li>Maintain warranty coverage records (6-month to 1-year replacement periods).</li>
            </ul>
            <p>
              We implement industry-standard encryption protocols (TLS/HTTPS), role-based physical access restrictions to our Bengaluru workshops, and regular security reviews.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              6. Rights Under the Digital Personal Data Protection (DPDP) Act 2023
            </h2>
            <p>
              In accordance with Indian legislation and global privacy frameworks, customers maintain the right to:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm">
              <li>Request a summary of personal contact information retained in our records.</li>
              <li>Request correction of inaccurate or outdated contact and billing details.</li>
              <li>Request erasure of contact records once warranty and statutory GST audit periods have elapsed.</li>
              <li>Withdraw consent for non-essential communications at any time.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-headline font-bold text-lg sm:text-xl text-[#0b1c30] border-b border-[#e5eeff] pb-2">
              7. Grievance Officer &amp; Official Contact Details
            </h2>
            <p>
              For privacy inquiries, data deletion requests, or questions regarding our hardware security protocols, please reach out to our designated Data Grievance Desk:
            </p>
            <div className="p-4 bg-[#f8f9ff] rounded-2xl border border-[#e5eeff] text-xs space-y-2">
              <div className="font-bold text-[#0b1c30]">IT Kingdom Data Compliance &amp; Support Desk</div>
              <div className="flex items-center gap-2 text-[#414754]">
                <Mail className="size-4 text-[#0059bb]" />
                <a href={`mailto:${settings.email || 'support@itkingdom.in'}`} className="hover:text-[#0059bb]">
                  {settings.email || 'support@itkingdom.in'}
                </a>
              </div>
              <div className="flex items-center gap-2 text-[#414754]">
                <Phone className="size-4 text-[#0059bb]" />
                <a href={`tel:${(settings.phone || '9620969619').replace(/\s+/g, '')}`} className="hover:text-[#0059bb]">
                  +91 {settings.phone || '9620969619'}
                </a>
              </div>
              <div className="flex items-center gap-2 text-[#414754]">
                <MapPin className="size-4 text-[#0059bb]" />
                <span>{settings.address || 'Bengaluru, Karnataka'}</span>
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};
