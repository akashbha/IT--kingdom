import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchServices } from '../lib/content';
import { useSettings } from '../context/SettingsContext';
import { formatCleanPriceDisplay } from '../lib/utils';
import { SEO } from '../components/SEO';
import { SearchInput } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Accordion } from '../components/ui/accordion';
import { BlurFade } from '../components/ui/blur-fade';
import { TextEffect } from '../components/ui/text-effect';
import { AnimatedGroup } from '../components/ui/animated-group';
import { ServiceCard } from '../components/common/ServiceCard';
import { SectionHeading } from '../components/common/SectionHeading';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { trackServiceInteraction } from '../lib/analytics';
import { Icon3D } from '../components/icons3d';

interface ServicesScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

export const ServicesScreen: React.FC<ServicesScreenProps> = ({ onOpenBooking }) => {
  const { settings } = useSettings();
  const [services, setServices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadServices = (force = false) => {
      fetchServices(force).then((items) => {
        if (!isMounted) return;
        if (items && items.length > 0) {
          setServices(items.map((s) => ({
            id: s.slug,
            slug: s.slug,
            title: s.name,
            name: s.name,
            category: s.slug.includes('cctv')
              ? 'cctv'
              : s.slug.includes('network') || s.slug.includes('wifi')
              ? 'network'
              : s.slug.includes('corporate') || s.slug.includes('amc')
              ? 'amc'
              : 'laptop',
            icon: s.icon || 'build',
            shortDesc: s.short || '',
            fullDesc: s.long || s.short || '',
            price: s.price ? formatCleanPriceDisplay(s.price) : '',
            turnaround: '',
            warranty: '',
            highlights: ['Diagnostic Inspection', 'Quality Replacement Spares', 'Service Assistance'],
            published: true,
          })));
        } else {
          setServices([]);
        }
      }).catch((err) => {
        console.warn('Failed to load services:', err);
        if (isMounted) setServices([]);
      }).finally(() => {
        if (isMounted) setIsLoading(false);
        if (typeof window !== 'undefined') {
          (window as any).__PRERENDER_READY__ = true;
        }
      });
    };

    loadServices();

    const handleUpdated = () => loadServices(true);
    if (typeof window !== 'undefined') {
      window.addEventListener('itk-content-updated', handleUpdated);
      return () => {
        isMounted = false;
        window.removeEventListener('itk-content-updated', handleUpdated);
      };
    }
    return () => { isMounted = false; };
  }, []);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', label: 'All Services' },
    { id: 'laptop', label: 'Laptop & Computer Repairs' },
    { id: 'cctv', label: 'CCTV & Security' },
    { id: 'network', label: 'Enterprise Wi-Fi & NAS' },
    { id: 'amc', label: 'Corporate IT Maintenance' },
  ];

  const filteredServices = services.filter((svc) => {
    const matchesCategory =
      selectedCategory === 'all' || svc.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    if (!q) return matchesCategory;

    const matchesSearch =
      svc.title.toLowerCase().includes(q) ||
      svc.shortDesc.toLowerCase().includes(q) ||
      svc.fullDesc.toLowerCase().includes(q) ||
      svc.highlights.some((h: string) => h.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  const faqItems = [
    {
      id: 'faq-1',
      title: 'What is the diagnostic process for motherboard and hardware faults?',
      badge: 'Diagnostics',
      content:
        'Technicians test power rails, display ICs, and component short-circuits using dedicated bench equipment. Estimates are communicated once inspection confirms the underlying issue.',
    },
    {
      id: 'faq-2',
      title: 'Where are replacement panels, batteries, and keyboards sourced from?',
      badge: 'Replacement Spares',
      content:
        'All laptop screens, batteries, keyboards, and internal ports are sourced from reputable component distributors. Invoices provide transparent spare item details.',
    },
    {
      id: 'faq-3',
      title: 'How does device service and pickup coordination work across Bengaluru?',
      badge: 'Service Logistics',
      content:
        'Our service team coordinates device collection and return across active service localities in Bengaluru. A digital receipt is issued upon intake.',
    },
    {
      id: 'faq-4',
      title: 'What is the data confidentiality protocol during hardware repairs?',
      badge: 'Confidentiality',
      content:
        'Internal storage drives remain private during screen, chassis, thermal paste, and power diagnostics. Password access is not requested unless software troubleshooting is explicitly authorized.',
    },
    {
      id: 'faq-5',
      title: 'Do you provide official commercial invoices for business projects?',
      badge: 'Official Invoicing',
      content:
        'Yes. All hardware maintenance, structured cabling, IP camera arrays, and corporate maintenance services include itemized commercial tax invoices for your records.',
    },
  ];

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
        name: 'Specialized IT Services',
        item: 'https://itkingdom.in/services',
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.title,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.content,
      },
    })),
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-[#0b111e] py-10">
      <SEO
        title="Laptop Repair & IT Services | IT Kingdom Bengaluru"
        description="Explore computer and IT services by IT Kingdom in Bengaluru, including diagnostics, hardware maintenance, network setup, and commercial CCTV support."
        canonicalPath="/services"
        schema={[breadcrumbSchema, faqSchema]}
        manualPrerenderReady={true}
      />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-12">
        {/* Header */}
        <BlurFade delay={0.05}>
          <div className="max-w-3xl">
            <span className="text-[#a73400] dark:text-orange-400 text-[10px] font-bold tracking-widest uppercase block mb-1">
              DIAGNOSTICS &amp; IT INFRASTRUCTURE
            </span>
            <TextEffect
              as="h1"
              preset="blur"
              per="word"
              className="font-headline font-extrabold text-3xl md:text-5xl text-slate-900 dark:text-slate-100 tracking-tight leading-tight"
            >
              {settings.servicesTitle || 'IT Services & Computer Repairs in Bengaluru'}
            </TextEffect>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 mt-2.5 leading-relaxed font-normal">
              {settings.servicesDescription || 'Professional laptop and desktop repairs, chip-level motherboard diagnostics, genuine spare parts, and enterprise IT hardware solutions. Get clear estimates before repair, transparent service communication, and confidential handling of personal and business devices across Bengaluru West.'}
            </p>
          </div>
        </BlurFade>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-2">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-[#0059bb] text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/60'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="w-full md:w-72 shrink-0">
            <SearchInput
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
            />
          </div>
        </div>

        {/* Dedicated Commercial CCTV & Networking Pathway for Office Managers */}
        <div className="bg-[#213145] dark:bg-[#111a2c] text-white p-5 sm:p-6 rounded-2xl border border-[#314865] dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-13 h-13 rounded-2xl bg-white/10 p-1.5 flex items-center justify-center shrink-0 mt-0.5 border border-white/15 shadow-inner">
              <Icon3D name="cctv" size={38} glow animate="hover" alt="Commercial CCTV" />
            </div>
            <div>
              <div className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                <span>Looking for Commercial CCTV Arrays or Office Wi-Fi Cabling?</span>
                <Badge variant="surface" size="sm" className="bg-emerald-500/20 text-emerald-300 border-none text-[10px] font-bold">
                  On-Site Survey
                </Badge>
              </div>
              <p className="text-xs text-[#c1c6d7] dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
                IP surveillance cameras, Cat6 gigabit trunking, PoE switches, server rack dressing, and Wi-Fi mesh setup with itemized GST invoices.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0 w-full md:w-auto">
            <Button
              variant="orange"
              size="sm"
              onClick={() => {
                trackServiceInteraction('book_click', 'Commercial CCTV & Surveillance');
                onOpenBooking('Commercial CCTV & Surveillance');
              }}
              className="w-full md:w-auto text-xs font-bold shadow-md"
            >
              Request Site Survey
            </Button>
            <Link
              to="/services/network-cabling"
              className="w-full md:w-auto px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl text-center transition-colors border border-white/20"
            >
              Cabling Specs →
            </Link>
          </div>
        </div>

        {/* Services Cards Grid */}
        <div>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-slate-800 p-6 animate-pulse" />
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="bg-white dark:bg-[#111a2c] rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800">
              <div className="flex justify-center mb-3">
                <Icon3D name="tools" size={60} glow animate="gentleFloat" alt="No services found" />
              </div>
              <h3 className="font-headline font-bold text-base text-slate-900 dark:text-slate-100">No matching services found</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Try adjusting your search query or view all categories.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="mt-4"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <AnimatedGroup preset="blur-slide" stagger={0.06} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onOpenBooking={onOpenBooking}
                  showHighlights={true}
                />
              ))}
            </AnimatedGroup>
          )}
        </div>

        {/* Trust FAQ Section */}
        <div className="bg-white dark:bg-[#111a2c] rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-xs">
          <SectionHeading
            badge="SERVICE INFORMATION"
            badgeVariant="orange"
            title="Frequently Asked Questions About IT Kingdom Services"
            subtitle="Details on diagnostics, replacement parts, data privacy, and invoicing."
            align="left"
          />

          <Accordion items={faqItems} className="mt-6" />
        </div>

        {/* Pre-footer Call to Action */}
        <ContactCTASection
          onOpenBooking={onOpenBooking}
          onNavigate={(screen) => window.location.assign(`/${screen}`)}
        />
      </div>
    </div>
  );
};
