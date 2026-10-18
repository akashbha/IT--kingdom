import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchServices } from '../lib/content';
import { PublicServiceItem, FALLBACK_SERVICES } from '../data/fallbackServices';
import { SEO } from '../components/SEO';

interface ServicesScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

export const ServicesScreen: React.FC<ServicesScreenProps> = ({ onOpenBooking }) => {
  const [services, setServices] = useState<PublicServiceItem[]>(FALLBACK_SERVICES);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Interactive Estimator state
  const [estDevice, setEstDevice] = useState('Apple MacBook');
  const [estIssue, setEstIssue] = useState('Liquid Damage / Motherboard Short');

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchServices()
      .then((items) => {
        if (!isMounted) return;
        if (items && items.length > 0) {
          setServices(items);
        } else {
          setServices(FALLBACK_SERVICES);
        }
      })
      .catch((err) => {
        console.warn('Failed to load services from backend, using fallback:', err);
        if (isMounted) setServices(FALLBACK_SERVICES);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredServices = services.filter((svc) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      svc.name.toLowerCase().includes(q) ||
      svc.short.toLowerCase().includes(q) ||
      svc.long.toLowerCase().includes(q)
    );
  });

  const getEstimatedPrice = () => {
    if (estIssue.includes('Liquid Damage')) return { price: '₹2,200 - ₹8,500', time: '24 - 48 Hours', warranty: '3 Months Lab Warranty' };
    if (estIssue.includes('Screen')) return { price: '₹1,850 - ₹9,500', time: '2 - 4 Hours (Same Day)', warranty: '6 Months Replacement' };
    if (estIssue.includes('Battery')) return { price: '₹1,450 - ₹4,800', time: '45 - 90 Minutes', warranty: '1-Year Full Warranty' };
    if (estIssue.includes('Thermal')) return { price: '₹850 - ₹1,400', time: '1 Hour Express', warranty: '100% Peak Temp Drop' };
    if (estIssue.includes('Data Recovery')) return { price: '₹2,500 - ₹6,500', time: '24 - 72 Hours', warranty: 'No Data, No Fee' };
    return { price: 'Custom Quote', time: 'Same Day', warranty: 'Standard Warranty' };
  };

  const estimate = getEstimatedPrice();

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Certified IT Services & Lab Repairs | IT Kingdom Bengaluru"
        description="Chip-level micro-soldering, MacBook logic board rework, CCTV security deployment, enterprise Cat6 cabling, and corporate AMC with guaranteed 2-hour SLA."
        canonicalPath="/services"
      />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
            LAB-GRADE BENCH DIAGNOSTICS &amp; INFRASTRUCTURE
          </span>
          <h1 className="font-headline font-extrabold text-3xl md:text-4xl text-[#0b1c30] tracking-tight">
            Certified IT Services &amp; Hardware Repairs
          </h1>
          <p className="text-base text-[#414754] mt-2 leading-relaxed">
            From ultrasonic chemical washes for liquid-damaged MacBooks to enterprise Cat6 trunking and 4K CCTV surveillance, our technicians operate with zero compromise.
          </p>
        </div>

        {/* Interactive Instant Repair Estimator Widget */}
        <div className="bg-gradient-to-br from-[#213145] to-[#0a2540] text-white p-6 md:p-8 rounded-2xl shadow-xl border border-[#314865]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
            <div>
              <span className="text-[#ffdbd0] text-[10px] font-bold tracking-widest uppercase block">
                SMART BENCH CALCULATOR
              </span>
              <h2 className="font-headline font-bold text-xl md:text-2xl mt-1">
                Instant Repair Estimate &amp; Turnaround SLA
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm self-start md:self-auto">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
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
                <option value="Apple MacBook">Apple MacBook Pro / Air (M1/M2/M3 & Intel)</option>
                <option value="Windows Laptop">Dell XPS / ThinkPad / HP EliteBook</option>
                <option value="Gaming Rig">ASUS ROG / Acer Predator / Legion</option>
                <option value="Commercial CCTV">Hikvision / CP PLUS IP Surveillance Array</option>
                <option value="Corporate Fleet">Corporate IT AMC (Multi-Seat SLA)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#d8e2ff] mb-2 uppercase tracking-wider">
                2. Select Symptom / Defect
              </label>
              <select
                value={estIssue}
                onChange={(e) => setEstIssue(e.target.value)}
                className="w-full bg-[#162744] border border-[#314865] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
              >
                <option value="Liquid Damage / Motherboard Short">Liquid Damage / Dead Logic Board</option>
                <option value="Screen Replacement">Cracked Screen / Display Artifacts</option>
                <option value="Battery Replacement">Swollen Battery / Swift Discharge</option>
                <option value="Thermal Overhaul">Thermal Throttling / Loud Grinding Fan</option>
                <option value="Data Recovery">Clicking Drive / Corrupted Storage Recovery</option>
              </select>
            </div>

            <div className="bg-white/10 rounded-xl p-4 flex flex-col justify-between border border-white/10">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#d8e2ff]">Bench Quote:</span>
                <span className="text-emerald-400 font-bold">{estimate.price}</span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1">
                <span className="text-[#d8e2ff]">Estimated ETA:</span>
                <span className="font-semibold text-white">{estimate.time}</span>
              </div>
              <button
                onClick={() => onOpenBooking(`${estDevice} - ${estIssue}`)}
                className="mt-3 w-full bg-[#cd4811] hover:bg-[#a73400] text-white px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shadow transition-all cursor-pointer"
              >
                Book Bench Diagnosis
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="text-xs text-slate-500 font-medium">
            Showing <strong className="text-slate-800">{filteredServices.length}</strong> specialized IT solutions:
          </div>

          <div className="relative min-w-[280px]">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-[#717786]">
              search
            </span>
            <input
              type="text"
              placeholder="Search services or issues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#e5eeff] rounded-xl pl-9 pr-4 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
            />
          </div>
        </div>

        {/* Services Grid: Cards link to /services/:slug */}
        {isLoading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-4 border-blue-500/20 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-500">Loading verified services...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((svc) => (
              <div
                key={svc.slug}
                className="bg-white rounded-2xl p-6 shadow-sm border border-[#e5eeff] hover:shadow-xl hover:border-blue-200 transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0059bb] flex items-center justify-center group-hover:bg-[#0059bb] group-hover:text-white transition-colors">
                      <span className="material-symbols-outlined text-[24px]">{svc.icon || 'build'}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-[#0059bb] border border-blue-100">
                      Bengaluru Lab
                    </span>
                  </div>

                  <Link to={`/services/${svc.slug}`}>
                    <h3 className="font-headline font-bold text-lg text-[#0b1c30] group-hover:text-[#0059bb] transition-colors mb-2 leading-snug">
                      {svc.name}
                    </h3>
                  </Link>

                  <p className="text-xs text-[#414754] leading-relaxed mb-4 line-clamp-3">
                    {svc.short}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#eff4ff] flex items-center justify-between gap-2 mt-4">
                  <Link
                    to={`/services/${svc.slug}`}
                    className="text-xs text-[#0059bb] font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>View Details</span>
                    <span>→</span>
                  </Link>
                  <button
                    onClick={() => onOpenBooking(svc.name)}
                    className="bg-[#cd4811] hover:bg-[#a73400] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
