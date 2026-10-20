import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchServices } from '../lib/content';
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
import { ShieldCheck, Clock, Award, Wrench, ArrowRight, CheckCircle2 } from 'lucide-react';

interface ServicesScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

export const ServicesScreen: React.FC<ServicesScreenProps> = ({ onOpenBooking }) => {
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    fetchServices().then((items) => {
      if (!isMounted) return;
      if (items && items.length > 0) {
        setServices(items.map((s) => ({
          id: s.slug,
          slug: s.slug,
          title: s.name,
          name: s.name,
          category: s.slug.includes('cctv') ? 'cctv' : s.slug.includes('network') || s.slug.includes('wifi') ? 'network' : s.slug.includes('corporate') || s.slug.includes('amc') ? 'amc' : 'laptop',
          icon: s.icon || 'build',
          shortDesc: s.short || '',
          fullDesc: s.long || s.short || '',
          price: 'Free Diagnostic Assessment',
          turnaround: 'Same Day / 24-48 Hours',
          warranty: 'Up to 1-Year Hardware Warranty',
          highlights: ['Chip-Level Diagnostics', 'Genuine Replacement Spares', 'Doorstep Pickup & Return'],
          published: true,
        })));
      } else {
        setServices([]);
      }
    }).catch((err) => {
      console.warn('Failed to load services:', err);
      if (isMounted) setServices([]);
    });
    return () => { isMounted = false; };
  }, []);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Interactive Estimator state
  const [estDevice, setEstDevice] = useState('Apple MacBook');
  const [estIssue, setEstIssue] = useState('Liquid Damage / Motherboard Short');

  const categories = [
    { id: 'all', label: 'All Services (10)' },
    { id: 'laptop', label: 'Laptop & MacBook Repairs' },
    { id: 'cctv', label: 'CCTV & Security' },
    { id: 'network', label: 'Enterprise Wi-Fi & NAS' },
    { id: 'amc', label: 'Corporate Fleet AMC' },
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
      svc.highlights.some((h) => h.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  const getEstimatedPrice = () => {
    if (estDevice === 'Commercial CCTV' || estIssue.includes('CCTV'))
      return { price: 'Free Site Survey', time: '1 - 3 Days Turnkey', warranty: '2-Year On-Site Manufacturer Warranty' };
    if (estDevice === 'Corporate Fleet' || estIssue.includes('AMC'))
      return { price: 'From ₹499/Seat/Mo', time: '2-Hour Emergency SLA', warranty: 'Full SLA Protection + Free Loaners' };
    if (estIssue.includes('Network') || estIssue.includes('Wi-Fi') || estIssue.includes('Cabling'))
      return { price: 'Custom Blueprint', time: 'Turnkey Cabling', warranty: '5-Year Structural Warranty' };
    if (estIssue.includes('Liquid Damage'))
      return { price: '₹2,200 - ₹8,500', time: '24 - 48 Hours', warranty: '3 Months Lab Warranty' };
    if (estIssue.includes('Screen'))
      return { price: '₹1,850 - ₹9,500', time: '2 - 4 Hours (Same Day)', warranty: '6 Months Replacement' };
    if (estIssue.includes('Battery'))
      return { price: '₹1,450 - ₹4,800', time: '45 - 90 Minutes', warranty: '1-Year Full Warranty' };
    if (estIssue.includes('Thermal'))
      return { price: '₹850 - ₹1,400', time: '1 Hour Express', warranty: '100% Peak Temp Drop' };
    if (estIssue.includes('Data Recovery'))
      return { price: '₹2,500 - ₹6,500', time: '24 - 72 Hours', warranty: 'No Data, No Fee' };
    return { price: 'Custom Quote', time: 'Same Day', warranty: 'Standard Warranty' };
  };

  const estimate = getEstimatedPrice();

  const faqItems = [
    {
      id: 'faq-1',
      title: 'What is your turnaround SLA for chip-level logic board & BGA rework?',
      badge: '24-48 Hours',
      content:
        'Standard chip-level repairs (such as power rail shorts, backlight IC replacements, and ultrasonic chemical washes for liquid spills) are completed within 24 to 48 hours. Express same-day bench service is available for priority corporate machines and walk-in clients at our Indiranagar and Chandra Layout hubs.',
    },
    {
      id: 'faq-2',
      title: 'Do you provide genuine OEM replacement panels, batteries, and keyboards?',
      badge: '100% OEM',
      content:
        'Yes. All laptop screens (Retina, OLED, 144Hz+ gaming displays), batteries, keyboards, and internal DC charging ports are sourced directly from verified OEM distributors. Hardware replacements are backed by a written 6-month to 1-year replacement warranty with zero repair copays.',
    },
    {
      id: 'faq-3',
      title: 'How does doorstep device pickup and delivery work across Bengaluru?',
      badge: 'Free Pickup',
      content:
        'Our dedicated mobile van fleet covers West, South, East, and North Bengaluru corridors (including Indiranagar, Koramangala, Whitefield, Chandra Layout, Nagarbhavi, and Kengeri). The technician issues an instant digital chain-of-custody tracking receipt on pickup. Devices travel in anti-static, shock-insured transit cases directly to our cleanroom rework lab.',
    },
    {
      id: 'faq-4',
      title: 'What is the Zero-Data-Loss protocol during hardware repairs?',
      badge: 'Air-Gapped',
      content:
        'Your internal NVMe SSD, soldered storage, and personal operating system are completely air-gapped and untouched during screen, chassis, thermal paste, and motherboard power repairs. We follow strict corporate Non-Disclosure agreements and never ask for operating system passwords unless user-consented software diagnosis is specifically requested.',
    },
    {
      id: 'faq-5',
      title: 'Are commercial CCTV and Wi-Fi cabling projects eligible for GST tax invoices?',
      badge: 'GST Invoicing',
      content:
        'Yes. All hardware procurement, structured Cat6/fiber trunking, 4K IP camera arrays, and Annual Maintenance Contracts (AMC) come with compliant B2B tax invoices displaying your company GSTIN for full 18% input tax credit eligibility.',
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
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Certified IT Services & Lab Repairs | IT Kingdom Bengaluru"
        description="Chip-level micro-soldering, MacBook logic board rework, CCTV security deployment, enterprise Cat6 cabling, and corporate AMC with guaranteed 2-hour SLA."
        canonicalPath="/services"
        schema={[breadcrumbSchema, faqSchema]}
      />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-12">
        {/* Header */}
        <BlurFade delay={0.05}>
          <div className="max-w-3xl">
            <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
              LAB-GRADE BENCH DIAGNOSTICS &amp; INFRASTRUCTURE
            </span>
            <TextEffect
              as="h1"
              preset="blur"
              per="word"
              className="font-headline font-extrabold text-3xl md:text-5xl text-[#0b1c30] tracking-tight leading-tight"
            >
              Certified IT Services &amp; Hardware Repairs
            </TextEffect>
            <p className="text-sm md:text-base text-[#414754] mt-2.5 leading-relaxed font-normal">
              From ultrasonic chemical washes for liquid-damaged MacBooks to enterprise Cat6 trunking and 4K CCTV surveillance, our technicians operate with clinical precision and zero data risk.
            </p>
          </div>
        </BlurFade>

        {/* Interactive Instant Repair Estimator Widget */}
        <BlurFade delay={0.12}>
          <div className="bg-gradient-to-br from-[#213145] via-[#162744] to-[#0a2540] text-white p-6 md:p-8 rounded-3xl shadow-xl border border-[#314865]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div>
                <span className="text-[#ffdbd0] text-[10px] font-bold tracking-widest uppercase block">
                  SMART BENCH CALCULATOR
                </span>
                <h2 className="font-headline font-bold text-xl md:text-2xl mt-1 text-white">
                  Instant Repair Estimate &amp; Turnaround SLA
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm self-start md:self-auto text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Bengaluru Diagnostic Bench</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
              <div>
                <label className="block text-xs font-semibold text-[#d8e2ff] mb-2 uppercase tracking-wider">
                  1. Select Device Ecosystem
                </label>
                <select
                  value={estDevice}
                  onChange={(e) => setEstDevice(e.target.value)}
                  className="w-full bg-[#162744] border border-[#314865] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                >
                  <option value="Apple MacBook">Apple MacBook Pro / Air (M1/M2/M3 &amp; Intel)</option>
                  <option value="Windows Laptop">Dell XPS / ThinkPad / HP EliteBook</option>
                  <option value="Gaming Rig">ASUS ROG / Acer Predator / Lenovo Legion</option>
                  <option value="Commercial CCTV">Hikvision / CP PLUS IP Surveillance Array</option>
                  <option value="Corporate Fleet">Corporate IT AMC (Multi-Seat SLA)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#d8e2ff] mb-2 uppercase tracking-wider">
                  2. Select Issue Type
                </label>
                <select
                  value={estIssue}
                  onChange={(e) => setEstIssue(e.target.value)}
                  className="w-full bg-[#162744] border border-[#314865] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                >
                  <option value="Liquid Damage / Motherboard Short">Liquid Damage / Dead Board BGA Rework</option>
                  <option value="Screen Replacement">Cracked Display / Dim Backlight / Lines</option>
                  <option value="Battery Replacement">Swollen Battery / Fast Draining Cell</option>
                  <option value="Thermal Optimization">Overheating / Grinding Fan Repasting</option>
                  <option value="Data Recovery">Corrupted SSD / Clicking HDD File Recovery</option>
                  <option value="Commercial CCTV Installation">Commercial 4K IP CCTV &amp; NVR Setup</option>
                  <option value="Enterprise Network Cabling">Cat6 Structured Cabling &amp; UniFi Wi-Fi</option>
                  <option value="Corporate Fleet AMC">Corporate Fleet Maintenance &amp; 2-Hr SLA</option>
                </select>
              </div>

              <div className="bg-white/10 rounded-2xl p-4 flex flex-col justify-between border border-white/10">
                <div>
                  <div className="text-[10px] uppercase font-bold text-[#ffdbd0] tracking-wider">
                    Bench Diagnostic Estimate
                  </div>
                  <div className="font-headline font-extrabold text-2xl text-white mt-1">
                    {estimate.price}
                  </div>
                  <div className="text-[11px] text-[#adc7ff] mt-1 flex items-center gap-2">
                    <span>⏱ {estimate.time}</span>
                    <span>•</span>
                    <span>🛡 {estimate.warranty}</span>
                  </div>
                </div>
                <Button
                  variant="orange"
                  size="sm"
                  onClick={() => {
                    trackServiceInteraction('book_click', `${estDevice} - ${estIssue}`);
                    onOpenBooking(`${estDevice} - ${estIssue}`);
                  }}
                  className="mt-3 font-bold text-xs shadow-md"
                >
                  {estDevice === 'Commercial CCTV' || estIssue.includes('CCTV') || estIssue.includes('Cabling')
                    ? 'Request Free On-Site Survey'
                    : estDevice === 'Corporate Fleet' || estIssue.includes('AMC')
                    ? 'Request Corporate Consultation'
                    : 'Book Priority Diagnostic Pickup'}
                </Button>
              </div>
            </div>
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
                    : 'bg-white text-[#414754] border border-[#e5eeff] hover:bg-[#eff4ff]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="w-full md:w-72 shrink-0">
            <SearchInput
              placeholder="Search repair services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
            />
          </div>
        </div>

        {/* Dedicated Commercial CCTV & Networking Pathway for Office Managers */}
        <div className="bg-[#213145] text-white p-5 sm:p-6 rounded-2xl border border-[#314865] flex flex-col md:flex-row items-center justify-between gap-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-[24px]">videocam</span>
            </div>
            <div>
              <div className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                <span>Looking for Commercial CCTV Arrays or Office Wi-Fi Cabling?</span>
                <Badge variant="surface" size="sm" className="bg-emerald-500/20 text-emerald-300 border-none text-[10px] font-bold">
                  Free On-Site Survey
                </Badge>
              </div>
              <p className="text-xs text-[#c1c6d7] mt-1 max-w-2xl leading-relaxed">
                Turnkey 4K IP surveillance cameras, Cat6 gigabit trunking, PoE switches, server rack dressing, and Ubiquiti Wi-Fi 6 mesh setup with 100% GST tax invoices.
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
              Request Free Site Survey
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
          {filteredServices.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-[#e5eeff]">
              <span className="material-symbols-outlined text-4xl text-[#717786] mb-2">build</span>
              <h3 className="font-headline font-bold text-base text-[#0b1c30]">No matching services found</h3>
              <p className="text-xs text-[#414754] mt-1">Try adjusting your search query or view all categories.</p>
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
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#e5eeff] shadow-xs">
          <SectionHeading
            badge="TRANSPARENT WORKFLOW"
            badgeVariant="orange"
            title="Frequently Asked Questions About IT Kingdom Services"
            subtitle="Clear policies on turnarounds, OEM parts sourcing, data privacy, and corporate invoicing."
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
