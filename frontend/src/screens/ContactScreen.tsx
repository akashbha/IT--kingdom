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
import {
  trackPhoneContactClick,
  trackEmailContactClick,
  trackWhatsAppClick,
} from '../lib/analytics';

import { useSettings } from '../context/SettingsContext';
import { SEO } from '../components/SEO';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Phone, MessageCircle, Send, CheckCircle2, AlertCircle, Building2 } from 'lucide-react';
import { TextEffect } from '../components/ui/text-effect';
import { AnimatedGroup } from '../components/ui/animated-group';
import { InView } from '../components/ui/in-view';
import { Spotlight } from '../components/ui/spotlight';
import { motion, AnimatePresence } from 'motion/react';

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

  const contactBreadcrumbSchema = {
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
        name: 'Contact & Diagnostic Hubs',
        item: 'https://itkingdom.in/contact',
      },
    ],
  };

  const schemaAddress: Record<string, string> = {
    '@type': 'PostalAddress',
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
    addressCountry: 'IN',
  };
  if (settings.streetAddress) {
    schemaAddress.streetAddress = settings.streetAddress;
  } else if (settings.address) {
    schemaAddress.streetAddress = settings.address;
  }
  if (settings.postalCode) {
    schemaAddress.postalCode = settings.postalCode;
  }

  const contactLocalBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'IT Kingdom Bengaluru Diagnostic Hub',
    telephone: settings.phone || '9620969619',
    email: settings.email || 'support@itkingdom.in',
    url: 'https://itkingdom.in/contact',
    address: schemaAddress,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '10:00',
        closes: '21:30',
      },
    ],
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Contact Bengaluru Hardware Diagnostic Hubs | IT Kingdom"
        description="Connect with senior IT Kingdom technicians for motherboard repair, CCTV security blueprinting, and doorstep technician dispatch in Bengaluru."
        canonicalPath="/contact"
        schema={[contactBreadcrumbSchema, contactLocalBusinessSchema]}
      />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-3xl">
          <Badge variant="orange" size="sm" className="mb-2">
            DIRECT ENGINEERING ASSISTANCE
          </Badge>
          <TextEffect
            as="h1"
            preset="blur"
            per="word"
            className="font-headline font-extrabold text-3xl md:text-4xl text-[#0b1c30] tracking-tight"
          >
            Contact IT Kingdom Bengaluru
          </TextEffect>
          <p className="text-base text-[#414754] mt-2 leading-relaxed">
            Reach our service desk via direct phone, WhatsApp, or visit our high-precision repair laboratories in Bengaluru.
          </p>
        </div>

        {/* 3 Contact Cards */}
        <AnimatedGroup preset="blur-slide" stagger={0.08} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Spotlight
            fill="#0059bb"
            size={180}
            className="bg-white p-6 rounded-2xl border border-[#e5eeff] shadow-xs hover:shadow-md hover:border-[#0059bb]/30 transition-all relative overflow-hidden group h-full"
          >
            <div className="relative z-10 space-y-3 flex flex-col justify-between h-full">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#dce9ff] text-[#0059bb] flex items-center justify-center group-hover:bg-[#0059bb] group-hover:text-white transition-colors mb-3">
                  <Phone className="size-6" />
                </div>
                <h3 className="font-headline font-bold text-base text-[#0b1c30] group-hover:text-[#0059bb] transition-colors">Direct Phone Line</h3>
                <p className="text-xs text-[#414754] mt-1">Speak with a senior hardware technician immediately.</p>
              </div>
              <div className="pt-2 border-t border-[#eff4ff]">
                <a
                  href={`tel:${(settings.phone || '9620969619').replace(/\s+/g, '')}`}
                  onClick={() => trackPhoneContactClick(settings.phone || '9620969619', 'contact_screen_top_card')}
                  className="font-headline font-bold text-lg text-[#0059bb] hover:underline"
                >
                  {settings.phone || '9620969619'}
                </a>
                <div className="text-[11px] text-[#717786] mt-0.5">{settings.hours || 'Mon - Sun · 10:00 AM - 9:30 PM'}</div>
              </div>
            </div>
          </Spotlight>

          <Spotlight
            fill="#0059bb"
            size={180}
            className="bg-white p-6 rounded-2xl border border-[#e5eeff] shadow-xs hover:shadow-md hover:border-[#0059bb]/30 transition-all relative overflow-hidden group h-full"
          >
            <div className="relative z-10 space-y-3 flex flex-col justify-between h-full">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors mb-3">
                  <MessageCircle className="size-6" />
                </div>
                <h3 className="font-headline font-bold text-base text-[#0b1c30] group-hover:text-[#0059bb] transition-colors">WhatsApp Support</h3>
                <p className="text-xs text-[#414754] mt-1">Share device photos, error codes, and get instant quotes.</p>
              </div>
              <div className="pt-2 border-t border-[#eff4ff]">
                <a
                  href={`https://wa.me/${settings.whatsapp || '919620969619'}?text=${encodeURIComponent(
                    'Hi IT Kingdom, I need assistance with a repair / enquiry.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('contact_screen_top_card')}
                  className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs"
                >
                  <MessageCircle className="size-4" />
                  <span>Chat: {settings.whatsapp || '919620969619'}</span>
                </a>
                <div className="text-[11px] text-[#717786] mt-0.5">Fast Response Under 10 Mins</div>
              </div>
            </div>
          </Spotlight>

          <Spotlight
            fill="#0059bb"
            size={180}
            className="bg-white p-6 rounded-2xl border border-[#e5eeff] shadow-xs hover:shadow-md hover:border-[#0059bb]/30 transition-all relative overflow-hidden group h-full"
          >
            <div className="relative z-10 space-y-3 flex flex-col justify-between h-full">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#ffdbd0] text-[#a73400] flex items-center justify-center group-hover:bg-[#cd4811] group-hover:text-white transition-colors mb-3">
                  <Building2 className="size-6" />
                </div>
                <h3 className="font-headline font-bold text-base text-[#0b1c30] group-hover:text-[#0059bb] transition-colors">Walk-In Cleanroom Labs</h3>
                <p className="text-xs text-[#414754] mt-1">Two centralized Bengaluru hubs with customer waiting lounges.</p>
              </div>
              <div className="space-y-1 text-xs pt-2 border-t border-[#eff4ff]">
                <div>
                  <strong className="text-[#0b1c30]">Indiranagar Hub:</strong> Near CMH Metro Station
                </div>
                <div>
                  <strong className="text-[#0b1c30]">Chandra Layout Hub:</strong> Near Metro &amp; Ring Rd
                </div>
              </div>
            </div>
          </Spotlight>
        </AnimatedGroup>

        {/* Form and Hubs Grid */}
        <InView preset="slide-up">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Inquiry Form (Lead Box) */}
          <div className="lg:col-span-7 bg-white p-6 md:p-8 rounded-2xl border border-[#e5eeff] shadow-xs space-y-6">
            <div>
              <Badge variant="primary" size="sm" className="mb-2">
                ONLINE SERVICE DESK
              </Badge>
              <h2 className="font-headline font-bold text-xl text-[#0b1c30]">
                Send an Inquiry or Request Doorstep Callback
              </h2>
              <p className="text-xs text-[#414754] mt-1">
                Our team responds to all digital tickets within 15 to 30 minutes during operating hours.
              </p>
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', damping: 22, stiffness: 260 }}
                className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3 text-emerald-900"
              >
                <CheckCircle2 className="size-8 text-emerald-600 mx-auto" />
                <div className="font-bold text-base">Thank You, {name}!</div>
                {leadRef && (
                  <div className="text-xs font-mono font-bold text-emerald-800 bg-white/70 py-1 px-3 rounded-md inline-block border border-emerald-200 shadow-2xs">
                    Reference Number: {leadRef}
                  </div>
                )}
                <p className="text-xs text-[#414754]">
                  Your message has been dispatched to our tech desk. An engineer will call {phone} shortly.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
                  <a
                    href={`https://wa.me/${settings.whatsapp || '919620969619'}?text=${encodeURIComponent(
                      `Hi IT Kingdom, I have submitted an inquiry with reference ${leadRef} regarding ${inquiryType}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick('contact_form_success', leadRef)}
                    className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors shadow-xs"
                  >
                    <MessageCircle className="size-4" />
                    <span>Connect on WhatsApp Now</span>
                  </a>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onOpenBooking}
                  >
                    Schedule Doorstep Slot Directly
                  </Button>
                </div>
              </motion.div>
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

                <AnimatePresence>
                  {errorMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -4, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs space-y-1.5 shadow-2xs">
                        <div className="flex items-center gap-2 font-bold">
                          <AlertCircle className="size-4 text-rose-600 shrink-0" />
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
                            <MessageCircle className="size-3.5" />
                            <span>Send to WhatsApp (919620969619) instead →</span>
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                      Your Name *
                    </label>
                    <Input
                      type="text"
                      required
                      placeholder="e.g. Suhas Rao"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                      Phone Number *
                    </label>
                    <Input
                      type="tel"
                      required
                      placeholder="e.g. 98450 12345 (10 digits)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Email Address (Optional)
                  </label>
                  <Input
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Inquiry Topic
                  </label>
                  <select
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-[#c1c6d7] bg-white px-3 py-2 text-sm text-[#0b1c30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] focus-visible:ring-offset-1 focus-visible:border-transparent focus-visible:shadow-[0_0_0_3px_rgba(0,89,187,0.14)] transition-all duration-200 ease-out cursor-pointer"
                  >
                    <option value="Laptop / Device Repair">Laptop / Device Repair &amp; Chip-Level Diagnostics</option>
                    <option value="Hardware Purchase / Quotation">Hardware Purchase / Commercial Quotation</option>
                    <option value="CCTV Installation Inquiry">Commercial CCTV Surveillance Site Survey</option>
                    <option value="Enterprise AMC Contract">Corporate AMC Contract Inquiry</option>
                    <option value="Other">Other Query</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Message / Device Details *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe your issue or hardware request..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="flex w-full rounded-lg border border-[#c1c6d7] bg-white px-3 py-2 text-sm text-[#0b1c30] placeholder:text-[#717786]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] focus-visible:ring-offset-1 focus-visible:border-transparent focus-visible:shadow-[0_0_0_3px_rgba(0,89,187,0.14)] transition-all duration-200 ease-out"
                  />
                </div>

                <div className="flex justify-center pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={isSubmitting}
                    rightIcon={<Send className="size-4" />}
                    className="w-full sm:w-auto px-8"
                  >
                    Submit Inquiry
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Locations & Operating Hours */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-[#e5eeff] shadow-xs space-y-4">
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
              <Badge variant="orange" size="sm" hasPing>
                EMERGENCY CHIP-LEVEL REWORK
              </Badge>
              <h3 className="font-headline font-bold text-base">Direct Laboratory Access</h3>
              <p className="text-xs text-[#d8e2ff] leading-relaxed">
                Have a water-damaged device or critical server down? Call our master technician directly for prioritized cleanroom intake.
              </p>
              <div className="pt-1">
                <a
                  href={`tel:${(settings.phone || '9620969619').replace(/\s+/g, '')}`}
                  className="bg-[#cd4811] hover:bg-[#a73400] text-white px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Phone className="size-4" />
                  <span>Call Master Tech ({settings.phone || '9620969619'})</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </InView>
      </div>
    </div>
  );
};
