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

interface FooterProps {
  onNavigate: (screen: string) => void;
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenBooking }) => {
  const { settings } = useSettings();

  return (
    <footer className="w-full bg-[#eff4ff] text-[#0b1c30] pt-10 pb-8 border-t border-[#e5eeff]">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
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
              Bengaluru's premier enterprise IT hardware supplier and high-precision laptop chip-level diagnostic center.
            </p>
            <div className="space-y-2.5 text-xs text-[#414754]">
              {settings.phone && (
                <div className="flex items-start gap-2 group">
                  <span className="material-symbols-outlined text-[18px] text-[#0059bb] shrink-0 group-hover:scale-110 transition-transform">call</span>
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
                  <span className="material-symbols-outlined text-[18px] text-emerald-600 shrink-0 group-hover:scale-110 transition-transform">chat</span>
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
                  <span className="material-symbols-outlined text-[18px] text-[#0059bb] shrink-0 group-hover:scale-110 transition-transform">mail</span>
                  <a
                    className="hover:text-[#0059bb] transition-colors"
                    href={`mailto:${settings.email}`}
                    onClick={() => trackEmailContactClick('footer')}
                  >
                    {settings.email}
                  </a>
                </div>
              )}
              {settings.address && (
                <div className="flex items-start gap-2 group">
                  <span className="material-symbols-outlined text-[18px] text-[#0059bb] shrink-0 group-hover:scale-110 transition-transform">location_on</span>
                  <span>{settings.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Col 2: Services */}
          <div className="space-y-4">
            <h4 className="font-headline font-semibold text-lg text-[#0b1c30]">Services</h4>
            <ul className="space-y-2 text-sm text-[#414754]">
              <li>
                <Link
                  to="/services/motherboard-repair"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Computer Diagnostic &amp; Board Care
                </Link>
              </li>
              <li>
                <Link
                  to="/services/laptop-screen"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Hardware Maintenance &amp; Component Care
                </Link>
              </li>
              <li>
                <Link
                  to="/corporate-b2b"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Enterprise IT Maintenance
                </Link>
              </li>
              <li>
                <Link
                  to="/services/data-recovery"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Data Recovery &amp; Storage Backup
                </Link>
              </li>
              <li>
                <Link
                  to="/service-areas"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  On-Site Corporate Fleet Support
                </Link>
              </li>
              <li>
                <button
                  onClick={onOpenBooking}
                  className="hover:text-[#0059bb] hover:translate-x-1 text-[#cd4811] font-semibold transition-all duration-150 text-left cursor-pointer inline-flex items-center gap-1"
                >
                  Diagnostic Assessment Pickup →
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
                  to="/shop"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Workstations &amp; Computers
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Commercial Laptops (Dell, Lenovo, HP)
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Refurbished MacBooks &amp; Laptops
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  RAM, NVMe &amp; Component Spares
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Networking Routers &amp; Equipment
                </Link>
              </li>
              <li>
                <Link
                  to="/corporate-b2b"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left inline-flex items-center gap-1"
                >
                  Bulk Corporate Procurement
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
              <li>
                <Link
                  to="/sonar-demo"
                  className="hover:text-[#0059bb] hover:translate-x-1 transition-all duration-150 text-left flex items-center gap-1.5 font-medium text-[#0059bb]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0059bb] animate-pulse"></span>
                  <span>Live Dispatch Telemetry</span>
                </Link>
              </li>
            </ul>
          </div>
        </InView>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-[#e5eeff] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#414754]">
          <p>© 2026 IT Kingdom. All rights reserved. Registered under Karnataka Shops &amp; Commercial Establishment Act.</p>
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
