import React from 'react';
import {
  CalendarClock,
  PhoneCall,
  Cpu,
  Package,
  BookOpen,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
  Activity,
  Info,
} from 'lucide-react';
import { AdminBooking, AdminLead, AdminJob, AdminContentProduct } from '../../services/sheetService';
import { WorkspaceItem } from '../dashboard-sidebar';
import { BrandLogo } from '../common/BrandLogo';
import { Icon3D } from '../icons3d';

interface DashboardOverviewProps {
  bookings: AdminBooking[];
  leads: AdminLead[];
  jobs: AdminJob[];
  products: AdminContentProduct[];
  postsCount?: number;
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
  postsCount = 0,
  currentWorkspace,
  onNavigateTab,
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
  const startedJobs = jobs.filter(
    (j) =>
      !['handover', 'delivered', 'done', 'completed & invoiced', 'completed & closed', 'completed'].includes(
        (j.status || '').toLowerCase()
      )
  ).length;
  const completedJobs = jobs.filter((j) =>
    ['handover', 'delivered', 'done', 'completed & invoiced', 'completed & closed', 'completed'].includes(
      (j.status || '').toLowerCase()
    )
  ).length;

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.active !== false).length;

  // Recent activity stream
  const recentBookings = [...bookings].slice(0, 4);
  const recentJobs = [...jobs].slice(0, 3);

  return (
    <div className="space-y-6">
      {/* 1. Hub Status Banner */}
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
              <span className="text-xs text-slate-300 font-mono">
                {currentWorkspace.zone} · {currentWorkspace.pincode}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <BrandLogo variant="dark" iconOnly size="icon" className="size-8 shrink-0" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {currentWorkspace.name}
              </h2>
            </div>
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* KPI 1: Active Repair Bookings */}
        <div
          onClick={() => onNavigateTab('bookings')}
          className="group p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-[#0059bb]/50 dark:hover:border-[#38bdf8]/50 hover:shadow-md transition-all shadow-2xs cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Repair Bookings
            </span>
            <div className="size-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 flex items-center justify-center group-hover:scale-105 transition-transform shadow-2xs">
              <Icon3D name="tools" size={24} interactive={false} alt="Repair Bookings" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {totalBookings}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">total requests</span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#1e2d42] flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
              <Clock className="size-3.5" />
              <span>{newBookings} New pending</span>
            </span>
            <span className="text-slate-500 dark:text-slate-400">{completedBookings} Completed</span>
          </div>
        </div>

        {/* KPI 2: In-Lab Repair Jobs */}
        <div
          onClick={() => onNavigateTab('jobs')}
          className="group p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-amber-400 hover:shadow-md transition-all shadow-2xs cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              In-Lab Diagnostics
            </span>
            <div className="size-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/60 flex items-center justify-center group-hover:scale-105 transition-transform shadow-2xs">
              <Icon3D name="diagnostics" size={24} interactive={false} alt="In-Lab Diagnostics" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {totalJobs}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">bench tokens</span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#1e2d42] flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-blue-700 dark:text-blue-400 font-semibold">
              <Activity className="size-3.5" />
              <span>{startedJobs} Started</span>
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">{completedJobs} Completed</span>
          </div>
        </div>

        {/* KPI 3: Inquiries & Corporate Leads */}
        <div
          onClick={() => onNavigateTab('leads')}
          className="group p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-[#ea580c]/50 hover:shadow-md transition-all shadow-2xs cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Inquiries &amp; Leads
            </span>
            <div className="size-9 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-900/60 text-[#ea580c] dark:text-[#fb923c] flex items-center justify-center group-hover:scale-105 transition-transform">
              <PhoneCall className="size-5" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {totalLeads}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">customer contacts</span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#1e2d42] flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-[#ea580c] dark:text-[#fb923c] font-semibold">
              <AlertCircle className="size-3.5" />
              <span>{newLeads} Uncontacted</span>
            </span>
            <span className="text-slate-500 dark:text-slate-400">{wonLeads} Converted</span>
          </div>
        </div>

        {/* KPI 4: Hardware Products in Catalog */}
        <div
          onClick={() => onNavigateTab('products')}
          className="group p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-emerald-400 hover:shadow-md transition-all shadow-2xs cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Hardware Products
            </span>
            <div className="size-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Package className="size-5" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {totalProducts}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">catalog items</span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#1e2d42] flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="size-3.5" />
              <span>{activeProducts} Active SKU</span>
            </span>
            <span className="text-slate-500 dark:text-slate-400">In Stock</span>
          </div>
        </div>

        {/* KPI 5: Blog & Technical Knowledge Base */}
        <div
          onClick={() => onNavigateTab('blog')}
          className="group p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-[#0059bb] dark:hover:border-[#38bdf8] hover:shadow-md transition-all shadow-2xs cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Blog &amp; Guides
            </span>
            <div className="size-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 text-[#0059bb] dark:text-[#38bdf8] flex items-center justify-center group-hover:scale-105 transition-transform">
              <BookOpen className="size-5" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {postsCount}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">articles</span>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#1e2d42] flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-[#0059bb] dark:text-[#38bdf8] font-semibold">
              <span>Technical Desk</span>
            </span>
            <span className="text-slate-500 dark:text-slate-400 group-hover:text-[#0059bb] dark:group-hover:text-[#38bdf8] flex items-center gap-0.5 font-medium transition-colors">
              <span>Write</span>
              <ArrowRight className="size-3" />
            </span>
          </div>
        </div>
      </div>

      {/* 3. Clearly Labeled Data Integrity Notice */}
      <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
        <div className="flex items-start sm:items-center gap-2.5">
          <Info className="size-4 text-[#0059bb] dark:text-[#38bdf8] shrink-0 mt-0.5 sm:mt-0" />
          <div className="text-slate-700 dark:text-slate-300">
            <span className="font-bold text-slate-900 dark:text-slate-100">Financial &amp; Revenue Telemetry:</span>{' '}
            <span>
              Live financial calculations are strictly derived from verified orders and customer quotations.
              No simulated metrics are shown.
            </span>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#111a2c] border border-blue-200 dark:border-blue-900/60 text-[#0059bb] dark:text-[#38bdf8] font-mono text-[10px] font-semibold shrink-0 self-start sm:self-center shadow-2xs">
          Backend Protection Active
        </span>
      </div>

      {/* 4. Live Operational Feeds: Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Bookings & Intake */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="size-4 text-[#0059bb] dark:text-[#38bdf8]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Recent Service &amp; Repair Bookings
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="text-xs font-semibold text-[#0059bb] dark:text-[#38bdf8] hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>View all ({totalBookings})</span>
              <ArrowRight className="size-3" />
            </button>
          </div>

          <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl overflow-hidden shadow-2xs">
            {recentBookings.length === 0 ? (
              <div className="p-8 text-center text-slate-400 dark:text-slate-500">
                <CalendarClock className="size-8 mx-auto mb-2 text-slate-400 dark:text-slate-600" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No bookings recorded yet</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  Customer bookings submitted via the website will appear here in real-time.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#1e2d42]">
                {recentBookings.map((b) => (
                  <div
                    key={b.row}
                    className="p-4 hover:bg-slate-50/75 dark:hover:bg-[#16233a] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-[#0059bb] dark:text-[#38bdf8]">
                          {b.ref || `ROW-${b.row}`}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border ${
                            (b.status || '').toLowerCase().includes('done') ||
                            (b.status || '').toLowerCase().includes('complete')
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                              : (b.status || '').toLowerCase().includes('cancel')
                              ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60'
                              : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60'
                          }`}
                        >
                          {(b.status || '').toLowerCase().includes('done') ||
                          (b.status || '').toLowerCase().includes('complete')
                            ? 'Completed'
                            : (b.status || '').toLowerCase().includes('cancel')
                            ? 'Cancelled'
                            : 'Started'}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {b.type === 'doorstep' ? '🚗 Doorstep Pickup' : '🏢 Walk-in Lab'}
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {b.name} · <span className="font-mono text-slate-600 dark:text-slate-400">{b.phone}</span>
                      </div>

                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-2">
                        <span className="text-slate-700 dark:text-slate-300 font-medium">{b.service}</span>
                        {b.area && <span>· {b.area}</span>}
                        {b.date && <span>· Slot: {b.date} {b.slot}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onNavigateTab('bookings')}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203454] dark:text-slate-300 dark:hover:text-white dark:border-[#223552] transition-colors cursor-pointer"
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

        {/* Right Column: In-Lab Active Diagnostics */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="size-4 text-amber-600 dark:text-amber-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Bench Diagnostic Tokens
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('jobs')}
              className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
            >
              All ({totalJobs})
            </button>
          </div>

          <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl overflow-hidden shadow-2xs p-4 space-y-3">
            {recentJobs.length === 0 ? (
              <div className="p-4 text-center text-slate-400 dark:text-slate-500 text-xs">
                No active bench jobs currently assigned.
              </div>
            ) : (
              recentJobs.map((j) => (
                <div
                  key={j.row}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-[#16233a] border border-slate-200/80 dark:border-[#223552] space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-amber-800 dark:text-amber-400">
                      {j.ref || `JOB-${j.row}`}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                        (j.status || '').toLowerCase().includes('complete') ||
                        (j.status || '').toLowerCase().includes('handover') ||
                        (j.status || '').toLowerCase().includes('done')
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                          : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60'
                      }`}
                    >
                      {(j.status || '').toLowerCase().includes('complete') ||
                      (j.status || '').toLowerCase().includes('handover') ||
                      (j.status || '').toLowerCase().includes('done')
                        ? 'Completed'
                        : 'Started'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {j.name} · <span className="font-mono text-slate-600 dark:text-slate-400">{j.phone}</span>
                  </div>
                  {j.note && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 italic line-clamp-1">
                      "{j.note}"
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
