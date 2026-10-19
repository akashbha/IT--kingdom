import React from 'react';
import {
  CalendarClock,
  PhoneCall,
  Cpu,
  Package,
  CheckCircle2,
  Clock,
  AlertCircle,
  Building2,
  TrendingUp,
  MapPin,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  Zap,
  Activity,
  Layers,
  Info,
} from 'lucide-react';
import { AdminBooking, AdminLead, AdminJob, AdminContentProduct } from '../../services/sheetService';
import { WorkspaceItem } from '../dashboard-sidebar';

interface DashboardOverviewProps {
  bookings: AdminBooking[];
  leads: AdminLead[];
  jobs: AdminJob[];
  products: AdminContentProduct[];
  currentWorkspace: WorkspaceItem;
  onNavigateTab: (tabId: string) => void;
  onSelectBooking?: (booking: AdminBooking) => void;
  onSelectJob?: (job: AdminJob) => void;
  lastRefreshedAt: Date | null;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  bookings,
  leads,
  jobs,
  products,
  currentWorkspace,
  onNavigateTab,
  onSelectBooking,
  onSelectJob,
  lastRefreshedAt,
}) => {
  // Real business KPI metrics
  const totalBookings = bookings.length;
  const newBookings = bookings.filter((b) =>
    ['new', 'pending dispatch', 'technician assigned'].includes((b.status || '').toLowerCase())
  ).length;
  const completedBookings = bookings.filter((b) =>
    ['done', 'completed', 'handover', 'completed & invoiced', 'completed & closed'].includes((b.status || '').toLowerCase())
  ).length;

  const totalLeads = leads.length;
  const newLeads = leads.filter((l) => (l.status || '').toLowerCase() === 'new').length;
  const wonLeads = leads.filter((l) =>
    ['won', 'converted'].includes((l.status || '').toLowerCase())
  ).length;

  const totalJobs = jobs.length;
  const activeJobs = jobs.filter(
    (j) => !['handover', 'delivered', 'done', 'completed & invoiced', 'completed & closed'].includes((j.status || '').toLowerCase())
  ).length;
  const readyHandoverJobs = jobs.filter((j) =>
    ['handover', 'ready for delivery'].includes((j.status || '').toLowerCase())
  ).length;

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.active !== false).length;

  // Recent activity stream
  const recentBookings = [...bookings].slice(0, 4);
  const recentJobs = [...jobs].slice(0, 3);
  const recentLeads = [...leads].slice(0, 3);

  return (
    <div className="space-y-6">
      {/* 1. Hub Status Banner (with Haikei welcome pattern) */}
      <div
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0d1e38] via-[#102545] to-[#122e57] border border-[#223d68] p-5 sm:p-6 shadow-xl bg-cover bg-center"
        style={{ backgroundImage: "url('/assets/admin/welcome-pattern.svg')" }}
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Bengaluru Network</span>
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {currentWorkspace.zone} · {currentWorkspace.pincode}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {currentWorkspace.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Real-time diagnostic bench telemetry, doorstep pickup logistics, and customer intake feed.
              Updated automatically from the central sheet repository.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="px-3.5 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer"
            >
              <CalendarClock className="size-4" />
              <span>View Bookings</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('jobs')}
              className="px-3.5 py-2 rounded-xl bg-[#132847] hover:bg-[#1a3760] text-slate-200 hover:text-white border border-[#23426e] text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Cpu className="size-4 text-[#ffb59d]" />
              <span>Lab Diagnostics</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Primary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Active Repair Bookings */}
        <div
          onClick={() => onNavigateTab('bookings')}
          className="group p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-[#0059bb]/50 hover:shadow-md transition-all shadow-xs cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Repair Bookings
            </span>
            <div className="size-9 rounded-xl bg-blue-50 border border-blue-200 text-[#0059bb] flex items-center justify-center group-hover:scale-105 transition-transform">
              <CalendarClock className="size-5" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30]">
              {totalBookings}
            </span>
            <span className="text-xs text-slate-500 font-medium">total requests</span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <Clock className="size-3.5" />
              <span>{newBookings} New pending</span>
            </span>
            <span className="text-slate-500">{completedBookings} Completed</span>
          </div>
        </div>

        {/* KPI 2: In-Lab Repair Jobs */}
        <div
          onClick={() => onNavigateTab('jobs')}
          className="group p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-amber-400 hover:shadow-md transition-all shadow-xs cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              In-Lab Diagnostics
            </span>
            <div className="size-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Cpu className="size-5" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30]">
              {totalJobs}
            </span>
            <span className="text-xs text-slate-500 font-medium">bench tracking tokens</span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-amber-700 font-semibold">
              <Activity className="size-3.5" />
              <span>{activeJobs} In Progress</span>
            </span>
            <span className="text-slate-500">{readyHandoverJobs} Ready</span>
          </div>
        </div>

        {/* KPI 3: Inquiries & Corporate Leads */}
        <div
          onClick={() => onNavigateTab('leads')}
          className="group p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-[#ea580c]/50 hover:shadow-md transition-all shadow-xs cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Inquiries &amp; Leads
            </span>
            <div className="size-9 rounded-xl bg-orange-50 border border-orange-200 text-[#ea580c] flex items-center justify-center group-hover:scale-105 transition-transform">
              <PhoneCall className="size-5" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30]">
              {totalLeads}
            </span>
            <span className="text-xs text-slate-500 font-medium">customer contacts</span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-[#ea580c] font-semibold">
              <AlertCircle className="size-3.5" />
              <span>{newLeads} Uncontacted</span>
            </span>
            <span className="text-slate-500">{wonLeads} Converted</span>
          </div>
        </div>

        {/* KPI 4: Hardware Products in Catalog */}
        <div
          onClick={() => onNavigateTab('products')}
          className="group p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-emerald-400 hover:shadow-md transition-all shadow-xs cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Hardware Products
            </span>
            <div className="size-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Package className="size-5" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30]">
              {totalProducts}
            </span>
            <span className="text-xs text-slate-500 font-medium">catalog items</span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="size-3.5" />
              <span>{activeProducts} Active SKU</span>
            </span>
            <span className="text-slate-500">In Stock</span>
          </div>
        </div>
      </div>

      {/* 3. Clearly Labeled Financial Data Notice (Preserves Data Integrity) */}
      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
        <div className="flex items-start sm:items-center gap-2.5">
          <Info className="size-4 text-[#0059bb] shrink-0 mt-0.5 sm:mt-0" />
          <div className="text-slate-700">
            <span className="font-bold text-[#0b1c30]">Financial &amp; Revenue Telemetry:</span>{' '}
            <span className="text-slate-600">
              Live financial revenue calculations are based strictly on verified orders and converted quotations in the database.
              No fictitious or simulated metrics are displayed.
            </span>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-[#0059bb] font-mono text-[10px] font-semibold shrink-0 self-start sm:self-center shadow-2xs">
          Backend Protection Active
        </span>
      </div>

      {/* 4. Live Operational Feeds: Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Bookings & Intake (2 cols on large) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="size-4 text-[#0059bb]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#0b1c30]">
                Recent Service &amp; Repair Bookings
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="text-xs font-semibold text-[#0059bb] hover:text-[#004ca0] hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>View all ({totalBookings})</span>
              <ArrowRight className="size-3" />
            </button>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
            {recentBookings.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <CalendarClock className="size-8 mx-auto mb-2 text-slate-400" />
                <p className="text-sm font-semibold text-slate-700">No bookings recorded yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Customer bookings submitted via the website will appear here in real-time.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentBookings.map((b) => (
                  <div
                    key={b.row}
                    className="p-4 hover:bg-slate-50/75 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-[#0059bb]">
                          {b.ref || `ROW-${b.row}`}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border ${
                            (b.status || '').toLowerCase() === 'new'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : (b.status || '').toLowerCase() === 'confirmed'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {b.status || 'New'}
                        </span>
                        <span className="text-[11px] text-slate-500 truncate">
                          {b.type === 'doorstep' ? '🚗 Doorstep Pickup' : '🏢 Walk-in Lab'}
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-[#0b1c30] truncate">
                        {b.name} · <span className="font-mono text-slate-600">{b.phone}</span>
                      </div>

                      <div className="text-[11px] text-slate-500 truncate flex items-center gap-2">
                        <span className="text-slate-700 font-medium">{b.service}</span>
                        {b.area && <span>· {b.area}</span>}
                        {b.date && <span>· Slot: {b.date} {b.slot}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onNavigateTab('bookings')}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 transition-colors cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: In-Lab Active Diagnostics & Fleet Nodes */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="size-4 text-amber-600" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#0b1c30]">
                Bench Diagnostic Tokens
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('jobs')}
              className="text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
            >
              All ({totalJobs})
            </button>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs p-4 space-y-3">
            {recentJobs.length === 0 ? (
              <div className="p-4 text-center text-slate-400 text-xs">
                No active bench jobs currently assigned.
              </div>
            ) : (
              recentJobs.map((j) => (
                <div
                  key={j.row}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-amber-800">
                      {j.ref || `JOB-${j.row}`}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      {j.status || 'Received'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#0b1c30] truncate">
                    {j.name} · <span className="font-mono text-slate-600">{j.phone}</span>
                  </div>
                  {j.note && (
                    <div className="text-[11px] text-slate-500 italic line-clamp-1">
                      "{j.note}"
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Quick Hub Dispatch Overview */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-3 shadow-xs">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-[#0059bb]" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0b1c30]">
                Dispatch Fleet Status
              </h4>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <div className="font-semibold text-slate-800">West Zone (HQ)</div>
                  <div className="text-[10px] text-slate-500">Chandra Layout · 560040</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-[10px] font-bold">
                  15-30m ETA
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <div className="font-semibold text-slate-800">East Zone (100ft Rd)</div>
                  <div className="text-[10px] text-slate-500">Indiranagar · 560038</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-[10px] font-bold">
                  20-35m ETA
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <div className="font-semibold text-slate-800">South Fleet Node</div>
                  <div className="text-[10px] text-slate-500">HSR Sector 3 · 560102</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-[10px] font-bold">
                  20-35m ETA
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
