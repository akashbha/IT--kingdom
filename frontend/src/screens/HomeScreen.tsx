import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { BlogPost } from '../types';
import { useSettings } from '../context/SettingsContext';
import { fetchServices, getGoogleMapsUrl } from '../lib/content';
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
import { ArrowRight, Star, MapPin, CheckCircle2, Search, Sparkles, ChevronDown } from 'lucide-react';
import { Icon } from '../components/ui/Icon';
import { Icon3D } from '../components/icons3d';
import { ContinuousGuideSpline } from '../components/common/ContinuousGuideSpline';

interface HomeScreenProps {
  onNavigate: (screen: string, categoryFilter?: string) => void;
  onOpenBooking: (serviceName?: string) => void;
  onReadArticle: (post: BlogPost) => void;
  onOpenTrackToken?: () => void;
  blogPosts?: BlogPost[];
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onOpenBooking,
  onReadArticle,
  onOpenTrackToken,
  blogPosts = [],
}) => {
  const { settings } = useSettings();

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
        ? (String(s.price).includes('GST') ? String(s.price) : `₹${String(s.price).replace(/^₹/, '')} (incl. GST)`)
        : 'Contact us for a quote',
    };
  };

  const [services, setServices] = useState<any[]>(() =>
    FALLBACK_SERVICES.slice(0, 6).map(mapServiceToHome)
  );

  useEffect(() => {
    fetchServices().then((data) => {
      if (data && data.length > 0) {
        setServices(data.map(mapServiceToHome));
      }
    }).catch((e) => console.debug('Home services load note:', e));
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
        className="relative w-full bg-gradient-to-b from-[#eaf2ff] via-[#f4f7ff] to-[#f8f9ff] overflow-hidden"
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
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_45%_40%,rgba(248,249,255,0.85)_0%,rgba(248,249,255,0.45)_65%,transparent_100%)]"
        />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#adc7ff]/25 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -left-20 w-80 h-80 rounded-full bg-[#ffb59d]/22 blur-3xl pointer-events-none" />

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
                className="bg-[#d3e4fe] text-[#0b1c30] px-3.5 py-1.5 shadow-2xs border-[#cbdbf5]"
              >
                <span className="text-xs font-bold tracking-wide flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-[#cd4811] animate-pulse" />
                  <span>Handled by Bengaluru’s Trusted IT Partner</span>
                </span>
              </Badge>

              <TextEffect
                as="h1"
                preset="blur"
                per="word"
                delay={0.05}
                duration={0.35}
                staggerDuration={0.025}
                className="font-headline font-extrabold text-3xl sm:text-5xl text-[#0b1c30] tracking-tight leading-[1.12]"
              >
                Laptop Repairs, Laptop Spares & Enterprise Hardware
              </TextEffect>

              <h2 className="font-headline font-bold text-base sm:text-xl text-[#0059bb] tracking-tight -mt-1">
                Handled by Bengaluru’s Trusted IT Partner
              </h2>

              <p className="text-sm sm:text-base text-[#414754] max-w-2xl leading-relaxed">
                Expert chip-level laptop repair with genuine laptop spares for all types of laptop issues. Complete enterprise hardware solutions for homes, fast-growing offices, and enterprises across Bengaluru.
              </p>

              {/* Primary Service and Booking CTAs */}
              <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Button
                  variant="orange"
                  size="lg"
                  onClick={() => onOpenBooking()}
                  leftIcon={<Icon name="build" className="text-[20px]" />}
                  className="px-6 py-3.5 text-sm font-bold shadow-md hover:shadow-lg active:scale-95 transition-all"
                >
                  Book a Repair / Diagnostic Visit
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onNavigate('shop')}
                  leftIcon={<Icon name="inventory_2" className="text-[20px]" />}
                  className="px-6 py-3.5 text-sm font-semibold shadow-xs hover:shadow-md active:scale-95 transition-all"
                >
                  Spares &amp; Hardware Shop
                </Button>
              </div>

              {/* Quick Action Link for Corporate AMC */}
              <div className="pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  showArrow={true}
                  onClick={() => onNavigate('corporate-b2b')}
                  className="text-xs font-bold text-[#0059bb] hover:text-[#004493] px-2 h-auto py-1"
                >
                  Request Corporate Support Consultation
                </Button>
              </div>

              {/* Fast Diagnostic Chips for Common Issues (OneTake Tangible Micro-interactions) */}
              <div className="w-full pt-2">
                <span className="text-[11px] font-bold text-[#49607e] uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0059bb]" />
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
                      className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-xs hover:bg-[#eff4ff] text-[#0b1c30] hover:text-[#0059bb] px-2.5 py-1.5 rounded-lg border border-[#dce9ff] text-xs font-semibold shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                    >
                      <Icon3D name={issue.icon} size={20} interactive={false} alt={issue.label} />
                      <span>{issue.label}</span>
                      <span className="text-[10px] text-[#a73400] font-bold bg-[#fff0eb] px-1.5 py-0.5 rounded">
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
                  className="bg-white/95 backdrop-blur-md p-4.5 rounded-3xl shadow-2xl flex flex-col gap-4 relative z-10 border border-[#d8e2ff] overflow-hidden"
                >
                  <BorderBeam duration={9} rx={22} borderWidth={2.5} colorFrom="#0059bb" colorTo="#cd4811" />

                  {/* 3D Floating Diagnostic Bench Status Pill */}
                  <div
                    style={{ transform: 'translateZ(26px)' }}
                    className="flex items-center justify-between px-1"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0059bb]">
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
                    className="bg-gradient-to-r from-[#eff4ff] to-[#e5eeff] p-3 rounded-2xl flex items-center justify-between border border-[#dce9ff] shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <Icon3D name="delivery" size={28} interactive={false} alt="Rapid Pickups" />
                      <div>
                        <div className="text-xs font-bold text-[#0b1c30]">Bengaluru West Rapid Dispatch</div>
                        <div className="text-[11px] text-[#414754]">Technicians on standby across Bengaluru West localities</div>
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
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#49607e] hover:text-[#0059bb] transition-colors py-1 px-3 rounded-full bg-white/70 backdrop-blur-xs border border-[#dce9ff] shadow-2xs hover:shadow-xs group cursor-pointer"
            >
              <span>Explore Diagnostic &amp; Hardware Capabilities</span>
              <ChevronDown className="size-3.5 text-[#0059bb] group-hover:translate-y-0.5 transition-transform" />
            </a>
          </div>
        </div>
      </SonarGrid>

      {/* 5: CORE IT REPAIR AND SUPPORT SERVICES */}
      <section id="services-section" className="w-full bg-[#eff4ff] py-14 border-t border-[#e5eeff]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <SectionHeading
            badge="CORE SPECIALIZATIONS"
            badgeVariant="orange"
            title="IT Services & Computer Repairs in Bengaluru"
            subtitle="Transparent estimates, component diagnostics, and data confidentiality for personal and business devices across Bengaluru."
            align="between"
            action={
              <Link
                to="/services"
                onClick={() => onNavigate('services')}
                className="inline-flex items-center gap-1 text-sm font-bold text-[#0059bb] hover:text-[#004493] transition-colors cursor-pointer"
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
      <section className="w-full bg-[#f8f9ff] py-14 border-t border-[#e5eeff]">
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
                className="inline-flex items-center gap-1 text-sm font-bold text-[#0059bb] hover:text-[#004493] transition-colors cursor-pointer"
              >
                <span>Visit Complete IT Kingdom Hardware Store</span>
                <Icon name="arrow_forward" className="text-[18px]" />
              </Link>
            }
          />

          {/* Trust Invoicing Ribbon */}
          <div className="w-full bg-[#dce9ff] text-[#001c37] p-4 rounded-xl mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs border border-[#c4dcff]">
            <div className="flex items-center gap-2.5">
              <Icon3D name="support" size={24} interactive={false} alt="GST Invoicing" />
              <span className="text-xs sm:text-sm font-bold">100% Official GST Tax Invoicing Available</span>
            </div>
            <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7]" />
            <div className="flex items-center gap-2.5">
              <Icon3D name="building" size={24} interactive={false} alt="Corporate Discounts" />
              <span className="text-xs sm:text-sm font-bold">Bulk Corporate Volume Discounts</span>
            </div>
            <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7]" />
            <div className="flex items-center gap-2.5">
              <Icon3D name="tools" size={24} interactive={false} alt="Hardware Support" />
              <span className="text-xs sm:text-sm font-bold">Hardware Support &amp; Clear Invoicing</span>
            </div>
          </div>

          {/* Hardware Ecosystem Marquee */}
          <div className="mb-8 py-3.5 px-4 bg-white rounded-2xl border border-[#e5eeff] shadow-2xs overflow-hidden">
            <div className="text-[10px] font-bold text-[#49607e] uppercase tracking-wider mb-2 text-center sm:text-left">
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
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#f8f9ff] border border-[#e5eeff] text-xs font-semibold text-[#0b1c30] whitespace-nowrap shadow-2xs hover:border-[#0059bb]/40 transition-colors"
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
            ].map((cat, idx) => (
              <button
                key={cat.title}
                type="button"
                onClick={() => onNavigate('shop', cat.title)}
                className="bg-white p-6 rounded-2xl shadow-xs border border-[#e5eeff] hover:shadow-lg hover:-translate-y-1 hover:border-[#0059bb]/50 transition-all duration-300 flex flex-col items-center text-center group cursor-pointer relative"
              >
                <span className="absolute top-3.5 right-3.5 text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                  0{idx + 1}
                </span>
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#f8faff] to-[#eff4ff] border border-[#e2e8f0] flex items-center justify-center p-3 mb-3.5 group-hover:scale-105 group-hover:border-[#0059bb]/40 transition-all duration-300 shadow-2xs">
                  <Icon3D name={cat.icon} size={42} glow={true} alt={cat.title} interactive={true} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0059bb] bg-[#eff4ff] px-2.5 py-0.5 rounded-full mb-1.5">
                  {cat.badge}
                </span>
                <h4 className="font-headline font-bold text-sm sm:text-base text-[#0b1c30] mb-1.5 leading-snug group-hover:text-[#0059bb] transition-colors">
                  {cat.title}
                </h4>
                <p className="text-xs text-[#414754] leading-relaxed mb-4">{cat.desc}</p>
                <span className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-[#0059bb] group-hover:gap-1.5 transition-all">
                  <span>Explore Catalog</span>
                  <Icon name="arrow_forward" className="text-[14px]" />
                </span>
              </button>
            ))}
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

      {/* 9: GOOGLE REVIEWS (EXTERNAL LINK IF CONFIGURED) */}
      {(Boolean((settings as any).googleReviewsUrl) || Boolean(import.meta.env.VITE_GOOGLE_REVIEWS_URL)) && (
        <section className="w-full bg-[#eff4ff] py-14 border-t border-[#e5eeff]">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 text-center space-y-4">
            <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block">
              AUTHENTIC FEEDBACK
            </span>
            <h2 className="font-headline font-bold text-2xl md:text-3xl text-[#0b1c30] tracking-tight">
              Customer Reviews on Google
            </h2>
            <p className="text-sm text-[#414754] max-w-xl mx-auto">
              Read authentic feedback directly from customers who have serviced their devices with IT Kingdom.
            </p>
            <a
              href={(settings as any).googleReviewsUrl || import.meta.env.VITE_GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#0059bb] font-bold rounded-xl border border-[#d8e2ff] shadow-xs hover:shadow-md hover:bg-[#f8f9ff] transition-all text-sm mt-2"
            >
              <Icon name="star" className="text-[20px] text-[#cd4811]" />
              <span>See our verified reviews on Google</span>
              <Icon name="open_in_new" className="text-[18px]" />
            </a>
          </div>
        </section>
      )}

      {/* 10: BENGALURU SERVICE COVERAGE AND PICKUP INFORMATION */}
      <section className="w-full bg-[#f8f9ff] py-14 border-t border-[#e5eeff]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="bg-[#213145] text-[#eaf1ff] rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xl border border-[#314865]">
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
                <div className="bg-white text-[#0b1c30] p-5 sm:p-6 rounded-2xl shadow-lg border border-slate-100">
                  <h3 className="font-headline font-bold text-base sm:text-lg text-[#0b1c30] mb-1">
                    Check Doorstep Pickup Availability
                  </h3>
                  <p className="text-xs text-[#414754] mb-3.5">
                    Enter your Bengaluru pincode or area name for technician availability check.
                  </p>
                  <form onSubmit={handleCheckPincode} className="flex flex-col sm:flex-row gap-2">
                    <Input
                      className="flex-1 bg-[#eff4ff] border-[#dce9ff]"
                      placeholder="e.g. 560040 or your area in Bengaluru"
                      type="text"
                      leftIcon={<Search className="size-4 text-[#717786]" />}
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
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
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
                  <div className="mt-3.5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-[#414754]">
                    {onOpenTrackToken && (
                      <button
                        type="button"
                        onClick={onOpenTrackToken}
                        className="text-[#0059bb] hover:underline font-bold flex items-center gap-1 cursor-pointer"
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
      <section className="w-full bg-[#eff4ff] py-14 border-t border-[#e5eeff]">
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
                className="inline-flex items-center gap-1 text-sm font-bold text-[#0059bb] hover:text-[#004493] transition-colors cursor-pointer"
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
