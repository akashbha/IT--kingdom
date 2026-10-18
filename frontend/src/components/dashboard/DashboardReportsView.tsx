import React from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Calendar,
  AlertTriangle,
  Info,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  Cpu,
} from 'lucide-react';
import { AdminBooking, AdminJob, AdminContentProduct } from '../../services/sheetService';

interface DashboardReportsViewProps {
  bookings: AdminBooking[];
  jobs: AdminJob[];
  products: AdminContentProduct[];
}

export const DashboardReportsView: React.FC<DashboardReportsViewProps> = ({
  bookings,
  jobs,
  products,
}) => {
  // Real volume statistics
  const totalBookings = bookings.length;
  const newBookings = bookings.filter((b) => (b.status || '').toLowerCase() === 'new').length;
  const confirmedBookings = bookings.filter((b) => (b.status || '').toLowerCase() === 'confirmed').length;
  const doneBookings = bookings.filter((b) =>
    ['done', 'completed'].includes((b.status || '').toLowerCase())
  ).length;

  const doorstepCount = bookings.filter((b) => (b.type || '').toLowerCase() === 'doorstep').length;
  const walkinCount = bookings.filter((b) => (b.type || '').toLowerCase() === 'centre').length;

  // Job stages
  const receivedJobs = jobs.filter((j) => (j.status || '').toLowerCase().includes('received')).length;
  const diagnosedJobs = jobs.filter((j) => (j.status || '').toLowerCase().includes('diagnos')).length;
  const repairJobs = jobs.filter((j) => (j.status || '').toLowerCase().includes('repair')).length;
  const handoverJobs = jobs.filter((j) => (j.status || '').toLowerCase().includes('handover')).length;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-5 shadow-lg space-y-2">
        <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
          <BarChart3 className="size-5 text-[#60a5fa]" />
          <span>Operational Reports &amp; Volume Telemetry</span>
        </h2>
        <p className="text-xs text-slate-400">
          Aggregated diagnostic intake metrics, service mode split, and chip-level bench pipeline status.
        </p>
      </div>

      {/* Unconnected Financial Notice */}
      <div className="p-4 rounded-2xl bg-[#0f213b]/80 border border-[#233f6d] flex items-start gap-3 text-xs">
        <Info className="size-5 text-[#60a5fa] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-white">Financial &amp; Revenue Analytics: Currently Unconnected</div>
          <p className="text-slate-300 leading-relaxed">
            The existing backend provides operational booking and hardware inventory data, but has not connected
            payment gateway / GST accounting ledgers. To maintain strict data integrity, no fabricated financial figures,
            sales revenue, or mock balance sheets are displayed.
          </p>
        </div>
      </div>

      {/* Telemetry Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card 1: Booking Status Pipeline */}
        <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="size-4 text-[#60a5fa]" />
              <span>Repair Booking Status Distribution</span>
            </h3>
            <span className="font-mono text-xs text-slate-400">{totalBookings} Total</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>New / Unassigned</span>
                <span className="font-mono font-bold text-emerald-400">
                  {newBookings} ({totalBookings > 0 ? Math.round((newBookings / totalBookings) * 100) : 0}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#12223a] overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${totalBookings > 0 ? (newBookings / totalBookings) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Confirmed &amp; Dispatched</span>
                <span className="font-mono font-bold text-blue-400">
                  {confirmedBookings} ({totalBookings > 0 ? Math.round((confirmedBookings / totalBookings) * 100) : 0}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#12223a] overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${totalBookings > 0 ? (confirmedBookings / totalBookings) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Completed / Invoiced</span>
                <span className="font-mono font-bold text-purple-400">
                  {doneBookings} ({totalBookings > 0 ? Math.round((doneBookings / totalBookings) * 100) : 0}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#12223a] overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full transition-all duration-500"
                  style={{ width: `${totalBookings > 0 ? (doneBookings / totalBookings) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Bench Diagnostic Tracking Stages */}
        <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Cpu className="size-4 text-amber-400" />
              <span>In-Lab Chip-Level Pipeline</span>
            </h3>
            <span className="font-mono text-xs text-slate-400">{jobs.length} Tokens</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Stage 1: Received in Lab</span>
                <span className="font-mono font-bold text-slate-300">{receivedJobs}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#12223a] overflow-hidden">
                <div
                  className="h-full bg-slate-500 rounded-full"
                  style={{ width: `${jobs.length > 0 ? (receivedJobs / jobs.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Stage 2: BGA Analysis &amp; Micro-soldering</span>
                <span className="font-mono font-bold text-amber-400">{diagnosedJobs + repairJobs}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#12223a] overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${jobs.length > 0 ? ((diagnosedJobs + repairJobs) / jobs.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Stage 3: QC &amp; Ready for Handover</span>
                <span className="font-mono font-bold text-emerald-400">{handoverJobs}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#12223a] overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${jobs.length > 0 ? (handoverJobs / jobs.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Service Mode Split */}
        <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-5 shadow-md space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="size-4 text-[#cd4811]" />
            <span>Service Mode Preference</span>
          </h3>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-4 rounded-xl bg-[#0e203a] border border-[#1d3558]">
              <span className="text-2xl font-extrabold text-white font-mono">{doorstepCount}</span>
              <div className="text-xs font-semibold text-slate-300 mt-1">🚗 Doorstep Pickup</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Bengaluru Van Fleet</div>
            </div>

            <div className="p-4 rounded-xl bg-[#0e203a] border border-[#1d3558]">
              <span className="text-2xl font-extrabold text-white font-mono">{walkinCount}</span>
              <div className="text-xs font-semibold text-slate-300 mt-1">🏢 Walk-in Lab</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Direct Cleanroom Drop</div>
            </div>
          </div>
        </div>

        {/* Card 4: Hardware Inventory Volume */}
        <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-5 shadow-md space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="size-4 text-emerald-400" />
            <span>Hardware Catalog Volume</span>
          </h3>

          <div className="p-4 rounded-xl bg-[#0e203a] border border-[#1d3558] flex items-center justify-between">
            <div>
              <div className="text-2xl font-extrabold text-white font-mono">{products.length}</div>
              <div className="text-xs font-semibold text-slate-300 mt-0.5">Active SKU Inventory</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Refurbished &amp; Enterprise Spares</div>
            </div>
            <div className="size-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold">
              QC PASS
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardReportsView;
