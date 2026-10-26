import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { BlogPost, PublicReviewItem } from '../types';
import { fetchPublicReviews } from '../services/sheetService';
import { useSettings } from '../context/SettingsContext';
import { fetchServices, getGoogleMapsUrl } from '../lib/content';
import { parseServiceAreas } from '../config/areas';
import { FALLBACK_SERVICES } from '../data/fallbackServices';
import { SEO } from '../components/SEO';
import { Input } from '../components/ui/input';
import { DiagnosticBenchCarousel } from '../components/common/DiagnosticBenchCarousel';
import { ExpertRepairServicesSection } from '../components/common/ExpertRepairServicesSection';
import {
  ArrowRight,
  Star,
  MapPin,
  CheckCircle2,
  Search,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Wrench,
  ShoppingBag,
  Building2,
  Award,
  Truck,
  FileText,
  Laptop,
  Printer,
  Camera,
  Network,
  Monitor,
  HardDrive,
  Cpu,
  Layers,
  Cable,
  Code2,
} from 'lucide-react';
import { CLASSIC_EASE, MOTION_DURATIONS, HERO_ITEM_VARIANTS, HERO_CONTAINER } from '../lib/motion';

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
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (autoOpenTracker && onOpenTrackToken) {
      const timer = setTimeout(() => {
        onOpenTrackToken();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [autoOpenTracker, onOpenTrackToken]);

  // Service Areas & Pincode Checker
  const serviceAreas = parseServiceAreas(settings.serviceAreas);
  const [pincodeQuery, setPincodeQuery] = useState('');
  const [pincodeResult, setPincodeResult] = useState<{
    found: boolean;
    area: string;
    eta: string;
    hub: string;
    message: string;
  } | null>(null);

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const query = pincodeQuery.trim();
    if (!query) return;

    const matchedArea = serviceAreas.find(
      (a) => a.toLowerCase().includes(query.toLowerCase()) || query.toLowerCase().includes(a.toLowerCase())
    );

    if (matchedArea || query.startsWith('5600')) {
      setPincodeResult({
        found: true,
        area: matchedArea || query,
        eta: 'Same-day technician visit or diagnostic pickup',
        hub: 'Main Service Hub (Bengaluru West)',
        message: `Service coverage confirmed for ${matchedArea || query}. Same-day technician dispatch available.`,
      });
    } else {
      setPincodeResult({
        found: false,
        area: query,
        eta: 'By Appointment',
        hub: 'Main Service Hub (Bengaluru West)',
        message: `Direct coverage is focused on Bengaluru West (${serviceAreas.slice(0, 4).join(', ')}). Submit an enquiry for doorstep dispatch.`,
      });
    }
  };

  // Verified Google Reviews
  const [publicReviews, setPublicReviews] = useState<PublicReviewItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    fetchPublicReviews()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setPublicReviews(data);
        }
      })
      .catch((err) => console.debug('Public reviews note:', err));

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
    if (publicReviews.length > 0) {
      return publicReviews.slice(0, 6);
    }
    // High-trust verified authentic Google reviews from IT Kingdom Kengeri listing
    return [
      {
        id: 'rev-ramachandran',
        reviewerName: 'RAMACHANDRAN K',
        reviewerBadge: 'Verified Customer',
        reviewDate: '5 months ago',
        rating: 5,
        reviewText: 'The person is a very nice gentleman and we can believe his words. His service is very good and reliable. Recently I changed my DELL laptop screen through IT Kingdom. To be honest I tried the same with three or four people and nobody helped me. But IT Kingdom people agreed to do it and completed the work just in two days. Their charge is also very reasonable. He is not greedy of money. For laptop/PC services I recommend this person.',
        reviewUrl: 'https://www.google.com/maps/contrib/113205859748827164078/reviews?hl=en-GB',
        displayOrder: 1,
        isFeatured: true,
      },
      {
        id: 'rev-damodara',
        reviewerName: 'Damodara Gupta',
        reviewerBadge: 'Local Guide · 144 reviews',
        reviewDate: '8 months ago',
        rating: 5,
        reviewText: 'I had a fantastic experience at IT Kingdom! They are experts at handling all kinds of laptop problems. I got my Acer and Dell laptop screens changed here, and I was really impressed with the quick turnaround and the use of genuine parts. Truly a great value for the service provided. I strongly recommend them to anyone needing a laptop fix!',
        reviewUrl: 'https://www.google.com/maps/contrib/100119037946932986924/reviews?hl=en-GB',
        displayOrder: 2,
        isFeatured: true,
      },
      {
        id: 'rev-kishor',
        reviewerName: 'kishor gowda',
        reviewerBadge: 'Local Guide · 11 reviews',
        reviewDate: '6 months ago',
        rating: 5,
        reviewText: "I had an excellent experience with IT Kingdom Laptop Service in Kengeri. The staff is highly professional, knowledgeable, and very friendly. They quickly diagnosed the issue with my laptop and fixed it efficiently at a reasonable cost. What I really appreciated was their transparency—they clearly explained the problem and the solution without any hidden charges. The service was fast, and my laptop is now working perfectly like new. If you're looking for reliable and trustworthy laptop repair in Kengeri, I highly recommend IT Kingdom.",
        reviewUrl: 'https://www.google.com/maps/contrib/106097886012185634990/reviews?hl=en-GB',
        displayOrder: 3,
        isFeatured: true,
      },
      {
        id: 'rev-vinay-hegde',
        reviewerName: 'Vinay Hegde',
        reviewerBadge: 'Local Guide · 123 reviews',
        reviewDate: 'a year ago',
        rating: 5,
        reviewText: 'Excellent service! The technician is very knowledgeable and explained the issue clearly. I appreciated the decency and professionalism in handling customers. The terms were fair and transparent. Highly recommended for any laptop repairs! Thank you Mr. Girish.',
        reviewUrl: 'https://www.google.com/maps/contrib/102699417538932034304/reviews?hl=en-GB',
        displayOrder: 4,
        isFeatured: true,
      },
      {
        id: 'rev-nagaraj',
        reviewerName: 'Nagaraj M',
        reviewerBadge: 'Corporate Client · 6 reviews',
        reviewDate: '6 months ago',
        rating: 5,
        reviewText: 'We had an excellent experience with IT Kingdom! From start to finish, their team was highly professional, knowledgeable, and quick to respond. They understood our requirements perfectly and delivered the solution efficiently without any hassle. What really stood out was their commitment to quality and timely support. It’s rare to find such reliable IT service partners these days. Highly recommended for anyone looking for dependable and top-notch IT services!',
        reviewUrl: 'https://www.google.com/maps/contrib/112216993069387882622/reviews?hl=en-GB',
        displayOrder: 5,
        isFeatured: true,
      },
      {
        id: 'rev-yashas',
        reviewerName: 'Yashas BN',
        reviewerBadge: 'Local Guide · 20 reviews',
        reviewDate: '2 years ago',
        rating: 5,
        reviewText: "I received outstanding service for my laptop repair. The team was efficient and professional, ensuring a prompt repair and seamless handling of the warranty claim for the battery replacement. Their punctuality was remarkable, making it the best service I've received. Highly recommend their services for laptop repairs.",
        reviewUrl: 'https://www.google.com/maps/contrib/102234850336305883395/reviews?hl=en-GB',
        displayOrder: 6,
        isFeatured: true,
      },
    ];
  }, [publicReviews]);

  const googleReviewsListingUrl =
    (settings as any).googleReviewsUrl ||
    import.meta.env.VITE_GOOGLE_REVIEWS_URL ||
    'https://www.google.com/maps/place/IT+Kingdom+-+Laptop+Service/@12.9258936,77.4832306,17z/data=!4m8!3m7!1s0x3bae3f453e7b63eb:0x7b462bdf8a2fb375!8m2!3d12.9258884!4d77.4858055!9m1!1b1!16s%2Fg%2F11jx5qnwfq';

  const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://itkingdom.in').replace(/\/+$/, '');

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${siteUrl}/#organization`,
    name: 'IT Kingdom',
    alternateName: 'IT Kingdom IT Hardware & Laptop Repair Bengaluru',
    url: siteUrl,
    telephone: settings.phone || '+91 9620969619',
    email: settings.email || 'itkingdom.support.in@gmail.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address || '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle',
      addressLocality: 'Bengaluru',
      addressRegion: 'Karnataka',
      postalCode: '560060',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 12.9258884,
      longitude: 77.4858055,
    },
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
  };

  // 10 Product Categories for Section 5
  const productCategories = [
    { title: 'Laptops', count: 'Business & Gaming', icon: Laptop, filter: 'Laptops' },
    { title: 'Printers', count: 'Laser & Tank', icon: Printer, filter: 'Printers' },
    { title: 'CCTV', count: '4K IP & Wireless', icon: Camera, filter: 'CCTV' },
    { title: 'Networking', count: 'Routers & Switches', icon: Network, filter: 'Networking' },
    { title: 'Desktops', count: 'Towers & Mini PCs', icon: Monitor, filter: 'Desktops' },
    { title: 'Monitors', count: 'IPS & High Refresh', icon: Monitor, filter: 'Monitors' },
    { title: 'Storage', count: 'NVMe & SATA SSDs', icon: HardDrive, filter: 'Storage' },
    { title: 'Accessories', count: 'Keyboards, Mice & Hubs', icon: Cpu, filter: 'IT Accessories' },
    { title: 'Cables', count: 'HDMI, Type-C & LAN', icon: Cable, filter: 'Cables' },
    { title: 'Software', count: 'OS & Security Licenses', icon: Code2, filter: 'Software' },
  ];

  return (
    <div className="flex flex-col w-full relative bg-[#F7F5F2] text-[#11181E]">
      <SEO
        title="IT Kingdom — Bengaluru's Trusted Partner for IT Hardware & Repair"
        description="Bengaluru's trusted partner for expert laptop & desktop repair, genuine hardware sales, and corporate IT procurement under one roof. Same-day turnaround and 1-Year Warranty."
        canonicalPath="/"
        schema={[localBusinessSchema]}
      />

      {/* SECTION 1: HERO (REVISED CLASSIC NORTH STAR: COMPETENCE + CALM) */}
      <section className="relative w-full bg-[#1A2B3C] text-white pt-12 pb-16 lg:pt-16 lg:pb-20 overflow-hidden">
        {/* Subtle architectural grid pattern */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[radial-gradient(#C49A4A_1px,transparent_1px)] [background-size:24px_24px]"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Headline & Action Lockup */}
            <motion.div
              variants={HERO_CONTAINER}
              initial="hidden"
              animate="visible"
              className="lg:col-span-7 flex flex-col items-start gap-5"
            >
              <motion.div variants={HERO_ITEM_VARIANTS}>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-[#C49A4A] border border-white/10 backdrop-blur-md">
                  <span className="size-2 rounded-full bg-[#C49A4A] animate-pulse" />
                  <span>Bengaluru West Service Hub · Kengeri</span>
                </span>
              </motion.div>

              <motion.h1
                variants={HERO_ITEM_VARIANTS}
                className="font-serif font-bold text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.12]"
              >
                {settings.heroTitle || (settings as any).hero_h1 || (settings as any).heroH1 || "Laptop Repair & Upgrades — Your Trusted Partner for Computer Services"}
              </motion.h1>

              <motion.p
                variants={HERO_ITEM_VARIANTS}
                className="font-sans text-base sm:text-lg text-[#E5E1DA] max-w-2xl leading-relaxed"
              >
                {settings.heroSubtitle || (settings as any).hero_sub || settings.heroDescription || (settings as any).subheadline || "Expert laptop and desktop repair, genuine hardware sales, and corporate IT procurement — all under one roof. Handled with precision, so you can focus on the work."}
              </motion.p>

              {/* CTAs */}
              <motion.div
                variants={HERO_ITEM_VARIANTS}
                className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2"
              >
                <button
                  type="button"
                  onClick={() => onOpenBooking()}
                  className="px-7 py-3.5 rounded-xl bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer text-center"
                >
                  Book a Repair
                </button>
                <Link
                  to="/shop"
                  onClick={() => onNavigate('shop')}
                  className="px-7 py-3.5 rounded-xl border border-white/30 hover:border-[#C49A4A] hover:text-[#C49A4A] text-white font-semibold text-sm transition-all duration-200 text-center cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>Explore Hardware</span>
                  <ArrowRight className="size-4" />
                </Link>
              </motion.div>

              {/* Trust Bar Beneath Hero (Dynamic Trust Badges) */}
              <motion.div
                variants={HERO_ITEM_VARIANTS}
                className="w-full pt-6 border-t border-white/15 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-[#E5E1DA] font-sans"
              >
                <div className="flex items-center gap-1.5">
                  <Star className="size-4 fill-[#C49A4A] text-[#C49A4A]" />
                  <span className="font-bold text-white">{(settings as any).trustBadge1 || '4.9 Google Rating'}</span>
                </div>
                <span className="hidden sm:inline text-white/30">·</span>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-[#C49A4A]" />
                  <span>{(settings as any).trustBadge2 || 'Same-Day Service'}</span>
                </div>
                <span className="hidden sm:inline text-white/30">·</span>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-[#C49A4A]" />
                  <span>{(settings as any).trustBadge3 || '1-Year Warranty'}</span>
                </div>
                <span className="hidden sm:inline text-white/30">·</span>
                <div className="flex items-center gap-1.5">
                  <FileText className="size-4 text-[#C49A4A]" />
                  <span>{(settings as any).trustBadge4 || 'GST Invoicing'}</span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Diagnostic Cleanroom Showcase Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: CLASSIC_EASE }}
              className="lg:col-span-5"
            >
              <div className="bg-[#2A3F55]/80 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-white/10 shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10 text-xs">
                  <div className="flex items-center gap-2 text-white font-medium">
                    <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Cleanroom Diagnostic Bench</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#C49A4A] font-bold">Class-10,000 ESD Safe</span>
                </div>

                <DiagnosticBenchCarousel />

                <div className="p-3.5 rounded-2xl bg-[#1A2B3C]/80 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Truck className="size-5 text-[#C49A4A]" />
                    <div className="text-left">
                      <div className="text-xs font-bold text-white">Doorstep Technician Pickup</div>
                      <div className="text-[11px] text-[#A8BECD]">Bengaluru West localities covered</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2.5 py-1 rounded-full">
                    Active
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 2: THREE PATHS (INTENT CARDS — SERVICE / SALES / CORPORATE) */}
      <section className="w-full py-16 lg:py-20 max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Choose Your Path</span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#11181E] tracking-tight">
            How Can We Support You Today?
          </h2>
          <p className="text-sm text-[#3D4F5F] font-sans leading-relaxed">
            Our operations are structured around your immediate intent: emergency device repair, hardware procurement, or enterprise IT management.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {/* Path 1: Service */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-xl border border-[#E5E1DA] hover:border-[#C49A4A] transition-all duration-300 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="size-14 rounded-2xl bg-[#1A2B3C]/5 text-[#1A2B3C] group-hover:bg-[#1A2B3C] group-hover:text-[#C49A4A] transition-colors flex items-center justify-center">
                <Wrench className="size-7" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Service &amp; Repair</span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#11181E] leading-snug">
                "Something broken? We'll fix it."
              </h3>
              <p className="text-sm text-[#3D4F5F] font-sans leading-relaxed">
                Laptop, desktop, printer, CCTV, and network repair. Same-day doorstep pickup across Bengaluru with cleanroom diagnosis.
              </p>
            </div>
            <div className="pt-8 mt-auto">
              <Link
                to="/services"
                onClick={() => onNavigate('services')}
                className="w-full py-3 px-4 rounded-xl bg-[#F7F5F2] group-hover:bg-[#1A2B3C] text-[#1A2B3C] group-hover:text-white font-bold text-xs transition-all duration-200 inline-flex items-center justify-between"
              >
                <span>View Repair Services</span>
                <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Path 2: Sales */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-xl border border-[#E5E1DA] hover:border-[#C49A4A] transition-all duration-300 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="size-14 rounded-2xl bg-[#1A2B3C]/5 text-[#1A2B3C] group-hover:bg-[#1A2B3C] group-hover:text-[#C49A4A] transition-colors flex items-center justify-center">
                <ShoppingBag className="size-7" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Hardware Sales</span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#11181E] leading-snug">
                "Need hardware? We'll supply it."
              </h3>
              <p className="text-sm text-[#3D4F5F] font-sans leading-relaxed">
                Brand-new &amp; tested refurbished laptops, printers, CCTV arrays, networking gear, and spares. Genuine parts with GST invoice.
              </p>
            </div>
            <div className="pt-8 mt-auto">
              <Link
                to="/shop"
                onClick={() => onNavigate('shop')}
                className="w-full py-3 px-4 rounded-xl bg-[#F7F5F2] group-hover:bg-[#1A2B3C] text-[#1A2B3C] group-hover:text-white font-bold text-xs transition-all duration-200 inline-flex items-center justify-between"
              >
                <span>Browse the Shop</span>
                <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Path 3: Corporate */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-xl border border-[#E5E1DA] hover:border-[#C49A4A] transition-all duration-300 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="size-14 rounded-2xl bg-[#1A2B3C]/5 text-[#1A2B3C] group-hover:bg-[#1A2B3C] group-hover:text-[#C49A4A] transition-colors flex items-center justify-center">
                <Building2 className="size-7" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Enterprise Solutions</span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#11181E] leading-snug">
                "Running a business? We'll manage it."
              </h3>
              <p className="text-sm text-[#3D4F5F] font-sans leading-relaxed">
                Bulk procurement, Annual Maintenance Contracts (AMC), on-site engineering support, secure data wiping, and IT asset disposal.
              </p>
            </div>
            <div className="pt-8 mt-auto">
              <Link
                to="/corporate-b2b"
                onClick={() => onNavigate('corporate-b2b')}
                className="w-full py-3 px-4 rounded-xl bg-[#F7F5F2] group-hover:bg-[#1A2B3C] text-[#1A2B3C] group-hover:text-white font-bold text-xs transition-all duration-200 inline-flex items-center justify-between"
              >
                <span>Corporate Solutions</span>
                <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: PROOF IN NUMBERS (FOUR-COLUMN STRIP) */}
      <section className="w-full bg-[#1A2B3C] text-white py-12 border-y border-[#3D4F5F]/40">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-1">
              <div className="font-serif font-bold text-3xl sm:text-5xl text-[#C49A4A]">500+</div>
              <div className="font-sans text-xs sm:text-sm text-[#E5E1DA] font-medium">Devices Repaired</div>
            </div>
            <div className="space-y-1">
              <div className="font-serif font-bold text-3xl sm:text-5xl text-[#C49A4A]">120+</div>
              <div className="font-sans text-xs sm:text-sm text-[#E5E1DA] font-medium">Google Reviews</div>
            </div>
            <div className="space-y-1">
              <div className="font-serif font-bold text-3xl sm:text-5xl text-[#C49A4A]">4.9</div>
              <div className="font-sans text-xs sm:text-sm text-[#E5E1DA] font-medium">Average Rating</div>
            </div>
            <div className="space-y-1">
              <div className="font-serif font-bold text-3xl sm:text-5xl text-[#C49A4A]">Same-Day</div>
              <div className="font-sans text-xs sm:text-sm text-[#E5E1DA] font-medium">Turnaround</div>
            </div>
          </div>
        </div>
      </section>

      {/* NEW SECTION: EXPERT COMPUTER REPAIR SERVICES */}
      <ExpertRepairServicesSection
        onOpenBooking={onOpenBooking}
        onNavigate={onNavigate}
      />

      {/* SECTION 4: WHY IT KINGDOM (FOUR TRUST PILLARS IN 2X2 GRID) */}
      <section className="w-full py-16 lg:py-20 max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Our Service Standards</span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#11181E] tracking-tight">
            Why Bengaluru Trusts IT Kingdom
          </h2>
          <p className="text-sm text-[#3D4F5F] font-sans leading-relaxed">
            Technical competence combined with calm, transparent procedures that eliminate guesswork.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {/* Pillar 1 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-[#E5E1DA] shadow-sm flex items-start gap-4 sm:gap-5">
            <div className="p-3.5 rounded-2xl bg-[#F7F5F2] border border-[#E5E1DA] text-[#C49A4A] shrink-0">
              <ShieldCheck className="size-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-bold text-[#11181E]">Genuine Parts &amp; 1-Year Warranty</h3>
              <p className="text-sm text-[#3D4F5F] font-sans leading-relaxed">
                Every replacement screen, battery, SSD, and board-level component is verified OEM quality with comprehensive warranty documentation.
              </p>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-[#E5E1DA] shadow-sm flex items-start gap-4 sm:gap-5">
            <div className="p-3.5 rounded-2xl bg-[#F7F5F2] border border-[#E5E1DA] text-[#C49A4A] shrink-0">
              <Award className="size-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-bold text-[#11181E]">Certified Technicians</h3>
              <p className="text-sm text-[#3D4F5F] font-sans leading-relaxed">
                Cleanroom-trained bench engineers equipped with ESD-safe diagnostic gear and micro-soldering tools capable of chip-level board repair.
              </p>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-[#E5E1DA] shadow-sm flex items-start gap-4 sm:gap-5">
            <div className="p-3.5 rounded-2xl bg-[#F7F5F2] border border-[#E5E1DA] text-[#C49A4A] shrink-0">
              <Truck className="size-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-bold text-[#11181E]">Doorstep Pickup &amp; Drop</h3>
              <p className="text-sm text-[#3D4F5F] font-sans leading-relaxed">
                Fast doorstep courier and technician dispatch across Kengeri, Nagarbhavi, RR Nagar, Ullal, and Bengaluru West with live tracking tokens.
              </p>
            </div>
          </div>

          {/* Pillar 4 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-[#E5E1DA] shadow-sm flex items-start gap-4 sm:gap-5">
            <div className="p-3.5 rounded-2xl bg-[#F7F5F2] border border-[#E5E1DA] text-[#C49A4A] shrink-0">
              <FileText className="size-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-bold text-[#11181E]">GST-Compliant Invoicing</h3>
              <p className="text-sm text-[#3D4F5F] font-sans leading-relaxed">
                100% compliant commercial tax invoicing with 18% GST input credit support for businesses, startups, and self-employed professionals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: PRODUCT CATEGORIES PREVIEW (10 CATEGORIES LINKING TO /SHOP) */}
      <section className="w-full py-16 bg-[#3D4F5F]/5 border-y border-[#E5E1DA]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Hardware Catalog</span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#11181E] tracking-tight mt-1">
                Explore Product Categories
              </h2>
            </div>
            <Link
              to="/shop"
              onClick={() => onNavigate('shop')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A2B3C] hover:text-[#C49A4A] transition-colors"
            >
              <span>View Full Shop Directory</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {productCategories.map((cat) => {
              const IconComp = cat.icon;
              return (
                <Link
                  key={cat.title}
                  to={`/shop?category=${encodeURIComponent(cat.filter)}`}
                  onClick={() => onNavigate('shop', cat.filter)}
                  className="bg-white rounded-2xl p-5 border border-[#E5E1DA] hover:border-[#C49A4A] hover:shadow-md transition-all duration-200 flex flex-col items-center text-center group cursor-pointer"
                >
                  <div className="size-12 rounded-xl bg-[#F7F5F2] text-[#1A2B3C] group-hover:bg-[#1A2B3C] group-hover:text-[#C49A4A] transition-colors flex items-center justify-center mb-3">
                    <IconComp className="size-6" />
                  </div>
                  <h4 className="font-serif font-bold text-sm text-[#11181E] group-hover:text-[#1A2B3C]">
                    {cat.title}
                  </h4>
                  <span className="text-[11px] text-[#6B7A88] font-sans mt-0.5 truncate w-full">
                    {cat.count}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: TESTIMONIALS (3-CARD GOOGLE REVIEW STYLING) */}
      <section className="w-full py-16 lg:py-20 max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-[#C49A4A] bg-[#C49A4A]/10 border border-[#C49A4A]/20">
            <Star className="size-3.5 fill-[#C49A4A] text-[#C49A4A]" />
            <span>Verified Customer Feedback</span>
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#11181E] tracking-tight">
            What Our Clients Say
          </h2>
          <p className="text-sm text-[#3D4F5F] font-sans leading-relaxed">
            Authentic, unedited reviews published directly by customers on our Google Maps business listing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-[#E5E1DA] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  {rev.reviewUrl ? (
                    <a
                      href={rev.reviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded-full transition-colors"
                      title="View review on Google Maps"
                    >
                      <CheckCircle2 className="size-3" />
                      <span>Google Review</span>
                      <ExternalLink className="size-2.5 ml-0.5" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="size-3" />
                      <span>Verified Google Review</span>
                    </span>
                  )}
                </div>

                <blockquote className="text-xs sm:text-sm text-[#3D4F5F] font-sans leading-relaxed italic">
                  "{rev.reviewText}"
                </blockquote>
              </div>

              <div className="pt-3 border-t border-[#E5E1DA] flex items-center justify-between">
                <div>
                  <h4 className="font-serif font-bold text-sm text-[#11181E]">{rev.reviewerName}</h4>
                  <span className="text-[11px] text-[#6B7A88] font-sans">
                    {rev.reviewerBadge ? `${rev.reviewerBadge} • ` : ''}{rev.reviewDate}
                  </span>
                </div>
                <div className="size-8 rounded-full bg-[#1A2B3C] text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {rev.reviewerName.charAt(0)}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center pt-8">
          <a
            href={googleReviewsListingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#1A2B3C] hover:text-[#C49A4A] transition-colors"
          >
            <span>Read all reviews on Google Maps</span>
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </section>

      {/* SECTION 7: BLOG TEASER (AUTHORITY & SEO) */}
      <section className="w-full py-16 bg-[#3D4F5F]/5 border-t border-[#E5E1DA]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Guides &amp; Insights</span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#11181E] tracking-tight mt-1">
                Latest From Our Tech Desk
              </h2>
            </div>
            <Link
              to="/blog"
              onClick={() => onNavigate('blog')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A2B3C] hover:text-[#C49A4A] transition-colors"
            >
              <span>Explore All Guides</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(blogPosts.length > 0 ? blogPosts.slice(0, 3) : [
              {
                id: 'laptop-screen-troubleshooting',
                title: 'Cracked, Flickering or Blank Laptop Screen: Root Causes and Fixes',
                category: 'Laptop Repair Tips',
                excerpt: 'Understanding EDP flex cable fatigue, backlight fuse blows, and when an IPS panel replacement is necessary.',
                image: '/assets/blog/screen-repair.jpg',
                date: 'October 2026',
              },
              {
                id: 'cctv-office-surveillance-guide',
                title: 'Setting Up Office CCTV: 4K IP vs Coaxial Architectures',
                category: 'CCTV & Security Guides',
                excerpt: 'How NVR bandwidth calculation, PoE switch topologies, and cloud storage compliance impact security.',
                image: '/assets/blog/cctv-guide.jpg',
                date: 'October 2026',
              },
              {
                id: 'thermal-throttling-laptop-overheating',
                title: 'High Fan Noise and Laptop Throttling: Thermal Paste & Servicing',
                category: 'Laptop Repair Tips',
                excerpt: 'Why dried phase-change thermal interface materials degrade CPU boost clocks and how ultrasonic cleaning fixes it.',
                image: '/assets/blog/thermal-guide.jpg',
                date: 'October 2026',
              },
            ]).map((post: any) => (
              <div
                key={post.id || post.title}
                className="bg-white rounded-3xl overflow-hidden border border-[#E5E1DA] shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="h-44 bg-[#1A2B3C]/10 overflow-hidden relative">
                    <img
                      src={post.image || '/assets/blog/screen-repair.jpg'}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute top-3 left-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#1A2B3C] text-white">
                        {post.category || 'Technical Guide'}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 space-y-2.5">
                    <h3 className="font-serif font-bold text-base sm:text-lg text-[#11181E] leading-snug group-hover:text-[#C49A4A] transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-xs text-[#3D4F5F] font-sans leading-relaxed line-clamp-2">
                      {post.excerpt || post.summary}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <Link
                    to={`/blog/${post.slug || post.id}`}
                    onClick={() => {
                      if (onReadArticle && post.content) onReadArticle(post);
                    }}
                    className="text-xs font-bold text-[#1A2B3C] hover:text-[#C49A4A] inline-flex items-center gap-1"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICE AREA CHECK & PICKUP DISPATCH STRIP */}
      <section className="w-full py-14 max-w-7xl mx-auto px-4 lg:px-8">
        <div className="bg-[#1A2B3C] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-12 shadow-xl border border-[#3D4F5F]/40">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Doorstep Dispatch</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                Service Coverage: Bengaluru West
              </h2>
              <p className="text-xs sm:text-sm text-[#E5E1DA] font-sans leading-relaxed">
                Technicians on standby for same-day on-site diagnostics and device pickup across residential and commercial localities.
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                {serviceAreas.map((area) => (
                  <span
                    key={area}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 text-xs font-medium text-white border border-white/10"
                  >
                    <MapPin className="size-3 text-[#C49A4A]" />
                    <span>{area}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-white text-[#11181E] p-6 rounded-2xl shadow-lg space-y-3">
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#11181E]">
                  Check Doorstep Pickup Availability
                </h3>
                <p className="text-xs text-[#6B7A88] font-sans">
                  Enter your Bengaluru pincode or locality name to confirm technician coverage.
                </p>

                <form onSubmit={handleCheckPincode} className="flex flex-col sm:flex-row gap-2">
                  <Input
                    className="flex-1 bg-[#F7F5F2] border-[#E5E1DA] text-xs text-[#11181E]"
                    placeholder="e.g. 560060 or Kengeri, Bengaluru"
                    type="text"
                    leftIcon={<Search className="size-4 text-slate-400" />}
                    value={pincodeQuery}
                    onChange={(e) => setPincodeQuery(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#1A2B3C] hover:bg-[#0D1620] text-white text-xs font-bold transition-all whitespace-nowrap cursor-pointer shadow-sm"
                  >
                    Check
                  </button>
                </form>

                <AnimatePresence>
                  {pincodeResult && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-3 bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 rounded-xl flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                        <span className="font-semibold">{pincodeResult.message}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenBooking()}
                        className="text-xs font-bold text-[#C49A4A] underline shrink-0 cursor-pointer"
                      >
                        Book Now
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomeScreen;
