import React from 'react';
import { SEO } from '../components/SEO';
import { RefreshCw, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const RefundPolicyScreen: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F7F5F2] text-[#11181E] py-12 px-4 lg:px-8">
      <SEO
        title="Refund & Cancellation Policy | IT Kingdom Bengaluru"
        description="Official refund and cancellation policy for hardware purchases, diagnostic bookings, and doorstep repair services at IT Kingdom."
        canonicalPath="/refund"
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
              <RefreshCw className="size-6 text-[#C49A4A]" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Customer Protection</span>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#11181E]">Refund & Cancellation Policy</h1>
            </div>
          </div>

          <div className="prose prose-slate max-w-none text-sm text-[#3D4F5F] leading-relaxed space-y-6">
            <p>
              At IT Kingdom Bengaluru, customer satisfaction and transparent transactions are core to our service. This Refund & Cancellation Policy outlines the guidelines for online orders, doorstep repair service cancellations, and replacement warranties.
            </p>

            <h2 className="font-serif text-lg font-bold text-[#11181E]">1. Online Hardware & Spares Orders</h2>
            <p>
              Orders placed through our store can be cancelled before technician dispatch or carrier shipping with a 100% full refund credited to the original payment source (via Razorpay) within 5–7 working days. If an item received is defective or damaged in transit, notify us within 48 hours for immediate replacement or full reimbursement.
            </p>

            <h2 className="font-serif text-lg font-bold text-[#11181E]">2. Doorstep Service Booking Cancellation</h2>
            <p>
              Repair appointments can be rescheduled or cancelled without fee up to 2 hours prior to the technician's scheduled arrival window. Once a technician has arrived on-site and commenced diagnostic disassembly, the baseline diagnostic inspection is conducted.
            </p>

            <h2 className="font-serif text-lg font-bold text-[#11181E]">3. Repair Warranty Claims & Free Rectification</h2>
            <p>
              All hardware repairs carry a replacement warranty (up to 1 Year depending on component tier). If the serviced component malfunctions during the warranty window, IT Kingdom provides priority free diagnostics and part replacement at zero service charge.
            </p>

            <h2 className="font-serif text-lg font-bold text-[#11181E]">4. Refund Processing Timelines</h2>
            <p>
              Approved refunds are credited directly to the customer's bank account or payment card via our payment gateway within 5 to 7 business days, accompanied by an official credit note reference.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefundPolicyScreen;
