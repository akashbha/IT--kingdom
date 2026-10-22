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
import { Phone, MessageCircle, Send, CheckCircle2, AlertCircle, Building2, MapPin, ArrowRight } from 'lucide-react';
import { Icon3D } from '../components/icons3d';
import { getGoogleMapsUrl } from '../lib/content';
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

  const contactLocalBusinessSchema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'IT Kingdom Bengaluru',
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

  if (settings.phone) {
    contactLocalBusinessSchema.telephone = settings.phone;
  }
  if (settings.email) {
    contactLocalBusinessSchema.email = settings.email;
  }

  const mapUrl = getGoogleMapsUrl(settings);
  contactLocalBusinessSchema.hasMap = mapUrl;
  contactLocalBusinessSchema.sameAs = [mapUrl];
  if (settings.latitude && settings.longitude) {
    contactLocalBusinessSchema.geo = {
      '@type': 'GeoCoordinates',
      latitude: Number(settings.latitude),
      longitude: Number(settings.longitude),
    };
  }

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Contact Us for Laptop Repair | IT Kingdom Bengaluru"
        description="Get in touch with IT Kingdom in Bengaluru for laptop diagnostics, computer repair quotes, office IT support, or CCTV installation inquiries."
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
            Contact IT Kingdom in Bengaluru
          </TextEffect>
          <p className="text-base text-[#414754] mt-2 leading-relaxed">
            Reach our service desk via direct phone, WhatsApp, or service request across Bengaluru.
          </p>
        </div>

        {/* Contact Cards */}
        <AnimatedGroup preset="blur-slide" stagger={0.08} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {settings.phone && (
            <Spotlight
              fill="#0059bb"
              size={180}
              className="bg-white p-6 rounded-2xl border border-[#e5eeff] shadow-xs hover:shadow-md hover:border-[#0059bb]/30 transition-all relative overflow-hidden group h-full"
            >
              <div className="relative z-10 space-y-3 flex flex-col justify-between h-full">
                <div>
                  <div className="w-13 h-13 rounded-2xl bg-[#eff4ff] border border-[#dce9ff] flex items-center justify-center mb-3 shadow-2xs">
                    <Icon3D name="phone" size={36} glow={true} glowColor="#0059bb" alt="Direct Phone Line" />
                  </div>
                  <h3 className="font-headline font-bold text-base text-[#0b1c30] group-hover:text-[#0059bb] transition-colors">Direct Phone Line</h3>
                  <p className="text-xs text-[#414754] mt-1">Speak with our technical team directly.</p>
                </div>
                <div className="pt-2 border-t border-[#eff4ff]">
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    onClick={() => trackPhoneContactClick(settings.phone, 'contact_screen_top_card')}
                    className="font-headline font-bold text-lg text-[#0059bb] hover:underline"
                  >
                    {settings.phone}
                  </a>
                  {settings.hours && (
                    <div className="text-[11px] text-[#717786] mt-0.5">{settings.hours}</div>
                  )}
                </div>
              </div>
            </Spotlight>
          )}

          {settings.whatsapp && (
            <Spotlight
              fill="#0059bb"
              size={180}
              className="bg-white p-6 rounded-2xl border border-[#e5eeff] shadow-xs hover:shadow-md hover:border-[#0059bb]/30 transition-all relative overflow-hidden group h-full"
            >
              <div className="relative z-10 space-y-3 flex flex-col justify-between h-full">
                <div>
                  <div className="w-13 h-13 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-3 shadow-2xs">
                    <Icon3D name="whatsapp" size={36} glow={true} glowColor="#25D366" alt="WhatsApp Support" />
                  </div>
                  <h3 className="font-headline font-bold text-base text-[#0b1c30] group-hover:text-[#0059bb] transition-colors">WhatsApp Support</h3>
                  <p className="text-xs text-[#414754] mt-1">Share device photos, error codes, and get quick answers.</p>
                </div>
                <div className="pt-2 border-t border-[#eff4ff]">
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                      'Hi IT Kingdom, I need assistance with a repair / enquiry.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick('contact_screen_top_card')}
                    className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs"
                  >
                    <MessageCircle className="size-4" />
                    <span>Chat: {settings.whatsapp}</span>
                  </a>
                  <div className="text-[11px] text-[#717786] mt-0.5">Fast Response Under 10 Mins</div>
                </div>
              </div>
            </Spotlight>
          )}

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
                <h3 className="font-headline font-bold text-base text-[#0b1c30] group-hover:text-[#0059bb] transition-colors">IT Kingdom — Main Headquarters</h3>
                <p className="text-xs text-[#414754] mt-1">Walk-in diagnostics &amp; hardware hub.</p>
              </div>
              <div className="space-y-1.5 text-xs pt-2 border-t border-[#eff4ff]">
                <p className="text-[#0b1c30] font-semibold">
                  {settings.address || '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060'}
                </p>
                <a
                  href={getGoogleMapsUrl(settings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-[#0059bb] hover:underline cursor-pointer group/link"
                >
                  <MapPin className="size-3.5 text-[#0059bb]" />
                  <span>Get Directions on Google Maps</span>
                  <ArrowRight className="size-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                </a>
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
                Send an Inquiry or Request Callback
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
                  {settings.whatsapp && (
                    <a
                      href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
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
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onOpenBooking}
                  >
                    Schedule Service Slot Directly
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
                        {settings.whatsapp && (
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
                              <span>Send to WhatsApp ({settings.whatsapp}) instead →</span>
                            </a>
                          </div>
                        )}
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
                    <option value="Laptop / Device Repair">Laptop / Device Repair &amp; Component Diagnostics</option>
                    <option value="Hardware Purchase / Quotation">Hardware Purchase / Commercial Quotation</option>
                    <option value="CCTV Installation Inquiry">Commercial CCTV Surveillance Site Survey</option>
                    <option value="Office IT Maintenance Contract">Office IT Maintenance Contract Inquiry</option>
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
            {/* Direct Google Maps Location Card */}
            <div className="bg-white p-6 rounded-2xl border border-[#e5eeff] shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-[#0059bb]">
                <MapPin className="size-5 text-[#cd4811]" />
                <h3 className="font-headline font-bold text-base text-[#0b1c30]">Service Center Location</h3>
              </div>
              <p className="text-xs text-[#414754] leading-relaxed">
                {settings.address || '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060'}
              </p>
              <div className="pt-1">
                <a
                  href={getGoogleMapsUrl(settings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0059bb] px-4 py-2 rounded-lg text-xs font-bold transition-colors shadow-2xs cursor-pointer group"
                >
                  <MapPin className="size-3.5 text-[#0059bb]" />
                  <span>Open in Google Maps</span>
                  <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                </a>
              </div>
            </div>

            {settings.hours && (
              <div className="bg-white p-6 rounded-2xl border border-[#e5eeff] shadow-xs space-y-4">
                <h3 className="font-headline font-bold text-base text-[#0b1c30]">Operating Schedule</h3>
                <div className="space-y-2 text-xs text-[#414754]">
                  <div className="flex justify-between pb-1.5 border-b border-slate-100">
                    <span className="font-semibold">Business Hours:</span>
                    <span className="font-mono text-[#0059bb]">{settings.hours}</span>
                  </div>
                </div>
              </div>
            )}

            {settings.phone && (
              <div className="bg-[#213145] text-white p-6 rounded-2xl shadow-sm space-y-3">
                <Badge variant="orange" size="sm" hasPing>
                  HARDWARE &amp; IT SUPPORT
                </Badge>
                <h3 className="font-headline font-bold text-base">Direct Technical Support</h3>
                <p className="text-xs text-[#d8e2ff] leading-relaxed">
                  Have an urgent requirement or hardware question? Call our team directly for prioritized intake.
                </p>
                <div className="pt-1">
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="bg-[#cd4811] hover:bg-[#a73400] text-white px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Phone className="size-4" />
                    <span>Call Desk ({settings.phone})</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </InView>
      </div>
    </div>
  );
};
