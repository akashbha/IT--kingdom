import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchServices } from '../lib/content';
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
  Clock,
  Laptop,
} from 'lucide-react';
import { ContactCTASection } from '../components/common/ContactCTASection';

interface ServicesScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

const CATEGORY_TABS = [
  { id: 'all', label: 'All Services' },
  { id: 'Laptop Repair', label: 'Laptop Repair' },
  { id: 'Desktop Repair', label: 'Desktop Repair' },
  { id: 'Printer Service', label: 'Printer Service' },
  { id: 'CCTV Installation', label: 'CCTV Installation' },
  { id: 'Network Setup', label: 'Network Setup' },
  { id: 'Data Recovery', label: 'Data Recovery' },
  { id: 'Corporate AMC', label: 'Corporate AMC' },
  { id: 'On-Site Support', label: 'On-Site Support' },
];

function getCategoryIcon(cat: string) {
  switch (cat) {
    case 'Laptop Repair': return Laptop;
    case 'Desktop Repair': return Monitor;
    case 'Printer Service': return Printer;
    case 'CCTV Installation': return Camera;
    case 'Network Setup': return Network;
    case 'Data Recovery': return HardDrive;
    case 'Corporate AMC': return Building2;
    case 'On-Site Support': return Truck;
    default: return Wrench;
  }
}

export const ServicesScreen: React.FC<ServicesScreenProps> = ({ onOpenBooking }) => {
  const { settings } = useSettings();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Built-in verified service directory from DETAILED_SERVICES_MAP
  const allServicesList = Object.values(DETAILED_SERVICES_MAP);

  const filteredServices = allServicesList.filter((svc) => {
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
            {CATEGORY_TABS.map((tab) => {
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const IconComp = getCategoryIcon(service.category);
            return (
              <div
                key={service.slug}
                className="bg-white rounded-3xl p-7 border border-[#E5E1DA] hover:border-[#C49A4A] shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="size-12 rounded-2xl bg-[#F7F5F2] text-[#1A2B3C] group-hover:bg-[#1A2B3C] group-hover:text-[#C49A4A] transition-colors flex items-center justify-center">
                      <IconComp className="size-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C49A4A] bg-[#C49A4A]/10 px-2.5 py-1 rounded-full">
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
      </section>

      {/* Global Contact CTA Section */}
      <ContactCTASection onOpenBooking={onOpenBooking} />
    </div>
  );
};

export default ServicesScreen;
