import React, { useState } from 'react';
import { HUBS_DATA, HubCoverage } from '../data/mockData';
import { SonarGrid } from '../components/ui/sonar-grid';
import { SEO } from '../components/SEO';
import { SegmentedTabs } from '../components/ui/tabs';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Search, MapPin, Bike, Navigation, ArrowRight, ShieldCheck } from 'lucide-react';
import { TextEffect } from '../components/ui/text-effect';
import { AnimatedGroup } from '../components/ui/animated-group';
import { Spotlight } from '../components/ui/spotlight';
import { motion, AnimatePresence } from 'motion/react';
import { ContactCTASection } from '../components/common/ContactCTASection';

interface CoverageScreenProps {
  onOpenBooking: () => void;
}

export const CoverageScreen: React.FC<CoverageScreenProps> = ({ onOpenBooking }) => {
  const [selectedZone, setSelectedZone] = useState<string>('All');
  const [searchPincode, setSearchPincode] = useState('');
  const [checkResult, setCheckResult] = useState<HubCoverage | null>(null);

  const zones = [
    { id: 'All', label: 'All Zones' },
    { id: 'West', label: 'West Bengaluru' },
    { id: 'South', label: 'South Bengaluru' },
    { id: 'East', label: 'East Bengaluru' },
    { id: 'North', label: 'North Bengaluru' },
  ];

  const filteredHubs = HUBS_DATA.filter((h) => {
    const matchesZone = selectedZone === 'All' || h.zone === selectedZone;
    const matchesSearch =
      h.pincode.includes(searchPincode) ||
      h.area.toLowerCase().includes(searchPincode.toLowerCase()) ||
      h.dispatchHub.toLowerCase().includes(searchPincode.toLowerCase());
    return matchesZone && matchesSearch;
  });

  const handleQuickCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchPincode.trim().toLowerCase();
    if (!query) return;

    const found = HUBS_DATA.find(
      (h) => h.pincode === query || h.area.toLowerCase().includes(query)
    );

    if (found) {
      setCheckResult(found);
    } else {
      // Fallback
      setCheckResult({
        pincode: query,
        area: `${query} (Bengaluru Urban)`,
        zone: 'Central',
        dispatchHub: 'Central Bengaluru Rapid Van Fleet',
        eta: '30 - 45 Mins',
        status: 'Same-Day Dispatch',
      });
    }
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Active Bengaluru Service Areas & Pickup Hubs | IT Kingdom"
        description="Check doorstep technician dispatch availability and turnaround ETAs across all Bengaluru tech corridors and residential hubs."
        canonicalPath="/service-areas"
      />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-3xl">
          <Badge variant="orange" size="sm" className="mb-2">
            BENGALURU RAPID DISPATCH COVERAGE
          </Badge>
          <TextEffect
            as="h1"
            preset="blur"
            per="word"
            className="font-headline font-extrabold text-3xl md:text-4xl text-[#0b1c30] tracking-tight"
          >
            Active Service Areas &amp; Pickup Hubs
          </TextEffect>
          <p className="text-base text-[#414754] mt-2 leading-relaxed">
            Our fleet of mobile service vans and high-precision laboratories cover all major commercial tech corridors, residential layouts, and industrial estates across Bengaluru.
          </p>
        </div>

        {/* Live Dispatch Map & Checker Box with SonarGrid Radar */}
        <SonarGrid
          id="coverage-dispatch-radar"
          color="#adc7ff"
          baseOpacity={0.14}
          ringWidth={105}
          speed={180}
          amplitude={1.3}
          pingEvery={3.4}
          interactive={true}
          className="relative bg-[#213145] text-white rounded-2xl p-6 md:p-8 shadow-xl border border-[#314865] overflow-hidden"
        >
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Checker */}
            <div className="lg:col-span-6 space-y-4">
              <Badge variant="navy" size="sm" hasPing pingColor="bg-emerald-400">
                <Bike className="size-3.5" />
                <span>Real-Time Technician Route Verification</span>
              </Badge>
              <h2 className="font-headline font-bold text-2xl text-white">
                Check Pickup Availability in Your Ward
              </h2>
              <p className="text-xs text-[#c1c6d7] leading-relaxed">
                Enter your 6-digit Bengaluru pincode (e.g. 560038, 560040, 560102) to verify estimated arrival time and mobile van assignment.
              </p>

              <form onSubmit={handleQuickCheck} className="flex flex-col sm:flex-row gap-2 pt-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#717786]" />
                  <input
                    type="text"
                    placeholder="Enter Pincode or Locality..."
                    value={searchPincode}
                    onChange={(e) => setSearchPincode(e.target.value)}
                    className="w-full bg-white text-[#0b1c30] pl-9 pr-3.5 py-2.5 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
                <Button
                  type="submit"
                  variant="orange"
                  size="default"
                  className="whitespace-nowrap"
                >
                  Verify Dispatch ETA
                </Button>
              </form>

              <AnimatePresence mode="wait">
                {checkResult && (
                  <motion.div
                    key={checkResult.pincode}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.98 }}
                    transition={{ duration: 0.25 }}
                    className="mt-4 p-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#ffdbd0] flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-[#cd4811]" />
                        {checkResult.area}
                      </span>
                      <Badge variant="success" size="sm">
                        {checkResult.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-[#c1c6d7]">
                      Dispatched from: <strong className="text-white">{checkResult.dispatchHub}</strong>
                    </div>
                    <div className="text-xs text-emerald-300 font-bold flex items-center gap-1">
                      <Navigation className="size-3.5" />
                      Doorstep Arrival ETA: {checkResult.eta}
                    </div>
                    <div className="pt-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={onOpenBooking}
                        showArrow
                      >
                        Book Free Pickup for This Area
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Map Visual */}
            <div className="lg:col-span-6">
              <div
                className="w-full h-64 rounded-xl bg-cover bg-center overflow-hidden shadow-inner relative border border-white/20"
                style={{
                  backgroundImage:
                    "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCWt2QqZCxI1yLbnsAa8w57LJxg_Ezs5lbqE41GDuHp1_bORERjhakVL49rVx5B_GSM8PmeG6Ey2UpXgfVSrJ0Npn1EZbNBh5CYDNqQz-O6Lp2jDPsCJKtkhUWg9zB8ltRaXBbPsCIZ6siol0X8cHJPlRm5NvjyoVDF7HslzFtYJBACzTxcEVUHN3-wazlcNe-ywiCLotIGL1fDMyc3xAcoSbBMC3bJyWmJsiVOUcspcVH2I_guz62oKQ')",
                }}
              >
                <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-4">
                  <div className="bg-white/95 backdrop-blur text-[#0b1c30] p-3 rounded-lg shadow-lg">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0059bb]">
                      <MapPin className="size-4 shrink-0 text-[#0059bb]" />
                      <span>Primary Super Hub: Chandra Layout HQ</span>
                    </div>
                    <div className="text-[11px] text-[#414754] mt-0.5">
                      Secondary Super Hub: 100 Feet Rd, Indiranagar · HSR Layout Rapid Cell
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SonarGrid>

        {/* Zone Filters with Origin UI SegmentedTabs */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="text-xs font-bold text-[#414754] uppercase tracking-wider shrink-0">
            Filter Zone:
          </span>
          <SegmentedTabs
            tabs={zones}
            activeTab={selectedZone}
            onChange={(zoneId) => setSelectedZone(zoneId)}
          />
        </div>

        {/* Coverage Cards Grid */}
        <AnimatedGroup preset="blur-slide" stagger={0.03} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredHubs.map((hub) => (
            <Spotlight
              key={`${hub.pincode}-${hub.area}`}
              fill="#0059bb"
              size={200}
              className="bg-white rounded-xl p-5 border border-[#e5eeff] shadow-xs hover:shadow-md hover:border-[#0059bb]/30 transition-all relative overflow-hidden group h-full"
            >
              <div className="relative z-10 space-y-3 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="surface" size="sm" className="font-mono">
                      PIN {hub.pincode}
                    </Badge>
                    <Badge variant="success" size="sm">
                      {hub.status}
                    </Badge>
                  </div>

                  <h4 className="font-headline font-bold text-base text-[#0b1c30] group-hover:text-[#0059bb] transition-colors">
                    {hub.area}
                  </h4>

                  <div className="text-xs text-[#414754] space-y-1 mt-2">
                    <div>Hub: <strong>{hub.dispatchHub}</strong></div>
                    <div>Van Arrival: <strong className="text-[#0059bb]">{hub.eta}</strong></div>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onOpenBooking}
                  className="w-full mt-2"
                  showArrow
                >
                  Schedule Pickup in {hub.area}
                </Button>
              </div>
            </Spotlight>
          ))}
        </AnimatedGroup>

        {/* Pre-footer Call to Action */}
        <ContactCTASection
          onOpenBooking={onOpenBooking}
          onNavigate={(screen) => window.location.assign(`/${screen}`)}
        />
      </div>
    </div>
  );
};
