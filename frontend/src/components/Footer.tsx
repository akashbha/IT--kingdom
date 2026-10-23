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
import { Facebook, Instagram, Linkedin, Youtube, Twitter } from 'lucide-react';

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
          {/* Col 1: About & Info */}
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
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Laptop repair, hardware diagnostics, and IT support services across Bengaluru.
            </p>
            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              {settings.phone && (
                <div className="flex items-start gap-2 group">
                  <Icon name="call" className="text-[18px] text-[#0059bb] dark:text-blue-400 shrink-0 group-hover:scale-110 transition-transform" />
                  <a
                    className="hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors"
                    href={`tel:${settings.phone}`}
                    onClick={() => trackPhoneContactClick(settings.phone, 'footer')}
                  >
                    {settings.phone}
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
                      className="hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors inline-flex items-center min-h-[44px]"
                      href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                        'Hi IT Kingdom, I have a repair/quotation query.'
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
                  <Icon name="mail" className="text-[18px] text-[#0059bb] dark:text-blue-400 shrink-0 group-hover:scale-110 transition-transform" />
                  <a
                    className="hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors"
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
                className="flex items-start gap-2 group hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                <Icon name="location_on" className="text-[18px] text-[#0059bb] dark:text-blue-400 shrink-0 group-hover:scale-110 transition-transform mt-0.5" />
                <div className="flex flex-col">
                  <span className="font-bold text-slate-900 dark:text-slate-100 group-hover:underline underline-offset-2 flex items-center gap-1">
                    <span>IT Kingdom — Main Headquarters</span>
                    <Icon name="arrow_forward" className="text-[12px] text-[#0059bb] dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors">
                    {settings.address || '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060'}
                  </span>
                </div>
              </a>
            </div>

            {/* Social Media Links */}
            {(settings.facebookUrl || settings.instagramUrl || settings.linkedinUrl || settings.youtubeUrl || settings.twitterUrl) && (
              <div className="pt-2">
                <span className="text-[11px] font-semibold text-slate-900 dark:text-slate-200 uppercase tracking-wider block mb-2">Connect With Us</span>
                <div className="flex items-center gap-2">
                  {settings.facebookUrl && (
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0059bb] dark:text-blue-400 hover:bg-[#0059bb] hover:text-white dark:hover:bg-blue-600 transition-colors"
                      title="Facebook"
                      aria-label="IT Kingdom on Facebook"
                    >
                      <Facebook className="size-4" />
                    </a>
                  )}
                  {settings.instagramUrl && (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0059bb] dark:text-blue-400 hover:bg-[#0059bb] hover:text-white dark:hover:bg-blue-600 transition-colors"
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
                      className="p-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0059bb] dark:text-blue-400 hover:bg-[#0059bb] hover:text-white dark:hover:bg-blue-600 transition-colors"
                      title="LinkedIn"
                      aria-label="IT Kingdom on LinkedIn"
                    >
                      <Linkedin className="size-4" />
                    </a>
                  )}
                  {settings.youtubeUrl && (
                    <a
                      href={settings.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0059bb] dark:text-blue-400 hover:bg-[#0059bb] hover:text-white dark:hover:bg-blue-600 transition-colors"
                      title="YouTube"
                      aria-label="IT Kingdom on YouTube"
                    >
                      <Youtube className="size-4" />
                    </a>
                  )}
                  {settings.twitterUrl && (
                    <a
                      href={settings.twitterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0059bb] dark:text-blue-400 hover:bg-[#0059bb] hover:text-white dark:hover:bg-blue-600 transition-colors"
                      title="Twitter / X"
                      aria-label="IT Kingdom on Twitter"
                    >
                      <Twitter className="size-4" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Col 2: Services */}
          <div className="space-y-4">
            <h4 className="font-headline font-semibold text-lg text-slate-900 dark:text-slate-100">Services</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {footerServices.length > 0 ? (
                footerServices.map((svc) => (
                  <li key={svc.slug}>
                    <Link
                      to={`/services/${svc.slug}`}
                      className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                    >
                      {svc.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link
                    to="/services"
                    className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                  >
                    View All Services
                  </Link>
                </li>
              )}
              <li>
                <button
                  onClick={onOpenBooking}
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 text-[#cd4811] dark:text-orange-400 font-semibold transition-all duration-150 text-left cursor-pointer inline-flex items-center gap-1"
                >
                  Book a Diagnostic Visit →
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Shop Hardware */}
          <div className="space-y-4">
            <h4 className="font-headline font-semibold text-lg text-slate-900 dark:text-slate-100">Shop Hardware</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  to="/assembled-desktop-quote"
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200"
                >
                  1. Assembled Desktop (Get Quote)
                </Link>
              </li>
              <li>
                <a
                  href="https://www.refurblaptops.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1 group/refurbfoot cursor-pointer"
                  title="Visit RefurbLaptops.in Online Inventory"
                >
                  <span>2. Refurbished</span>
                  <Icon name="open_in_new" className="text-[12px] text-slate-400 group-hover/refurbfoot:text-[#0059bb] dark:group-hover/refurbfoot:text-blue-400" />
                </a>
              </li>
              <li>
                <Link
                  to="/shop?category=IT+Accessories"
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  3. IT Accessories
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=Branded+Laptop%2FDesktop"
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  4. Branded Laptop/Desktop
                </Link>
              </li>
              <li className="pt-1 border-t border-slate-200/60 dark:border-slate-800">
                <Link
                  to="/corporate-b2b"
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1 font-semibold text-[#0059bb] dark:text-blue-400"
                >
                  Bulk Corporate Procurement →
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Compliance */}
          <div className="space-y-4">
            <h4 className="font-headline font-semibold text-lg text-slate-900 dark:text-slate-100">Legal &amp; Compliance</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  to="/privacy"
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Privacy Policy &amp; DPDP Act
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  to="/service-guidelines"
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Service Guidelines
                </Link>
              </li>
              <li>
                <Link
                  to="/blog"
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  IT Guides &amp; Blog
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-[#0059bb] dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  GST Invoicing &amp; Contact Desk
                </Link>
              </li>
            </ul>
          </div>
        </InView>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <p>© 2026 IT Kingdom. All rights reserved.</p>
            {settings.gstin && (
              <span className="font-mono text-[#0059bb] dark:text-blue-400 font-semibold">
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
