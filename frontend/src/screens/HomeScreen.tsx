import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { BlogPost, PublicReviewItem } from '../types';
import { fetchPublicReviews } from '../services/sheetService';
import { useSettings } from '../context/SettingsContext';
import { fetchServices, getGoogleMapsUrl } from '../lib/content';
import { formatCleanPriceDisplay } from '../lib/utils';
import { parseServiceAreas } from '../config/areas';
import { FALLBACK_SERVICES } from '../data/fallbackServices';
import { SonarGrid } from '../components/ui/sonar-grid';
import { SEO } from '../components/SEO';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { BlurFade } from '../components/ui/blur-fade';
import { FadeText } from '../components/ui/fade-text';
import { BorderBeam } from '../components/ui/border-beam';
import { Marquee } from '../components/ui/marquee';
import { Tilt } from '../components/ui/tilt';
import { AnimatedGroup } from '../components/ui/animated-group';
import { TextEffect } from '../components/ui/text-effect';
import { DiagnosticBenchCarousel } from '../components/common/DiagnosticBenchCarousel';
import { SectionHeading } from '../components/common/SectionHeading';
import { ServiceCard } from '../components/common/ServiceCard';
import { TrustBadgeBar } from '../components/common/TrustBadgeBar';
import { CorporateHighlight } from '../components/common/CorporateHighlight';
import { WarrantyReliabilitySection } from '../components/common/WarrantyReliabilitySection';
import { isClaimConfirmed } from '../config/claims';
import { ArticleCard } from '../components/common/ArticleCard';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { trackServiceInteraction, trackServiceAreaCheck } from '../lib/analytics';
import { ArrowRight, Star, MapPin, CheckCircle2, Search, Sparkles, ChevronDown, ExternalLink, ShieldCheck, MessageSquareQuote } from 'lucide-react';
import { Icon } from '../components/ui/Icon';
import { Icon3D } from '../components/icons3d';
import { ContinuousGuideSpline } from '../components/common/ContinuousGuideSpline';

interface HomeScreenProps {
  onNavigate: (screen: string, categoryFilter?: string) => void;
  onOpenBooking: (serviceName?: string) => void;
  onReadArticle: (post: BlogPost) => void;
  onOpenTrackToken?: () => void;
  blogPosts?: BlogPost[];
  autoOpenTracker?: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onOpenBooking,
  onReadArticle,
  onOpenTrackToken,
  blogPosts = [],
  autoOpenTracker = false,
}) => {
  const { settings } = useSettings();

  useEffect(() => {
    if (autoOpenTracker && onOpenTrackToken) {
      const timer = setTimeout(() => {
        onOpenTrackToken();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [autoOpenTracker, onOpenTrackToken]);

  const mapServiceToHome = (s: any) => {
    const slug = s.slug || s.id;
    let title = s.name || s.title || '';
    let badge = s.badge || s.subtitle || '';
    let short = s.short || s.shortDesc || s.description || '';

    if (slug === 'motherboard-repair') {
      title = 'Motherboard / Liquid Damage Repair';
      badge = 'Professional Chip-Level Repair';
      short = 'Diagnosis and repair of motherboard faults, liquid damage, power issues, and other complex laptop hardware problems.';
    } else if (slug === 'laptop-keyboard-repair') {
      title = 'Keyboard / Body Panel Replacement';
      badge = 'Quick Service';
      short = 'Laptop keyboard replacement and body-panel repair or replacement, subject to model and spare-part availability.';
    }

    return {
      id: slug,
      slug: slug,
      name: title,
      title: title,
      badge,
      icon: s.icon || 'build',
      description: short,
      shortDesc: short,
      price: s.price && String(s.price).trim() !== ''
        ? formatCleanPriceDisplay(s.price)
        : 'Contact us for a quote',
      priceDisplay: s.priceDisplay ? formatCleanPriceDisplay(s.priceDisplay) : '',
    };
  };

  const [services, setServices] = useState<any[]>(() =>
    FALLBACK_SERVICES.slice(0, 6).map(mapServiceToHome)
  );

  useEffect(() => {
    let isMounted = true;
    const loadServices = (force = false) => {
      fetchServices(force).then((data) => {
        if (isMounted && data && data.length > 0) {
          setServices(data.map(mapServiceToHome));
        }
      }).catch((e) => console.debug('Home services load note:', e));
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

  const [pincodeQuery, setPincodeQuery] = useState('');
  const [pincodeResult, setPincodeResult] = useState<{
    found: boolean;
    area?: string;
    eta?: string;
    hub?: string;
    message: string;
  } | null>(null);

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const query = pincodeQuery.trim().toLowerCase();
    if (!query) return;

    const serviceAreas = parseServiceAreas(settings.serviceAreas);
    const match = serviceAreas.find(
      (a) => a.toLowerCase().includes(query)
    );

    trackServiceAreaCheck(query, Boolean(match));

    if (match) {
      setPincodeResult({
        found: true,
        area: match,
        eta: '',
        hub: 'Bengaluru West Service Hub (Kengeri)',
        message: `Service coverage confirmed for ${match}. Technician dispatch and diagnostic service active across Bengaluru West.`,
      });
    } else {
      setPincodeResult({
        found: false,
        area: query,
        eta: '',
        hub: 'Bengaluru West Service Hub (Kengeri)',
        message: `Direct coverage is focused on Bengaluru West (${serviceAreas.join(', ')}). You can submit a coverage request or enquiry for your neighbourhood.`,
      });
    }
  };

  // Verified Google Reviews
  const [publicReviews, setPublicReviews] = useState<PublicReviewItem[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoadingReviews(true);
    fetchPublicReviews()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setPublicReviews(data);
        }
      })
      .catch((err) => console.debug('Public reviews note:', err))
      .finally(() => {
        if (isMounted) setIsLoadingReviews(false);
      });

    const handleReviewsUpdated = () => {
      fetchPublicReviews(true).then((data) => {
        if (isMounted && Array.isArray(data)) {
          setPublicReviews(data);
        }
      });
    };

    window.addEventListener('itk-content-updated', handleReviewsUpdated);
    return () => {
      isMounted = false;
      window.removeEventListener('itk-content-updated', handleReviewsUpdated);
    };
  }, []);

  const displayedReviews = useMemo(() => {
    const featured = publicReviews.filter((r) => r.isFeatured).sort((a, b) => a.displayOrder - b.displayOrder);
    if (featured.length > 0) {
      return featured.slice(0, 4);
    }
    return publicReviews.slice(0, 4);
  }, [publicReviews]);

  const googleReviewsListingUrl =
    (settings as any).googleReviewsUrl ||
    import.meta.env.VITE_GOOGLE_REVIEWS_URL ||
    'https://www.google.com/maps/place/IT+Kingdom+-+Laptop+Service/@12.9258936,77.4832306,17z/data=!4m8!3m7!1s0x3bae3f453e7b63eb:0x7b462bdf8a2fb375!8m2!3d12.9258884!4d77.4858055!9m1!1b1!16s%2Fg%2F11jx5qnwfq';

  const prefersReducedMotion = useReducedMotion();
  const enterAnimation = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://itkingdom.in').replace(/\/+$/, '');
  const serviceAreas = parseServiceAreas(settings.serviceAreas);

  const schemaAddress: Record<string, string> = {
    '@type': 'PostalAddress',
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
    addressCountry: 'IN',
  };
  if (settings.streetAddress) {
    schemaAddress.streetAddress = settings.streetAddress;
  } else if (settings.address) {
    schemaAddress.streetAddress = settings.address;
  }
  if (settings.postalCode) {
    schemaAddress.postalCode = settings.postalCode;
  }

  const localBusinessSchema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${siteUrl}/#organization`,
    name: 'IT Kingdom',
    alternateName: 'IT Kingdom IT Services',
    url: siteUrl,
    logo: `${siteUrl}/icon.svg`,
    image: `${siteUrl}/icon.svg`,
    address: schemaAddress,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '10:00',
        closes: '21:30',
      },
    ],
    ...(serviceAreas.length > 0
      ? {
          areaServed: serviceAreas.map((name) => ({
            '@type': 'AdministrativeArea',
            name,
          })),
        }
      : {}),
  };

  if (settings.phone) {
    localBusinessSchema.telephone = settings.phone;
  }
  if (settings.email) {
    localBusinessSchema.email = settings.email;
  }

  if (settings.latitude && settings.longitude) {
    localBusinessSchema.geo = {
      '@type': 'GeoCoordinates',
      latitude: Number(settings.latitude),
      longitude: Number(settings.longitude),
    };
  }

  const googleBizUrl = (settings as any).googleBusinessUrl || import.meta.env.VITE_GOOGLE_BUSINESS_URL;
  if (googleBizUrl) {
    localBusinessSchema.sameAs = [googleBizUrl];
  }

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: `${siteUrl}/`,
    name: 'IT Kingdom Bengaluru',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/blog?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const homeSchema = [localBusinessSchema, websiteSchema];

  return (
    <div className="flex flex-col w-full relative">
      <SEO
        title="Laptop Repair & IT Services in Bengaluru | IT Kingdom"
        description="Laptop repair, CCTV installation, networking, and IT hardware support for homes and businesses across Bengaluru. On-site service and diagnostics."
        canonicalPath="/"
        schema={homeSchema}
      />

      {/* Cinematic Continuous Guide Spline (OneTake Continuous Motion Anchor) */}
      <ContinuousGuideSpline />

      {/* 2 & 3: HERO SECTION WITH SONAR GRID RADAR MATRIX & PRIMARY CTAs */}
      <SonarGrid
        id="hero-radar-matrix"
        className="relative w-full bg-gradient-to-b from-[#eaf2ff] via-[#f4f7ff] to-[#f8f9ff] dark:from-[#09101c] dark:via-[#0b1324] dark:to-[#0f172a] overflow-hidden"
        color="#0059bb"
        baseOpacity={0.15}
        ringWidth={110}
        speed={160}
        amplitude={1.35}
        pingEvery={3.2}
        interactive={true}
        pingArea={[0.08, 0.1, 0.92, 0.85]}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_45%_40%,rgba(248,249,255,0.85)_0%,rgba(248,249,255,0.45)_65%,transparent_100%)] dark:bg-[radial-gradient(ellipse_70%_60%_at_45%_40%,rgba(15,23,42,0.85)_0%,rgba(15,23,42,0.45)_65%,transparent_100%)]"
        />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#adc7ff]/25 dark:bg-blue-900/20 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -left-20 w-80 h-80 rounded-full bg-[#ffb59d]/22 dark:bg-orange-950/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8 pt-6 lg:pt-10 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Text Lockup */}
            <motion.div
              {...enterAnimation(0)}
              className="lg:col-span-7 flex flex-col items-start gap-4"
            >
              <Badge
                variant="surface"
                hasPing={true}
                pingColor="bg-[#a73400]"
                className="bg-[#d3e4fe] dark:bg-blue-950/70 text-[#0b1c30] dark:text-blue-200 px-3.5 py-1.5 shadow-2xs border-[#cbdbf5] dark:border-blue-800"
              >
                <span className="text-xs font-bold tracking-wide flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-[#cd4811] dark:text-orange-400 animate-pulse" />
                  <span>{settings.heroSubtitle || 'Handled by Bengaluru’s Trusted IT Partner'}</span>
                </span>
              </Badge>

              <TextEffect
                as="h1"
                preset="blur"
                per="word"
                delay={0.05}
                duration={0.35}
                staggerDuration={0.025}
                className="font-headline font-extrabold text-3xl sm:text-5xl text-slate-900 dark:text-slate-100 tracking-tight leading-[1.12]"
              >
                {settings.heroTitle || 'Laptop Repairs, Laptop Spares & Enterprise Hardware'}
              </TextEffect>

              <h2 className="font-headline font-bold text-base sm:text-xl text-[#0059bb] dark:text-blue-400 tracking-tight -mt-1">
                {settings.heroSubtitle || 'Handled by Bengaluru’s Trusted IT Partner'}
              </h2>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                {settings.heroDescription || 'Expert chip-level laptop repair with genuine laptop spares for all types of laptop issues. Complete enterprise hardware solutions for homes, fast-growing offices, and enterprises across Bengaluru.'}
              </p>

              {/* Primary Service and Booking CTAs */}
              <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Button
                  variant="orange"
                  size="lg"
                  onClick={() => {
                    const link = (settings.heroCtaLink || '').trim();
                    if (link && link !== '#book' && link !== '/') {
                      if (link.startsWith('http')) {
                        window.open(link, '_blank');
                      } else {
                        onNavigate(link.replace(/^\//, ''));
                      }
                    } else {
                      onOpenBooking();
                    }
                  }}
                  leftIcon={<Icon name="build" className="text-[20px]" />}
                  className="px-6 py-3.5 text-sm font-bold shadow-md hover:shadow-lg active:scale-95 transition-all"
                >
                  {settings.heroCtaText || 'Book a Repair / Diagnostic Visit'}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    const link = (settings.heroSecondaryCtaLink || '').trim();
                    if (link && link !== '/shop' && link !== '#shop') {
                      if (link.startsWith('http')) {
                        window.open(link, '_blank');
                      } else {
                        onNavigate(link.replace(/^\//, ''));
                      }
                    } else {
                      onNavigate('shop');
                    }
                  }}
                  leftIcon={<Icon name="inventory_2" className="text-[20px]" />}
                  className="px-6 py-3.5 text-sm font-semibold shadow-xs hover:shadow-md active:scale-95 transition-all"
                >
                  {settings.heroSecondaryCtaText || 'Spares & Hardware Shop'}
                </Button>
              </div>

              {/* Quick Action Link for Corporate AMC */}
              <div className="pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  showArrow={true}
                  onClick={() => onNavigate('corporate-b2b')}
                  className="text-xs font-bold text-[#0059bb] dark:text-blue-400 hover:text-[#004493] dark:hover:text-blue-300 px-2 h-auto py-1"
                >
                  Request Corporate Support Consultation
                </Button>
              </div>

              {/* Fast Diagnostic Chips for Common Issues (OneTake Tangible Micro-interactions) */}
              <div className="w-full pt-2">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0059bb] dark:bg-blue-400" />
                  <span>Immediate Help for Common Issues:</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Screen Cracked / Flickering', price: 'Diagnostic Inspection', icon: 'laptop' },
                    { label: 'Liquid Damage / Dead Board', price: 'Board Diagnostics', icon: 'chip' },
                    { label: 'Battery Swollen / Fast Drain', price: 'Battery Inspection', icon: 'battery' },
                    { label: 'Thermal Throttling / Fan Noise', price: 'Thermal Servicing', icon: 'fan' },
                  ].map((issue) => (
                    <motion.button
                      key={issue.label}
                      type="button"
                      whileHover={prefersReducedMotion ? {} : { scale: 1.03, y: -2 }}
                      whileTap={prefersReducedMotion ? {} : { scale: 0.97 }}
                      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                      onClick={() => {
                        trackServiceInteraction('book_click', issue.label);
                        onOpenBooking(issue.label);
                      }}
                      className="inline-flex items-center gap-1.5 bg-white/90 dark:bg-slate-850/90 backdrop-blur-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 hover:text-[#0059bb] dark:hover:text-blue-400 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                    >
                      <Icon3D name={issue.icon} size={20} interactive={false} alt={issue.label} />
                      <span>{issue.label}</span>
                      <span className="text-[10px] text-[#a73400] dark:text-orange-400 font-bold bg-[#fff0eb] dark:bg-orange-950/60 px-1.5 py-0.5 rounded">
                        {issue.price}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Visual Bento Showcase Card with Selective 3D Depth */}
            <motion.div
              {...enterAnimation(0.12)}
              className="lg:col-span-5 relative"
            >
              <Tilt
                rotationFactor={7}
                glare={true}
                glareOpacity={0.18}
                perspective={1000}
                className="w-full"
              >
                <div
                  style={{ transformStyle: 'preserve-3d' }}
                  className="bg-white/95 dark:bg-[#111a2c]/95 backdrop-blur-md p-4.5 rounded-3xl shadow-2xl flex flex-col gap-4 relative z-10 border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <BorderBeam duration={9} rx={22} borderWidth={2.5} colorFrom="#0059bb" colorTo="#cd4811" />

                  {/* 3D Floating Diagnostic Bench Status Pill */}
                  <div
                    style={{ transform: 'translateZ(26px)' }}
                    className="flex items-center justify-between px-1"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0059bb] dark:text-blue-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse ring-2 ring-emerald-500/20" />
                      <span>Cleanroom Diagnostic Bench</span>
                    </div>
                    <Badge variant="surface" size="sm" className="text-[10px] font-bold shadow-2xs">
                      Class-10,000 ESD Safe
                    </Badge>
                  </div>

                  <DiagnosticBenchCarousel />

                  {/* Live Availability Floating Strip */}
                  <div
                    style={{ transform: 'translateZ(18px)' }}
                    className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-850 dark:to-slate-800 p-3 rounded-2xl flex items-center justify-between border border-slate-200 dark:border-slate-700 shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <Icon3D name="delivery" size={28} interactive={false} alt="Rapid Pickups" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Bengaluru West Rapid Dispatch</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">Technicians on standby across Bengaluru West localities</div>
                      </div>
                    </div>
                    <Badge
                      variant="primary"
                      hasPing={true}
                      size="sm"
                      className="font-bold text-[10px] shadow-xs"
                    >
                      Active Now
                    </Badge>
                  </div>
                </div>
              </Tilt>
            </motion.div>
          </div>

          {/* 4: TRUST INDICATORS AND VERIFIED BENEFITS */}
          <motion.div {...enterAnimation(0.22)} className="mt-10">
            <TrustBadgeBar />
          </motion.div>

          {/* Connected Transition Indicator to Next Section */}
          <div className="mt-8 flex justify-center">
            <a
              href="#services-section"
              aria-label="Scroll down to services"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors py-1 px-3 rounded-full bg-white/70 dark:bg-slate-850/80 backdrop-blur-xs border border-slate-200 dark:border-slate-700 shadow-2xs hover:shadow-xs group cursor-pointer"
            >
              <span>Explore Diagnostic &amp; Hardware Capabilities</span>
              <ChevronDown className="size-3.5 text-[#0059bb] dark:text-blue-400 group-hover:translate-y-0.5 transition-transform" />
            </a>
          </div>
        </div>
      </SonarGrid>

      {/* 5: CORE IT REPAIR AND SUPPORT SERVICES */}
      <section id="services-section" className="w-full bg-slate-50/70 dark:bg-[#0b111e] py-14 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <SectionHeading
            badge="CORE SPECIALIZATIONS"
            badgeVariant="orange"
            title={settings.servicesTitle || "IT Services & Computer Repairs in Bengaluru"}
            subtitle={settings.servicesDescription || "Professional laptop and desktop repairs, chip-level motherboard diagnostics, genuine spare parts, and enterprise IT hardware solutions. Get clear estimates before repair, transparent service communication, and confidential handling of personal and business devices across Bengaluru West."}
            align="between"
            action={
              <Link
                to="/services"
                onClick={() => onNavigate('services')}
                className="inline-flex items-center gap-1 text-sm font-bold text-[#0059bb] dark:text-blue-400 hover:text-[#004493] dark:hover:text-blue-300 transition-colors cursor-pointer"
              >
                <span>View All 10 Diagnostic &amp; Infrastructure Services</span>
                <Icon name="arrow_forward" className="text-[18px]" />
              </Link>
            }
          />

          <AnimatedGroup preset="blur-slide" stagger={0.07} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.slice(0, 6).map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onOpenBooking={onOpenBooking}
                showHighlights={true}
              />
            ))}
          </AnimatedGroup>
        </div>
      </section>

      {/* 6: HARDWARE CATEGORIES AND PRODUCT ENQUIRY PATHWAYS */}
      <section className="w-full bg-[#f8f9ff] dark:bg-[#0f172a] py-14 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <SectionHeading
            badge="IT HARDWARE CATALOG"
            badgeVariant="primary"
            title="Enterprise &amp; Commercial Hardware Catalog"
            subtitle="New and tested refurbished hardware with official GST tax invoices for 18% input credit across Bengaluru."
            align="between"
            action={
              <Link
                to="/shop"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center gap-1 text-sm font-bold text-[#0059bb] dark:text-blue-400 hover:text-[#004493] dark:hover:text-blue-300 transition-colors cursor-pointer"
              >
                <span>Visit Complete IT Kingdom Hardware Store</span>
                <Icon name="arrow_forward" className="text-[18px]" />
              </Link>
            }
          />

          {/* Trust Invoicing Ribbon */}
          <div className="w-full bg-[#dce9ff] dark:bg-blue-950/40 text-[#001c37] dark:text-blue-200 p-4 rounded-xl mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs border border-[#c4dcff] dark:border-blue-900/60">
            <div className="flex items-center gap-2.5">
              <Icon3D name="support" size={24} interactive={false} alt="GST Invoicing" />
              <span className="text-xs sm:text-sm font-bold">100% Official GST Tax Invoicing Available</span>
            </div>
            <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7] dark:bg-slate-700" />
            <div className="flex items-center gap-2.5">
              <Icon3D name="building" size={24} interactive={false} alt="Corporate Discounts" />
              <span className="text-xs sm:text-sm font-bold">Bulk Corporate Volume Discounts</span>
            </div>
            <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7] dark:bg-slate-700" />
            <div className="flex items-center gap-2.5">
              <Icon3D name="tools" size={24} interactive={false} alt="Hardware Support" />
              <span className="text-xs sm:text-sm font-bold">Hardware Support &amp; Clear Invoicing</span>
            </div>
          </div>

          {/* Hardware Ecosystem Marquee */}
          <div className="mb-8 py-3.5 px-4 bg-white dark:bg-[#111a2c] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
            <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2 text-center sm:text-left">
              Component Spares &amp; Hardware Diagnostics
            </div>
            <Marquee pauseOnHover={true} repeat={3} className="[--duration:34s]">
              {[
                { name: 'Laptop Motherboard Spares', icon: 'laptop' },
                { name: 'Dell EMC Enterprise Servers', icon: 'dns' },
                { name: 'Lenovo ThinkPad Fleets', icon: 'computer' },
                { name: 'HP Enterprise Workstations', icon: 'desktop_windows' },
                { name: 'Cisco Enterprise Switches', icon: 'switch' },
                { name: 'Ubiquiti UniFi Mesh Wi-Fi', icon: 'router' },
                { name: 'Hikvision 4K IP CCTV Arrays', icon: 'videocam' },
                { name: 'CP PLUS Surveillance Tech', icon: 'dome_camera' },
                { name: 'Samsung V-NAND Pro SSDs', icon: 'ssd' },
                { name: 'Crucial & Kingston High-Speed RAM', icon: 'ram' },
              ].map((brand) => (
                <div
                  key={brand.name}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap shadow-2xs hover:border-[#0059bb]/40 dark:hover:border-blue-400/40 transition-colors"
                >
                  <Icon3D name={brand.icon} size={18} interactive={false} alt={brand.name} />
                  <span>{brand.name}</span>
                </div>
              ))}
            </Marquee>
          </div>

          {/* 4 Approved Hardware Categories Grid */}
          <AnimatedGroup preset="blur-slide" stagger={0.06} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: 'Assembled Desktop',
                badge: 'Custom Builds',
                desc: 'Custom high-performance workstation and desktop builds configured for office, design, CAD, and coding.',
                icon: 'desktop_windows',
              },
              {
                title: 'Refurbished',
                badge: 'Verified & Tested',
                desc: 'Thoroughly tested enterprise laptops, desktops, and workstations backed by warranty and diagnostics.',
                icon: 'computer',
                externalUrl: 'https://www.refurblaptops.in/',
              },
              {
                title: 'IT Accessories',
                badge: 'Genuine Spares',
                desc: 'Displays, RAM, NVMe SSDs, GaN chargers, keyboards, adapters, and replacement components.',
                icon: 'keyboard',
              },
              {
                title: 'Branded Laptop/Desktop',
                badge: 'Commercial Grade',
                desc: 'Brand-new enterprise laptops and desktop towers from Dell, HP, Lenovo, and leading manufacturers.',
                icon: 'laptop',
              },
            ].map((cat, idx) => {
              if (cat.externalUrl) {
                return (
                  <a
                    key={cat.title}
                    href={cat.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white dark:bg-[#111a2c] p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 hover:shadow-lg hover:-translate-y-1 hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 transition-all duration-300 flex flex-col items-center text-center group cursor-pointer relative"
                    title="Browse RefurbLaptops.in Online Inventory"
                  >
                    <span className="absolute top-3.5 right-3.5 text-[10px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 dark:text-slate-500 px-2 py-0.5 rounded-full">
                      0{idx + 1}
                    </span>
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-850 border border-slate-200 dark:border-slate-700 flex items-center justify-center p-3 mb-3.5 group-hover:scale-105 group-hover:border-[#0059bb]/40 dark:group-hover:border-blue-400/40 transition-all duration-300 shadow-2xs">
                      <Icon3D name={cat.icon} size={42} glow={true} alt={cat.title} interactive={true} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-blue-400 bg-[#eff4ff] dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full mb-1.5">
                      {cat.badge}
                    </span>
                    <h4 className="font-headline font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 mb-1.5 leading-snug group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors">
                      {cat.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">{cat.desc}</p>
                    <span className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-[#0059bb] dark:text-blue-400 group-hover:gap-1.5 transition-all">
                      <span>Browse Store</span>
                      <Icon name="open_in_new" className="text-[14px]" />
                    </span>
                  </a>
                );
              }
              return (
                <button
                  key={cat.title}
                  type="button"
                  onClick={() => onNavigate('shop', cat.title)}
                  className="bg-white dark:bg-[#111a2c] p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 hover:shadow-lg hover:-translate-y-1 hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 transition-all duration-300 flex flex-col items-center text-center group cursor-pointer relative"
                >
                  <span className="absolute top-3.5 right-3.5 text-[10px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 dark:text-slate-500 px-2 py-0.5 rounded-full">
                    0{idx + 1}
                  </span>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-850 border border-slate-200 dark:border-slate-700 flex items-center justify-center p-3 mb-3.5 group-hover:scale-105 group-hover:border-[#0059bb]/40 dark:group-hover:border-blue-400/40 transition-all duration-300 shadow-2xs">
                    <Icon3D name={cat.icon} size={42} glow={true} alt={cat.title} interactive={true} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-blue-400 bg-[#eff4ff] dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full mb-1.5">
                    {cat.badge}
                  </span>
                  <h4 className="font-headline font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 mb-1.5 leading-snug group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors">
                    {cat.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">{cat.desc}</p>
                  <span className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-[#0059bb] dark:text-blue-400 group-hover:gap-1.5 transition-all">
                    <span>Explore Catalog</span>
                    <Icon name="arrow_forward" className="text-[14px]" />
                  </span>
                </button>
              );
            })}
          </AnimatedGroup>
        </div>
      </section>

      {/* 7: CORPORATE AND ENTERPRISE IT SOLUTIONS */}
      <CorporateHighlight
        onNavigate={onNavigate}
        onOpenBooking={onOpenBooking}
      />

      {/* 8: WARRANTY AND SERVICE RELIABILITY INFORMATION */}
      {isClaimConfirmed('warranty-reliability-section') && <WarrantyReliabilitySection />}

      {/* 9: VERIFIED GOOGLE CUSTOMER REVIEWS & TESTIMONIALS */}
      <section className="w-full bg-slate-50/70 dark:bg-[#0b111e] py-16 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase bg-amber-100/80 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              <Star className="size-3 fill-amber-500 text-amber-500" />
              <span>AUTHENTIC CUSTOMER FEEDBACK</span>
            </span>
            <h2 className="font-headline font-bold text-2xl md:text-3xl text-slate-900 dark:text-slate-100 tracking-tight">
              Customer Reviews on Google
            </h2>
            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Read authentic feedback directly from customers who have serviced their laptops, desktops, and corporate IT equipment at IT Kingdom.
            </p>
          </div>

          {/* Cards Grid */}
          {displayedReviews.length > 0 ? (
            <div
              className={`grid gap-4 sm:gap-5 ${
                displayedReviews.length === 1
                  ? 'grid-cols-1 max-w-lg mx-auto'
                  : displayedReviews.length === 2
                  ? 'grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto'
                  : displayedReviews.length === 3
                  ? 'grid-cols-1 md:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {displayedReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-white dark:bg-[#111a2c] rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-md border border-slate-200 dark:border-slate-800 transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    {/* Header: Reviewer info and Google badge */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-full bg-gradient-to-tr from-[#0059bb] to-[#2563eb] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                          {review.reviewerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-tight">
                            {review.reviewerName}
                          </h3>
                          {review.reviewDate && (
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">
                              {review.reviewDate}
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#eff4ff] dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-400 border border-slate-200 dark:border-blue-900/60 shrink-0">
                        <CheckCircle2 className="size-2.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Google</span>
                      </span>
                    </div>

                    {/* Star Rating */}
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: review.rating || 5 }).map((_, i) => (
                        <Star key={i} className="size-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>

                    {/* Verbatim Review text */}
                    <blockquote className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic bg-slate-50/70 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      "{review.reviewText}"
                    </blockquote>
                  </div>

                  {/* Card Footer: Verified check & direct link */}
                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1 text-[10px]">
                      <ShieldCheck className="size-3 text-emerald-600 dark:text-emerald-400" />
                      <span>Verified Customer</span>
                    </span>
                    <a
                      href={review.reviewUrl || googleReviewsListingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0059bb] dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-semibold text-[10px]"
                    >
                      <span>Maps</span>
                      <ExternalLink className="size-2.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-md mx-auto p-6 bg-white dark:bg-[#111a2c] rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-2 shadow-xs">
              <MessageSquareQuote className="size-7 mx-auto text-amber-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Browse Reviews on Google Maps</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Check our latest ratings and genuine customer testimonials directly on our Google Maps business listing.
              </p>
            </div>
          )}

          {/* Read More Google Reviews Primary CTA Button */}
          <div className="text-center pt-2">
            <a
              href={googleReviewsListingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-850 hover:bg-[#f8f9ff] dark:hover:bg-slate-800 text-[#0059bb] dark:text-blue-400 font-bold rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs hover:shadow-md transition-all text-xs sm:text-sm group"
            >
              <Star className="size-4 fill-amber-500 text-amber-500 group-hover:scale-110 transition-transform" />
              <span>Read More Google Reviews</span>
              <ExternalLink className="size-3.5 text-slate-400 group-hover:text-[#0059bb] dark:group-hover:text-blue-300 transition-colors" />
            </a>
          </div>
        </div>
      </section>

      {/* 10: BENGALURU SERVICE COVERAGE AND PICKUP INFORMATION */}
      <section className="w-full bg-[#f8f9ff] dark:bg-[#0f172a] py-14 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="bg-[#213145] dark:bg-[#111a2c] text-[#eaf1ff] rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xl border border-[#314865] dark:border-slate-800">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="inline-flex items-center gap-1.5 bg-[#dce9ff]/20 text-[#ffdbd0] text-[10px] font-bold px-3 py-1 rounded-full">
                  <Icon name="local_shipping" className="text-[14px]" />
                  <span>Doorstep Technician Dispatch</span>
                </span>
                <h2 className="font-headline font-bold text-2xl md:text-3xl tracking-tight text-white">
                  Service Coverage: Bengaluru West
                </h2>
                <p className="text-xs sm:text-sm text-[#c1c6d7] leading-relaxed">
                  Our technicians cover residential and commercial localities across Bengaluru West for diagnostics and device pickup.
                </p>

                {/* Localities Badges Grid from Settings.serviceAreas */}
                {serviceAreas.length > 0 && (
                  <AnimatedGroup preset="fade" stagger={0.025} className="grid grid-cols-2 gap-2 pt-2">
                    {serviceAreas.map((area) => (
                      <div
                        key={area}
                        className="flex items-center gap-2 bg-[#dce9ff]/10 p-2.5 rounded-lg text-xs font-medium text-white hover:bg-[#dce9ff]/20 transition-colors"
                      >
                        <MapPin className="size-3.5 text-[#ffdbd0] shrink-0" />
                        <span className="truncate">{area}</span>
                      </div>
                    ))}
                  </AnimatedGroup>
                )}

                <div className="pt-2">
                  <a
                    href={getGoogleMapsUrl(settings)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffdbd0] hover:text-white transition-colors group cursor-pointer"
                    title="View IT Kingdom Location on Google Maps"
                  >
                    <MapPin className="size-3.5 text-[#ffdbd0] group-hover:scale-110 transition-transform" />
                    <span className="underline underline-offset-2">View Main Service Hub on Google Maps</span>
                    <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </a>
                </div>
              </div>

              {/* Service Check Widget & Instant Form */}
              <div className="lg:col-span-6 flex flex-col gap-4">
                <div className="bg-white dark:bg-[#0b111e] text-slate-900 dark:text-slate-100 p-5 sm:p-6 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800">
                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100 mb-1">
                    Check Doorstep Pickup Availability
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-3.5">
                    Enter your Bengaluru pincode or area name for technician availability check.
                  </p>
                  <form onSubmit={handleCheckPincode} className="flex flex-col sm:flex-row gap-2">
                    <Input
                      className="flex-1 bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      placeholder="e.g. 560040 or your area in Bengaluru"
                      type="text"
                      leftIcon={<Search className="size-4 text-slate-400 dark:text-slate-500" />}
                      value={pincodeQuery}
                      onChange={(e) => setPincodeQuery(e.target.value)}
                    />
                    <Button
                      variant="primary"
                      size="default"
                      type="submit"
                      className="whitespace-nowrap px-4 py-2.5 text-xs font-bold"
                    >
                      Check Availability
                    </Button>
                  </form>

                  <AnimatePresence>
                    {pincodeResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -8, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden mt-3"
                      >
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-200 rounded-xl flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            <div className="font-semibold leading-relaxed">{pincodeResult.message}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenBooking()}
                            className="text-[11px] font-bold text-[#cd4811] underline shrink-0 whitespace-nowrap cursor-pointer hover:text-[#a73400] transition-colors"
                          >
                            Book Slot
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Track Token Shortcut */}
                  <div className="mt-3.5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    {onOpenTrackToken && (
                      <button
                        type="button"
                        onClick={onOpenTrackToken}
                        className="text-[#0059bb] dark:text-blue-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Icon name="manage_search" className="text-[16px]" />
                        <span>Already have a repair token? Track your status</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11: TECHNICAL GUIDES AND RECENT ARTICLES */}
      <section className="w-full bg-slate-50/70 dark:bg-[#0b111e] py-14 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <SectionHeading
            badge="HARDWARE INSIGHTS"
            badgeVariant="orange"
            title="Technical Troubleshooting &amp; Guides"
            subtitle="Practical diagnostic advice and enterprise maintenance tutorials prepared by senior hardware engineers."
            align="between"
            action={
              <Link
                to="/blog"
                onClick={() => onNavigate('blog')}
                className="inline-flex items-center gap-1 text-sm font-bold text-[#0059bb] dark:text-blue-400 hover:text-[#004493] dark:hover:text-blue-300 transition-colors cursor-pointer"
              >
                <span>Read All Technical Articles</span>
                <Icon name="arrow_forward" className="text-[18px]" />
              </Link>
            }
          />

          <AnimatedGroup preset="blur-slide" stagger={0.08} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogPosts.slice(0, 3).map((post) => (
              <ArticleCard
                key={post.id}
                post={{
                  slug: post.id,
                  title: post.title,
                  category: post.category,
                  summary: post.excerpt,
                  image: post.image,
                  date: post.date,
                  readTime: post.readTime,
                  author: post.author,
                }}
              />
            ))}
          </AnimatedGroup>
        </div>
      </section>

      {/* 12: CONTACT AND QUOTATION CTA */}
      <ContactCTASection
        onOpenBooking={onOpenBooking}
        onNavigate={onNavigate}
      />
    </div>
  );
};
