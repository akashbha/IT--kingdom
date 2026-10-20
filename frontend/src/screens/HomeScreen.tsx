import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { BlogPost } from '../data/mockData';
import { useSettings } from '../context/SettingsContext';
import { fetchServices } from '../lib/content';
import { getConfirmedAreas } from '../config/areas';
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
import { SectionHeading } from '../components/common/SectionHeading';
import { ServiceCard } from '../components/common/ServiceCard';
import { TrustBadgeBar } from '../components/common/TrustBadgeBar';
import { CorporateHighlight } from '../components/common/CorporateHighlight';
import { WarrantyReliabilitySection } from '../components/common/WarrantyReliabilitySection';
import { ArticleCard } from '../components/common/ArticleCard';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { trackServiceInteraction, trackServiceAreaCheck } from '../lib/analytics';
import { ArrowRight, Star, MapPin, CheckCircle2, Search } from 'lucide-react';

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
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    fetchServices().then((data) => {
      if (data && data.length > 0) {
        setServices(data.map((s) => ({
          id: s.slug,
          slug: s.slug,
          name: s.name,
          title: s.name,
          icon: s.icon,
          description: s.short,
          short: s.short,
          price: 'Free Initial Assessment',
        })));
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

    const confirmedAreas = getConfirmedAreas();
    const match = confirmedAreas.find(
      (h) => (h.pincode && h.pincode.includes(query)) || h.name.toLowerCase().includes(query)
    );

    trackServiceAreaCheck(query, Boolean(match));

    if (match) {
      setPincodeResult({
        found: true,
        area: match.name,
        eta: '30 - 45 Mins',
        hub: 'Local Bengaluru Service Dispatch',
        message: `Active Coverage Verified for ${match.name}! Doorstep technician pickup active across Bengaluru.`,
      });
    } else {
      setPincodeResult({
        found: true,
        area: query,
        eta: '30 - 60 Mins',
        hub: 'Central Bengaluru Service Dispatch',
        message: `Serviced across Bengaluru! Free doorstep diagnostic pickup available within 60 mins.`,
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
  const confirmedAreaNames = getConfirmedAreas().map((a) => a.name);
  const areaServed = confirmedAreaNames.length > 0 ? confirmedAreaNames : ['Bengaluru'];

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
    alternateName: 'IT Kingdom Hardware & Laptop Lab',
    url: siteUrl,
    logo: `${siteUrl}/icon.svg`,
    image: `${siteUrl}/icon.svg`,
    telephone: settings.phone || '9620969619',
    email: settings.email || 'support@itkingdom.in',
    priceRange: '₹₹',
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
    areaServed: areaServed.map((name) => ({
      '@type': 'AdministrativeArea',
      name,
    })),
  };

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
    <div className="flex flex-col w-full">
      <SEO
        title="IT Kingdom | Certified IT Hardware & Lab Repairs Bengaluru"
        description="Bengaluru's premier enterprise IT hardware supplier and high-precision laptop chip-level diagnostic center. Same-day repair dispatch across all hubs."
        canonicalPath="/"
        schema={homeSchema}
      />

      {/* 2 & 3: HERO SECTION WITH SONAR GRID RADAR MATRIX & PRIMARY CTAs */}
      <SonarGrid
        id="hero-radar-matrix"
        className="relative w-full bg-gradient-to-b from-[#eff4ff] via-[#f8f9ff] to-[#f8f9ff] overflow-hidden"
        color="#0059bb"
        baseOpacity={0.13}
        ringWidth={100}
        speed={180}
        amplitude={1.25}
        pingEvery={3.4}
        interactive={true}
        pingArea={[0.08, 0.1, 0.92, 0.85]}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_65%_55%_at_40%_45%,rgba(248,249,255,0.88)_0%,rgba(248,249,255,0.5)_65%,transparent_100%)]"
        />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#adc7ff]/18 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -left-20 w-80 h-80 rounded-full bg-[#ffb59d]/20 blur-3xl pointer-events-none" />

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
                <span className="text-xs font-bold tracking-wide">
                  ⚡ Bengaluru's Premier IT Repair &amp; Enterprise Hardware Specialist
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
                Laptop Repairs, CCTV & Enterprise Hardware — Handled by Bengaluru's Trusted IT Partner
              </TextEffect>

              <p className="text-sm sm:text-base text-[#414754] max-w-2xl leading-relaxed">
                Expert chip-level laptop repair, CCTV installation, high-speed networking, and genuine IT hardware sales — engineered for homes, fast-growing offices, and enterprises across Bengaluru.
              </p>

              {/* Primary Service and Booking CTAs */}
              <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Button
                  variant="orange"
                  size="lg"
                  onClick={() => onOpenBooking()}
                  leftIcon={<span className="material-symbols-outlined text-[20px]">build</span>}
                  className="px-6 py-3.5 text-sm font-bold shadow-md"
                >
                  Book a Repair / Free Diagnosis
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onNavigate('shop')}
                  leftIcon={<span className="material-symbols-outlined text-[20px]">inventory_2</span>}
                  className="px-6 py-3.5 text-sm font-semibold shadow-xs"
                >
                  Explore Hardware Shop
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
                  Request Corporate AMC Consultation
                </Button>
              </div>

              {/* Fast Diagnostic Chips for Common Issues (Journey 1) */}
              <div className="w-full pt-2">
                <span className="text-[11px] font-bold text-[#49607e] uppercase tracking-wider block mb-2">
                  Immediate Help for Common Issues:
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Screen Cracked / Flickering', price: 'From ₹1,850', icon: 'laptop_chromebook' },
                    { label: 'Liquid Damage / Dead Board', price: 'Lab BGA Rework', icon: 'memory' },
                    { label: 'Battery Swollen / Fast Drain', price: '45-min Swap', icon: 'battery_charging_full' },
                    { label: 'Thermal Throttling / Fan Noise', price: 'Kryonaut Repaste', icon: 'mode_fan' },
                  ].map((issue) => (
                    <button
                      key={issue.label}
                      type="button"
                      onClick={() => {
                        trackServiceInteraction('book_click', issue.label);
                        onOpenBooking(issue.label);
                      }}
                      className="inline-flex items-center gap-1.5 bg-white hover:bg-[#eff4ff] text-[#0b1c30] hover:text-[#0059bb] px-2.5 py-1.5 rounded-lg border border-[#dce9ff] text-xs font-semibold shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                    >
                      <span className="material-symbols-outlined text-[16px] text-[#0059bb] group-hover:scale-110 transition-transform">
                        {issue.icon}
                      </span>
                      <span>{issue.label}</span>
                      <span className="text-[10px] text-[#a73400] font-bold bg-[#fff0eb] px-1.5 py-0.5 rounded">
                        {issue.price}
                      </span>
                    </button>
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
                rotationFactor={8}
                glare={true}
                glareOpacity={0.16}
                perspective={1000}
                className="w-full"
              >
                <div
                  style={{ transformStyle: 'preserve-3d' }}
                  className="bg-white p-4 rounded-2xl shadow-xl flex flex-col gap-4 relative z-10 border border-[#e5eeff] overflow-hidden"
                >
                  <BorderBeam duration={10} rx={16} borderWidth={2} colorFrom="#0059bb" colorTo="#cd4811" />

                  {/* 3D Floating Diagnostic Bench Status Pill */}
                  <div
                    style={{ transform: 'translateZ(26px)' }}
                    className="flex items-center justify-between px-1"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0059bb]">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Live Cleanroom Diagnostic Bench</span>
                    </div>
                    <Badge variant="surface" size="sm" className="text-[10px] font-bold">
                      99.8% Precision Rework
                    </Badge>
                  </div>

                  <div className="relative w-full h-64 rounded-xl overflow-hidden bg-slate-100">
                    <img
                      className="w-full h-full object-cover transform-gpu"
                      alt="High-precision cleanroom electronics lab in Bengaluru showing a certified hardware technician working on a disassembled Apple MacBook logic board under an optical microscope."
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCXRkowc8HMAJuHtDVDh9JdsAdGDiHSG9iAAytkxHm3aLB3g3P4fXC6BPU13p_q-XJYPzFHlmBfHmRQb625R3OstPJJD5t0-KOT2htIVoxLTUP-51rxWPVjyQOwH0Ov9GiqF3Vvtx_jOsoz-tr8jdQMRBgbzLhlv83tmYHg3CWM21qfjKtIWfzAbuJFRAh0YRErv2Xw5LSS9mhsVo-V5tCkLfvC-ge_KI1i1F0zQSoEnpi9_MUznk74uA"
                    />
                    <div
                      style={{ transform: 'translateZ(24px)' }}
                      className="absolute bottom-2 left-2 bg-[#213145]/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 shadow-md"
                    >
                      <span className="material-symbols-outlined text-[14px] text-[#ffdbd0]">verified</span>
                      <span>Class-10,000 Precision BGA Rework Station</span>
                    </div>
                  </div>

                  {/* Live Availability Floating Strip */}
                  <div
                    style={{ transform: 'translateZ(18px)' }}
                    className="bg-[#eff4ff] p-3 rounded-xl flex items-center justify-between border border-[#dce9ff] shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[#0059bb] text-[22px]">two_wheeler</span>
                      <div>
                        <div className="text-xs font-bold text-[#0b1c30]">Bengaluru Rapid Pickups</div>
                        <div className="text-[11px] text-[#414754]">Technicians deployed across West, South &amp; East zones</div>
                      </div>
                    </div>
                    <Badge
                      variant="primary"
                      hasPing={true}
                      size="sm"
                      className="font-bold text-[10px]"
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
        </div>
      </SonarGrid>

      {/* 5: CORE IT REPAIR AND SUPPORT SERVICES */}
      <section className="w-full bg-[#eff4ff] py-14 border-t border-[#e5eeff]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <SectionHeading
            badge="CORE SPECIALIZATIONS"
            badgeVariant="orange"
            title="Fast, Certified IT Services &amp; Repairs"
            subtitle="Transparent pricing, certified technicians, and zero-data-loss protocol for personal and corporate devices across Bengaluru."
            align="between"
            action={
              <Link
                to="/services"
                onClick={() => onNavigate('services')}
                className="inline-flex items-center gap-1 text-sm font-bold text-[#0059bb] hover:text-[#004493] transition-colors cursor-pointer"
              >
                <span>View All 10 Diagnostic &amp; Infrastructure Services</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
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
            badge="GENUINE IT HARDWARE CATALOG"
            badgeVariant="primary"
            title="Enterprise &amp; Commercial Hardware Catalog"
            subtitle="New and certified refurbished hardware backed by 1-year warranty and official GST tax invoices for seamless input credit."
            align="between"
            action={
              <Link
                to="/shop"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center gap-1 text-sm font-bold text-[#0059bb] hover:text-[#004493] transition-colors cursor-pointer"
              >
                <span>Visit Complete IT Kingdom Hardware Store</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            }
          />

          {/* Trust Invoicing Ribbon */}
          <div className="w-full bg-[#dce9ff] text-[#001c37] p-4 rounded-xl mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs border border-[#c4dcff]">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#0059bb] text-[22px]">receipt_long</span>
              <span className="text-xs sm:text-sm font-bold">100% Official GST Tax Invoicing Available</span>
            </div>
            <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7]" />
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#a73400] text-[22px]">local_offer</span>
              <span className="text-xs sm:text-sm font-bold">Bulk Corporate Volume Discounts</span>
            </div>
            <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7]" />
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#0059bb] text-[22px]">verified</span>
              <span className="text-xs sm:text-sm font-bold">Up to 1-Year Comprehensive Hardware Warranty</span>
            </div>
          </div>

          {/* OEM Ecosystem Marquee */}
          <div className="mb-8 py-3.5 px-4 bg-white rounded-2xl border border-[#e5eeff] shadow-2xs overflow-hidden">
            <div className="text-[10px] font-bold text-[#49607e] uppercase tracking-wider mb-2 text-center sm:text-left">
              Quality OEM-Grade Spares &amp; Certified Hardware Diagnostics
            </div>
            <Marquee pauseOnHover={true} repeat={3} className="[--duration:34s]">
              {[
                { name: 'Apple MacBook Logic Spares', icon: 'laptop_mac' },
                { name: 'Dell EMC Enterprise Servers', icon: 'dns' },
                { name: 'Lenovo ThinkPad Fleets', icon: 'computer' },
                { name: 'HP Enterprise Workstations', icon: 'desktop_windows' },
                { name: 'Cisco Enterprise Switches', icon: 'hub' },
                { name: 'Ubiquiti UniFi Mesh Wi-Fi', icon: 'router' },
                { name: 'Hikvision 4K IP CCTV Arrays', icon: 'videocam' },
                { name: 'CP PLUS Surveillance Tech', icon: 'security' },
                { name: 'Samsung V-NAND Pro SSDs', icon: 'memory' },
                { name: 'Crucial & Kingston High-Speed RAM', icon: 'speed' },
              ].map((brand) => (
                <div
                  key={brand.name}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#f8f9ff] border border-[#e5eeff] text-xs font-semibold text-[#0b1c30] whitespace-nowrap shadow-2xs hover:border-[#0059bb]/40 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px] text-[#0059bb]">{brand.icon}</span>
                  <span>{brand.name}</span>
                </div>
              ))}
            </Marquee>
          </div>

          {/* 10 Product Categories Grid */}
          <AnimatedGroup preset="blur-slide" stagger={0.035} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { title: 'Commercial Laptops', desc: 'ThinkPad, Latitude, EliteBook, MacBook Pro', icon: 'computer' },
              { title: 'Thermal & Laser Printers', desc: 'HP, Canon, Epson, Brother Workgroup Units', icon: 'print' },
              { title: 'HD CCTV Cameras', desc: 'Hikvision, CP PLUS, Dahua 4K IP Systems', icon: 'videocam' },
              { title: 'Network Devices', desc: 'Cisco, Ubiquiti Routers, Managed Switches', icon: 'router' },
              { title: 'Desktop Workstations', desc: 'Custom CAD/Rendering Towers & Thin Clients', icon: 'desktop_windows' },
              { title: 'Professional Monitors', desc: '24"-32" IPS, 4K Ergonomic & Dual Screens', icon: 'display_settings' },
              { title: 'Storage & SSD Drives', desc: 'NVMe M.2 SSDs, Surveillance HDDs & NAS', icon: 'hard_drive' },
              { title: 'Laptop Accessories', desc: 'GaN Chargers, Docks, Keyboards & Adapters', icon: 'keyboard' },
              { title: 'Structured Cabling', desc: 'Cat6 Spools, HDMI 2.1, DisplayPort, Patch Panels', icon: 'cable' },
              { title: 'Licensed Software & OS', desc: 'Windows Pro, MS 365, Enterprise Antivirus', icon: 'security' },
            ].map((cat) => (
              <button
                key={cat.title}
                onClick={() => onNavigate('shop', cat.title)}
                className="bg-white p-4 rounded-xl shadow-xs border border-[#e5eeff] hover:shadow-md hover:-translate-y-1 hover:border-[#0059bb]/40 transition-all duration-200 flex flex-col items-center text-center group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl bg-[#dce9ff] flex items-center justify-center text-[#0059bb] group-hover:bg-[#0059bb] group-hover:text-white transition-colors mb-2.5">
                  <span className="material-symbols-outlined text-[24px]">{cat.icon}</span>
                </div>
                <h4 className="font-headline font-bold text-xs sm:text-sm text-[#0b1c30] mb-1 leading-snug">
                  {cat.title}
                </h4>
                <p className="text-[11px] text-[#414754] leading-normal">{cat.desc}</p>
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
      <WarrantyReliabilitySection />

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
              <span className="material-symbols-outlined text-[20px] text-[#cd4811]">star</span>
              <span>See our verified reviews on Google</span>
              <span className="material-symbols-outlined text-[18px]">open_in_new</span>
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
                  <span className="material-symbols-outlined text-[14px]">local_shipping</span>
                  <span>Same-Day Doorstep Technician Dispatch</span>
                </span>
                <h2 className="font-headline font-bold text-2xl md:text-3xl tracking-tight text-white">
                  Active Coverage Hubs in Bengaluru
                </h2>
                <p className="text-xs sm:text-sm text-[#c1c6d7] leading-relaxed">
                  We operate dedicated mobile service vans covering major tech corridors and residential hubs across Bengaluru for prompt diagnosis and insured device pickup.
                </p>

                {/* Localities Badges Grid */}
                <AnimatedGroup preset="fade" stagger={0.025} className="grid grid-cols-2 gap-2 pt-2">
                  {[
                    'Chandra Layout (HQ)',
                    'Kengeri Satellite Town',
                    'Nagarbhavi',
                    'Rajarajeshwari Nagar (RR)',
                    'Ullal Main Road',
                    'Gnanabharathi Layout',
                    'Kumbalgodu Industrial',
                    'Vijayanagar',
                    'Indiranagar Hub',
                    'HSR Layout Hub',
                  ].map((hub) => (
                    <div
                      key={hub}
                      className="flex items-center gap-2 bg-[#dce9ff]/10 p-2.5 rounded-lg text-xs font-medium text-white hover:bg-[#dce9ff]/20 transition-colors"
                    >
                      <MapPin className="size-3.5 text-[#ffdbd0] shrink-0" />
                      <span className="truncate">{hub}</span>
                    </div>
                  ))}
                </AnimatedGroup>
              </div>

              {/* Service Check Widget & Instant Form */}
              <div className="lg:col-span-6 flex flex-col gap-4">
                <div className="bg-white text-[#0b1c30] p-5 sm:p-6 rounded-2xl shadow-lg border border-slate-100">
                  <h3 className="font-headline font-bold text-base sm:text-lg text-[#0b1c30] mb-1">
                    Check Doorstep Pickup Availability
                  </h3>
                  <p className="text-xs text-[#414754] mb-3.5">
                    Enter your Bengaluru pincode or area name for real-time mobile van route verification.
                  </p>
                  <form onSubmit={handleCheckPincode} className="flex flex-col sm:flex-row gap-2">
                    <Input
                      className="flex-1 bg-[#eff4ff] border-[#dce9ff]"
                      placeholder="e.g. 560040, 560038, or Chandra Layout"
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
                        <span className="material-symbols-outlined text-[16px]">manage_search</span>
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
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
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
