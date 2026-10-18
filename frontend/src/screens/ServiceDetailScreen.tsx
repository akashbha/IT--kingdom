import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchServices, fetchSettings, SiteSettings } from '../lib/content';
import { PublicServiceItem } from '../data/fallbackServices';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { SEO } from '../components/SEO';

interface ServiceDetailScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

export const ServiceDetailScreen: React.FC<ServiceDetailScreenProps> = ({ onOpenBooking }) => {
  const { slug } = useParams<{ slug: string }>();
  const [service, setService] = useState<PublicServiceItem | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [otherServices, setOtherServices] = useState<PublicServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setIsNotFound(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (!slug) {
      setIsNotFound(true);
      setIsLoading(false);
      return;
    }

    Promise.all([fetchServices(), fetchSettings()])
      .then(([services, siteSettings]) => {
        if (!isMounted) return;
        setSettings(siteSettings);

        const found = services.find((s) => s.slug === slug);
        if (found) {
          setService(found);
          setOtherServices(services.filter((s) => s.slug !== slug).slice(0, 4));
        } else {
          setIsNotFound(true);
        }
      })
      .catch((err) => {
        console.error('Failed to load service details:', err);
        if (isMounted) setIsNotFound(true);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#f8f9ff] py-16 px-4">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-sm text-slate-500 font-medium">Loading service specifications...</p>
      </div>
    );
  }

  if (isNotFound || !service) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#f8f9ff] py-20 px-4 text-center">
        <SEO
          title="Service Not Found"
          description="The requested hardware service or lab capability does not exist or has been moved."
          noIndex={true}
        />
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
          <span className="material-symbols-outlined text-[32px]">build</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] mb-2 tracking-tight">
          Service Not Found
        </h1>
        <p className="text-sm text-slate-600 max-w-md mb-6 leading-relaxed">
          The requested hardware repair specialty or lab diagnostic procedure could not be found.
        </p>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 bg-[#0059bb] hover:bg-[#004797] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>View All IT Kingdom Services</span>
        </Link>
      </div>
    );
  }

  const cleanPhone = settings?.whatsapp || '919620969619';
  const displayPhone = settings?.phone || '095352 44594';

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.short,
    url: `https://itkingdom.in/services/${service.slug}`,
    provider: {
      '@type': 'LocalBusiness',
      name: 'IT Kingdom',
      telephone: displayPhone,
      priceRange: '₹₹',
      image: 'https://itkingdom.in/icon.svg',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Bengaluru',
        addressRegion: 'Karnataka',
        addressCountry: 'IN',
      },
    },
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title={`${service.name} | Bengaluru Lab & Doorstep Service`}
        description={service.short}
        canonicalPath={`/services/${service.slug}`}
        schema={serviceSchema}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Link to="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/services" className="hover:text-blue-600 transition-colors">
            Services
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold truncate max-w-xs">{service.name}</span>
        </nav>

        {/* Hero Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#e5eeff] shadow-sm space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#0059bb] to-[#2563eb] text-white flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
              <span className="material-symbols-outlined text-[30px]">{service.icon || 'build'}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest block">
                SPECIALIZED LAB &amp; ON-SITE SERVICE
              </span>
              <h1 className="font-headline font-extrabold text-2xl sm:text-3xl text-[#0b1c30] tracking-tight">
                {service.name}
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {service.short}
          </p>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => onOpenBooking(service.name)}
              className="w-full sm:w-auto px-6 py-3 bg-[#cd4811] hover:bg-[#a73400] text-white text-xs sm:text-sm font-bold rounded-xl shadow transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">calendar_month</span>
              <span>Book This Service Now</span>
            </button>

            <a
              href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                `Hello IT Kingdom, I would like to consult with an engineer regarding: ${service.name}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 bg-[#25D366] hover:bg-[#1ebc59] text-white text-xs sm:text-sm font-bold rounded-xl shadow transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span>
              <span>WhatsApp Consultation</span>
            </a>

            <a
              href={`tel:${settings?.phone || '09535244594'}`}
              className="w-full sm:w-auto px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">call</span>
              <span>Call Lab</span>
            </a>
          </div>
        </div>

        {/* Detailed Service Specifications (Markdown) */}
        <article className="bg-white rounded-2xl p-6 sm:p-10 border border-[#e5eeff] shadow-sm">
          <SafeMarkdown content={service.long || `## Detailed Information\n\nContact IT Kingdom for full technical specifications and on-site turnaround times for ${service.name}.`} />
        </article>

        {/* Other Services Section */}
        {otherServices.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="font-headline font-bold text-lg text-[#0b1c30]">
                Other IT Kingdom Specializations
              </h3>
              <Link to="/services" className="text-xs text-blue-600 font-bold hover:underline">
                View All 10+ Services →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {otherServices.map((s) => (
                <Link
                  key={s.slug}
                  to={`/services/${s.slug}`}
                  className="bg-white rounded-xl p-4 border border-[#e5eeff] hover:shadow-md transition-shadow group flex items-start gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[20px]">{s.icon || 'build'}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs sm:text-sm text-[#0b1c30] group-hover:text-blue-600 transition-colors truncate">
                      {s.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                      {s.short}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
