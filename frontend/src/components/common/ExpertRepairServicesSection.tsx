import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Wrench,
  Cpu,
  BatteryCharging,
  HardDrive,
  Layers,
  Keyboard,
  CheckCircle2,
  Camera,
  Network,
  ShieldCheck,
  Monitor,
  Laptop,
} from 'lucide-react';
import { fetchFeaturedServices, PublicServiceItem } from '../../lib/content';
import { useSettings } from '../../context/SettingsContext';

interface ExpertRepairServicesSectionProps {
  onOpenBooking: (serviceName?: string) => void;
  onNavigate?: (screen: string) => void;
}

interface RepairServiceCardItem {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  alt: string;
  badge: string;
  slug: string;
  iconName?: string;
}

const FALLBACK_REPAIR_SERVICES: RepairServiceCardItem[] = [
  {
    id: 'SRV-001',
    title: 'Screen Replacement',
    category: 'Screen Replacement',
    description: 'Precision replacement for cracked, flickering, or line-damaged FHD, 2K, and OLED display panels with zero dead-pixel guarantee.',
    image: '/assets/services/screen-replacement.jpg',
    alt: 'Inspection and replacement of cracked laptop display panel and hinges',
    badge: 'Same-Day Turnaround',
    slug: 'laptop-screen-repair',
    iconName: 'laptop_chromebook',
  },
  {
    id: 'SRV-004',
    title: 'Motherboard Repair',
    category: 'Motherboard & Chip-Level',
    description: 'Advanced micro-soldering, short-circuit trace repair on 19V power rails, ultrasonic liquid spill cleaning, and BGA rework.',
    image: '/assets/services/motherboard-repair.webp',
    alt: 'Cleanroom technician repairing laptop logic board circuitry on ESD bench',
    badge: 'Cleanroom Diagnostics',
    slug: 'motherboard-repair',
    iconName: 'memory',
  },
  {
    id: 'SRV-002',
    title: 'Battery Replacement',
    category: 'Battery & Power',
    description: 'Certified Grade-A OEM battery packs with smart power telemetry calibration, zero bulge protection, and safe recycling.',
    image: '/assets/services/battery-replacement.jpg',
    alt: 'Technician installing internal laptop lithium battery pack with calibrated tools',
    badge: '1-Year Warranty',
    slug: 'laptop-battery-replacement',
    iconName: 'battery_charging_full',
  },
  {
    id: 'SRV-005',
    title: 'RAM Upgrade',
    category: 'Memory & Storage',
    description: 'High-speed DDR4 & DDR5 SO-DIMM expansion tested for seamless multitasking, software development, and stutter-free gaming.',
    image: '/assets/services/ram-upgrade.webp',
    alt: 'Technician installing high-speed DDR memory module into laptop RAM slot',
    badge: 'Instant Speed Boost',
    slug: 'ram-upgrade',
    iconName: 'hard_drive',
  },
  {
    id: 'SRV-006',
    title: 'SSD Upgrade',
    category: 'Memory & Storage',
    description: 'Blazing-fast PCIe 4.0 NVMe M.2 SSD installations with 100% clone migration of your operating system, software, and personal files.',
    image: '/assets/services/ssd-upgrade.jpg',
    alt: 'Technician slotting high-speed M.2 NVMe solid state drive into laptop slot',
    badge: 'OS Cloned Free',
    slug: 'ssd-upgrade',
    iconName: 'hard_drive',
  },
  {
    id: 'SRV-007',
    title: 'Keyboard Replacement',
    category: 'Keyboards & Hinges',
    description: 'Factory-spec backlit keyboard replacements, sticky key switch reconstruction, and palmrest chassis re-anchoring with calibrated travel.',
    image: '/assets/services/keyboard-replacement.jpg',
    alt: 'Technician in protective ESD gloves lifting and replacing laptop keyboard assembly',
    badge: 'OEM Layouts',
    slug: 'laptop-keyboard-repair',
    iconName: 'keyboard',
  },
];

function getServiceIconComponent(iconName?: string) {
  switch (iconName) {
    case 'laptop_chromebook':
    case 'laptop':
      return Layers;
    case 'battery_charging_full':
    case 'battery':
      return BatteryCharging;
    case 'memory':
      return Cpu;
    case 'hard_drive':
    case 'storage':
      return HardDrive;
    case 'keyboard':
      return Keyboard;
    case 'videocam':
    case 'camera':
      return Camera;
    case 'hub':
    case 'network':
      return Network;
    case 'desktop_windows':
    case 'monitor':
      return Monitor;
    case 'security':
      return ShieldCheck;
    default:
      return Wrench;
  }
}

export const ExpertRepairServicesSection: React.FC<ExpertRepairServicesSectionProps> = ({
  onOpenBooking,
  onNavigate,
}) => {
  const { settings } = useSettings();
  const [servicesList, setServicesList] = useState<RepairServiceCardItem[]>(FALLBACK_REPAIR_SERVICES);

  const loadFeaturedServices = useCallback(async () => {
    try {
      const items = await fetchFeaturedServices();
      if (items && items.length > 0) {
        const mapped: RepairServiceCardItem[] = items.map((s: PublicServiceItem) => ({
          id: s.id || s.slug,
          title: s.name || s.title || '',
          category: s.category || 'Repair Service',
          description: s.short || s.shortDesc || s.description || '',
          image: s.image || '/assets/services/screen-replacement.jpg',
          alt: s.alt || `${s.name} at IT KINGDOM`,
          badge: s.badge || 'Verified Service',
          slug: s.slug || '',
          iconName: s.icon,
        }));
        setServicesList(mapped);
      }
    } catch {
      // Keep existing state on error
    }
  }, []);

  useEffect(() => {
    loadFeaturedServices();

    const handleContentUpdated = () => {
      loadFeaturedServices();
    };

    window.addEventListener('itk-content-updated', handleContentUpdated);
    return () => {
      window.removeEventListener('itk-content-updated', handleContentUpdated);
    };
  }, [loadFeaturedServices]);

  const sectionHeading = settings.servicesTitle || 'Expert care for every device.';
  const sectionDescription =
    settings.servicesDescription ||
    'From broken screens to motherboard repairs, get reliable computer service from experienced technicians.';

  return (
    <section className="w-full bg-[#0C1522] border-y border-white/10 relative overflow-hidden py-16 lg:py-24 text-white">
      {/* Subtle luxury ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 max-w-5xl h-64 bg-[#C49A4A]/5 blur-3xl pointer-events-none rounded-full" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#1A2B3C]/50 blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 lg:mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/5 border border-white/10 text-[#C49A4A]">
            <Wrench className="size-3.5 text-[#C49A4A]" />
            <span>EXPERT COMPUTER REPAIRS</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
            {sectionHeading}
          </h2>

          <p className="text-sm sm:text-base text-[#A8BECD] font-sans leading-relaxed max-w-2xl mx-auto">
            {sectionDescription}
          </p>
        </div>

        {/* Dynamic Responsive Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {servicesList.map((service) => {
            const IconComponent = getServiceIconComponent(service.iconName);
            return (
              <div
                key={service.id || service.slug}
                className="bg-[#131E2D]/80 hover:bg-[#182639] border border-white/10 hover:border-[#C49A4A]/50 transition-all duration-300 rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl flex flex-col group hover:-translate-y-1 motion-reduce:hover:transform-none"
              >
                {/* Genuine Photographic Media Header */}
                <div className="h-48 sm:h-52 w-full overflow-hidden relative bg-[#070D14]">
                  <img
                    src={service.image}
                    alt={service.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 motion-reduce:group-hover:scale-100 transition-transform duration-500 ease-out"
                    onError={(e) => {
                      (e.target as HTMLElement).style.opacity = '0.9';
                    }}
                  />
                  {/* Luxury gradient vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#131E2D] via-[#131E2D]/30 to-transparent" />

                  {/* Top Eyebrow Badges */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#0B131E]/90 text-[#C49A4A] border border-[#C49A4A]/30 backdrop-blur-md truncate max-w-[150px]">
                      {service.category}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold text-[#E5E1DA] bg-[#1A2B3C]/90 border border-white/15 backdrop-blur-md flex items-center gap-1">
                      <CheckCircle2 className="size-3 text-[#C49A4A]" />
                      <span>{service.badge}</span>
                    </span>
                  </div>
                </div>

                {/* Card Content Body */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-[#C49A4A]">
                        <IconComponent className="size-4" />
                      </div>
                      <h3 className="font-serif font-bold text-lg sm:text-xl text-white group-hover:text-[#C49A4A] transition-colors">
                        {service.title}
                      </h3>
                    </div>

                    <p className="text-xs sm:text-sm text-[#A8BECD] font-sans leading-relaxed line-clamp-3">
                      {service.description}
                    </p>
                  </div>

                  {/* Action Navigation & Booking CTA */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <Link
                      to={`/services/${service.slug}`}
                      onClick={() => onNavigate && onNavigate('services')}
                      className="text-xs font-bold text-[#E5E1DA] hover:text-[#C49A4A] inline-flex items-center gap-1.5 transition-colors cursor-pointer group-hover:underline"
                    >
                      <span>Explore Service</span>
                      <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform motion-reduce:group-hover:transform-none text-[#C49A4A]" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => onOpenBooking(service.title)}
                      className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-[#C49A4A] text-white hover:text-[#1A2B3C] border border-white/10 hover:border-[#C49A4A] text-xs font-semibold transition-all duration-200 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Wrench className="size-3" />
                      <span>Book Slot</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Final Call to Action */}
        <div className="mt-14 pt-10 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6 bg-[#131E2D]/60 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-white/10">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="font-serif font-bold text-lg sm:text-xl text-white">
              Need diagnostics or a repair not listed above?
            </h4>
            <p className="text-xs sm:text-sm text-[#A8BECD] font-sans">
              We service all desktop towers, gaming rigs, printers, and commercial network infrastructure across Bengaluru West.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3.5 shrink-0">
            <Link
              to="/services"
              onClick={() => onNavigate && onNavigate('services')}
              className="px-6 py-3 rounded-xl border border-white/20 hover:border-[#C49A4A] text-white hover:text-[#C49A4A] text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Explore All Services</span>
              <ArrowRight className="size-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => onOpenBooking()}
              className="px-6 py-3 rounded-xl bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <Wrench className="size-3.5" />
              <span>Book a Repair</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExpertRepairServicesSection;
