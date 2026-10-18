import React, { useState } from 'react';
import {
  isSheetConnected,
  submitLead,
  isValidIndianMobile,
  sanitizeIndianPhone,
  getFriendlyErrorMessage,
  getWhatsAppFallbackUrl,
  NOT_CONNECTED_MSG,
} from '../services/sheetService';

import { useSettings } from '../context/SettingsContext';
import { SEO } from '../components/SEO';

interface ContactScreenProps {
  onOpenBooking: () => void;
}

export const ContactScreen: React.FC<ContactScreenProps> = ({ onOpenBooking }) => {
  const { settings } = useSettings();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [inquiryType, setInquiryType] = useState('Laptop / Device Repair');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [leadRef, setLeadRef] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Honeypot check
    if (website.trim() !== '') {
      return;
    }

    if (!isSheetConnected()) {
      setErrorMessage(NOT_CONNECTED_MSG);
      return;
    }

    if (!isValidIndianMobile(phone)) {
      setErrorMessage('Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.');
      return;
    }

    const cleanPhone = sanitizeIndianPhone(phone);
    setIsSubmitting(true);

    try {
      const res = await submitLead({
        kind: 'lead',
        source: 'lead-box',
        name: name.trim(),
        phone: cleanPhone,
        email: email.trim(),
        company: '',
        message: `[${inquiryType}] ${message}`.trim(),
        page: 'contact',
        website: '',
      });

      if (res.ok) {
        setLeadRef(res.ref || '');
        setSubmitted(true);
      } else {
        const friendly = getFriendlyErrorMessage(res.error);
        setErrorMessage(friendly);
      }
    } catch (err: any) {
      setErrorMessage(getFriendlyErrorMessage(err?.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Contact Bengaluru Hardware Diagnostic Hubs | IT Kingdom"
        description="Connect with senior IT Kingdom technicians for motherboard repair, CCTV security blueprinting, and doorstep technician dispatch in Bengaluru."
        canonicalPath="/contact"
      />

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
            Reach our service desk via direct phone, WhatsApp, or visit our high-precision repair laboratories in Bengaluru.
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
                href={`tel:${(settings.phone || '09535244594').replace(/\s+/g, '')}`}
                className="font-headline font-bold text-lg text-[#0059bb] hover:underline"
              >
                {settings.phone || '095352 44594'}
              </a>
              <div className="text-[11px] text-[#717786] mt-0.5">{settings.hours || 'Mon - Sun · 10:00 AM - 9:30 PM'}</div>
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
                href={`https://wa.me/${settings.whatsapp || '919620969619'}?text=${encodeURIComponent(
                  'Hi IT Kingdom, I need assistance with a repair / enquiry.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                <span>Chat: {settings.whatsapp || '919620969619'}</span>
              </a>
              <div className="text-[11px] text-[#717786] mt-0.5">Fast Response Under 10 Mins</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-[#e5eeff] shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-lg bg-[#dce9ff] text-[#a73400] flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">storefront</span>
            </div>
            <h3 className="font-headline font-bold text-base text-[#0b1c30]">Walk-In Cleanroom Labs</h3>
            <p className="text-xs text-[#414754]">Two centralized Bengaluru hubs with customer waiting lounges.</p>
            <div className="space-y-1 text-xs pt-1">
              <div>
                <strong className="text-[#0b1c30]">Indiranagar Hub:</strong> Near CMH Metro Station
              </div>
              <div>
                <strong className="text-[#0b1c30]">Chandra Layout Hub:</strong> Near Metro &amp; Ring Rd
              </div>
            </div>
          </div>
        </div>

        {/* Form and Hubs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Inquiry Form (Lead Box) */}
          <div className="lg:col-span-7 bg-white p-6 md:p-8 rounded-2xl border border-[#e5eeff] shadow-sm space-y-6">
            <div>
              <span className="text-[#0059bb] text-[10px] font-bold uppercase tracking-wider block mb-1">
                ONLINE SERVICE DESK
              </span>
              <h2 className="font-headline font-bold text-xl text-[#0b1c30]">
                Send an Inquiry or Request Doorstep Callback
              </h2>
              <p className="text-xs text-[#414754] mt-1">
                Our team responds to all digital tickets within 15 to 30 minutes during operating hours.
              </p>
            </div>

            {submitted ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2 text-emerald-900">
                <span className="material-symbols-outlined text-[32px] text-emerald-600">check_circle</span>
                <div className="font-bold text-sm">Thank You, {name}!</div>
                {leadRef && (
                  <div className="text-xs font-mono font-bold text-emerald-800">
                    Reference Number: {leadRef}
                  </div>
                )}
                <p className="text-xs">
                  Your message has been dispatched to our tech desk. An engineer will call {phone} shortly.
                </p>
                <button
                  onClick={onOpenBooking}
                  className="mt-3 bg-[#0059bb] text-white px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Schedule Doorstep Slot Directly
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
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

                {errorMessage && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs space-y-1.5">
                    <div className="flex items-center gap-2 font-bold">
                      <span className="material-symbols-outlined text-[16px] text-red-600">error</span>
                      <span>{errorMessage}</span>
                    </div>
                    <div>
                      <a
                        href={getWhatsAppFallbackUrl(
                          `Hi IT Kingdom, I had an error submitting inquiry (${name}, ${phone}): ${errorMessage}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#25D366] hover:underline font-bold"
                      >
                        <span className="material-symbols-outlined text-[14px]">chat</span>
                        <span>Send to WhatsApp (919620969619) instead →</span>
                      </a>
                    </div>
                  </div>
                )}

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
                      placeholder="e.g. 98450 12345 (10 digits)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="suhas@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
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
                    Message / Device Details *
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
                    disabled={isSubmitting}
                    className="bg-[#0059bb] hover:bg-[#004493] disabled:bg-slate-400 disabled:cursor-not-allowed text-white px-8 py-2.5 rounded-lg text-xs font-bold shadow transition-all cursor-pointer flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                        <span>Sending Inquiry...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Inquiry</span>
                        <span className="material-symbols-outlined text-[16px]">send</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Locations & Operating Hours */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-[#e5eeff] shadow-sm space-y-4">
              <h3 className="font-headline font-bold text-base text-[#0b1c30]">Operating Schedule</h3>
              <div className="space-y-2 text-xs text-[#414754]">
                <div className="flex justify-between pb-1.5 border-b border-slate-100">
                  <span className="font-semibold">Monday - Saturday:</span>
                  <span className="font-mono text-[#0059bb]">10:00 AM - 8:30 PM</span>
                </div>
                <div className="flex justify-between pb-1.5 border-b border-slate-100">
                  <span className="font-semibold">Sunday Support:</span>
                  <span className="font-mono text-[#0059bb]">11:00 AM - 5:00 PM (Emergency)</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Doorstep Dispatch:</span>
                  <span className="text-emerald-700 font-bold">Same-Day Across Bengaluru</span>
                </div>
              </div>
            </div>

            <div className="bg-[#213145] text-white p-6 rounded-2xl shadow-sm space-y-3">
              <span className="text-[#ffdbd0] text-[10px] font-bold uppercase tracking-wider block">
                EMERGENCY CHIP-LEVEL REWORK
              </span>
              <h3 className="font-headline font-bold text-base">Direct Laboratory Access</h3>
              <p className="text-xs text-[#d8e2ff] leading-relaxed">
                Have a water-damaged device or critical server down? Call our master technician directly for prioritized cleanroom intake.
              </p>
              <div className="pt-1">
                <a
                  href="tel:09535244594"
                  className="bg-[#cd4811] hover:bg-[#a73400] text-white px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shadow"
                >
                  <span className="material-symbols-outlined text-[16px]">call</span>
                  <span>Call Master Tech (095352 44594)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
