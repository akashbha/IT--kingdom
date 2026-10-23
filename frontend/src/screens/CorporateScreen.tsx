import React, { useState } from 'react';
import { SEO } from '../components/SEO';
import { TextEffect } from '../components/ui/text-effect';
import { AnimatedGroup } from '../components/ui/animated-group';
import { InView } from '../components/ui/in-view';
import { motion, AnimatePresence } from 'motion/react';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { useSettings } from '../context/SettingsContext';
import { Icon } from '../components/ui/Icon';
import { Icon3D } from '../components/icons3d';

import {
  submitLead,
  isValidIndianMobile,
  sanitizeIndianPhone,
  getFriendlyErrorMessage,
  getWhatsAppFallbackUrl,
} from '../services/sheetService';
import { trackCorporateLeadSubmit, trackWhatsAppClick } from '../lib/analytics';

interface CorporateScreenProps {
  onOpenBooking: () => void;
}

export const CorporateScreen: React.FC<CorporateScreenProps> = ({ onOpenBooking }) => {
  const { settings } = useSettings();
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [officeLocation, setOfficeLocation] = useState('');
  const [requirements, setRequirements] = useState('');
  const [website, setWebsite] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rfpSubmitted, setRfpSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [leadRef, setLeadRef] = useState('');

  // Active tier card index (defaults to 1 = middle card, but dynamically follows user interaction)
  const [activeTierIndex, setActiveTierIndex] = useState<number>(1);
  const touchStartXRef = React.useRef<number | null>(null);
  const touchStartYRef = React.useRef<number | null>(null);

  const handleTouchStart = (index: number, e: React.TouchEvent) => {
    setActiveTierIndex(index);
    if (e.touches && e.touches[0]) {
      touchStartXRef.current = e.touches[0].clientX;
      touchStartYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;

    // Real-time card tracking across touch/swipe motions
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    const card = target?.closest<HTMLElement>('[data-corporate-card-index]');
    if (card && card.dataset.corporateCardIndex !== undefined) {
      const idx = parseInt(card.dataset.corporateCardIndex, 10);
      if (!isNaN(idx) && idx !== activeTierIndex) {
        setActiveTierIndex(idx);
        return;
      }
    }

    // Horizontal swipe gesture detection for mobile & tablet screens
    if (touchStartXRef.current !== null) {
      const deltaX = touch.clientX - touchStartXRef.current;
      const deltaY = touch.clientY - (touchStartYRef.current ?? touch.clientY);
      if (Math.abs(deltaX) > 35 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX < 0 && activeTierIndex < corporatePlans.length - 1) {
          setActiveTierIndex((prev) => Math.min(prev + 1, corporatePlans.length - 1));
          touchStartXRef.current = touch.clientX;
        } else if (deltaX > 0 && activeTierIndex > 0) {
          setActiveTierIndex((prev) => Math.max(prev - 1, 0));
          touchStartXRef.current = touch.clientX;
        }
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  const corporatePlans = [
    {
      id: 'startup',
      tag: 'For Fast-Growing Teams',
      title: 'Startup IT Support',
      quoteDisplay: 'Contact us for a quote',
      desc: 'Covers routine OS troubleshooting, hardware upgrades, and on-site support for team laptops and desktops.',
      features: [
        { label: 'On-Site Visits', bold: true },
        { label: 'Scheduled Preventive Maintenance', bold: false },
        { label: 'Remote Helpdesk Support', bold: false },
      ],
      buttonText: 'Request a quote',
      topic: 'Startup IT Support Plan',
    },
    {
      id: 'growth',
      tag: 'For Established Operations',
      title: 'Growth Business Suite',
      quoteDisplay: 'Contact us for a quote',
      desc: 'Coverage for computer fleets, office routers, switches, firewalls, and security CCTV setups.',
      features: [
        { label: 'Dedicated Technician Visits', bold: true },
        { label: 'Periodic Preventive Maintenance', bold: false },
        { label: 'CCTV & Wi-Fi Network Audits', bold: false },
        { label: 'Board Repair & Component Diagnostics', bold: false },
      ],
      buttonText: 'Request a quote',
      topic: 'Growth Business Suite Plan',
    },
    {
      id: 'enterprise',
      tag: 'Multi-Floor / Campus',
      title: 'Enterprise Campus',
      quoteDisplay: 'Contact us for a quote',
      desc: 'Tailored for multi-seat facilities requiring structured support, server rack maintenance, and local network management.',
      features: [
        { label: 'Comprehensive IT AMC', bold: true },
        { label: 'Resident Engineer Options', bold: false },
        { label: 'Server, SAN, NAS & Network Management', bold: false },
      ],
      buttonText: 'Contact Enterprise Desk',
      topic: 'Enterprise Campus Plan',
    },
  ];

  const handleConsultationClick = (topicName: string) => {
    setRequirements((prev) => (prev ? `${prev} | Inquiry: ${topicName}` : `Inquiry: ${topicName}`));
    const formElem = document.getElementById('corporate-rfp-form');
    if (formElem) {
      formElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleRfpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (website.trim() !== '') {
      return;
    }

    if (!isValidIndianMobile(contactPhone)) {
      setErrorMessage('Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.');
      return;
    }

    const cleanPhone = sanitizeIndianPhone(contactPhone);
    setIsSubmitting(true);

    try {
      const scopeSummary = `Office: ${officeLocation || 'Bengaluru'}. Scope: ${
        requirements || 'Office IT Maintenance / Procurement Inquiry'
      }.`;

      const res = await submitLead({
        kind: 'lead',
        source: 'business',
        name: contactPerson.trim(),
        phone: cleanPhone,
        email: contactEmail.trim(),
        company: companyName.trim(),
        message: scopeSummary,
        page: 'corporate-b2b',
        website: '',
      });

      if (res.ok) {
        setLeadRef(res.ref || '');
        setRfpSubmitted(true);
        trackCorporateLeadSubmit({ company: companyName.trim(), scope: scopeSummary });
      } else {
        setErrorMessage(getFriendlyErrorMessage(res.error));
      }
    } catch (err: any) {
      setErrorMessage(getFriendlyErrorMessage(err?.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 py-10 transition-colors duration-200">
      <SEO
        title="Office IT Support & Maintenance | IT Kingdom Bengaluru"
        description="Office IT support, workstation maintenance, CCTV security setup, and structured network cabling for businesses, institutions, and startups across Bengaluru."
        canonicalPath="/corporate-b2b"
      />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="text-amber-600 dark:text-amber-400 text-[10px] font-bold tracking-widest uppercase block mb-1">
            BUSINESS IT INFRASTRUCTURE &amp; FLEET MANAGEMENT
          </span>
          <TextEffect
            as="h1"
            preset="blur"
            per="word"
            className="font-headline font-extrabold text-3xl md:text-4xl text-slate-900 dark:text-slate-100 tracking-tight"
          >
            Office IT Support &amp; Maintenance in Bengaluru
          </TextEffect>
          <p className="text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            Support workforce uptime with on-site technician visits, preventive maintenance, structured networking, and GST compliant tax invoices.
          </p>
        </div>

        {/* 3 Tier Cards - Interactive Active Highlight Border */}
        <div
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative"
        >
          <AnimatedGroup preset="blur-slide" stagger={0.08} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {corporatePlans.map((plan, index) => {
              const isActive = activeTierIndex === index;
              return (
                <div
                  key={plan.id}
                  data-corporate-card-index={index}
                  onMouseEnter={() => setActiveTierIndex(index)}
                  onPointerEnter={() => setActiveTierIndex(index)}
                  onTouchStart={(e) => handleTouchStart(index, e)}
                  onClick={() => setActiveTierIndex(index)}
                  onFocus={() => setActiveTierIndex(index)}
                  tabIndex={0}
                  className={`specular-shine rounded-2xl p-6 border flex flex-col justify-between relative h-full transition-all duration-300 outline-none select-none cursor-pointer transform-gpu ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 border-[#0059bb] dark:border-blue-500 shadow-xl ring-2 ring-[#0059bb]/30 dark:ring-blue-500/30 -translate-y-1'
                      : 'bg-white/95 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:-translate-y-0.5'
                  }`}
                >
                  {/* Floating active highlight border that smoothly follows interaction across cards */}
                  {isActive && (
                    <motion.div
                      layoutId="corporate-active-card-border"
                      className="absolute inset-0 rounded-xl border-2 border-[#0059bb] dark:border-blue-500 pointer-events-none z-10 shadow-[0_10px_30px_-5px_rgba(0,89,187,0.22)]"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                        mass: 0.8,
                      }}
                    />
                  )}

                  <div>
                    <div className="text-[10px] font-bold text-[#0059bb] dark:text-blue-400 uppercase tracking-wider mb-1">
                      {plan.tag}
                    </div>
                    <h3 className="font-headline font-bold text-xl text-slate-900 dark:text-slate-100 mb-2">{plan.title}</h3>
                    <div className="text-xl font-headline font-bold text-[#0059bb] dark:text-blue-400 mb-4">
                      {plan.quoteDisplay}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                      {plan.desc}
                    </p>
                    <ul className="space-y-2 text-xs text-slate-800 dark:text-slate-200 mb-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                      {plan.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-center gap-2">
                          <span className="text-[#0059bb] dark:text-blue-400 font-bold">✓</span>
                          {feat.bold ? <strong>{feat.label}</strong> : <span>{feat.label}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleConsultationClick(plan.topic);
                    }}
                    className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#0059bb] hover:bg-[#004493] text-white shadow'
                        : 'bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-[#0059bb] dark:text-blue-400 border border-blue-100 dark:border-blue-900/40'
                    }`}
                  >
                    {plan.buttonText}
                  </button>
                </div>
              );
            })}
          </AnimatedGroup>
        </div>

        {/* Step 8: Education (schools and colleges) Section */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="max-w-2xl mb-6">
            <span className="text-[#0059bb] dark:text-blue-400 text-[10px] font-bold tracking-widest uppercase block mb-1">
              INSTITUTIONAL IT SOLUTIONS
            </span>
            <h2 className="font-headline font-bold text-2xl text-slate-900 dark:text-slate-100">
              Education (schools and colleges)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Structured technical support and maintenance services tailored for educational institutions, computer labs, and campus networks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="specular-shine glass-card-interactive p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#fcfdff] dark:bg-slate-800/60 hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 flex items-center justify-center mb-3 shadow-2xs">
                <Icon3D name="desktop" size={30} alt="Computer Lab Maintenance" />
              </div>
              <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100 mb-1">
                Computer Lab Maintenance
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Hardware troubleshooting, operating system re-imaging, component replacements, and routine preventive servicing for student lab PCs.
              </p>
            </div>

            <div className="specular-shine glass-card-interactive p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#fcfdff] dark:bg-slate-800/60 hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 flex items-center justify-center mb-3 shadow-2xs">
                <Icon3D name="router" size={30} alt="Networking" />
              </div>
              <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100 mb-1">
                Networking
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Campus Ethernet cabling, rack configuration, Wi-Fi access point deployment, and bandwidth management for classrooms and offices.
              </p>
            </div>

            <div className="specular-shine glass-card-interactive p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#fcfdff] dark:bg-slate-800/60 hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 flex items-center justify-center mb-3 shadow-2xs">
                <Icon3D name="dome_camera" size={30} alt="CCTV" />
              </div>
              <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100 mb-1">
                CCTV
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Campus security camera surveillance installation, NVR configuration, storage upgrades, and continuous monitoring upkeep.
              </p>
            </div>

            <div className="specular-shine glass-card-interactive p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#fcfdff] dark:bg-slate-800/60 hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 flex items-center justify-center mb-3 shadow-2xs">
                <Icon3D name="amc" size={30} alt="Annual Support" />
              </div>
              <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100 mb-1">
                Annual Support
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Comprehensive annual maintenance contracts covering periodic on-site visits, emergency support, and technician assistance.
              </p>
            </div>
          </div>

          <div className="flex justify-start">
            <button
              type="button"
              onClick={() => handleConsultationClick('Education')}
              className="inline-flex items-center gap-2 bg-[#0059bb] hover:bg-[#004493] text-white px-6 py-2.5 rounded-lg text-xs font-bold shadow transition-all cursor-pointer"
            >
              <span>Request a consultation</span>
              <Icon name="arrow_forward" className="text-[16px]" />
            </button>
          </div>
        </div>

        {/* Corporate RFP Form */}
        <InView preset="slide-up">
          <div id="corporate-rfp-form" className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-sm max-w-3xl mx-auto scroll-mt-24">
            <div className="text-center mb-6">
              <h3 className="font-headline font-bold text-xl text-slate-900 dark:text-slate-100">
                Submit Corporate IT Support or Procurement Inquiry
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Connect directly with our enterprise technical desk.
              </p>
            </div>

            {rfpSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', damping: 22, stiffness: 260 }}
                className="p-6 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl text-center space-y-2 text-emerald-900 dark:text-emerald-200 shadow-2xs"
              >
                <Icon name="check_circle" className="text-[32px] text-emerald-600 dark:text-emerald-400" />
                <div className="font-bold text-sm">Proposal Inquiry Received!</div>
                {leadRef && (
                  <div className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300 bg-white/70 dark:bg-slate-900/80 py-1 px-3 rounded-md inline-block border border-emerald-200 dark:border-emerald-800">
                    Reference Number: {leadRef}
                  </div>
                )}
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Our team will connect with {contactPerson} at {contactPhone} shortly with the requested information.
                </p>
                {settings.whatsapp && (
                  <div className="pt-2">
                    <a
                      href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=Hi%20IT%20Kingdom,%20I%20have%20submitted%20a%20Corporate%20IT%20inquiry%20for%20${encodeURIComponent(companyName || 'our company')}%20with%20reference%20${leadRef}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackWhatsAppClick('corporate_rfp_success', leadRef)}
                      className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-xs font-bold shadow-xs transition-colors"
                    >
                      <Icon name="chat" className="text-[16px]" />
                      <span>Connect with Team on WhatsApp</span>
                    </a>
                  </div>
                )}
              </motion.div>
            ) : (
              <form onSubmit={handleRfpSubmit} className="space-y-4">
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
                      <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 text-xs space-y-1.5 shadow-2xs">
                        <div className="flex items-center gap-2 font-bold">
                          <Icon name="error" className="text-[16px] text-rose-600 dark:text-rose-400" />
                          <span>{errorMessage}</span>
                        </div>
                        {settings.whatsapp && (
                          <div>
                            <a
                              href={getWhatsAppFallbackUrl(
                                settings.whatsapp,
                                `Hi IT Kingdom, I had an issue submitting B2B inquiry for ${companyName} (${contactPerson}): ${errorMessage}`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[#25D366] hover:underline font-bold"
                            >
                              <Icon name="chat" className="text-[14px]" />
                              <span>Reach Accounts Desk on WhatsApp ({settings.whatsapp}) →</span>
                            </a>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">
                      Company / Organization Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Acme Technologies Pvt Ltd"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">
                      Contact Person Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Anand Sharma"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 98450 12345 (10-digit mobile)"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">
                      Official Work Email
                    </label>
                    <input
                      type="email"
                      placeholder="anand@company.in"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">
                      Office / Campus Location
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Bengaluru"
                      value={officeLocation}
                      onChange={(e) => setOfficeLocation(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">
                    Scope of Requirements / Notes
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe your IT infrastructure requirements, lab maintenance, or networking needs..."
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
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
                        <Icon name="progress_activity" className="text-[16px] animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Corporate Inquiry</span>
                        <Icon name="send" className="text-[16px]" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </InView>

        {/* Pre-footer Call to Action */}
        <ContactCTASection
          onOpenBooking={onOpenBooking}
          onNavigate={(screen) => window.location.assign(`/${screen}`)}
        />
      </div>
    </div>
  );
};
