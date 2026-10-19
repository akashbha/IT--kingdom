import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchServices, fetchSettings, SiteSettings } from '../lib/content';
import { PublicServiceItem, FALLBACK_SERVICES } from '../data/fallbackServices';
import { SERVICES_DATA, ServiceItem } from '../data/mockData';
import { api } from '../services/api';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { SEO } from '../components/SEO';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { TextEffect } from '../components/ui/text-effect';
import { AnimatedGroup } from '../components/ui/animated-group';
import { ContactCTASection } from '../components/common/ContactCTASection';
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Users,
  Wrench,
  ArrowRight,
  Phone,
  MessageCircle,
  Calendar,
} from 'lucide-react';
import { motion } from 'motion/react';

interface ServiceDetailScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

// Structured metadata enrichment fulfilling Stage 4 requirements
interface ServiceEnrichment {
  whoItsFor: string[];
  coverage: string[];
  benefits: string[];
  limitations: string[];
  process: { step: string; title: string; desc: string }[];
}

const SERVICE_ENRICHMENTS: Record<string, ServiceEnrichment> = {
  'laptop-screen': {
    whoItsFor: [
      'Designers, architects, and video editors requiring 100% color-accurate IPS/OLED panels.',
      'Software engineers and students with cracked displays, vertical colored lines, or backlight flickers.',
      'Corporate offices maintaining fleets of Apple MacBooks, Lenovo ThinkPads, and Dell Latitudes.',
    ],
    coverage: [
      'Original OEM Retina, 4K UHD, FHD IPS, and 120Hz-240Hz gaming display replacements.',
      'Zero-dead-pixel inspection and digitizer touch layer assessment.',
      'Hinge re-torque, chassis torque realignment, and dust-free bezel resealing.',
      'TrueTone and ICC system color profile calibration post-installation.',
    ],
    benefits: [
      '6-Month Written Replacement Warranty with zero deductibles.',
      'Rapid Same-Day turnaround (2 to 4 hours) for popular MacBook and ThinkPad models.',
      'Zero-data-loss guarantee; storage drives remain untouched during screen overhaul.',
    ],
    limitations: [
      'Panel replacement availability is subject to physical panel inventory for older or niche imports.',
      'Severe chassis frame deformation may require structural aluminum bezel straightening before panel seating.',
      'Physical crack damage occurring after delivery is not covered under warranty.',
    ],
    process: [
      { step: '01', title: 'Free Pickup / Lab Drop', desc: 'Doorstep pickup across Bengaluru with instant digital receipt.' },
      { step: '02', title: 'Display Bench Inspection', desc: 'Verification of ribbon cable continuity vs LCD substrate failure.' },
      { step: '03', title: 'OEM Fitting & Calibration', desc: 'Precision installation and TrueTone / color profile alignment.' },
      { step: '04', title: 'QC & Insured Delivery', desc: 'Zero-dead-pixel test run and doorstep return.' },
    ],
  },
  'battery-replacement': {
    whoItsFor: [
      'Professionals with laptops shutting down unexpectedly when unplugged from AC adapter.',
      'Users experiencing trackpad stiffness, lifting chassis, or swollen battery pouches.',
      'Remote workforce whose battery cycle count has exceeded 600 cycles or degraded under 70% capacity.',
    ],
    coverage: [
      'High-density Grade-A OEM battery pack replacement for Apple, Dell, HP, and Lenovo.',
      'Power Management IC (PMIC) and USB Type-C Power Delivery charging circuit tests.',
      'SMBus battery gas-gauge communication and thermal sensor recalibration.',
      'Eco-friendly and hazardous disposal certification for swollen or degraded lithium cells.',
    ],
    benefits: [
      '1-Year Comprehensive Replacement Warranty against swelling or rapid capacity loss.',
      'Express 45 to 90 minute swap turnaround at our diagnostic hubs.',
      'Zero risk of aluminum chassis warping caused by continuing to charge swollen cells.',
    ],
    limitations: [
      'Does not fix underlying motherboard logic board charging circuit shorts without board-level repair.',
      'Users must perform initial full discharge-recharge calibration cycles as advised by technicians.',
      'Third-party counterfeit chargers that output unregulated voltages will void warranty.',
    ],
    process: [
      { step: '01', title: 'Battery Health Telemetry', desc: 'Cycle count analysis, internal resistance, and cell bank tests.' },
      { step: '02', title: 'Safe Cell Extraction', desc: 'Class-10,000 ESD cleanroom extraction without bending aluminum frame.' },
      { step: '03', title: 'OEM Battery Seating', desc: 'Factory adhesive strips and PMIC gas-gauge pairing.' },
      { step: '04', title: 'Burn-in & Handover', desc: '100% full-load charge/discharge validation.' },
    ],
  },
  'motherboard-repair': {
    whoItsFor: [
      'Users facing liquid coffee/water spills, complete power failure, or boot-looping laptops.',
      'Customers quoted exorbitant ₹40k+ board replacement fees by authorized centers.',
      'Engineering teams with critical dead machines needing fast chip-level recovery.',
    ],
    coverage: [
      'Infrared BGA rework and micro-soldering down to 0201 surface mount components.',
      'Thermal camera short-circuit tracing down to 0.05V drops on 3.3V / 5V / 19V power rails.',
      'Ultrasonic chemical wash and baking in controlled ovens to halt liquid oxidation.',
      'Replacement of blown MOSFETs, PWM controllers, EC/IO chips, and charging ICs.',
    ],
    benefits: [
      '3-Month Lab Warranty on all reworked board circuits.',
      'Saves 60% to 75% compared to purchasing an entire brand new motherboard.',
      'Zero-data compromise; internal soldered NAND / NVMe drives are preserved.',
    ],
    limitations: [
      'Heavily corroded multi-layer PCBs with broken internal inner copper traces may be non-viable.',
      'Ultrasonic wash and schematic tracing requires 24 to 48 hours for clinical stability.',
      'A non-refundable diagnostic lab bench fee of ₹350 applies only if a board is declared completely non-viable due to burnt processor silicon.',
    ],
    process: [
      { step: '01', title: 'Thermal Short Isolation', desc: 'FLIR thermal camera inspection under regulated laboratory bench power.' },
      { step: '02', title: 'Ultrasonic Chemical Wash', desc: 'Deoxidation of corroded copper pads and microscopic solder joints.' },
      { step: '03', title: 'Component-Level Micro-Soldering', desc: 'Infrared BGA replacement of defective MOSFETs, capacitors, or ICs.' },
      { step: '04', title: '48-Hour Stability Stress Test', desc: 'Multi-hour FurMark and Prime95 stress validation before dispatch.' },
    ],
  },
  'cctv-surveillance': {
    whoItsFor: [
      'Warehouses, logistics facilities, and industrial compounds across Bengaluru industrial hubs.',
      'Corporate office spaces requiring entry-point surveillance, access control, and NDA compliance.',
      'Gated residences, retail shops, and commercial showrooms needing 24/7 mobile monitoring.',
    ],
    coverage: [
      '4K IP PoE dome and bullet camera architecture (Hikvision, CP PLUS, Dahua).',
      'Network Video Recorder (NVR) sizing with Western Digital Purple 24/7 continuous storage.',
      'AI intrusion tripwires, human-vehicle classification, and automatic mobile push alerts.',
      'PoE switch layout, centralized uninterruptible power supply (UPS), and structured Cat6 trunking.',
    ],
    benefits: [
      'Free On-Site Engineering Survey & Blueprint across Bengaluru BBMP limits.',
      '2-Year On-Site Manufacturer Warranty on all active cameras and NVR units.',
      'Full 18% GST Input Tax Invoicing for business expensing.',
    ],
    limitations: [
      'Civil works (drilling through reinforced exterior facades or heavy underground trenching) must be approved by facility management.',
      'Remote mobile video viewing requires an active on-site broadband internet connection.',
      'Retention days depend on hard drive size and chosen recording frame-rate.',
    ],
    process: [
      { step: '01', title: 'Free Site Blueprinting', desc: 'Field technician maps camera angles, blind spots, and light conditions.' },
      { step: '02', title: 'Structured Cat6 Cabling', desc: 'Neat concealed trunking and PoE gigabit switch termination.' },
      { step: '03', title: 'NVR & AI Configuration', desc: 'Human-detection tripwires, remote smartphone app sync, and passwords.' },
      { step: '04', title: 'Handover & AMC Support', desc: 'Staff training, GST invoice delivery, and warranty registration.' },
    ],
  },
  'network-cabling': {
    whoItsFor: [
      'Co-working spaces, startups, and IT agencies moving into new office facilities.',
      'Companies experiencing frequent Wi-Fi drops, speed bottlenecks, or chaotic server racks.',
      'Multi-floor commercial establishments needing seamless mesh roaming.',
    ],
    coverage: [
      'Cat6 / Cat6A gigabit structured trunking and server rack patch panel termination.',
      'Ubiquiti UniFi & Cisco Catalyst enterprise access point deployment.',
      'VLAN segmentation for isolated corporate, guest, and VoIP communications.',
      'Fluke-certified cable continuity, cross-talk, and bandwidth attenuation tests.',
    ],
    benefits: [
      '5-Year Structural Cabling Warranty on all certified passive infrastructure.',
      'Zero dead-zone wireless coverage with seamless 802.11k/v/r roaming handoffs.',
      'Neat, labeled cable management for effortless future team expansions.',
    ],
    limitations: [
      'Requires access to false ceilings, cable raceways, and network server closets.',
      'Speed performance is bounded by your upstream Internet Service Provider (ISP) plan.',
      'Custom hardware procurement (Cisco/Ubiquiti switches) is subject to manufacturer lead times.',
    ],
    process: [
      { step: '01', title: 'Heatmap & Load Survey', desc: 'Wi-Fi density and client capacity analysis for office layouts.' },
      { step: '02', title: 'Structured Run Installation', desc: 'Pure bare copper Cat6 trunking through conduits and cable trays.' },
      { step: '03', title: 'Rack Dressing & Patching', desc: 'Numbered patch panels, cable combs, and managed switch configuration.' },
      { step: '04', title: 'Throughput Certification', desc: 'Fluke continuity certification and speed test sign-off.' },
    ],
  },
  'corporate-amc': {
    whoItsFor: [
      'Fast-growing tech companies (15 to 200+ employees) wanting zero workforce downtime.',
      'Fintech, healthtech, and consulting firms needing strict 2-hour SLA response.',
      'Operations managers looking to consolidate hardware repair, spares, and IT support under one contract.',
    ],
    coverage: [
      'Dedicated on-site hardware technician dispatch with guaranteed 2-hour emergency SLA.',
      'Free hot-swap standby loaner laptops (MacBook Pro & ThinkPad) during extensive repairs.',
      'Scheduled quarterly preventive maintenance: thermal paste repasting, dusting, and OS patch audits.',
      '100% tax-deductible monthly/annual GST invoicing with priority cleanroom lab queue.',
    ],
    benefits: [
      'Guaranteed 2-Hour Response SLA across all Bengaluru tech corridors.',
      'Eliminates lost engineering hours and keeps client delivery deadlines secure.',
      'Single point-of-contact (POC) Hardware Account Manager.',
    ],
    limitations: [
      'Physical accidental liquid destruction requiring complete board replacement is billed at discounted AMC parts cost.',
      'Minimum fleet size of 10 workstations required for dedicated SLA contracts.',
      'Coverage terms apply during operating hours (Mon-Sat 9:30 AM - 8:30 PM), with emergency on-call support for critical servers.',
    ],
    process: [
      { step: '01', title: 'Fleet Health Audit', desc: 'Initial on-site assessment of all laptop models, SSD health, and batteries.' },
      { step: '02', title: 'SLA Contract Alignment', desc: 'Selection of Startup (₹499) or Growth (₹699) per-seat coverage tiers.' },
      { step: '03', title: 'Standby Loaner Placement', desc: 'Configured backup laptops delivered on-site for immediate hot-swap.' },
      { step: '04', title: 'Ongoing SLA Execution', desc: 'Quarterly thermal repasting, ticket dispatch, and monthly health reports.' },
    ],
  },
  'data-recovery': {
    whoItsFor: [
      'Users with clicking mechanical hard drives, unmountable SSDs, or formatted partitions.',
      'Businesses facing server RAID failure, ransomware encryption, or deleted accounting databases.',
      'Creative agencies needing urgent project asset retrieval from damaged external storage.',
    ],
    coverage: [
      'Class-100 cleanroom mechanical head-swaps, spindle motor repairs, and platter transplants.',
      'NAND flash chip-off extraction for dead NVMe, SATA SSDs, and USB flash memory.',
      'File system reconstruction for NTFS, APFS, EXT4, and hardware RAID arrays.',
      'Strict Non-Disclosure Agreements (NDA) with cryptographic bitstream preservation.',
    ],
    benefits: [
      'No Data, No Recovery Fee Guarantee: Pay only when verified recoverable files are retrieved.',
      'Clinical confidentiality; sensitive accounting and IP data is never uploaded to public clouds.',
      'Direct delivery of salvaged data on secure encrypted target storage.',
    ],
    limitations: [
      'Severe magnetic media platter scratching (head gouges) may result in permanent data loss.',
      'Encrypted volumes require the user’s original BitLocker, FileVault, or recovery keys.',
      'Recovery turnaround varies from 24 hours to 5 days depending on physical platter degradation.',
    ],
    process: [
      { step: '01', title: 'Cleanroom Diagnostic', desc: 'Microscopic inspection of platters and read-write heads without powering on.' },
      { step: '02', title: 'Bitstream Mirroring', desc: 'Sector-by-sector clone to prevent further wear on degrading magnetic surfaces.' },
      { step: '03', title: 'File Tree Extraction', desc: 'Reconstruction of partition tables, directory structures, and file headers.' },
      { step: '04', title: 'Client Verification', desc: 'File preview check before billing and secure encrypted data handover.' },
    ],
  },
  'keyboard-trackpad': {
    whoItsFor: [
      'Users with sticky keys, non-responsive spacebars, missing keycaps, or spilled liquids.',
      'MacBook owners experiencing erratic Force Touch haptic vibration or trackpad stiffening.',
      'Heavy typists, writers, and coders demanding original OEM tactile feedback.',
    ],
    coverage: [
      'OEM backlit keyboard replacements for MacBook Pro, MacBook Air, ThinkPad, and Dell.',
      'Precision rivet-mounting and chassis screw alignment matching factory tolerances.',
      'Multi-touch glass trackpad replacement, ribbon cable swaps, and haptic feedback calibration.',
      'Ultrasonic cleaning of spillage residues and chassis debris.',
    ],
    benefits: [
      '6-Month Written Warranty on all replaced key switches and trackpad assemblies.',
      'Fast 2 to 4 hour turnaround at our Bengaluru diagnostic lab hubs.',
      'Maintains perfect keyboard backlight uniformity and key travel.',
    ],
    limitations: [
      'Requires complete chassis bottom disassembly and motherboard shielding removal.',
      'Keyboards with non-standard regional linguistic layouts (e.g. Japanese or German) must be pre-ordered.',
      'Secondary liquid corrosion on logic board traces requires separate motherboard diagnostics.',
    ],
    process: [
      { step: '01', title: 'Keyboard Switch Test', desc: 'Diagnostic utility test isolating dead switch matrices and shorted traces.' },
      { step: '02', title: 'Chassis Disassembly', desc: 'Safe removal of logic board and battery shielding in ESD cleanroom.' },
      { step: '03', title: 'Rivet Fitting & Sealing', desc: 'Factory-tight rivet or screw mounting with backlit membrane alignment.' },
      { step: '04', title: 'Touchpad Calibration', desc: 'Adjustment of haptic sensors, click tension, and full keypress sign-off.' },
    ],
  },
  'thermal-cooling': {
    whoItsFor: [
      'Gamers and 3D artists experiencing thermal throttling, FPS drops, and fan screeching.',
      'Laptops running uncomfortably hot to the touch or shutting down suddenly under load.',
      'High-performance laptops that have not undergone thermal repasting for over 18 months.',
    ],
    coverage: [
      'Disassembly of copper vapor chambers and dual-fan cooling shrouds.',
      'Ultrasonic cleaning of microfin exhaust grilles to remove packed dust blankets.',
      'Application of enthusiast-grade Thermal Grizzly Kryonaut high-conductivity compound.',
      'Replacement of dried silicone thermal pads on VRMs and VRAM with high-conductivity pads.',
    ],
    benefits: [
      '15°C to 25°C drop in sustained CPU/GPU temperatures under peak computing load.',
      'Elimination of fan bearing grinding noise and premature hardware fatigue.',
      'Sustained turbo boost clock frequencies during demanding development workflows.',
    ],
    limitations: [
      'Does not repair cooling fans with physically cracked blades; replacement fans will be quoted if needed.',
      'Laptops with punctured vapor chambers (loss of vacuum coolant) require copper heatsink replacement.',
      'Thermal paste must be reapplied every 12 to 18 months for peak thermal efficiency.',
    ],
    process: [
      { step: '01', title: 'Thermal Baseline Benchmark', desc: 'Cinebench and HWMonitor thermal baseline logging under load.' },
      { step: '02', title: 'Microfin Sonic De-dusting', desc: 'Ultrasonic removal of compressed lint and dust from copper microfins.' },
      { step: '03', title: 'Kryonaut Precision Paste', desc: 'High-conductivity thermal paste application with zero air bubbles.' },
      { step: '04', title: 'Stress Temp Validation', desc: '100% full-load stress test to ensure 15°C+ peak temperature drop.' },
    ],
  },
  'office-nas-local-cloud-storage': {
    whoItsFor: [
      'Design agencies, video production teams, and architects needing fast 10GbE local file sharing.',
      'Offices seeking to reduce recurrent expensive public cloud storage fees (Google Workspace / Dropbox).',
      'Businesses requiring automated on-site backups with off-site disaster recovery.',
    ],
    coverage: [
      'Synology and QNAP multi-bay Network Attached Storage (NAS) planning and setup.',
      'Mirrored RAID 1, RAID 5, or RAID 10 volume configuration for zero data loss upon drive failure.',
      'Automatic Mac Time Machine and Windows snapshot synchronization.',
      'Role-based folder access permissions (ACL), user quotas, and secure remote VPN access.',
    ],
    benefits: [
      'Blazing fast 10-Gigabit local transfers; edit 4K video directly off the central server.',
      'Eliminates monthly cloud subscription overhead with one-time owned infrastructure.',
      'Ransomware-resilient immutable snapshot protection.',
    ],
    limitations: [
      'Requires a stable gigabit or 10GbE structured office network cabling backbone.',
      'Enterprise NAS hard drives (WD Red Pro / Seagate IronWolf) are billed separately.',
      'Off-site remote sync bandwidth depends on local internet uplink speeds.',
    ],
    process: [
      { step: '01', title: 'Storage Sizing Survey', desc: 'Assessment of current storage volume, growth projection, and client seats.' },
      { step: '02', title: 'RAID Array Initialization', desc: 'Burn-in disk verification, RAID volume build, and storage pooling.' },
      { step: '03', title: 'Network ACL Integration', desc: 'Folder permissions, Active Directory integration, and Time Machine sync.' },
      { step: '04', title: 'Disaster Recovery Drill', desc: 'Failover testing and staff administrative training.' },
    ],
  },
};

export const ServiceDetailScreen: React.FC<ServiceDetailScreenProps> = ({ onOpenBooking }) => {
  const { slug } = useParams<{ slug: string }>();
  const [service, setService] = useState<(ServiceItem & { slug: string }) | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [otherServices, setOtherServices] = useState<ServiceItem[]>([]);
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
      api.getServices().catch(() => [] as ServiceItem[]),
      fetchSettings().catch(() => null),
    ])
      .then(([apiServices, siteSettings]) => {
        if (!isMounted) return;
        setSettings(siteSettings);

        const allServices = apiServices && apiServices.length > 0 ? apiServices : SERVICES_DATA;

        // Match against database services first (either by id or matching slug substring)
        const foundService = allServices.find(
          (s) =>
            (s.slug && s.slug.toLowerCase() === normalizedSlug) ||
            s.id.toLowerCase() === normalizedSlug ||
            normalizedSlug.includes(s.id.toLowerCase()) ||
            (s.slug && normalizedSlug.includes(s.slug.toLowerCase()))
        );

        if (foundService) {
          setService({ ...foundService, slug: foundService.slug || foundService.id });
          setOtherServices(allServices.filter((s) => s.id !== foundService.id).slice(0, 3));
        } else {
          // Check fallbackServices
          const fallback = FALLBACK_SERVICES.find(
            (f) => f.slug.toLowerCase() === normalizedSlug || normalizedSlug.includes(f.slug)
          );
          if (fallback) {
            setService({
              id: fallback.slug,
              slug: fallback.slug,
              title: fallback.name,
              category: 'laptop',
              icon: fallback.icon,
              badge: 'Certified Service',
              shortDesc: fallback.short,
              fullDesc: fallback.long,
              startingPrice: 1200,
              priceDisplay: 'From ₹1,200',
              warranty: 'Standard Warranty',
              turnaround: 'Same-Day Service',
              highlights: ['Certified Lab Diagnosis', 'OEM Replacement Parts', 'Zero Data Loss Protocol'],
            });
            setOtherServices(allServices.slice(0, 3));
          } else {
            setIsNotFound(true);
          }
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
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-[#0059bb] rounded-full animate-spin mb-4" />
        <p className="text-sm text-slate-500 font-medium">Loading service specifications...</p>
      </div>
    );
  }

  if (isNotFound || !service) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#f8f9ff] py-20 px-4 text-center">
        <SEO
          title="Service Not Found | IT Kingdom Bengaluru"
          description="The requested hardware service or lab capability does not exist or has been moved."
          noIndex={true}
        />
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
          <Wrench className="size-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] mb-2 tracking-tight">
          Service Not Found
        </h1>
        <p className="text-sm text-[#414754] max-w-md mb-6 leading-relaxed">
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

  // Find enrichment details for this service
  const matchedEnrichmentKey =
    Object.keys(SERVICE_ENRICHMENTS).find(
      (k) => service.id.includes(k) || k.includes(service.id)
    ) || 'laptop-screen';

  const enrichment = SERVICE_ENRICHMENTS[matchedEnrichmentKey];

  const phone = settings?.phone || '095352 44594';
  const cleanPhone = (settings?.phone || '09535244594').replace(/\s+/g, '');

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.shortDesc,
    url: `https://itkingdom.in/services/${service.slug}`,
    provider: {
      '@type': 'LocalBusiness',
      name: 'IT Kingdom',
      telephone: phone,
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
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title={`${service.title} | Bengaluru Lab & Doorstep Service`}
        description={service.shortDesc}
        canonicalPath={`/services/${service.slug}`}
        schema={[serviceSchema, breadcrumbSchema]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-[#717786] font-medium">
          <Link to="/" className="hover:text-[#0059bb] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/services" className="hover:text-[#0059bb] transition-colors">
            Services
          </Link>
          <span>/</span>
          <span className="text-[#0b1c30] font-bold truncate max-w-xs">{service.title}</span>
        </nav>

        {/* Hero Card with Godly styling */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#e5eeff] shadow-sm relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#eff4ff]">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#dce9ff] text-[#0059bb] flex items-center justify-center shrink-0 shadow-2xs">
                <span className="material-symbols-outlined text-[32px]">
                  {service.icon || 'build'}
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Badge variant="orange" size="sm" className="font-bold text-[10px]">
                    {service.badge || 'OEM Certified'}
                  </Badge>
                  {service.turnaround && (
                    <Badge variant="navy" size="sm" className="text-[10px]">
                      {service.turnaround}
                    </Badge>
                  )}
                </div>
                <h1 className="font-headline font-extrabold text-2xl sm:text-4xl text-[#0b1c30] tracking-tight leading-tight">
                  {service.title}
                </h1>
              </div>
            </div>

            {/* Price Pill */}
            <div className="bg-[#eff4ff] border border-[#dce9ff] px-4 py-3 rounded-2xl text-left md:text-right shrink-0">
              <span className="text-[10px] font-bold text-[#49607e] uppercase tracking-wider block">
                Starting Rate
              </span>
              <div className="font-headline font-extrabold text-2xl text-[#0059bb]">
                {service.priceDisplay}
              </div>
              <span className="text-[11px] text-[#717786] font-medium block">
                {service.warranty}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#414754] leading-relaxed pt-5 font-normal">
            {service.fullDesc || service.shortDesc}
          </p>

          {/* Quick Action CTAs */}
          <div className="pt-6 flex flex-col sm:flex-row items-center gap-3">
            <Button
              variant="orange"
              size="lg"
              onClick={() => onOpenBooking(service.title)}
              leftIcon={<Calendar className="size-4" />}
              className="w-full sm:w-auto font-bold text-sm shadow-md"
            >
              Book This Service / Free Pickup
            </Button>

            <a
              href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                `Hello IT Kingdom, I have a query regarding ${service.title} for my device in Bengaluru.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#25D366] hover:bg-[#1ebc59] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-colors"
            >
              <MessageCircle className="size-4" />
              <span>WhatsApp Consultation</span>
            </a>

            <a
              href={`tel:${cleanPhone}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0b1c30] text-xs sm:text-sm font-semibold rounded-xl border border-[#dce9ff] transition-colors"
            >
              <Phone className="size-4 text-[#0059bb]" />
              <span>Call Lab ({phone})</span>
            </a>
          </div>
        </div>

        {/* STAGE 4 REQUIREMENT 1: WHAT THE SERVICE COVERS */}
        <section className="bg-white rounded-3xl p-6 sm:p-10 border border-[#e5eeff] shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Wrench className="size-5 text-[#0059bb]" />
            <h2 className="font-headline font-bold text-xl text-[#0b1c30]">
              What This Service Covers
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#414754] leading-relaxed">
            Detailed diagnostic, repair, and recalibration scope performed by our senior hardware specialists:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            {enrichment.coverage.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#f8faff] border border-[#e5eeff]"
              >
                <CheckCircle2 className="size-4 text-[#0059bb] shrink-0 mt-0.5" />
                <span className="text-xs text-[#0b1c30] font-medium leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* STAGE 4 REQUIREMENT 2 & 3: WHO IT IS FOR & SERVICE BENEFITS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Who It Is For */}
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5eeff] shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Users className="size-5 text-[#a73400]" />
              <h2 className="font-headline font-bold text-lg text-[#0b1c30]">
                Who This Service Is For
              </h2>
            </div>
            <ul className="space-y-3">
              {enrichment.whoItsFor.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-[#414754] leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#cd4811] shrink-0 mt-1.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Relevant Service Benefits */}
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5eeff] shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-[#0059bb]" />
              <h2 className="font-headline font-bold text-lg text-[#0b1c30]">
                Verified Service Benefits
              </h2>
            </div>
            <ul className="space-y-3">
              {enrichment.benefits.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-[#414754] leading-relaxed">
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* STAGE 4 REQUIREMENT 4: IMPORTANT CONDITIONS OR LIMITATIONS */}
        <section className="bg-amber-50/70 border border-amber-200/80 rounded-3xl p-6 sm:p-8 space-y-3 text-[#78350f]">
          <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
            <AlertTriangle className="size-5 text-amber-600 shrink-0" />
            <span>Important Diagnostic Conditions &amp; Limitations</span>
          </div>
          <p className="text-xs text-amber-900/80 leading-relaxed font-normal">
            We operate with complete engineering transparency before accepting client devices:
          </p>
          <ul className="space-y-2 pt-1">
            {enrichment.limitations.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-amber-950 leading-relaxed">
                <span className="font-bold text-amber-700">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* STAGE 4 REQUIREMENT 5: OPERATIONAL PROCESS & NEXT STEPS */}
        <section className="bg-white rounded-3xl p-6 sm:p-10 border border-[#e5eeff] shadow-xs space-y-6">
          <div className="max-w-2xl">
            <Badge variant="surface" size="sm" className="font-bold text-[10px] mb-1">
              OPERATIONAL WORKFLOW
            </Badge>
            <h2 className="font-headline font-bold text-xl text-[#0b1c30]">
              The 4-Step Service &amp; Quotation Process
            </h2>
            <p className="text-xs text-[#414754] mt-1">
              From doorstep pickup to verified quality-controlled delivery across Bengaluru:
            </p>
          </div>

          <AnimatedGroup preset="blur-slide" stagger={0.05} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {enrichment.process.map((p, idx) => (
              <div
                key={idx}
                className="bg-[#f8f9ff] p-4.5 rounded-2xl border border-[#e5eeff] flex flex-col justify-between"
              >
                <div>
                  <span className="font-headline font-extrabold text-xl text-[#0059bb]/40 block mb-2">
                    {p.step}
                  </span>
                  <h3 className="font-headline font-bold text-xs sm:text-sm text-[#0b1c30] mb-1">
                    {p.title}
                  </h3>
                  <p className="text-[11px] text-[#414754] leading-relaxed">
                    {p.desc}
                  </p>
                </div>
              </div>
            ))}
          </AnimatedGroup>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#eff4ff] p-4 rounded-2xl border border-[#dce9ff]">
            <div className="text-xs text-[#0b1c30]">
              <span className="font-bold">Next Step:</span> Book your free diagnostic slot or speak directly with our bench engineer.
            </div>
            <Button
              variant="orange"
              size="default"
              onClick={() => onOpenBooking(service.title)}
              className="shrink-0 font-bold text-xs shadow-xs"
            >
              Request Service &amp; Quote
            </Button>
          </div>
        </section>

        {/* Other Related Services */}
        {otherServices.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-[#e5eeff]">
            <div className="flex items-center justify-between">
              <h3 className="font-headline font-bold text-lg text-[#0b1c30]">
                Other IT Kingdom Specializations
              </h3>
              <Link to="/services" className="text-xs text-[#0059bb] font-bold hover:underline">
                View All 10 Services →
              </Link>
            </div>

            <AnimatedGroup preset="blur-slide" stagger={0.06} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {otherServices.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl p-5 border border-[#e5eeff] shadow-2xs hover:shadow-md hover:border-[#0059bb]/30 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-[#dce9ff] text-[#0059bb] flex items-center justify-center mb-3">
                      <span className="material-symbols-outlined text-[20px]">{s.icon || 'build'}</span>
                    </div>
                    <Link to={`/services/${s.id}`} className="block">
                      <h4 className="font-headline font-bold text-sm text-[#0b1c30] hover:text-[#0059bb] transition-colors">
                        {s.title}
                      </h4>
                    </Link>
                    <p className="text-xs text-[#414754] line-clamp-2 mt-1">
                      {s.shortDesc}
                    </p>
                  </div>
                  <div className="pt-3 mt-3 border-t border-[#eff4ff] flex items-center justify-between">
                    <span className="font-headline font-bold text-xs text-[#0059bb]">
                      {s.priceDisplay}
                    </span>
                    <Link
                      to={`/services/${s.id}`}
                      className="text-[11px] font-bold text-[#0059bb] hover:underline"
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
