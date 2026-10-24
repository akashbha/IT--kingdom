import React from 'react';
import { SEO } from '../components/SEO';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DisclaimerScreen: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F7F5F2] text-[#11181E] py-12 px-4 lg:px-8">
      <SEO
        title="Disclaimer | IT Kingdom Bengaluru"
        description="Official disclaimer for repair diagnostics, data safety, spare part warranties, and commercial IT procurement at IT Kingdom."
        canonicalPath="/disclaimer"
      />

      <div className="max-w-4xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#3D4F5F] hover:text-[#1A2B3C] mb-8 transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Home</span>
        </Link>

        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-[#E5E1DA]">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-2xl bg-[#1A2B3C]/5 text-[#1A2B3C]">
              <ShieldAlert className="size-6 text-[#C49A4A]" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Legal & Notice</span>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#11181E]">Disclaimer</h1>
            </div>
          </div>

          <div className="prose prose-slate max-w-none text-sm text-[#3D4F5F] leading-relaxed space-y-6">
            <p>
              Last updated: October 2026. The information provided by IT Kingdom Bengaluru on this website is for general informational and service booking purposes. All IT diagnostic services, hardware repairs, and spare part provisions are delivered with rigorous professional care, subject to the following terms and technical conditions.
            </p>

            <h2 className="font-serif text-lg font-bold text-[#11181E]">1. Device Diagnostics & Data Responsibility</h2>
            <p>
              While our technicians follow strict ESD-safe protocols and non-destructive diagnostic methods, customers are advised to back up critical data prior to submitting storage devices, laptops, or desktops for repair. IT Kingdom is not liable for data loss occurring as a result of pre-existing storage drive degradation, NAND flash failure, or ransomware corruption.
            </p>

            <h2 className="font-serif text-lg font-bold text-[#11181E]">2. Spare Parts & Manufacturer Trademarks</h2>
            <p>
              Dell, HP, Lenovo, Acer, ASUS, Apple, MacBook, Intel, AMD, Cisco, CP PLUS, and Hikvision are registered trademarks of their respective owners. IT Kingdom operates as an independent IT service and hardware sales facility. References to brand names are made solely for compatibility and service identification purposes.
            </p>

            <h2 className="font-serif text-lg font-bold text-[#11181E]">3. Quotations & Diagnostic Estimates</h2>
            <p>
              In accordance with our transparent service policy, repair estimates are provided after physical inspection of the hardware. No quote is finalized until our bench engineers complete component diagnostics. All commercial sales are accompanied by official GST-compliant tax invoices.
            </p>

            <h2 className="font-serif text-lg font-bold text-[#11181E]">4. Warranty Limitations</h2>
            <p>
              Warranties on replacement screens, batteries, keyboards, and components cover manufacturing and operational defects during the stated warranty window. Physical accidental damage, liquid ingress after handover, or unauthorized tampering by third parties voids the warranty coverage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerScreen;
