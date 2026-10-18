import React, { useState } from 'react';
import { SERVICES_DATA, ServiceItem } from '../data/mockData';

interface ServicesScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

export const ServicesScreen: React.FC<ServicesScreenProps> = ({ onOpenBooking }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Interactive Estimator state
  const [estDevice, setEstDevice] = useState('Apple MacBook');
  const [estIssue, setEstIssue] = useState('Liquid Damage / Motherboard Short');

  const filteredServices = SERVICES_DATA.filter((svc) => {
    const matchesCat =
      selectedCategory === 'all' ||
      (selectedCategory === 'laptop' && svc.category === 'laptop') ||
      (selectedCategory === 'cctv' && svc.category === 'cctv') ||
      (selectedCategory === 'network' && svc.category === 'network') ||
      (selectedCategory === 'amc' && svc.category === 'amc');

    const matchesSearch =
      svc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      svc.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      svc.fullDesc.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCat && matchesSearch;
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
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-6 pb-6 border-b border-white/10">
            <div>
              <div className="inline-flex items-center gap-2 bg-[#d8e2ff]/10 text-[#ffdbd0] text-xs font-bold px-3 py-1 rounded-full mb-2">
                <span className="material-symbols-outlined text-[16px]">calculate</span>
                <span>Bengaluru Interactive Repair Price Calculator</span>
              </div>
              <h2 className="font-headline font-bold text-2xl text-white">
                Estimate Your Repair Cost &amp; Turnaround
              </h2>
              <p className="text-xs text-[#c1c6d7] mt-1">
                Transparent flat pricing with official GST invoice and genuine OEM spare guarantees.
              </p>
            </div>
            <div className="bg-white/10 px-4 py-2 rounded-xl text-right">
              <div className="text-[10px] uppercase font-bold text-[#d8e2ff]">Free Doorstep Pickup</div>
              <div className="text-sm font-bold text-emerald-400">₹0 Inspection Charge</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-[#d8e2ff] uppercase tracking-wider mb-2">
                1. Select Device
              </label>
              <select
                value={estDevice}
                onChange={(e) => setEstDevice(e.target.value)}
                className="w-full bg-[#0b1c30] border border-white/20 text-white rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
              >
                <option value="Apple MacBook">Apple MacBook (Air / Pro M1/M2/M3 / Intel)</option>
                <option value="Lenovo ThinkPad">Lenovo ThinkPad / Yoga / IdeaPad</option>
                <option value="Dell Latitude">Dell Latitude / XPS / Inspiron</option>
                <option value="HP EliteBook">HP EliteBook / ProBook / OMEN</option>
                <option value="Gaming Rig">ASUS ROG / Acer Predator / Custom PC</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#d8e2ff] uppercase tracking-wider mb-2">
                2. Select Fault / Symptom
              </label>
              <select
                value={estIssue}
                onChange={(e) => setEstIssue(e.target.value)}
                className="w-full bg-[#0b1c30] border border-white/20 text-white rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
              >
                <option value="Liquid Damage / Motherboard Short">Liquid Damage / Motherboard Short (Dead Logic Board)</option>
                <option value="Cracked Screen / OLED Flicker">Cracked Screen / OLED Flicker / No Backlight</option>
                <option value="Degraded Battery / Swollen Pouch">Degraded Battery / Swollen Pouch / Fast Drain</option>
                <option value="Thermal Throttling / Fan Noise">Thermal Throttling / Overheating / Dust Cleaning</option>
                <option value="Data Recovery / Unreadable Drive">Data Recovery / Unreadable SSD / Formatted Drive</option>
              </select>
            </div>

            <div className="bg-white/10 rounded-xl p-3.5 flex items-center justify-between gap-4">
              <div>
                <div className="text-[10px] text-slate-300 uppercase font-semibold">Estimated Price</div>
                <div className="text-xl font-headline font-bold text-[#ffdbd0]">{estimate.price}</div>
                <div className="text-[11px] text-emerald-400 font-medium">{estimate.time} · {estimate.warranty}</div>
              </div>
              <button
                onClick={() => onOpenBooking(`${estDevice} - ${estIssue}`)}
                className="bg-[#cd4811] hover:bg-[#a73400] text-white px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shadow cursor-pointer"
              >
                Book Diagnosis
              </button>
            </div>
          </div>
        </div>

        {/* Filter Controls & Search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#eff4ff] rounded-xl border border-[#dce9ff]">
            {[
              { id: 'all', label: 'All 10 Services' },
              { id: 'laptop', label: 'Laptop & Chip-Level' },
              { id: 'cctv', label: 'CCTV Surveillance' },
              { id: 'network', label: 'Networking & WiFi' },
              { id: 'amc', label: 'Corporate AMC' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  selectedCategory === tab.id
                    ? 'bg-[#0059bb] text-white shadow-sm'
                    : 'text-[#414754] hover:text-[#0b1c30] hover:bg-white/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[260px]">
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

        {/* All Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((svc: ServiceItem) => (
            <div
              key={svc.id}
              className="bg-white rounded-xl p-6 shadow-sm border border-[#e5eeff] hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center text-[#0059bb]">
                    <span className="material-symbols-outlined text-[24px]">{svc.icon}</span>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-[#c4dcff] text-[#49617f]">
                    {svc.badge}
                  </span>
                </div>

                <h3 className="font-headline font-semibold text-lg text-[#0b1c30] mb-2">{svc.title}</h3>
                <p className="text-xs text-[#414754] leading-relaxed mb-4">{svc.fullDesc}</p>

                {/* Highlights List */}
                <div className="space-y-1.5 mb-5 pb-4 border-b border-[#e5eeff]">
                  {svc.highlights.map((h, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs text-[#0b1c30]">
                      <span className="text-[#0059bb] font-bold">✓</span>
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-baseline justify-between mb-2">
                  <div className="font-headline font-bold text-xl text-[#0059bb]">
                    {svc.priceDisplay}
                  </div>
                  <div className="text-[11px] text-[#717786]">{svc.turnaround}</div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#eff4ff] flex items-center justify-between">
                <span className="text-[11px] text-[#414754] font-medium">{svc.warranty}</span>
                <button
                  onClick={() => onOpenBooking(svc.title)}
                  className="bg-[#cd4811] hover:bg-[#a73400] text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer"
                >
                  Book Service
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
