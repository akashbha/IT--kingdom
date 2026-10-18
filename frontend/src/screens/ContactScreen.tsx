import React, { useState } from 'react';
import { api } from '../services/api';

interface ContactScreenProps {
  onOpenBooking: () => void;
}

export const ContactScreen: React.FC<ContactScreenProps> = ({ onOpenBooking }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState('Laptop / Device Repair');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    api.submitContact({ name, phone, inquiryType, message }).catch((err) =>
      console.warn('Could not submit contact to API:', err)
    );
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
            DIRECT ENGINEERING ASSISTANCE
          </span>
          <h1 className="font-headline font-extrabold text-3xl md:text-4xl text-[#0b1c30] tracking-tight">
            Contact IT Kingdom Bengaluru
          </h1>
          <p className="text-base text-[#414754] mt-2 leading-relaxed">
            Reach our service desk via direct phone, WhatsApp, or visit our high-precision repair laboratories in Indiranagar and Chandra Layout.
          </p>
        </div>

        {/* 3 Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-[#e5eeff] shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-lg bg-[#dce9ff] text-[#0059bb] flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">call</span>
            </div>
            <h3 className="font-headline font-bold text-base text-[#0b1c30]">Direct Phone Line</h3>
            <p className="text-xs text-[#414754]">Speak with a senior hardware technician immediately.</p>
            <div className="pt-2">
              <a
                href="tel:09535244594"
                className="font-headline font-bold text-lg text-[#0059bb] hover:underline"
              >
                095352 44594
              </a>
              <div className="text-[11px] text-[#717786] mt-0.5">Mon - Sat · 10:00 AM - 8:30 PM</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-[#e5eeff] shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-lg bg-[#dce9ff] text-[#25D366] flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">chat</span>
            </div>
            <h3 className="font-headline font-bold text-base text-[#0b1c30]">WhatsApp Support</h3>
            <p className="text-xs text-[#414754]">Share device photos, error codes, and get instant quotes.</p>
            <div className="pt-2">
              <a
                href="https://wa.me/919535244594?text=Hi%20IT%20Kingdom,%20I%20need%20assistance"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors"
              >
                <span>Chat on WhatsApp</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </a>
              <div className="text-[11px] text-[#717786] mt-1.5">Avg Response: Under 3 Minutes</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-[#e5eeff] shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-lg bg-[#dce9ff] text-[#0059bb] flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">mail</span>
            </div>
            <h3 className="font-headline font-bold text-base text-[#0b1c30]">Corporate Inquiries</h3>
            <p className="text-xs text-[#414754]">Tenders, purchase orders, and AMC RFP contracts.</p>
            <div className="pt-2">
              <a
                href="mailto:support@itkingdom.in"
                className="font-headline font-bold text-base text-[#0059bb] hover:underline"
              >
                support@itkingdom.in
              </a>
              <div className="text-[11px] text-[#717786] mt-0.5">GST Invoices &amp; Vendor Registration</div>
            </div>
          </div>
        </div>

        {/* Two Hub Locations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Hub 1 */}
          <div className="bg-white rounded-xl p-6 border border-[#e5eeff] shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#0059bb] bg-[#eff4ff] px-2.5 py-1 rounded">
                Super Hub HQ (West Zone)
              </span>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                Precision BGA Lab
              </span>
            </div>
            <h3 className="font-headline font-bold text-lg text-[#0b1c30]">Chandra Layout Hub</h3>
            <p className="text-xs text-[#414754] leading-relaxed">
              #42, 80 Feet Road, Near Metro Station &amp; Ring Road, Chandra Layout, Vijayanagar Extension, Bengaluru, Karnataka 560040.
            </p>
            <div className="text-xs text-[#414754] space-y-1 pt-1">
              <div><strong>Timings:</strong> 10:00 AM - 8:30 PM (Mon - Sat)</div>
              <div><strong>Specialization:</strong> Micro-soldering, Logic Board Rework, Enterprise Server Testing</div>
            </div>
            <div className="pt-2">
              <a
                href="https://maps.google.com/?q=Chandra+Layout+Bengaluru"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#0059bb] hover:underline inline-flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">directions</span>
                <span>Get Driving Directions on Google Maps</span>
              </a>
            </div>
          </div>

          {/* Hub 2 */}
          <div className="bg-white rounded-xl p-6 border border-[#e5eeff] shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#0059bb] bg-[#eff4ff] px-2.5 py-1 rounded">
                East Zone Express Hub
              </span>
              <span className="text-[10px] font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                Rapid Screen &amp; Battery Lab
              </span>
            </div>
            <h3 className="font-headline font-bold text-lg text-[#0b1c30]">Indiranagar Hub</h3>
            <p className="text-xs text-[#414754] leading-relaxed">
              100 Feet Road, Opposite Metro Pillar, Indiranagar Stage 1, Bengaluru, Karnataka 560038.
            </p>
            <div className="text-xs text-[#414754] space-y-1 pt-1">
              <div><strong>Timings:</strong> 10:00 AM - 8:30 PM (Open All 7 Days)</div>
              <div><strong>Specialization:</strong> MacBook Screen &amp; Battery Swaps, Hardware Sales, Walk-in Pickup</div>
            </div>
            <div className="pt-2">
              <a
                href="https://maps.google.com/?q=100+Feet+Road+Indiranagar+Bengaluru"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#0059bb] hover:underline inline-flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">directions</span>
                <span>Get Driving Directions on Google Maps</span>
              </a>
            </div>
          </div>
        </div>

        {/* Direct Callback Form */}
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-[#e5eeff] shadow-sm max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <h3 className="font-headline font-bold text-xl text-[#0b1c30]">
              Send an Inquiry or Request Doorstep Callback
            </h3>
            <p className="text-xs text-[#414754] mt-1">
              We respond to all technical queries within 20 minutes during operational hours.
            </p>
          </div>

          {submitted ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2 text-emerald-900">
              <span className="material-symbols-outlined text-[32px] text-emerald-600">check_circle</span>
              <div className="font-bold text-sm">Thank You, {name}!</div>
              <p className="text-xs">
                Your message has been dispatched to our tech desk. An engineer will call {phone} shortly.
              </p>
              <button
                onClick={onOpenBooking}
                className="mt-3 bg-[#0059bb] text-white px-4 py-2 rounded-lg text-xs font-bold"
              >
                Schedule Doorstep Slot Directly
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Suhas Rao"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 095352 44594"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                  Inquiry Topic
                </label>
                <select
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                >
                  <option value="Laptop / Device Repair">Laptop / Device Repair &amp; Chip-Level Diagnostics</option>
                  <option value="Hardware Purchase / Quotation">Hardware Purchase / Commercial Quotation</option>
                  <option value="CCTV Installation Inquiry">Commercial CCTV Surveillance Site Survey</option>
                  <option value="Enterprise AMC Contract">Corporate AMC Contract Inquiry</option>
                  <option value="Other">Other Query</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                  Message / Device Details
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe your issue or hardware request..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="submit"
                  className="bg-[#cd4811] hover:bg-[#a73400] text-white px-8 py-2.5 rounded-lg text-xs font-bold shadow transition-all cursor-pointer"
                >
                  Submit Inquiry
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
