import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchServices, fetchSettings, SiteSettings, PublicServiceItem } from '../lib/content';
import { formatCleanPriceDisplay } from '../lib/utils';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { SEO } from '../components/SEO';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { BorderBeam } from '../components/ui/border-beam';
import { AnimatedGroup } from '../components/ui/animated-group';
import { ContactCTASection } from '../components/common/ContactCTASection';
import {
  Wrench,
  Calendar,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { Icon } from '../components/ui/Icon';
import { Icon3D } from '../components/icons3d';

interface ServiceDetailScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

interface DisplayService {
  id: string;
  slug: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  price?: string;
  priceDisplay: string;
  icon?: string;
}

export const ServiceDetailScreen: React.FC<ServiceDetailScreenProps> = ({ onOpenBooking }) => {
  const { slug } = useParams<{ slug: string }>();
  const [service, setService] = useState<DisplayService | null>(null);
  const [otherServices, setOtherServices] = useState<DisplayService[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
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

    const normalizedSlug = slug.toLowerCase();

    Promise.all([
      fetchServices().catch(() => []),
      fetchSettings().catch(() => null),
    ])
      .then(([sheetServices, siteSettings]) => {
        if (!isMounted) return;
        setSettings(siteSettings);

        const allServices: DisplayService[] = (sheetServices || []).map((s: PublicServiceItem) => {
          const serviceSlug = s.slug || s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const priceDisplay = s.price && s.price.trim() !== ''
            ? formatCleanPriceDisplay(s.price)
            : 'Contact us for a quote';

          return {
            id: serviceSlug,
            slug: serviceSlug,
            title: s.name,
            shortDesc: s.short || '',
            fullDesc: s.long || s.short || '',
            price: s.price,
            priceDisplay,
            icon: s.icon || 'build',
          };
        });

        const foundService = allServices.find(
          (s) =>
            s.slug.toLowerCase() === normalizedSlug ||
            normalizedSlug.includes(s.slug.toLowerCase())
        );

        if (foundService) {
          setService(foundService);
          setOtherServices(allServices.filter((s) => s.id !== foundService.id).slice(0, 3));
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
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-slate-50 dark:bg-[#0b111e] py-16 px-4">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-[#0059bb] rounded-full animate-spin mb-4" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Loading service specifications...</p>
      </div>
    );
  }

  if (isNotFound || !service) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50 dark:bg-[#0b111e] py-20 px-4 text-center">
        <SEO
          title="Service Not Found | IT Kingdom Bengaluru"
          description="The requested service does not exist or has been moved."
          noIndex={true}
        />
        <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-4">
          <Wrench className="size-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 mb-2 tracking-tight">
          Service Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
          The requested service could not be found.
        </p>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 bg-[#0059bb] hover:bg-[#004797] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition-colors"
        >
          <Icon name="arrow_back" className="text-[18px]" />
          <span>View All Services</span>
        </Link>
      </div>
    );
  }

  const phone = settings?.phone || '';
  const cleanPhone = phone ? phone.replace(/\s+/g, '') : '';

  const serviceSchema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.shortDesc,
    url: `https://itkingdom.in/services/${service.slug}`,
    provider: {
      '@type': 'LocalBusiness',
      name: 'IT Kingdom',
      ...(phone ? { telephone: phone } : {}),
      image: 'https://itkingdom.in/icon.svg',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Bengaluru',
        addressRegion: 'Karnataka',
        addressCountry: 'IN',
      },
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://itkingdom.in/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Services',
        item: 'https://itkingdom.in/services',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: service.title,
        item: `https://itkingdom.in/services/${service.slug}`,
      },
    ],
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-[#0b111e] py-10">
      <SEO
        title={`${service.title} | IT Kingdom Bengaluru`}
        description={service.shortDesc}
        canonicalPath={`/services/${service.slug}`}
        schema={[serviceSchema, breadcrumbSchema]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <Link to="/" className="hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/services" className="hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors">
            Services
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-slate-100 font-bold truncate max-w-xs">{service.title}</span>
        </nav>

        {/* Hero Card with Cinematic Border Beam & Depth */}
        <div className="bg-white dark:bg-[#111a2c] rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden">
          <BorderBeam duration={10} rx={24} borderWidth={2} colorFrom="#0059bb" colorTo="#cd4811" />
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-850 flex items-center justify-center shrink-0 shadow-xs border border-slate-200 dark:border-slate-700 p-2">
                <Icon3D name={service.icon || 'build'} size={60} glow={true} interactive={true} alt={service.title} />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Badge variant="orange" size="sm" className="font-bold text-[10px] shadow-2xs">
                    Bengaluru Diagnostic Service
                  </Badge>
                </div>
                <h1 className="font-headline font-extrabold text-2xl sm:text-4xl text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
                  {service.title}
                </h1>
              </div>
            </div>

            {/* Price Pill */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-850 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-2xl text-left md:text-right shrink-0 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Estimated Price
              </span>
              <div className="font-headline font-bold text-xl text-[#0059bb] dark:text-blue-400">
                {service.priceDisplay}
              </div>
            </div>
          </div>

          <div className="pt-5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            <SafeMarkdown content={service.fullDesc || service.shortDesc} />
          </div>

          {/* Quick Action CTAs */}
          <div className="pt-6 flex flex-col sm:flex-row items-center gap-3">
            <Button
              variant="orange"
              size="lg"
              onClick={() => onOpenBooking(service.title)}
              leftIcon={<Calendar className="size-4" />}
              className="w-full sm:w-auto font-bold text-sm shadow-md"
            >
              Book This Service
            </Button>

            {cleanPhone && (
              <a
                href={`https://wa.me/${cleanPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
                  `Hello IT Kingdom, I have an inquiry regarding ${service.title} in Bengaluru.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#25D366] hover:bg-[#1ebc59] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-colors"
              >
                <MessageCircle className="size-4" />
                <span>WhatsApp Desk</span>
              </a>
            )}

            {phone && (
              <a
                href={`tel:${cleanPhone}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
              >
                <Phone className="size-4 text-[#0059bb] dark:text-blue-400" />
                <span>Call Desk ({phone})</span>
              </a>
            )}
          </div>
        </div>

        {/* Operational Next Steps Section */}
        <section className="bg-white dark:bg-[#111a2c] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
              <span className="font-bold">Next Step:</span> Book a diagnostic appointment or speak directly with our service desk.
            </div>
            <Button
              variant="orange"
              size="default"
              onClick={() => onOpenBooking(service.title)}
              className="shrink-0 font-bold text-xs shadow-xs"
            >
              Book Diagnostic Visit
            </Button>
          </div>
        </section>

        {/* Other Related Services */}
        {otherServices.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">
                Other IT Services
              </h3>
              <Link to="/services" className="text-xs text-[#0059bb] dark:text-blue-400 font-bold hover:underline">
                View All Services →
              </Link>
            </div>

            <AnimatedGroup preset="blur-slide" stagger={0.06} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {otherServices.map((s) => (
                <div
                  key={s.id}
                  className="bg-white dark:bg-[#111a2c] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-md hover:border-[#0059bb]/30 dark:hover:border-blue-500/30 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/70 text-[#0059bb] dark:text-blue-400 flex items-center justify-center mb-3">
                      <Icon name={s.icon || 'build'} className="text-[20px]" />
                    </div>
                    <Link to={`/services/${s.slug}`} className="block">
                      <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100 hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors">
                        {s.title}
                      </h4>
                    </Link>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-1">
                      {s.shortDesc}
                    </p>
                  </div>
                  <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="font-headline font-bold text-xs text-[#0059bb] dark:text-blue-400">
                      {s.priceDisplay}
                    </span>
                    <Link
                      to={`/services/${s.slug}`}
                      className="text-[11px] font-bold text-[#0059bb] dark:text-blue-400 hover:underline"
                    >
                      Details →
                    </Link>
                  </div>
                </div>
              ))}
            </AnimatedGroup>
          </section>
        )}

        {/* Pre-footer Call to Action */}
        <ContactCTASection
          onOpenBooking={onOpenBooking}
          onNavigate={(screen) => window.location.assign(`/${screen}`)}
        />
      </div>
    </div>
  );
};
