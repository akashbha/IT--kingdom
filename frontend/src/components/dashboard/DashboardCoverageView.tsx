import React, { useState } from 'react';
import {
  MapPin,
  Search,
  Navigation,
  Clock,
  Building2,
  CheckCircle2,
  Truck,
  Shield,
} from 'lucide-react';
import { HUBS_DATA, HubCoverage } from '../../data/mockData';

export const DashboardCoverageView: React.FC = () => {
  const [hubs] = useState<HubCoverage[]>(HUBS_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState('All');

  const filteredHubs = hubs.filter((h) => {
    const matchesZone = zoneFilter === 'All' || h.zone === zoneFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      h.area.toLowerCase().includes(q) ||
      h.pincode.includes(q) ||
      h.dispatchHub.toLowerCase().includes(q) ||
      h.zone.toLowerCase().includes(q);

    return matchesZone && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-blue-50 border border-blue-200 text-[#0059bb] flex items-center justify-center shrink-0">
              <MapPin className="size-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] tracking-tight">
                Bengaluru Hub Coverage &amp; Dispatch Fleet Network
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                14 primary pincode hubs, doorstep technician dispatch routes, and express ETA status.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Active Nodes:</span>
            <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-[#0059bb] font-mono font-bold border border-blue-200">
              {hubs.length} Hubs
            </span>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-slate-100">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by area, pincode (e.g. 560038), or dispatch hub..."
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
            {['All', 'West', 'East', 'South', 'North'].map((zone) => (
              <button
                key={zone}
                type="button"
                onClick={() => setZoneFilter(zone)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  zoneFilter === zone
                    ? 'bg-[#0059bb] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                {zone === 'All' ? 'All Zones' : `${zone} Zone`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hub Coverage Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredHubs.map((hub) => (
          <div
            key={hub.pincode + hub.area}
            className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-extrabold text-[#0059bb] px-2 py-0.5 rounded bg-blue-50 border border-blue-200">
                  PIN {hub.pincode}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-100 text-slate-600 border border-slate-200">
                  {hub.zone} Zone
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0b1c30] group-hover:text-[#0059bb] transition-colors">
                  {hub.area}
                </h3>
                <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                  <Building2 className="size-3 text-slate-400" />
                  <span>{hub.dispatchHub}</span>
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                <Clock className="size-3.5" />
                <span>{hub.eta}</span>
              </div>

              <span
                className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                  hub.status.includes('2-Hr')
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-blue-50 text-[#0059bb] border-blue-200'
                }`}
              >
                {hub.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardCoverageView;
