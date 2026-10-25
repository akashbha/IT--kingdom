import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, CheckCircle2, ArrowRight, ShieldCheck, MessageSquare, PlusCircle } from 'lucide-react';
import { getConfirmedAreas, getAreaBySlug } from '../config/areas';
import { SEO } from '../components/SEO';
import { useSettings } from '../context/SettingsContext';
import { RequestAreaModal } from '../components/RequestAreaModal';
import { getGoogleMapsUrl } from '../lib/content';

interface CoverageScreenProps {
  onOpenBooking: () => void;
}

export const CoverageScreen: React.FC<CoverageScreenProps> = ({ onOpenBooking }) => {
  const { slug } = useParams<{ slug?: string }>();
  const { settings } = useSettings();
  const confirmedAreas = getConfirmedAreas(settings.serviceAreas);
  const activeWhatsApp = (settings.whatsapp || '').replace(/\D/g, '');

  const areaDetail = slug ? getAreaBySlug(slug) : undefined;

  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestAreaInitial, setRequestAreaInitial] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__PRERENDER_READY__ = true;
    }
  }, []);

  const whatsappMessage = encodeURIComponent(
    areaDetail
      ? `Hello IT Kingdom, I would like to check service availability for ${areaDetail.name} in Bengaluru.`
      : 'Hello IT Kingdom, I would like to check service availability for my location in Bengaluru.'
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
      ...(areaDetail
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: areaDetail.name,
              item: `${SITE_URL}/service-areas/${areaDetail.slug}`,
            },
          ]
        : []),
    ],
  };

  const pageTitle = areaDetail
    ? `Laptop Repair in ${areaDetail.name} · Bengaluru West | IT Kingdom`
    : 'Laptop Service Areas in Bengaluru West | IT Kingdom';

  const pageDesc = areaDetail
    ? `Professional laptop repair and hardware diagnostics in ${areaDetail.name}, Bengaluru West. Doorstep technician dispatch and service desk support.`
    : 'Confirmed service coverage across Bengaluru West: Kengeri, Ullal, RR Nagar, Nagarbhavi, Vijayanagar, Gnana Bharathi, Kumbalgodu, and Bidadi. Request a technician visit in your area.';

  const canonicalPath = areaDetail ? `/service-areas/${areaDetail.slug}` : '/service-areas';

  const handleOpenAreaRequest = (presetArea?: string) => {
    setRequestAreaInitial(presetArea || '');
    setIsRequestModalOpen(true);
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 py-10 transition-colors duration-200">
      <SEO
        title={pageTitle}
        description={pageDesc}
        canonicalPath={canonicalPath}
        schema={breadcrumbSchema}
      />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="text-orange-600 dark:text-orange-400 text-[10px] font-bold tracking-widest uppercase block mb-1">
            {areaDetail ? `BENGALURU WEST SERVICE COVERAGE · ${areaDetail.name.toUpperCase()}` : 'BENGALURU WEST SERVICE COVERAGE'}
          </span>
          <h1 className="font-headline font-extrabold text-3xl md:text-4xl text-slate-900 dark:text-slate-100 tracking-tight">
            {areaDetail ? `${areaDetail.name} Laptop Repair & Service` : 'Laptop Repair & Service Areas in Bengaluru West'}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            {areaDetail?.intro || 'IT Kingdom provides professional laptop repair, hardware diagnostics, and IT support focused across Bengaluru West. Explore verified service localities below or request coverage verification for your neighbourhood.'}
          </p>
        </div>

        {/* Confirmed Service Areas Section */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                  <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
                  <span>Coverage Area: Bengaluru West</span>
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-600">·</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">8 Verified Localities</span>
              </div>
              <h2 className="font-headline font-bold text-xl text-slate-900 dark:text-slate-100 mt-1.5">
                Verified Service Localities
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Technician doorstep dispatch and walk-in diagnostic assessment are confirmed for Kengeri, Ullal, RR Nagar, Nagarbhavi, Vijayanagar, Gnana Bharathi, Kumbalgodu, and Bidadi.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onOpenBooking}
                className="w-full sm:w-auto text-center justify-center bg-[#0059bb] hover:bg-[#004493] text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer shadow-xs"
              >
                Book Diagnostic Visit
              </button>
              {activeWhatsApp && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto justify-center bg-[#25D366] hover:bg-[#20ba59] text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <MessageSquare className="size-3.5" />
                  <span>WhatsApp Desk</span>
                </a>
              )}
              <a
                href={getGoogleMapsUrl(settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto justify-center bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-750 text-[#0059bb] dark:text-blue-400 px-5 py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs border border-blue-100 dark:border-slate-700"
                title="View IT Kingdom Location on Google Maps"
              >
                <MapPin className="size-3.5 text-[#0059bb] dark:text-blue-400" />
                <span>Service Center Map</span>
              </a>
            </div>
          </div>

          {/* Clean, Premium Icon-Based Location Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
            {confirmedAreas.map((area) => (
              <div
                key={area.slug || area.name}
                className="group specular-shine glass-card-interactive rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 hover:border-blue-500/50 hover:shadow-xl transition-all duration-300 p-5 flex flex-col justify-between space-y-4 transform-gpu cursor-default"
              >
                <div className="space-y-3">
                  {/* Top Bar with MapPin Icon and Zone/PIN Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-slate-800 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:bg-[#0059bb] group-hover:text-white transition-all shadow-xs border border-blue-100 dark:border-slate-700">
                      <MapPin className="size-5" />
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      {area.pincode ? (
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700">
                          {area.pincode}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-400 border border-blue-200 dark:border-blue-900/50">
                          Active
                        </span>
                      )}
                      {area.distanceNote && (
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium text-right leading-tight">
                          {area.distanceNote}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Locality Name */}
                  <div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors leading-snug">
                      {area.name}
                    </h3>
                  </div>

                  {/* Locality Intro Note */}
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {area.intro || `Professional hardware repair and diagnostic assistance available for ${area.name}.`}
                  </p>
                </div>

                {/* Card Footer with CTA */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                    <span>Coverage Active</span>
                  </span>

                  <button
                    type="button"
                    onClick={onOpenBooking}
                    className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 hover:translate-x-0.5 transition-all cursor-pointer"
                  >
                    <span>Book Repair</span>
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section B: Other Locations / "Your area isn't listed?" */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-slate-50 to-blue-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-850 border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xs">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-900/50">
                <PlusCircle className="size-3" />
                <span>EXPANDING LOCAL COVERAGE</span>
              </span>
              <h2 className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-slate-100 tracking-tight">
                Your area isn't listed in Bengaluru West?
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                Our active service coverage is focused on Bengaluru West (Kengeri, Ullal, RR Nagar, Nagarbhavi, Vijayanagar, Gnana Bharathi, Kumbalgodu, Bidadi). Tell us your neighbourhood and requirement to check dispatch feasibility.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => handleOpenAreaRequest()}
                className="bg-orange-600 hover:bg-orange-700 text-white px-7 py-3.5 rounded-xl font-bold text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <MapPin className="size-4" />
                <span>Request Service in My Area</span>
              </button>
            </div>
          </div>
        </div>

        {/* How Our Service Works */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-100 dark:border-blue-900/50">
              1
            </div>
            <h3 className="font-headline font-bold text-base text-slate-900 dark:text-slate-100">Share Your Problem</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Describe your laptop model and symptoms via our online booking form or WhatsApp chat. Our technical team will review the issue and provide initial guidance.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-100 dark:border-blue-900/50">
              2
            </div>
            <h3 className="font-headline font-bold text-base text-slate-900 dark:text-slate-100">Pickup or Walk-In</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Choose between device pickup across Bengaluru or visiting our Kengeri service facility. We generate a secure tracking reference for every unit received.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-100 dark:border-blue-900/50">
              3
            </div>
            <h3 className="font-headline font-bold text-base text-slate-900 dark:text-slate-100">Diagnosis &amp; Repair</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Our technicians perform hardware inspection, provide an exact quotation for your approval, and complete the repair before delivering your device back.
            </p>
          </div>
        </div>
      </div>

      {/* Responsive Request Area Modal */}
      <RequestAreaModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        defaultArea={requestAreaInitial}
      />
    </div>
  );
};

export default CoverageScreen;
