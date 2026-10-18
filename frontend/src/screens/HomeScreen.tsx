import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BLOG_POSTS, BlogPost, HUBS_DATA } from '../data/mockData';
import { SonarGrid } from '../components/ui/sonar-grid';

interface HomeScreenProps {
  onNavigate: (screen: string, categoryFilter?: string) => void;
  onOpenBooking: (serviceName?: string) => void;
  onReadArticle: (post: BlogPost) => void;
  onOpenTrackToken?: () => void;
  onOpenOwnerPortal?: () => void;
  blogPosts?: BlogPost[];
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onOpenBooking,
  onReadArticle,
  onOpenTrackToken,
  onOpenOwnerPortal,
  blogPosts = BLOG_POSTS,
}) => {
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

    const match = HUBS_DATA.find(
      (h) => h.pincode.includes(query) || h.area.toLowerCase().includes(query)
    );

    if (match) {
      setPincodeResult({
        found: true,
        area: match.area,
        eta: match.eta,
        hub: match.dispatchHub,
        message: `Active Coverage Verified! Nearest dispatch from ${match.dispatchHub}. Doorstep technician ETA: ${match.eta}. Free pickup active.`,
      });
    } else {
      setPincodeResult({
        found: true,
        area: query,
        eta: '30 - 45 Mins',
        hub: 'Central Bengaluru Dispatch Node',
        message: `Serviced via Central Bengaluru Mobile Fleet! Doorstep pickup available across all Bengaluru BBMP wards within 45 mins.`,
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

  return (
    <div className="flex flex-col w-full">
      {/* HERO SECTION WITH SONAR GRID RADAR MATRIX */}
      <SonarGrid
        id="hero-radar-matrix"
        className="relative w-full bg-gradient-to-b from-[#eff4ff] via-[#f8f9ff] to-[#f8f9ff] overflow-hidden"
        color="#0059bb"
        baseOpacity={0.16}
        ringWidth={95}
        speed={230}
        amplitude={1.9}
        pingEvery={2.8}
        interactive={true}
        pingArea={[0.08, 0.1, 0.92, 0.85]}
      >
        {/* Soft radial backdrop wash to ensure optimal text contrast over the canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_65%_55%_at_40%_45%,rgba(248,249,255,0.88)_0%,rgba(248,249,255,0.5)_65%,transparent_100%)]"
        />
        {/* Abstract Tech Matrix Background Accent */}
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#adc7ff]/20 blur-3xl pointer-events-none"></div>
        <div className="absolute top-1/2 -left-20 w-80 h-80 rounded-full bg-[#ffb59d]/25 blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8 pt-6 lg:pt-10 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Text Lockup */}
            <motion.div
              {...enterAnimation(0)}
              className="lg:col-span-7 flex flex-col items-start gap-4"
            >
              {/* Live Service Badge */}
              <div className="inline-flex items-center gap-2 bg-[#d3e4fe] px-3 py-1 rounded-full text-[#0b1c30] shadow-sm">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#a73400] animate-pulse"></span>
                <span className="text-xs font-semibold tracking-wide">
                  ⚡ Bengaluru's Premier IT Repair &amp; Enterprise Hardware Specialist
                </span>
              </div>
              {/* Main Typography Stack */}
              <h1 className="font-headline font-extrabold text-3xl md:text-5xl text-[#0b1c30] tracking-tight leading-[1.15]">
                Laptop Repairs, CCTV &amp; Enterprise Hardware — Handled by Bengaluru’s Trusted IT Partner
              </h1>
              <p className="text-base text-[#414754] max-w-2xl leading-relaxed">
                Expert chip-level laptop repair, CCTV installation, high-speed networking, and genuine IT hardware sales — engineered for homes, fast-growing offices, and enterprises across Bengaluru.
              </p>
              {/* Dual Call-to-Actions */}
              <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <button
                  onClick={() => onOpenBooking()}
                  className="inline-flex items-center justify-center gap-2 bg-[#cd4811] hover:bg-[#a73400] text-white font-semibold text-sm px-6 py-3 rounded-lg shadow-md transition-all duration-200 cursor-pointer active:scale-95"
                >
                  <span className="material-symbols-outlined text-[20px]">build</span>
                  <span>Book a Repair / Free Diagnosis</span>
                </button>
                <button
                  onClick={() => onNavigate('shop')}
                  className="inline-flex items-center justify-center gap-2 bg-[#e5eeff] hover:bg-[#dce9ff] text-[#0b1c30] font-semibold text-sm px-6 py-3 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">inventory_2</span>
                  <span>Explore Hardware Shop</span>
                </button>
              </div>
              {/* Quick Action Link */}
              <div className="pt-1">
                <button
                  onClick={() => onNavigate('corporate-b2b')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0059bb] hover:text-[#004493] transition-colors group cursor-pointer"
                >
                  <span>Request Corporate AMC Consultation</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </button>
              </div>
            </motion.div>

            {/* Visual Bento Card */}
            <motion.div
              {...enterAnimation(0.12)}
              className="lg:col-span-5 relative"
            >
              <div className="bg-white p-4 rounded-xl shadow-xl flex flex-col gap-4 relative z-10 border border-[#e5eeff]">
                {/* Lab/Engineering Showcase Image */}
                <div className="relative w-full h-64 rounded-lg overflow-hidden bg-slate-100">
                  <img
                    className="w-full h-full object-cover"
                    alt="High-precision cleanroom electronics lab in Bengaluru showing a certified hardware technician working on a disassembled Apple MacBook logic board under an optical microscope, glowing diagnostic oscilloscopes, thermal cameras, and micro-soldering irons in cool neon blue and industrial orange lighting."
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCXRkowc8HMAJuHtDVDh9JdsAdGDiHSG9iAAytkxHm3aLB3g3P4fXC6BPU13p_q-XJYPzFHlmBfHmRQb625R3OstPJJD5t0-KOT2htIVoxLTUP-51rxWPVjyQOwH0Ov9GiqF3Vvtx_jOsoz-tr8jdQMRBgbzLhlv83tmYHg3CWM21qfjKtIWfzAbuJFRAh0YRErv2Xw5LSS9mhsVo-V5tCkLfvC-ge_KI1i1F0zQSoEnpi9_MUznk74uA"
                  />
                  <div className="absolute bottom-2 left-2 bg-[#213145]/90 backdrop-blur-sm text-white px-2.5 py-1 rounded text-[11px] font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-[#ffdbd0]">verified</span>
                    <span>ISO 9001:2015 Precision BGA Rework Station</span>
                  </div>
                </div>

                {/* Live Availability Floating Strip */}
                <div className="bg-[#eff4ff] p-3 rounded-lg flex items-center justify-between border border-[#dce9ff]">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[#0059bb] text-[22px]">two_wheeler</span>
                    <div>
                      <div className="text-xs font-bold text-[#0b1c30]">Bengaluru Rapid Pickups</div>
                      <div className="text-[11px] text-[#414754]">Technicians deployed in West &amp; South Zones</div>
                    </div>
                  </div>
                  <span className="bg-[#0059bb]/10 text-[#0059bb] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    Active Now
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Trust Bar Beneath Hero */}
          <motion.div
            {...enterAnimation(0.22)}
            className="mt-10 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {/* Stat Block 1 */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e5eeff] flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[#cd4811] text-[24px]">star</span>
              </div>
              <div>
                <div className="font-headline font-semibold text-lg text-[#0b1c30]">4.9 / 5.0</div>
                <div className="text-xs text-[#414754]">130+ Verified Google Reviews</div>
              </div>
            </div>
            {/* Stat Block 2 */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e5eeff] flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[#0059bb] text-[24px]">timer</span>
              </div>
              <div>
                <div className="font-headline font-semibold text-lg text-[#0b1c30]">Same-Day Turnaround</div>
                <div className="text-xs text-[#414754]">Free Doorstep Pickup &amp; Drop</div>
              </div>
            </div>
            {/* Stat Block 3 */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e5eeff] flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[#0059bb] text-[24px]">verified_user</span>
              </div>
              <div>
                <div className="font-headline font-semibold text-lg text-[#0b1c30]">100% Genuine OEM</div>
                <div className="text-xs text-[#414754]">Up to 1-Year Hardware Warranty</div>
              </div>
            </div>
            {/* Stat Block 4 */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e5eeff] flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[#cd4811] text-[24px]">corporate_fare</span>
              </div>
              <div>
                <div className="font-headline font-semibold text-lg text-[#0b1c30]">500+ Corporate Clients</div>
                <div className="text-xs text-[#414754]">GST-Compliant B2B Procurement</div>
              </div>
            </div>
          </motion.div>
        </div>
      </SonarGrid>

      {/* SECTION 2: SERVICES OVERVIEW */}
      <section className="w-full bg-[#eff4ff] py-10 border-t border-[#e5eeff]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div className="max-w-2xl">
              <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
                CORE SPECIALIZATIONS
              </span>
              <h2 className="font-headline font-bold text-2xl md:text-3xl text-[#0b1c30] tracking-tight">
                Fast, Certified IT Services &amp; Repairs
              </h2>
              <p className="text-base text-[#414754] mt-2">
                Transparent pricing, certified technicians, and zero-data-loss protocol for personal and corporate devices across Bengaluru.
              </p>
            </div>
            <button
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0059bb] hover:text-[#004493] transition-colors shrink-0 cursor-pointer"
            >
              <span>View All 10 Repair &amp; Infrastructure Services</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>

          {/* 3x2 Grid of Service Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#e5eeff] hover:shadow-xl transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center text-[#0059bb] group-hover:bg-[#0059bb] group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[24px]">laptop_chromebook</span>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-[#c4dcff] text-[#49617f]">
                    6-Month Warranty
                  </span>
                </div>
                <h3 className="font-headline font-semibold text-lg text-[#0b1c30] mb-2">Laptop Screen Repair</h3>
                <p className="text-sm text-[#414754] mb-4 leading-relaxed">
                  Cracked OLED/FHD screens, flickering, dead vertical lines, or dim backlight. Original panels installed with color calibration.
                </p>
                <div className="font-headline font-bold text-xl text-[#0059bb] mb-6">From ₹1,850</div>
              </div>
              <div className="flex items-center justify-between pt-3 bg-[#eff4ff] -mx-6 -mb-6 px-6 py-3 rounded-b-xl border-t border-[#e5eeff]">
                <button
                  onClick={() => onOpenBooking('Laptop Screen Repair')}
                  className="text-xs font-bold text-[#cd4811] hover:text-[#a73400] cursor-pointer"
                >
                  Book This Service
                </button>
                <button
                  onClick={() => onNavigate('services')}
                  className="text-xs text-[#414754] hover:text-[#0b1c30] flex items-center gap-0.5 cursor-pointer font-medium"
                >
                  <span>Learn More</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#e5eeff] hover:shadow-xl transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center text-[#0059bb] group-hover:bg-[#0059bb] group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[24px]">battery_charging_full</span>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-[#c4dcff] text-[#49617f]">
                    1-Year Warranty
                  </span>
                </div>
                <h3 className="font-headline font-semibold text-lg text-[#0b1c30] mb-2">Battery &amp; Power Replacement</h3>
                <p className="text-sm text-[#414754] mb-4 leading-relaxed">
                  Swift OEM battery swaps for swollen cells, fast draining, degraded cycle counts, and charging IC power rail diagnosis.
                </p>
                <div className="font-headline font-bold text-xl text-[#0059bb] mb-6">From ₹1,450</div>
              </div>
              <div className="flex items-center justify-between pt-3 bg-[#eff4ff] -mx-6 -mb-6 px-6 py-3 rounded-b-xl border-t border-[#e5eeff]">
                <button
                  onClick={() => onOpenBooking('Battery & Power Replacement')}
                  className="text-xs font-bold text-[#cd4811] hover:text-[#a73400] cursor-pointer"
                >
                  Book This Service
                </button>
                <button
                  onClick={() => onNavigate('services')}
                  className="text-xs text-[#414754] hover:text-[#0b1c30] flex items-center gap-0.5 cursor-pointer font-medium"
                >
                  <span>Learn More</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#e5eeff] hover:shadow-xl transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center text-[#0059bb] group-hover:bg-[#0059bb] group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[24px]">memory</span>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-[#c4dcff] text-[#49617f]">
                    Chip-Level Lab
                  </span>
                </div>
                <h3 className="font-headline font-semibold text-lg text-[#0b1c30] mb-2">Motherboard Chip-Level Repair</h3>
                <p className="text-sm text-[#414754] mb-4 leading-relaxed">
                  Advanced BGA rework for liquid damage, dead logic boards, shorted power rails, and boot-looping MacBooks or gaming PCs.
                </p>
                <div className="font-headline font-bold text-xl text-[#0059bb] mb-6">From ₹2,200</div>
              </div>
              <div className="flex items-center justify-between pt-3 bg-[#eff4ff] -mx-6 -mb-6 px-6 py-3 rounded-b-xl border-t border-[#e5eeff]">
                <button
                  onClick={() => onOpenBooking('Motherboard Chip-Level Repair')}
                  className="text-xs font-bold text-[#cd4811] hover:text-[#a73400] cursor-pointer"
                >
                  Book This Service
                </button>
                <button
                  onClick={() => onNavigate('services')}
                  className="text-xs text-[#414754] hover:text-[#0b1c30] flex items-center gap-0.5 cursor-pointer font-medium"
                >
                  <span>Learn More</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>

            {/* Card 4 */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#e5eeff] hover:shadow-xl transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center text-[#0059bb] group-hover:bg-[#0059bb] group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[24px]">videocam</span>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-[#c4dcff] text-[#49617f]">
                    Turnkey Deploy
                  </span>
                </div>
                <h3 className="font-headline font-semibold text-lg text-[#0b1c30] mb-2">Commercial CCTV &amp; Surveillance</h3>
                <p className="text-sm text-[#414754] mb-4 leading-relaxed">
                  4K IP camera arrays, NVR configuration, AI person-detection alerts, and encrypted remote live-streaming for homes &amp; warehouses.
                </p>
                <div className="font-headline font-bold text-xl text-[#0059bb] mb-6">Site Survey: Free</div>
              </div>
              <div className="flex items-center justify-between pt-3 bg-[#eff4ff] -mx-6 -mb-6 px-6 py-3 rounded-b-xl border-t border-[#e5eeff]">
                <button
                  onClick={() => onOpenBooking('Commercial CCTV & Surveillance')}
                  className="text-xs font-bold text-[#cd4811] hover:text-[#a73400] cursor-pointer"
                >
                  Book This Service
                </button>
                <button
                  onClick={() => onNavigate('services')}
                  className="text-xs text-[#414754] hover:text-[#0b1c30] flex items-center gap-0.5 cursor-pointer font-medium"
                >
                  <span>Learn More</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>

            {/* Card 5 */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#e5eeff] hover:shadow-xl transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center text-[#0059bb] group-hover:bg-[#0059bb] group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[24px]">hub</span>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-[#c4dcff] text-[#49617f]">
                    Enterprise Cat6
                  </span>
                </div>
                <h3 className="font-headline font-semibold text-lg text-[#0b1c30] mb-2">Enterprise Network &amp; Wi-Fi Cabling</h3>
                <p className="text-sm text-[#414754] mb-4 leading-relaxed">
                  Structured fiber/Cat6 trunking, server rack installation, VLAN routing, and Cisco/Ubiquiti enterprise mesh Wi-Fi optimization.
                </p>
                <div className="font-headline font-bold text-xl text-[#0059bb] mb-6">Custom Blueprint</div>
              </div>
              <div className="flex items-center justify-between pt-3 bg-[#eff4ff] -mx-6 -mb-6 px-6 py-3 rounded-b-xl border-t border-[#e5eeff]">
                <button
                  onClick={() => onOpenBooking('Enterprise Network & Wi-Fi Cabling')}
                  className="text-xs font-bold text-[#cd4811] hover:text-[#a73400] cursor-pointer"
                >
                  Book This Service
                </button>
                <button
                  onClick={() => onNavigate('services')}
                  className="text-xs text-[#414754] hover:text-[#0b1c30] flex items-center gap-0.5 cursor-pointer font-medium"
                >
                  <span>Learn More</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>

            {/* Card 6 */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#e5eeff] hover:shadow-xl transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-[#dce9ff] flex items-center justify-center text-[#0059bb] group-hover:bg-[#0059bb] group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[24px]">handshake</span>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-[#c4dcff] text-[#49617f]">
                    2-Hour SLA
                  </span>
                </div>
                <h3 className="font-headline font-semibold text-lg text-[#0b1c30] mb-2">Corporate AMC &amp; On-Site SLA</h3>
                <p className="text-sm text-[#414754] mb-4 leading-relaxed">
                  Annual Maintenance Contracts with dedicated on-site technicians, scheduled preventative audits, and priority hardware loaners.
                </p>
                <div className="font-headline font-bold text-xl text-[#0059bb] mb-6">From ₹499/Seat/Mo</div>
              </div>
              <div className="flex items-center justify-between pt-3 bg-[#eff4ff] -mx-6 -mb-6 px-6 py-3 rounded-b-xl border-t border-[#e5eeff]">
                <button
                  onClick={() => onNavigate('corporate-b2b')}
                  className="text-xs font-bold text-[#cd4811] hover:text-[#a73400] cursor-pointer"
                >
                  Book This Service
                </button>
                <button
                  onClick={() => onNavigate('services')}
                  className="text-xs text-[#414754] hover:text-[#0b1c30] flex items-center gap-0.5 cursor-pointer font-medium"
                >
                  <span>Learn More</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: PRODUCT CATEGORIES (HARDWARE SHOP) */}
      <section className="w-full bg-[#f8f9ff] py-10 border-t border-[#e5eeff]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
            <div>
              <span className="text-[#0059bb] text-[10px] font-bold tracking-widest uppercase block mb-1">
                GENUINE IT HARDWARE
              </span>
              <h2 className="font-headline font-bold text-2xl md:text-3xl text-[#0b1c30] tracking-tight">
                Enterprise &amp; Commercial Hardware Catalog
              </h2>
              <p className="text-base text-[#414754] mt-2 max-w-2xl">
                New and certified refurbished hardware backed by 1-year warranty and official GST tax invoices for seamless input credit.
              </p>
            </div>
            <button
              onClick={() => onNavigate('shop')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0059bb] hover:text-[#004493] transition-colors shrink-0 cursor-pointer"
            >
              <span>Visit Complete IT Kingdom Hardware Store</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>

          {/* Trust Ribbon */}
          <div className="w-full bg-[#dce9ff] text-[#001c37] p-4 rounded-lg mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm border border-[#c4dcff]">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#0059bb] text-[24px]">receipt_long</span>
              <span className="text-sm font-bold">100% GST Invoicing Available</span>
            </div>
            <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7]"></span>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#a73400] text-[24px]">local_offer</span>
              <span className="text-sm font-bold">Bulk Corporate Volume Discounts</span>
            </div>
            <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7]"></span>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#0059bb] text-[24px]">verified</span>
              <span className="text-sm font-bold">Up to 1-Year Comprehensive Warranty</span>
            </div>
          </div>

          {/* 10 Product Categories Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              {
                title: 'Commercial Laptops',
                desc: 'ThinkPad, Latitude, EliteBook, MacBook Pro',
                icon: 'computer',
              },
              {
                title: 'Thermal & Laser Printers',
                desc: 'HP, Canon, Epson, Brother Workgroup Units',
                icon: 'print',
              },
              {
                title: 'HD CCTV Cameras',
                desc: 'Hikvision, CP PLUS, Dahua 4K IP Systems',
                icon: 'videocam',
              },
              {
                title: 'Network Devices',
                desc: 'Cisco, Ubiquiti Routers, Managed Switches',
                icon: 'router',
              },
              {
                title: 'Desktop Workstations',
                desc: 'Custom CAD/Rendering Towers & Thin Clients',
                icon: 'desktop_windows',
              },
              {
                title: 'Professional Monitors',
                desc: '24"-32" IPS, 4K Ergonomic & Dual Setup Screens',
                icon: 'display_settings',
              },
              {
                title: 'Storage & SSD Drives',
                desc: 'NVMe M.2 SSDs, Surveillance HDDs & NAS',
                icon: 'hard_drive',
              },
              {
                title: 'Laptop Accessories',
                desc: 'GaN Chargers, Docks, Keyboards & Adapters',
                icon: 'keyboard',
              },
              {
                title: 'Structured Cabling',
                desc: 'Cat6 Spools, HDMI 2.1, DisplayPort, Patch Panels',
                icon: 'cable',
              },
              {
                title: 'Licensed Software & OS',
                desc: 'Windows Pro, MS 365, Enterprise Antivirus',
                icon: 'security',
              },
            ].map((cat) => (
              <button
                key={cat.title}
                onClick={() => onNavigate('shop', cat.title)}
                className="bg-white p-4 rounded-lg shadow-sm border border-[#e5eeff] hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col items-center text-center group cursor-pointer"
              >
                <div className="w-14 h-14 rounded-full bg-[#dce9ff] flex items-center justify-center text-[#0059bb] group-hover:bg-[#0059bb] group-hover:text-white transition-colors mb-2">
                  <span className="material-symbols-outlined text-[28px]">{cat.icon}</span>
                </div>
                <h4 className="font-headline font-semibold text-sm text-[#0b1c30] mb-1 leading-snug">
                  {cat.title}
                </h4>
                <p className="text-xs text-[#414754] leading-normal">{cat.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: WHY IT KINGDOM (TRUST PILLARS) */}
      <section className="w-full bg-white py-10 border-t border-[#e5eeff]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
              THE IT KINGDOM ADVANTAGE
            </span>
            <h2 className="font-headline font-bold text-2xl md:text-3xl text-[#0b1c30] tracking-tight">
              Engineered for Reliability. Backed by Warranty.
            </h2>
            <p className="text-base text-[#414754] mt-2">
              From micro-soldering precision to robust corporate SLAs, we operate as an extension of your own engineering team.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Pillar 1 */}
            <div className="bg-[#f8f9ff] p-6 rounded-xl border border-[#e5eeff] shadow-sm flex flex-col items-start gap-3 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#dce9ff] text-[#0059bb] flex items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">workspace_premium</span>
              </div>
              <h3 className="font-headline font-semibold text-base text-[#0b1c30]">
                Genuine Parts &amp; 1-Year Warranty
              </h3>
              <p className="text-sm text-[#414754] leading-relaxed">
                Sourced directly from verified OEM distributors. Complete coverage on hardware failures with zero repair copays.
              </p>
            </div>
            {/* Pillar 2 */}
            <div className="bg-[#f8f9ff] p-6 rounded-xl border border-[#e5eeff] shadow-sm flex flex-col items-start gap-3 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#dce9ff] text-[#a73400] flex items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">local_shipping</span>
              </div>
              <h3 className="font-headline font-semibold text-base text-[#0b1c30]">
                Doorstep Pickup &amp; Rapid Drop
              </h3>
              <p className="text-sm text-[#414754] leading-relaxed">
                Free doorstep device collection across West and South Bengaluru. Fully insured transit with live digital receipt tracking.
              </p>
            </div>
            {/* Pillar 3 */}
            <div className="bg-[#f8f9ff] p-6 rounded-xl border border-[#e5eeff] shadow-sm flex flex-col items-start gap-3 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#dce9ff] text-[#0059bb] flex items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">precision_manufacturing</span>
              </div>
              <h3 className="font-headline font-semibold text-base text-[#0b1c30]">
                BGA &amp; Chip-Level Techs
              </h3>
              <p className="text-sm text-[#414754] leading-relaxed">
                12+ years of hardware engineering mastery. We fix damaged logic boards that authorized centers label as irreparable.
              </p>
            </div>
            {/* Pillar 4 */}
            <div className="bg-[#f8f9ff] p-6 rounded-xl border border-[#e5eeff] shadow-sm flex flex-col items-start gap-3 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#dce9ff] text-[#a73400] flex items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">lock</span>
              </div>
              <h3 className="font-headline font-semibold text-base text-[#0b1c30]">
                Zero Data Compromise
              </h3>
              <p className="text-sm text-[#414754] leading-relaxed">
                Strict Non-Disclosure protocols. Storage drives remain air-gapped or untouched during screen, power, and board repairs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: GOOGLE REVIEWS & SOCIAL PROOF */}
      <section className="w-full bg-[#eff4ff] py-10 border-t border-[#e5eeff]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8 gap-6">
            <div>
              <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
                CUSTOMER TRUST
              </span>
              <h2 className="font-headline font-bold text-2xl md:text-3xl text-[#0b1c30] tracking-tight">
                Verified Feedback From Bengaluru Tech Leaders
              </h2>
            </div>
            {/* Google Score Block */}
            <div className="bg-white px-6 py-2.5 rounded-xl shadow-sm border border-[#e5eeff] flex items-center gap-4 shrink-0">
              <div className="text-3xl font-headline text-[#0b1c30] font-extrabold leading-none">4.9</div>
              <div className="flex flex-col">
                <div className="flex text-[#a73400]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <span className="text-xs text-[#414754]">Based on 130+ Google Reviews</span>
              </div>
            </div>
          </div>

          {/* 3 Detailed Reviews */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Review 1 */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#e5eeff] flex flex-col justify-between">
              <div>
                <div className="flex text-[#a73400] mb-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="text-sm text-[#0b1c30] italic mb-4 leading-relaxed">
                  “IT Kingdom resolved our 18 Dell Latitude screen and keyboard replacements within 36 hours. Best AMC partner in Chandra Layout. Flawless GST billing process and fast turnaround.”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-[#e5eeff]">
                <div className="w-10 h-10 rounded-full bg-[#d8e2ff] flex items-center justify-center font-bold text-[#001a41]">
                  RK
                </div>
                <div>
                  <div className="text-xs font-bold text-[#0b1c30]">Rajesh K.</div>
                  <div className="text-[11px] text-[#414754]">Senior IT Lead, FinTech Solutions</div>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#e5eeff] flex flex-col justify-between">
              <div>
                <div className="flex text-[#a73400] mb-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="text-sm text-[#0b1c30] italic mb-4 leading-relaxed">
                  “Spilled coffee on my MacBook Pro. Certified Apple repair center said motherboard replacement would cost ₹45k. IT Kingdom fixed the logic board within 24 hours for ₹8,500 with warranty! Saved my design project.”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-[#e5eeff]">
                <div className="w-10 h-10 rounded-full bg-[#d2e4ff] flex items-center justify-center font-bold text-[#001c37]">
                  PS
                </div>
                <div>
                  <div className="text-xs font-bold text-[#0b1c30]">Priya Sundaram</div>
                  <div className="text-[11px] text-[#414754]">Freelance UI Architect, Indiranagar</div>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#e5eeff] flex flex-col justify-between">
              <div>
                <div className="flex text-[#a73400] mb-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="text-sm text-[#0b1c30] italic mb-4 leading-relaxed">
                  “Full CCTV surveillance and networking done for our 6,000 sq ft warehouse in Kumbalgodu. Flawless execution, zero cable clutter, and real-time remote mobile monitoring setup.”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-[#e5eeff]">
                <div className="w-10 h-10 rounded-full bg-[#adc7ff] flex items-center justify-center font-bold text-[#001a41]">
                  AG
                </div>
                <div>
                  <div className="text-xs font-bold text-[#0b1c30]">Anil Gowda</div>
                  <div className="text-[11px] text-[#414754]">Operations Manager, Kumbalgodu Hub</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: SERVICE COVERAGE AREAS (BENGALURU HUBS) */}
      <section className="w-full bg-[#f8f9ff] py-10 border-t border-[#e5eeff]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="bg-[#213145] text-[#eaf1ff] rounded-2xl p-6 lg:p-10 shadow-xl border border-[#314865]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="inline-flex items-center gap-1.5 bg-[#dce9ff]/20 text-[#ffdbd0] text-[10px] font-bold px-3 py-1 rounded-full">
                  <span className="material-symbols-outlined text-[14px]">local_shipping</span>
                  <span>Same-Day Doorstep Technician Dispatch</span>
                </span>
                <h2 className="font-headline font-bold text-2xl md:text-3xl tracking-tight text-white">
                  Active Coverage Hubs in Bengaluru
                </h2>
                <p className="text-sm text-[#c1c6d7] leading-relaxed">
                  We operate dedicated mobile service vans covering major tech corridors and residential hubs across Bengaluru for prompt diagnosis and device pickup.
                </p>

                {/* Localities Badges Grid */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  {[
                    'Chandra Layout (HQ)',
                    'Kengeri Satellite Town',
                    'Nagarbhavi',
                    'Rajarajeshwari Nagar (RR)',
                    'Ullal Main Road',
                    'Gnanabharathi Layout',
                    'Kumbalgodu Industrial',
                    'Vijayanagar',
                  ].map((hub) => (
                    <div
                      key={hub}
                      className="flex items-center gap-2 bg-[#dce9ff]/10 p-2.5 rounded-lg text-xs font-medium text-white hover:bg-[#dce9ff]/20 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[#ffdbd0] text-[18px]">location_on</span>
                      <span>{hub}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Service Check Widget & Map Box */}
              <div className="lg:col-span-6 flex flex-col gap-4">
                {/* Map Anchor Container */}
                <div
                  className="w-full h-48 rounded-xl bg-cover bg-center overflow-hidden shadow-inner relative"
                  style={{
                    backgroundImage:
                      "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCWt2QqZCxI1yLbnsAa8w57LJxg_Ezs5lbqE41GDuHp1_bORERjhakVL49rVx5B_GSM8PmeG6Ey2UpXgfVSrJ0Npn1EZbNBh5CYDNqQz-O6Lp2jDPsCJKtkhUWg9zB8ltRaXBbPsCIZ6siol0X8cHJPlRm5NvjyoVDF7HslzFtYJBACzTxcEVUHN3-wazlcNe-ywiCLotIGL1fDMyc3xAcoSbBMC3bJyWmJsiVOUcspcVH2I_guz62oKQ')",
                  }}
                >
                  <div className="absolute inset-0 bg-[#213145]/40 flex items-center justify-center">
                    <div className="bg-white text-[#0b1c30] px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#a73400] text-[20px]">near_me</span>
                      <span className="text-xs font-bold">Central Bengaluru Dispatch Node</span>
                    </div>
                  </div>
                </div>

                {/* Instant Pincode Form */}
                <div className="bg-white text-[#0b1c30] p-4 rounded-xl shadow-lg border border-slate-100">
                  <h3 className="font-headline font-semibold text-base text-[#0b1c30] mb-1">
                    Check Pickup Availability
                  </h3>
                  <p className="text-xs text-[#414754] mb-3">
                    Enter your Bengaluru pincode or area name for real-time slot verification.
                  </p>
                  <form onSubmit={handleCheckPincode} className="flex flex-col sm:flex-row gap-2">
                    <input
                      className="flex-1 bg-[#eff4ff] px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0059bb] text-[#0b1c30] placeholder:text-[#414754]/60"
                      placeholder="e.g. 560040 or Chandra Layout"
                      type="text"
                      value={pincodeQuery}
                      onChange={(e) => setPincodeQuery(e.target.value)}
                    />
                    <button
                      className="bg-[#0059bb] hover:bg-[#004493] text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      type="submit"
                    >
                      Check Technician Availability
                    </button>
                  </form>

                  {/* Dynamic Response Feedback */}
                  {pincodeResult && (
                    <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-[18px] text-emerald-600 shrink-0">
                          check_circle
                        </span>
                        <div>
                          <div className="font-bold">{pincodeResult.message}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => onOpenBooking()}
                        className="text-[11px] font-bold text-[#cd4811] underline shrink-0 whitespace-nowrap cursor-pointer"
                      >
                        Book Slot Now
                      </button>
                    </div>
                  )}

                  {/* Quick Token Tracking & Owner Shortcuts */}
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-[#414754]">
                    {onOpenTrackToken && (
                      <button
                        type="button"
                        onClick={onOpenTrackToken}
                        className="text-[#0059bb] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]">manage_search</span>
                        <span>Track an Existing Token #</span>
                      </button>
                    )}
                    {onOpenOwnerPortal && (
                      <button
                        type="button"
                        onClick={onOpenOwnerPortal}
                        className="text-[#cd4811] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]">admin_panel_settings</span>
                        <span>Owner Desk</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: IT KNOWLEDGE & BLOG TEASER */}
      <section className="w-full bg-[#eff4ff] py-10 border-t border-[#e5eeff]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
                HARDWARE INSIGHTS
              </span>
              <h2 className="font-headline font-bold text-2xl md:text-3xl text-[#0b1c30] tracking-tight">
                Technical Troubleshooting &amp; Guides
              </h2>
              <p className="text-base text-[#414754] mt-2 max-w-2xl">
                Practical diagnostic advice and enterprise maintenance tutorials prepared by senior hardware engineers.
              </p>
            </div>
            <button
              onClick={() => onNavigate('blog')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0059bb] hover:text-[#004493] transition-colors shrink-0 cursor-pointer"
            >
              <span>Read All Technical Articles</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogPosts.slice(0, 3).map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-xl overflow-hidden shadow-sm border border-[#e5eeff] hover:shadow-lg transition-shadow flex flex-col justify-between group"
              >
                <div>
                  <div className="w-full h-48 bg-slate-100 overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      alt={post.title}
                      src={post.image}
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-[#414754] text-[10px] font-bold mb-2">
                      <span className="bg-[#dce9ff] px-2 py-0.5 rounded text-[#49617f]">
                        {post.category}
                      </span>
                      <span>•</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3
                      onClick={() => onReadArticle(post)}
                      className="font-headline font-semibold text-base text-[#0b1c30] hover:text-[#0059bb] transition-colors cursor-pointer mb-2 leading-snug"
                    >
                      {post.title}
                    </h3>
                    <p className="text-xs text-[#414754] line-clamp-2 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-5 pt-0 flex items-center justify-between text-xs text-[#414754] border-t border-[#eff4ff] mt-4 pt-3">
                  <span>By {post.author}</span>
                  <button
                    onClick={() => onReadArticle(post)}
                    className="text-[#0059bb] font-bold hover:underline cursor-pointer"
                  >
                    Read Guide →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FLOATING WHATSAPP & DIRECT CALL WIDGET */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        <a
          className="group flex items-center gap-3 bg-[#25D366] text-white px-4 py-3 rounded-full shadow-2xl hover:scale-105 transition-all duration-200 cursor-pointer"
          href="https://wa.me/919535244594?text=Hi%20IT%20Kingdom,%20I%20need%20assistance%20with%20laptop%20repair/hardware%20quote"
          rel="noopener noreferrer"
          target="_blank"
        >
          <div className="flex flex-col text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/90">Instant Quote</span>
            <span className="text-xs font-extrabold hidden sm:inline-block">Chat with Senior Technician</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px] text-white">chat</span>
          </div>
        </a>
      </div>
    </div>
  );
};
