import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getConfirmedAreas } from '../config/areas';
import { SEO } from '../components/SEO';
import { useSettings } from '../context/SettingsContext';

interface CoverageScreenProps {
  onOpenBooking: () => void;
}

export const CoverageScreen: React.FC<CoverageScreenProps> = ({ onOpenBooking }) => {
  const confirmedAreas = getConfirmedAreas();
  const { settings } = useSettings();
  const activeWhatsApp = (settings.whatsapp || '').replace(/\D/g, '');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__PRERENDER_READY__ = true;
    }
  }, []);

  const whatsappMessage = encodeURIComponent(
    'Hello IT Kingdom, I would like to check service availability for my location in Bengaluru.'
  );
  const whatsappUrl = `https://wa.me/${activeWhatsApp}?text=${whatsappMessage}`;

  // All schema URLs built from VITE_SITE_URL — single source of truth.
  const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://itkingdom.in').replace(/\/+$/, '');

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Service Areas', item: `${SITE_URL}/service-areas` },
    ],
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Laptop Service Areas in Bengaluru | IT Kingdom"
        description="Check IT Kingdom service coverage across Bengaluru localities. Request a technician visit or schedule equipment pickup in your area."
        canonicalPath="/service-areas"
        schema={breadcrumbSchema}
      />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
            BENGALURU LOCAL SERVICE COVERAGE
          </span>
          <h1 className="font-headline font-extrabold text-3xl md:text-4xl text-[#0b1c30] tracking-tight">
            Laptop Repair &amp; Service Areas in Bengaluru
          </h1>
          <p className="text-base text-[#414754] mt-2 leading-relaxed">
            IT Kingdom provides professional laptop repair, hardware diagnostics, and IT support across Bengaluru. Tell us your location and issue, and we will advise on appropriate repair and pickup options.
          </p>
        </div>

        {/* Coverage Status Box */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#e5eeff] shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#e5eeff] pb-6">
            <div>
              <h2 className="font-headline font-bold text-xl text-[#0b1c30]">
                Device Pickup &amp; Service Availability
              </h2>
              <p className="text-sm text-[#414754] mt-1">
                Tell us your pincode or area in Bengaluru, and our team will guide you on turnaround and dispatch.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onOpenBooking}
                className="bg-[#0059bb] hover:bg-[#004493] text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer"
              >
                Book a Repair
              </button>
              {activeWhatsApp && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] hover:bg-[#20ba59] text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center gap-1.5"
                >
                  WhatsApp Us
                </a>
              )}
            </div>
          </div>

          {/* Area List: Renders only confirmed areas */}
          {confirmedAreas.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {confirmedAreas.map((area) => (
                <Link
                  key={area.slug}
                  to={`/service-areas/${area.slug}`}
                  className="p-5 rounded-xl border border-[#e5eeff] hover:border-[#0059bb] hover:bg-[#eff4ff] transition-all bg-[#f8f9ff] flex flex-col justify-between group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-headline font-bold text-base text-[#0b1c30] group-hover:text-[#0059bb]">
                        {area.name}
                      </span>
                      {area.pincode && (
                        <span className="text-xs font-mono text-[#0059bb] bg-white px-2 py-0.5 rounded border border-[#dce9ff]">
                          {area.pincode}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#414754] line-clamp-3 leading-relaxed">
                      {area.intro}
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-[#0059bb] mt-4 flex items-center gap-1">
                    <span>View {area.name} Service Details</span>
                    <span>→</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#eff4ff] text-[#0059bb] flex items-center justify-center font-bold text-xl">
                📍
              </div>
              <h3 className="font-headline font-semibold text-lg text-[#0b1c30]">
                City-Wide Service Inquiries
              </h3>
              <p className="text-sm text-[#414754] max-w-lg mx-auto">
                We accept laptop repair inquiries across all residential and business localities in Bengaluru. Tell us your problem and location, and we will advise.
              </p>
              <div className="pt-2">
                <button
                  onClick={onOpenBooking}
                  className="bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0059bb] font-bold px-5 py-2 rounded-lg text-xs transition-colors cursor-pointer"
                >
                  Request Technician Callback
                </button>
              </div>
            </div>
          )}
        </div>

        {/* How Our Service Works */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 border border-[#e5eeff] shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#0059bb] flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-headline font-bold text-base text-[#0b1c30]">Share Your Problem</h3>
            <p className="text-xs text-[#414754] leading-relaxed">
              Describe your laptop model and symptoms via our online booking form or WhatsApp chat. Our technical team will review the issue and provide initial guidance.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-[#e5eeff] shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#0059bb] flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-headline font-bold text-base text-[#0b1c30]">Pickup or Walk-In</h3>
            <p className="text-xs text-[#414754] leading-relaxed">
              Choose between device pickup across Bengaluru or visiting our service facility. We generate a secure tracking reference for every unit received.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-[#e5eeff] shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#0059bb] flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-headline font-bold text-base text-[#0b1c30]">Diagnosis &amp; Repair</h3>
            <p className="text-xs text-[#414754] leading-relaxed">
              Our technicians perform hardware inspection, provide an exact quotation for your approval, and complete the repair before delivering your device back.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoverageScreen;
