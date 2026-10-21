import React, { useState } from 'react';
import { SEO } from '../components/SEO';
import { TextEffect } from '../components/ui/text-effect';
import { AnimatedGroup } from '../components/ui/animated-group';
import { InView } from '../components/ui/in-view';
import { motion, AnimatePresence } from 'motion/react';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { useSettings } from '../context/SettingsContext';
import { Icon } from '../components/ui/Icon';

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
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Office IT Support & Maintenance | IT Kingdom Bengaluru"
        description="Office IT support, workstation maintenance, CCTV security setup, and structured network cabling for businesses, institutions, and startups across Bengaluru."
        canonicalPath="/corporate-b2b"
      />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
            BUSINESS IT INFRASTRUCTURE &amp; FLEET MANAGEMENT
          </span>
          <TextEffect
            as="h1"
            preset="blur"
            per="word"
            className="font-headline font-extrabold text-3xl md:text-4xl text-[#0b1c30] tracking-tight"
          >
            Office IT Support &amp; Maintenance in Bengaluru
          </TextEffect>
          <p className="text-base text-[#414754] mt-2 leading-relaxed">
            Support workforce uptime with on-site technician visits, preventive maintenance, structured networking, and GST compliant tax invoices.
          </p>
        </div>

        {/* 3 Tier Cards - Prices replaced with Contact us for a quote */}
        <AnimatedGroup preset="blur-slide" stagger={0.08} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tier 1 */}
          <div className="bg-white rounded-xl p-6 border border-[#e5eeff] shadow-sm flex flex-col justify-between hover:shadow-lg transition-shadow h-full">
            <div>
              <div className="text-[10px] font-bold text-[#0059bb] uppercase tracking-wider mb-1">
                For Fast-Growing Teams
              </div>
              <h3 className="font-headline font-bold text-xl text-[#0b1c30] mb-2">Startup IT Support</h3>
              <div className="text-xl font-headline font-bold text-[#0059bb] mb-4">
                Contact us for a quote
              </div>
              <p className="text-xs text-[#414754] mb-4 leading-relaxed">
                Covers routine OS troubleshooting, hardware upgrades, and on-site support for team laptops and desktops.
              </p>
              <ul className="space-y-2 text-xs text-[#0b1c30] mb-6 border-t border-[#eff4ff] pt-4">
                <li className="flex items-center gap-2">✓ <strong>On-Site Visits</strong></li>
                <li className="flex items-center gap-2">✓ Scheduled Preventive Maintenance</li>
                <li className="flex items-center gap-2">✓ Remote Helpdesk Support</li>
              </ul>
            </div>
            <button
              onClick={() => handleConsultationClick('Startup IT Support Plan')}
              className="w-full bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0059bb] py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              Request a quote
            </button>
          </div>

          {/* Tier 2 */}
          <div className="bg-white rounded-xl p-6 border-2 border-[#0059bb] shadow-xl flex flex-col justify-between relative overflow-hidden h-full">
            <div>
              <div className="text-[10px] font-bold text-[#0059bb] uppercase tracking-wider mb-1">
                For Established Operations
              </div>
              <h3 className="font-headline font-bold text-xl text-[#0b1c30] mb-2">Growth Business Suite</h3>
              <div className="text-xl font-headline font-bold text-[#0059bb] mb-4">
                Contact us for a quote
              </div>
              <p className="text-xs text-[#414754] mb-4 leading-relaxed">
                Coverage for computer fleets, office routers, switches, firewalls, and security CCTV setups.
              </p>
              <ul className="space-y-2 text-xs text-[#0b1c30] mb-6 border-t border-[#eff4ff] pt-4">
                <li className="flex items-center gap-2">✓ <strong>Dedicated Technician Visits</strong></li>
                <li className="flex items-center gap-2">✓ Periodic Preventive Maintenance</li>
                <li className="flex items-center gap-2">✓ CCTV &amp; Wi-Fi Network Audits</li>
                <li className="flex items-center gap-2">✓ Board Repair &amp; Component Diagnostics</li>
              </ul>
            </div>
            <button
              onClick={() => handleConsultationClick('Growth Business Suite Plan')}
              className="w-full bg-[#0059bb] hover:bg-[#004493] text-white py-2.5 rounded-lg text-xs font-bold shadow transition-colors cursor-pointer"
            >
              Request a quote
            </button>
          </div>

          {/* Tier 3 */}
          <div className="bg-white rounded-xl p-6 border border-[#e5eeff] shadow-sm flex flex-col justify-between hover:shadow-lg transition-shadow h-full">
            <div>
              <div className="text-[10px] font-bold text-[#0059bb] uppercase tracking-wider mb-1">
                Multi-Floor / Campus
              </div>
              <h3 className="font-headline font-bold text-xl text-[#0b1c30] mb-2">Enterprise Campus</h3>
              <div className="text-xl font-headline font-bold text-[#0059bb] mb-4">
                Contact us for a quote
              </div>
              <p className="text-xs text-[#414754] mb-4 leading-relaxed">
                Tailored for multi-seat facilities requiring structured support, server rack maintenance, and local network management.
              </p>
              <ul className="space-y-2 text-xs text-[#0b1c30] mb-6 border-t border-[#eff4ff] pt-4">
                <li className="flex items-center gap-2">✓ <strong>Comprehensive IT AMC</strong></li>
                <li className="flex items-center gap-2">✓ Resident Engineer Options</li>
                <li className="flex items-center gap-2">✓ Server, SAN, NAS &amp; Network Management</li>
              </ul>
            </div>
            <button
              onClick={() => handleConsultationClick('Enterprise Campus Plan')}
              className="w-full bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0059bb] py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              Contact Enterprise Desk
            </button>
          </div>
        </AnimatedGroup>

        {/* Step 8: Education (schools and colleges) Section */}
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-[#e5eeff] shadow-sm">
          <div className="max-w-2xl mb-6">
            <span className="text-[#0059bb] text-[10px] font-bold tracking-widest uppercase block mb-1">
              INSTITUTIONAL IT SOLUTIONS
            </span>
            <h2 className="font-headline font-bold text-2xl text-[#0b1c30]">
              Education (schools and colleges)
            </h2>
            <p className="text-xs text-[#414754] mt-1">
              Structured technical support and maintenance services tailored for educational institutions, computer labs, and campus networks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="p-4 rounded-xl border border-slate-200 bg-[#fcfdff] hover:border-[#0059bb] transition-colors">
              <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#0059bb] flex items-center justify-center mb-3">
                <Icon name="computer" className="text-[20px]" />
              </div>
              <h4 className="font-headline font-bold text-sm text-[#0b1c30] mb-1">
                Computer Lab Maintenance
              </h4>
              <p className="text-xs text-[#414754]">
                Hardware troubleshooting, operating system re-imaging, component replacements, and routine preventive servicing for student lab PCs.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-[#fcfdff] hover:border-[#0059bb] transition-colors">
              <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#0059bb] flex items-center justify-center mb-3">
                <Icon name="router" className="text-[20px]" />
              </div>
              <h4 className="font-headline font-bold text-sm text-[#0b1c30] mb-1">
                Networking
              </h4>
              <p className="text-xs text-[#414754]">
                Campus Ethernet cabling, rack configuration, Wi-Fi access point deployment, and bandwidth management for classrooms and offices.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-[#fcfdff] hover:border-[#0059bb] transition-colors">
              <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#0059bb] flex items-center justify-center mb-3">
                <Icon name="videocam" className="text-[20px]" />
              </div>
              <h4 className="font-headline font-bold text-sm text-[#0b1c30] mb-1">
                CCTV
              </h4>
              <p className="text-xs text-[#414754]">
                Campus security camera surveillance installation, NVR configuration, storage upgrades, and continuous monitoring upkeep.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-[#fcfdff] hover:border-[#0059bb] transition-colors">
              <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#0059bb] flex items-center justify-center mb-3">
                <Icon name="support_agent" className="text-[20px]" />
              </div>
              <h4 className="font-headline font-bold text-sm text-[#0b1c30] mb-1">
                Annual Support
              </h4>
              <p className="text-xs text-[#414754]">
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
          <div id="corporate-rfp-form" className="bg-white rounded-2xl p-6 md:p-8 border border-[#e5eeff] shadow-sm max-w-3xl mx-auto scroll-mt-24">
            <div className="text-center mb-6">
              <h3 className="font-headline font-bold text-xl text-[#0b1c30]">
                Submit Corporate IT Support or Procurement Inquiry
              </h3>
              <p className="text-xs text-[#414754] mt-1">
                Connect directly with our enterprise technical desk.
              </p>
            </div>

            {rfpSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', damping: 22, stiffness: 260 }}
                className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2 text-emerald-900 shadow-2xs"
              >
                <Icon name="check_circle" className="text-[32px] text-emerald-600" />
                <div className="font-bold text-sm">Proposal Inquiry Received!</div>
                {leadRef && (
                  <div className="text-xs font-mono font-bold text-emerald-800 bg-white/70 py-1 px-3 rounded-md inline-block border border-emerald-200">
                    Reference Number: {leadRef}
                  </div>
                )}
                <p className="text-xs text-[#414754]">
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
                      <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs space-y-1.5 shadow-2xs">
                        <div className="flex items-center gap-2 font-bold">
                          <Icon name="error" className="text-[16px] text-rose-600" />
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
                    <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                      Company / Organization Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Acme Technologies Pvt Ltd"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                      Contact Person Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Anand Sharma"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 98450 12345 (10-digit mobile)"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                      Official Work Email
                    </label>
                    <input
                      type="email"
                      placeholder="anand@company.in"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                      Office / Campus Location
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Bengaluru"
                      value={officeLocation}
                      onChange={(e) => setOfficeLocation(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Scope of Requirements / Notes
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe your IT infrastructure requirements, lab maintenance, or networking needs..."
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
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
