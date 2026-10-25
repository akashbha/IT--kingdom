import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { InView } from './ui/in-view';
import {
  trackPhoneContactClick,
  trackEmailContactClick,
  trackWhatsAppClick,
} from '../lib/analytics';
import { BrandLogo } from './common/BrandLogo';
import { Icon } from './ui/Icon';
import { fetchServices, getGoogleMapsUrl, resolveWhatsAppNumber } from '../lib/content';
import { Facebook, Instagram, Linkedin, Youtube, Twitter, MapPin } from 'lucide-react';
import { WhatsAppIcon } from './common/WhatsAppIcon';

interface FooterProps {
  onNavigate: (screen: string) => void;
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenBooking }) => {
  const { settings } = useSettings();
  const [footerServices, setFooterServices] = React.useState<{ name: string; slug: string }[]>([]);

  React.useEffect(() => {
    fetchServices().then((items) => {
      if (items && items.length > 0) {
        setFooterServices(items.slice(0, 5).map((s) => ({ name: s.name, slug: s.slug })));
      }
    }).catch(() => {});
  }, []);

  return (
    <footer className="w-full bg-slate-100 dark:bg-[#070b13] text-slate-900 dark:text-slate-100 pt-12 pb-8 border-t border-slate-200 dark:border-slate-800/80 relative overflow-hidden transition-colors">
      {/* Cinematic Cleanroom Micro-Grid Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cleanroom-grid opacity-35 dark:opacity-10"
      />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 relative z-10">
        <InView
          viewOptions={{ once: true, margin: '-30px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10"
        >
          {/* Col 1: Address & Contact */}
          <div className="space-y-4">
            <div className="flex items-center">
              <Link
                to="/"
                onClick={() => {
                  onNavigate('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-block cursor-pointer focus:outline-none transition-transform duration-200 hover:scale-[1.01]"
                aria-label="IT KINGDOM Home"
              >
                <BrandLogo variant="auto" size="footer" animated={false} alt="IT KINGDOM" />
              </Link>
            </div>
            <p className="text-sm text-[#3D4F5F] dark:text-slate-400 leading-relaxed font-sans">
              Bengaluru's trusted partner for expert hardware diagnostics, genuine spares, and corporate IT infrastructure.
            </p>
            <div className="space-y-2.5 text-xs text-[#3D4F5F] dark:text-slate-400 font-sans">
              {settings.phone && (
                <div className="flex items-start gap-2 group">
                  <Icon name="call" className="text-[18px] text-[#C49A4A] shrink-0 group-hover:scale-110 transition-transform" />
                  <a
                    className="hover:text-[#1A2B3C] dark:hover:text-white transition-colors"
                    href={`tel:${settings.phone}`}
                    onClick={() => trackPhoneContactClick(settings.phone, 'footer')}
                  >
                    +91 {settings.phone}
                  </a>
                </div>
              )}
              {(() => {
                const whatsappNumber = resolveWhatsAppNumber(settings);
                if (!whatsappNumber) return null;
                return (
                  <div className="flex items-start gap-2 group">
                    <Icon name="chat" className="text-[18px] text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" />
                    <a
                      className="hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors inline-flex items-center"
                      href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                        'Hi IT Kingdom, I have a repair or hardware query.'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackWhatsAppClick('footer_contact_list')}
                    >
                      WhatsApp: +{whatsappNumber}
                    </a>
                  </div>
                );
              })()}
              {settings.email && (
                <div className="flex items-start gap-2 group">
                  <Icon name="mail" className="text-[18px] text-[#C49A4A] shrink-0 group-hover:scale-110 transition-transform" />
                  <a
                    className="hover:text-[#1A2B3C] dark:hover:text-white transition-colors"
                    href={`mailto:${settings.email}`}
                    onClick={() => trackEmailContactClick('footer')}
                  >
                    {settings.email}
                  </a>
                </div>
              )}
              <a
                href={getGoogleMapsUrl(settings)}
                target="_blank"
                rel="noopener noreferrer"
                title="View IT Kingdom Location on Google Maps"
                className="flex items-start gap-2 group hover:text-[#1A2B3C] dark:hover:text-white transition-colors cursor-pointer"
              >
                <Icon name="location_on" className="text-[18px] text-[#C49A4A] shrink-0 group-hover:scale-110 transition-transform mt-0.5" />
                <div className="flex flex-col">
                  <span className="font-bold text-[#11181E] dark:text-slate-100 group-hover:underline underline-offset-2 flex items-center gap-1">
                    <span>Main Service Hub (Google Maps)</span>
                    <Icon name="arrow_forward" className="text-[12px] text-[#C49A4A] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                  <span className="text-xs text-[#3D4F5F] dark:text-slate-400">
                    {settings.address || '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060'}
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-4">
            <h4 className="font-serif font-bold text-lg text-[#11181E] dark:text-slate-100">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-[#3D4F5F] dark:text-slate-400 font-sans">
              <li>
                <Link
                  to="/services"
                  onClick={() => onNavigate('services')}
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Repair Services
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Hardware Shop
                </Link>
              </li>
              <li>
                <Link
                  to="/corporate-b2b"
                  onClick={() => onNavigate('corporate-b2b')}
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Corporate Solutions &amp; AMC
                </Link>
              </li>
              <li>
                <Link
                  to="/assembled-desktop-quote"
                  onClick={() => onNavigate('assembled-desktop-quote')}
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Custom PC Quotation
                </Link>
              </li>
              <li>
                <Link
                  to="/blog"
                  onClick={() => onNavigate('blog')}
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Knowledge Hub &amp; Guides
                </Link>
              </li>
              <li>
                <Link
                  to="/service-areas"
                  onClick={() => onNavigate('service-areas')}
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Bengaluru Service Areas
                </Link>
              </li>
              <li>
                <button
                  onClick={onOpenBooking}
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 text-[#C49A4A] font-bold transition-all duration-150 text-left cursor-pointer inline-flex items-center gap-1"
                >
                  Book a Repair →
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal & Policies */}
          <div className="space-y-4">
            <h4 className="font-serif font-bold text-lg text-[#11181E] dark:text-slate-100">Legal &amp; Compliance</h4>
            <ul className="space-y-2.5 text-sm text-[#3D4F5F] dark:text-slate-400 font-sans">
              <li>
                <Link
                  to="/privacy"
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Privacy Policy &amp; DPDP Act
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  to="/disclaimer"
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Disclaimer Notice
                </Link>
              </li>
              <li>
                <Link
                  to="/refund"
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Refund &amp; Cancellation Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/service-guidelines"
                  className="hover:text-[#1A2B3C] dark:hover:text-white hover:translate-x-1 transition-all duration-150 inline-flex items-center gap-1"
                >
                  Diagnostic Guidelines
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Social & Verification */}
          <div className="space-y-4">
            <h4 className="font-serif font-bold text-lg text-[#11181E] dark:text-slate-100">Connect With Us</h4>
            <p className="text-sm text-[#3D4F5F] dark:text-slate-400 leading-relaxed font-sans">
              Follow our repair case studies, benchmark tests, and Bengaluru hardware dispatches.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <a
                href={resolveWhatsAppNumber(settings) ? `https://wa.me/${resolveWhatsAppNumber(settings)}` : 'https://wa.me/919620969619'}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-[#E5E1DA] dark:border-slate-700 text-[#1A2B3C] dark:text-slate-200 hover:bg-[#C49A4A] hover:text-white transition-all shadow-xs"
                title="WhatsApp Direct"
                aria-label="IT Kingdom WhatsApp"
              >
                <WhatsAppIcon className="size-4" />
              </a>
              <a
                href={(settings as any).googleBusinessUrl || import.meta.env.VITE_GOOGLE_BUSINESS_URL || getGoogleMapsUrl(settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-[#E5E1DA] dark:border-slate-700 text-[#1A2B3C] dark:text-slate-200 hover:bg-[#C49A4A] hover:text-white transition-all shadow-xs"
                title="Google Business Profile & Location"
                aria-label="Google Business Profile & Location"
              >
                <MapPin className="size-4" />
              </a>
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-[#E5E1DA] dark:border-slate-700 text-[#1A2B3C] dark:text-slate-200 hover:bg-[#C49A4A] hover:text-white transition-all shadow-xs"
                  title="Instagram"
                  aria-label="IT Kingdom on Instagram"
                >
                  <Instagram className="size-4" />
                </a>
              )}
              {settings.linkedinUrl && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-[#E5E1DA] dark:border-slate-700 text-[#1A2B3C] dark:text-slate-200 hover:bg-[#C49A4A] hover:text-white transition-all shadow-xs"
                  title="LinkedIn"
                  aria-label="IT Kingdom on LinkedIn"
                >
                  <Linkedin className="size-4" />
                </a>
              )}
            </div>

            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#1A2B3C]/5 text-[#1A2B3C] dark:bg-white/10 dark:text-white border border-[#E5E1DA] dark:border-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Verified Google Business Profile</span>
              </span>
            </div>
          </div>
        </InView>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <p>© 2026 IT Kingdom. All rights reserved.</p>
            {settings.gstin && (
              <span className="font-mono text-[#C49A4A] font-semibold">
                GSTIN: {settings.gstin}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors">Professional Repair Facility</span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700"></span>
            <span>Bengaluru, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
