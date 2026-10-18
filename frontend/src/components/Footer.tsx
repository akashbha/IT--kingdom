import React from 'react';
import { useSettings } from '../context/SettingsContext';

interface FooterProps {
  onNavigate: (screen: string) => void;
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenBooking }) => {
  const { settings } = useSettings();

  return (
    <footer className="w-full bg-[#eff4ff] text-[#0b1c30] pt-10 pb-8 border-t border-[#e5eeff]">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
          {/* Col 1: About & Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-headline font-bold text-xl tracking-tight text-[#0059bb] uppercase">
                IT Kingdom
              </span>
            </div>
            <p className="text-sm text-[#414754] leading-relaxed">
              Bengaluru's premier enterprise IT hardware supplier and high-precision laptop chip-level diagnostic center.
            </p>
            <div className="space-y-2 text-xs text-[#414754]">
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] text-[#0059bb] shrink-0">call</span>
                <a className="hover:text-[#0059bb] transition-colors" href={`tel:${settings.phone || '09535244594'}`}>
                  {settings.phone || '095352 44594'}
                </a>
              </div>
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] text-[#0059bb] shrink-0">mail</span>
                <a className="hover:text-[#0059bb] transition-colors" href={`mailto:${settings.email || 'support@itkingdom.in'}`}>
                  {settings.email || 'support@itkingdom.in'}
                </a>
              </div>
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] text-[#0059bb] shrink-0">location_on</span>
                <span>{settings.address || '100 Feet Rd, Indiranagar, Bengaluru, Karnataka 560038'}</span>
              </div>
            </div>
          </div>

          {/* Col 2: Services */}
          <div className="space-y-4">
            <h4 className="font-headline font-semibold text-lg text-[#0b1c30]">Services</h4>
            <ul className="space-y-2 text-sm text-[#414754]">
              <li>
                <button
                  onClick={() => onNavigate('services')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  MacBook Logic Board Repair
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('services')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Laptop Screen &amp; Battery Swap
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('corporate-b2b')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Enterprise AMC Contracts
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('services')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Data Recovery &amp; Forensic Backup
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('corporate-b2b')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  On-Site Corporate Fleet Support
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenBooking}
                  className="hover:text-[#0059bb] text-[#cd4811] font-semibold transition-colors text-left cursor-pointer"
                >
                  Free Diagnostic Pickup →
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Shop Hardware */}
          <div className="space-y-4">
            <h4 className="font-headline font-semibold text-lg text-[#0b1c30]">Shop Hardware</h4>
            <ul className="space-y-2 text-sm text-[#414754]">
              <li>
                <button
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Workstations &amp; Gaming Rigs
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Enterprise Laptops (Dell, Lenovo, HP)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Certified Refurbished MacBooks
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  RAM, NVMe &amp; Component Spares
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Networking Routers &amp; Server Racks
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('corporate-b2b')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Bulk Corporate Procurement
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Compliance */}
          <div className="space-y-4">
            <h4 className="font-headline font-semibold text-lg text-[#0b1c30]">Legal &amp; Compliance</h4>
            <ul className="space-y-2 text-sm text-[#414754]">
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('corporate-b2b')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Terms of Service &amp; SLA
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Legal Disclaimer
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('services')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  Warranty Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer"
                >
                  GST Invoice Verification
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('sonar-demo')}
                  className="hover:text-[#0059bb] transition-colors text-left cursor-pointer flex items-center gap-1.5 font-medium text-[#0059bb]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0059bb] animate-pulse"></span>
                  <span>Live Sonar Grid Telemetry</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-[#e5eeff] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#414754]">
          <p>© 2026 IT Kingdom. All rights reserved. Registered under Karnataka Shops &amp; Commercial Establishment Act.</p>
          <div className="flex items-center gap-4">
            <span>ISO 9001:2015 Certified Repair Facility</span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7]"></span>
            <span>Bengaluru, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
