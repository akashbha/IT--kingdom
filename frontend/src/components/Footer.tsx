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
import { fetchServices, getGoogleMapsUrl } from '../lib/content';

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
    <footer className="w-full bg-gradient-to-b from-[#eff4ff] to-[#e4edfc] text-[#0b1c30] pt-12 pb-8 border-t border-[#d8e2ff] relative overflow-hidden">
      {/* Cinematic Cleanroom Micro-Grid Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cleanroom-grid opacity-35"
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
                <BrandLogo variant="light" size="footer" animated={false} alt="IT KINGDOM" />
              </Link>
            </div>
            <p className="text-sm text-[#414754] leading-relaxed">
              Laptop repair, hardware diagnostics, and IT support services across Bengaluru.
            </p>
            <div className="space-y-2.5 text-xs text-[#414754]">
              {settings.phone && (
                <div className="flex items-start gap-2 group">
                  <Icon name="call" className="text-[18px] text-[#0059bb] shrink-0 group-hover:scale-110 transition-transform" />
                  <a
                    className="hover:text-[#0059bb] transition-colors"
                    href={`tel:${settings.phone}`}
                    onClick={() => trackPhoneContactClick(settings.phone, 'footer')}
                  >
                    {settings.phone}
                  </a>
                </div>
              )}
              {settings.whatsapp && (
                <div className="flex items-start gap-2 group">
                  <Icon name="chat" className="text-[18px] text-emerald-600 shrink-0 group-hover:scale-110 transition-transform" />
                  <a
                    className="hover:text-emerald-700 transition-colors"
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                      'Hi IT Kingdom, I have a repair/quotation query.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick('footer_contact_list')}
                  >
                    WhatsApp: {settings.whatsapp}
                  </a>
                </div>
              )}
              {settings.email && (
                <div className="flex items-start gap-2 group">
                  <Icon name="mail" className="text-[18px] text-[#0059bb] shrink-0 group-hover:scale-110 transition-transform" />
                  <a
                    className="hover:text-[#0059bb] transition-colors"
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
                className="flex items-start gap-2 group hover:text-[#0059bb] transition-colors cursor-pointer"
              >
                <Icon name="location_on" className="text-[18px] text-[#0059bb] shrink-0 group-hover:scale-110 transition-transform mt-0.5" />
                <div className="flex flex-col">
                  <span className="font-bold text-[#0b1c30] group-hover:underline underline-offset-2 flex items-center gap-1">
                    <span>IT Kingdom — Main Headquarters</span>
                    <Icon name="arrow_forward" className="text-[12px] text-[#0059bb] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                  <span className="text-xs text-[#414754] group-hover:text-[#0b1c30] transition-colors">
                    {settings.address || '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060'}
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* Col 2: Services */}
          <div className="space-y-4">
            <h4 className="font-headline font-semibold text-lg text-[#0b1c30]">Services</h4>
            <ul className="space-y-2 text-sm text-[#414754]">
              {footerServices.length > 0 ? (
                footerServices.map((svc) => (
                  <li key={svc.slug}>
                    <Link
                      to={`/services/${svc.slug}`}
                      className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                    >
                      {svc.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link
                    to="/services"
                    className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                  >
                    View All Services
                  </Link>
                </li>
              )}
              <li>
                <button
                  onClick={onOpenBooking}
                  className="hover:text-[#0059bb] hover:translate-x-1 text-[#cd4811] font-semibold transition-all duration-150 text-left cursor-pointer inline-flex items-center gap-1"
                >
                  Book a Diagnostic Visit →
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Shop Hardware */}
          <div className="space-y-4">
            <h4 className="font-headline font-semibold text-lg text-[#0b1c30]">Shop Hardware</h4>
            <ul className="space-y-2 text-sm text-[#414754]">
              <li>
                <Link
                  to="/shop?category=Assembled+Desktop"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  1. Assembled Desktop
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=Refurbished"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  2. Refurbished
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=IT+Accessories"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  3. IT Accessories
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=Branded+Laptop%2FDesktop"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  4. Branded Laptop/Desktop
                </Link>
              </li>
              <li className="pt-1 border-t border-slate-200/60">
                <Link
                  to="/corporate-b2b"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1 font-semibold text-[#0059bb]"
                >
                  Bulk Corporate Procurement →
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Compliance */}
          <div className="space-y-4">
            <h4 className="font-headline font-semibold text-lg text-[#0b1c30]">Legal &amp; Compliance</h4>
            <ul className="space-y-2 text-sm text-[#414754]">
              <li>
                <Link
                  to="/privacy"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Privacy Policy &amp; DPDP Act
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Service Guidelines
                </Link>
              </li>
              <li>
                <Link
                  to="/blog"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  IT Guides &amp; Blog
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  GST Invoicing &amp; Contact Desk
                </Link>
              </li>
            </ul>
          </div>
        </InView>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-[#e5eeff] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#414754]">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <p>© 2026 IT Kingdom. All rights reserved.</p>
            {settings.gstin && (
              <span className="font-mono text-[#0059bb] font-semibold">
                GSTIN: {settings.gstin}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-[#0059bb] transition-colors">Professional Repair Facility</span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7]"></span>
            <span>Bengaluru, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
