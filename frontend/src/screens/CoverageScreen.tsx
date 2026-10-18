import React, { useState } from 'react';
import { HUBS_DATA, HubCoverage } from '../data/mockData';
import { SonarGrid } from '../components/ui/sonar-grid';
import { SEO } from '../components/SEO';

interface CoverageScreenProps {
  onOpenBooking: () => void;
}

export const CoverageScreen: React.FC<CoverageScreenProps> = ({ onOpenBooking }) => {
  const [selectedZone, setSelectedZone] = useState<string>('All');
  const [searchPincode, setSearchPincode] = useState('');
  const [checkResult, setCheckResult] = useState<HubCoverage | null>(null);

  const zones = ['All', 'West', 'South', 'East', 'North'];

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
          <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
            BENGALURU RAPID DISPATCH COVERAGE
          </span>
          <h1 className="font-headline font-extrabold text-3xl md:text-4xl text-[#0b1c30] tracking-tight">
            Active Service Areas &amp; Pickup Hubs
          </h1>
          <p className="text-base text-[#414754] mt-2 leading-relaxed">
            Our fleet of mobile service vans and high-precision laboratories cover all major commercial tech corridors, residential layouts, and industrial estates across Bengaluru.
          </p>
        </div>

        {/* Live Dispatch Map & Checker Box with SonarGrid Radar */}
        <SonarGrid
          id="coverage-dispatch-radar"
          color="#adc7ff"
          baseOpacity={0.18}
          ringWidth={110}
          speed={220}
          amplitude={2.2}
          pingEvery={3.2}
          interactive={true}
          className="relative bg-[#213145] text-white rounded-2xl p-6 md:p-8 shadow-xl border border-[#314865] overflow-hidden"
        >
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Checker */}
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 bg-[#dce9ff]/20 text-[#ffdbd0] text-xs font-bold px-3 py-1 rounded-full">
                <span className="material-symbols-outlined text-[16px]">two_wheeler</span>
                <span>Real-Time Technician Route Verification</span>
              </span>
              <h2 className="font-headline font-bold text-2xl text-white">
                Check Pickup Availability in Your Ward
              </h2>
              <p className="text-xs text-[#c1c6d7] leading-relaxed">
                Enter your 6-digit Bengaluru pincode (e.g. 560038, 560040, 560102) to verify estimated arrival time and mobile van assignment.
              </p>

              <form onSubmit={handleQuickCheck} className="flex flex-col sm:flex-row gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Enter Pincode or Locality..."
                  value={searchPincode}
                  onChange={(e) => setSearchPincode(e.target.value)}
                  className="flex-1 bg-white text-[#0b1c30] px-3.5 py-2.5 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
                <button
                  type="submit"
                  className="bg-[#cd4811] hover:bg-[#a73400] text-white px-5 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer"
                >
                  Verify Dispatch ETA
                </button>
              </form>

              {checkResult && (
                <div className="mt-4 p-4 bg-white/10 border border-white/20 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#ffdbd0]">{checkResult.area}</span>
                    <span className="text-emerald-400 font-mono">{checkResult.status}</span>
                  </div>
                  <div className="text-xs text-[#c1c6d7]">
                    Dispatched from: <strong>{checkResult.dispatchHub}</strong>
                  </div>
                  <div className="text-xs text-emerald-300 font-bold">
                    Doorstep Arrival ETA: {checkResult.eta}
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={onOpenBooking}
                      className="bg-[#0059bb] hover:bg-[#004493] text-white px-4 py-1.5 rounded text-xs font-bold cursor-pointer"
                    >
                      Book Free Pickup for This Area →
                    </button>
                  </div>
                </div>
              )}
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
                      <span className="material-symbols-outlined text-[16px]">location_on</span>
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

        {/* Zone Filters */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#414754] uppercase tracking-wider mr-2">
            Filter Zone:
          </span>
          {zones.map((zone) => (
            <button
              key={zone}
              onClick={() => setSelectedZone(zone)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                selectedZone === zone
                  ? 'bg-[#0059bb] text-white shadow-sm'
                  : 'bg-white text-[#414754] border border-[#e5eeff] hover:bg-[#eff4ff]'
              }`}
            >
              {zone === 'All' ? 'All Zones' : `${zone} Bengaluru`}
            </button>
          ))}
        </div>

        {/* Coverage Cards Table / Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredHubs.map((hub) => (
            <div
              key={`${hub.pincode}-${hub.area}`}
              className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-sm hover:shadow-md transition-shadow space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#0059bb] bg-[#eff4ff] px-2 py-0.5 rounded">
                  PIN {hub.pincode}
                </span>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                  {hub.status}
                </span>
              </div>

              <h4 className="font-headline font-bold text-sm text-[#0b1c30]">{hub.area}</h4>

              <div className="text-xs text-[#414754] space-y-1">
                <div>Hub: <strong>{hub.dispatchHub}</strong></div>
                <div>Van Arrival: <strong className="text-[#0059bb]">{hub.eta}</strong></div>
              </div>

              <button
                onClick={onOpenBooking}
                className="w-full mt-2 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0059bb] py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Schedule Pickup in {hub.area}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
