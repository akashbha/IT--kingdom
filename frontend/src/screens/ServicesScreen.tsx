import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { fetchServices, PublicServiceItem } from '../lib/content';
import { useSettings } from '../context/SettingsContext';
import { SEO } from '../components/SEO';
import { SearchInput } from '../components/ui/input';
import { DETAILED_SERVICES_MAP } from '../data/serviceDetailsData';
import {
  Wrench,
  Monitor,
  Printer,
  Camera,
  Network,
  HardDrive,
  Building2,
  Truck,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Laptop,
  Cpu,
  BatteryCharging,
  Layers,
  Keyboard,
} from 'lucide-react';
import { ContactCTASection } from '../components/common/ContactCTASection';

interface ServicesScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

interface ServiceDisplayItem {
  id?: string;
  name: string;
  slug: string;
  category: string;
  shortDesc: string;
  image?: string;
  badge?: string;
  icon?: string;
  whatWeFix: string[];
}

function getCategoryIcon(cat: string) {
  const c = cat.toLowerCase();
  if (c.includes('screen') || c.includes('display')) return Layers;
  if (c.includes('battery') || c.includes('power')) return BatteryCharging;
  if (c.includes('motherboard') || c.includes('chip')) return Cpu;
  if (c.includes('memory') || c.includes('storage') || c.includes('ssd') || c.includes('ram')) return HardDrive;
  if (c.includes('keyboard') || c.includes('hinge')) return Keyboard;
  if (c.includes('laptop')) return Laptop;
  if (c.includes('desktop')) return Monitor;
  if (c.includes('printer')) return Printer;
  if (c.includes('cctv') || c.includes('camera')) return Camera;
  if (c.includes('network')) return Network;
  if (c.includes('data')) return HardDrive;
  if (c.includes('amc') || c.includes('enterprise')) return Building2;
  if (c.includes('site') || c.includes('support')) return Truck;
  return Wrench;
}

export const ServicesScreen: React.FC<ServicesScreenProps> = ({ onOpenBooking }) => {
  const { settings } = useSettings();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [servicesList, setServicesList] = useState<ServiceDisplayItem[]>(() => {
    return Object.values(DETAILED_SERVICES_MAP).map((s) => ({
      name: s.name,
      slug: s.slug,
      category: s.category,
      shortDesc: s.shortDesc,
      whatWeFix: s.whatWeFix || [],
    }));
  });

  const loadAllServices = useCallback(async () => {
    try {
      const items = await fetchServices();
      if (items && items.length > 0) {
        const mapped: ServiceDisplayItem[] = items.map((item: PublicServiceItem) => {
          // Merge with detailed map fallback for whatWeFix if missing
          const detailed = DETAILED_SERVICES_MAP[item.slug];
          return {
            id: item.id,
            name: item.name || item.title || detailed?.name || '',
            slug: item.slug,
            category: item.category || detailed?.category || 'General Repair',
            shortDesc: item.short || item.shortDesc || item.description || detailed?.shortDesc || '',
            image: item.image,
            badge: item.badge,
            icon: item.icon,
            whatWeFix:
              Array.isArray(item.whatWeFix) && item.whatWeFix.length > 0
                ? item.whatWeFix
                : detailed?.whatWeFix || ['Diagnostics & Component Inspection', 'Official GST Invoicing & Warranty'],
          };
        });
        setServicesList(mapped);
      }
    } catch {
      // Keep existing state on error
    }
  }, []);

  useEffect(() => {
    loadAllServices();

    const handleUpdate = () => {
      loadAllServices();
    };

    window.addEventListener('itk-content-updated', handleUpdate);
    return () => {
      window.removeEventListener('itk-content-updated', handleUpdate);
    };
  }, [loadAllServices]);

  // Dynamically compute category tabs
  const categoryTabs = useMemo(() => {
    const cats = new Set<string>();
    servicesList.forEach((s) => {
      if (s.category) cats.add(s.category);
    });
    const result = [{ id: 'all', label: 'All Services' }];
    cats.forEach((c) => {
      result.push({ id: c, label: c });
    });
    return result;
  }, [servicesList]);

  const filteredServices = useMemo(() => {
    return servicesList.filter((svc) => {
      const matchesCategory =
        selectedCategory === 'all' || svc.category.toLowerCase() === selectedCategory.toLowerCase();
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      return (
        matchesCategory &&
        (svc.name.toLowerCase().includes(q) ||
          svc.shortDesc.toLowerCase().includes(q) ||
          svc.whatWeFix.some((w) => w.toLowerCase().includes(q)))
      );
    });
  }, [servicesList, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-[#11181E]">
      <SEO
        title="Computer & Laptop Repair Services in Bengaluru | IT Kingdom"
        description="Comprehensive IT hardware repair, cleanroom laptop screen replacement, CCTV setup, network cabling, and corporate AMC across Bengaluru West. 1-Year Warranty."
        canonicalPath="/services"
      />

      {/* Header Banner */}
      <section className="w-full bg-[#1A2B3C] text-white py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">
            Engineering &amp; Hardware Support
          </span>
          <h1 className="font-serif font-bold text-3xl sm:text-5xl text-white tracking-tight">
            Repair &amp; Infrastructure Services
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#E5E1DA] max-w-2xl leading-relaxed">
            Every service is handled with cleanroom precision, verified OEM spare parts, transparent diagnostics, and official GST tax invoicing.
          </p>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 -mt-6">
        <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-md border border-[#E5E1DA] space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="w-full sm:max-w-md">
              <SearchInput
                placeholder="Search services, e.g. screen, battery, CCTV..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClear={() => setSearchQuery('')}
                className="bg-[#F7F5F2] border-[#E5E1DA] text-xs text-[#11181E]"
              />
            </div>

            <div className="text-xs text-[#6B7A88] font-sans">
              Showing <span className="font-bold text-[#11181E]">{filteredServices.length}</span> services
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E5E1DA]">
            {categoryTabs.map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1A2B3C] text-white shadow-xs'
                      : 'bg-[#F7F5F2] hover:bg-[#E5E1DA] text-[#3D4F5F]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-14">
        {filteredServices.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E1DA] space-y-3">
            <div className="size-12 rounded-2xl bg-[#F7F5F2] flex items-center justify-center mx-auto text-[#6B7A88]">
              <Wrench className="size-6" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#11181E]">No matching services found</h3>
            <p className="text-xs text-[#6B7A88] max-w-sm mx-auto">
              No services matched your query &ldquo;{searchQuery}&rdquo;. Try another keyword or browse all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 rounded-xl bg-[#1A2B3C] text-white text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => {
              const IconComp = getCategoryIcon(service.category);
              return (
                <div
                  key={service.slug}
                  className="bg-white rounded-3xl p-7 border border-[#E5E1DA] hover:border-[#C49A4A] shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between group overflow-hidden"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="size-12 rounded-2xl bg-[#F7F5F2] text-[#1A2B3C] group-hover:bg-[#1A2B3C] group-hover:text-[#C49A4A] transition-colors flex items-center justify-center">
                        <IconComp className="size-6" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#C49A4A] bg-[#C49A4A]/10 px-2.5 py-1 rounded-full truncate max-w-[150px]">
                        {service.category}
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-lg text-[#11181E] group-hover:text-[#1A2B3C] transition-colors">
                      {service.name}
                    </h3>

                    <p className="text-xs text-[#3D4F5F] font-sans leading-relaxed line-clamp-2">
                      {service.shortDesc}
                    </p>

                    <div className="space-y-1.5 pt-2">
                      {service.whatWeFix.slice(0, 2).map((item, i) => (
                        <div key={i} className="flex items-center gap-2 text-[11px] text-[#6B7A88]">
                          <CheckCircle2 className="size-3.5 text-[#C49A4A] shrink-0" />
                          <span className="truncate">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 mt-4 border-t border-[#E5E1DA] flex items-center justify-between">
                    <Link
                      to={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A2B3C] hover:text-[#C49A4A] transition-colors"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => onOpenBooking(service.name)}
                      className="px-3 py-1.5 rounded-lg bg-[#F7F5F2] hover:bg-[#1A2B3C] text-[#1A2B3C] hover:text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Book
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Global Contact CTA Section */}
      <ContactCTASection onOpenBooking={onOpenBooking} />
    </div>
  );
};

export default ServicesScreen;
