import React, { useState, useMemo } from 'react';
import {
  CalendarClock,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  Clock,
  Cpu,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Sparkles,
  ExternalLink,
  X,
  FileText,
} from 'lucide-react';
import { AdminBooking } from '../../services/sheetService';

interface DashboardBookingsViewProps {
  bookings: AdminBooking[];
  statuses: string[];
  onSetStatus: (booking: AdminBooking, newStatus: string) => Promise<void>;
  onStartTracking: (booking: AdminBooking) => Promise<void>;
  actionInProgress: Record<string, boolean>;
  notifyPreferences: Record<number, boolean>;
  onToggleNotify: (row: number, val: boolean) => void;
  isLoading?: boolean;
}

export const DashboardBookingsView: React.FC<DashboardBookingsViewProps> = ({
  bookings,
  statuses,
  onSetStatus,
  onStartTracking,
  actionInProgress,
  notifyPreferences,
  onToggleNotify,
  isLoading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'all' | 'doorstep' | 'centre' | 'online'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Selected booking for detailed drawer modal
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);

  // Filter bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (b.status || '').toLowerCase() === statusFilter.toLowerCase();

      const matchesType =
        typeFilter === 'all' || (b.type || '').toLowerCase() === typeFilter.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (b.name || '').toLowerCase().includes(q) ||
        (b.phone || '').includes(q) ||
        (b.ref || '').toLowerCase().includes(q) ||
        (b.service || '').toLowerCase().includes(q) ||
        (b.devices || '').toLowerCase().includes(q) ||
        (b.area || '').toLowerCase().includes(q) ||
        (b.problem || '').toLowerCase().includes(q);

      return matchesStatus && matchesType && matchesSearch;
    });
  }, [bookings, statusFilter, typeFilter, searchQuery]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage) || 1;
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusColor = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'new') return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    if (s === 'confirmed') return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    if (s === 'done' || s === 'completed') return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    if (s === 'cancelled') return 'bg-red-500/20 text-red-300 border-red-500/30';
    return 'bg-slate-700/40 text-slate-300 border-slate-600/40';
  };

  return (
    <div className="space-y-5">
      {/* 1. Header & Controls Bar */}
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <CalendarClock className="size-5 text-[#60a5fa]" />
              <span>Customer Repair Bookings</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Pickup appointments, walk-in diagnostic schedules, and dispatch status.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Total Bookings:</span>
            <span className="px-2 py-0.5 rounded-lg bg-[#142847] text-white font-mono font-bold border border-[#23426e]">
              {bookings.length}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400">Filtered:</span>
            <span className="px-2 py-0.5 rounded-lg bg-[#142847] text-[#60a5fa] font-mono font-bold border border-[#23426e]">
              {filteredBookings.length}
            </span>
          </div>
        </div>

        {/* Filters and Search Row */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 pt-2 border-t border-[#182a45]">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by ref, customer, phone, device, area, or problem..."
              className="w-full bg-[#081528] border border-[#203759] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#0059bb] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 shrink-0">
            {['All', 'New', 'Confirmed', 'Done', 'Cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  statusFilter === st
                    ? 'bg-[#0059bb] text-white shadow-xs'
                    : 'bg-[#102038] text-slate-400 hover:text-white hover:bg-[#162c4d]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Service Mode Selector */}
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as any);
              setCurrentPage(1);
            }}
            className="bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none shrink-0 cursor-pointer"
          >
            <option value="all">All Modes</option>
            <option value="doorstep">Doorstep Pickup</option>
            <option value="centre">Walk-in Lab</option>
            <option value="online">Online Consultation</option>
          </select>
        </div>
      </div>

      {/* 2. Bookings List / Cards */}
      {paginatedBookings.length === 0 ? (
        <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-12 text-center text-slate-400 shadow-lg">
          <CalendarClock className="size-10 mx-auto mb-3 text-slate-500" />
          <h3 className="text-sm font-bold text-white">No repair bookings matched your filter</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search query, status selector, or reset the filters.
          </p>
          {(searchQuery || statusFilter !== 'All' || typeFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
                setTypeFilter('all');
                setCurrentPage(1);
              }}
              className="mt-4 px-3.5 py-2 rounded-xl bg-[#142847] hover:bg-[#1b3560] text-xs font-semibold text-slate-200 hover:text-white border border-[#23426e] cursor-pointer"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {paginatedBookings.map((b) => {
            const isSavingStatus = actionInProgress[`booking-status-${b.row}`];
            const isCreatingJob = actionInProgress[`booking-create-job-${b.row}`];
            const shouldEmail = notifyPreferences[b.row] ?? Boolean(b.email && b.email.trim());

            return (
              <div
                key={b.row}
                className="bg-[#0b1c34] border border-[#1e3455] hover:border-[#274875] rounded-2xl p-4 sm:p-5 shadow-md transition-all space-y-4"
              >
                {/* Top Row: Ref, Type, Date, Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#182a45]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-[#60a5fa] px-2 py-0.5 rounded bg-[#10233e] border border-[#1e3e68]">
                      {b.ref || `ROW-${b.row}`}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border ${getStatusColor(
                        b.status
                      )}`}
                    >
                      {b.status || 'New'}
                    </span>
                    <span className="text-xs text-slate-300 font-medium">
                      {b.type === 'doorstep'
                        ? '🚗 Doorstep Pickup'
                        : b.type === 'centre'
                        ? '🏢 Walk-in Lab'
                        : '🌐 Online Request'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="size-3.5 text-slate-500" />
                    <span>
                      {b.date ? `${b.date} (${b.slot || 'Standard'})` : b.received || 'Recent'}
                    </span>
                  </div>
                </div>

                {/* Middle Grid: Customer, Device, Issue, Address */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* Customer Information */}
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      Customer Info
                    </div>
                    <div className="font-bold text-white text-sm truncate">{b.name}</div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <Phone className="size-3.5 text-blue-400 shrink-0" />
                      <a
                        href={`tel:${b.phone}`}
                        className="font-mono hover:text-white transition-colors"
                      >
                        {b.phone}
                      </a>
                    </div>
                    {b.email && (
                      <div className="flex items-center gap-2 text-slate-400 truncate">
                        <Mail className="size-3 text-slate-500 shrink-0" />
                        <span className="truncate">{b.email}</span>
                      </div>
                    )}
                  </div>

                  {/* Device & Service Mode */}
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      Service &amp; Device
                    </div>
                    <div className="font-semibold text-slate-100">{b.service}</div>
                    <div className="text-slate-300">{b.devices || 'Standard Laptop / PC'}</div>
                    {b.problem && (
                      <div className="text-slate-400 italic line-clamp-2 mt-1">
                        "{b.problem}"
                      </div>
                    )}
                  </div>

                  {/* Location & Dispatch Area */}
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      Dispatch Address
                    </div>
                    <div className="flex items-start gap-1.5 text-slate-300">
                      <MapPin className="size-3.5 text-[#ffb59d] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-white">{b.area || 'Bengaluru'}</div>
                        {b.address && (
                          <div className="text-slate-400 line-clamp-2 mt-0.5">{b.address}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Actions Bar */}
                <div className="pt-3 border-t border-[#182a45] flex flex-wrap items-center justify-between gap-3">
                  {/* Left: Status changer & Email toggle */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-slate-400 font-medium">Update Status:</span>
                      <select
                        value={b.status || 'New'}
                        disabled={isSavingStatus}
                        onChange={(e) => onSetStatus(b, e.target.value)}
                        className="bg-[#081528] border border-[#203759] rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#0059bb] cursor-pointer disabled:opacity-50"
                      >
                        {statuses.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    {b.email && (
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={shouldEmail}
                          onChange={(e) => onToggleNotify(b.row, e.target.checked)}
                          className="rounded border-[#203759] bg-[#081528] text-blue-500"
                        />
                        <span>Email customer on status change</span>
                      </label>
                    )}
                  </div>

                  {/* Right Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    {/* View Details Drawer */}
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(b)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#11233e] hover:bg-[#183158] text-slate-300 hover:text-white border border-[#203b68] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="size-3.5 text-blue-400" />
                      <span>Details</span>
                    </button>

                    {/* WhatsApp Quick Message */}
                    <a
                      href={`https://wa.me/91${b.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                        `Hello ${b.name}, this is IT Kingdom Bengaluru regarding your repair booking #${b.ref || b.row}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/50 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="size-3.5 text-emerald-400" />
                      <span>WhatsApp</span>
                    </a>

                    {/* Initialize Bench Repair Job */}
                    <button
                      type="button"
                      onClick={() => onStartTracking(b)}
                      disabled={isCreatingJob}
                      className="px-3 py-1.5 rounded-lg bg-[#cd4811] hover:bg-[#a73400] disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Cpu className="size-3.5" />
                      <span>{isCreatingJob ? 'Initializing...' : 'Bench Job'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Pagination Controls */}
      {filteredBookings.length > itemsPerPage && (
        <div className="flex items-center justify-between p-4 bg-[#0b1c34] border border-[#1e3455] rounded-2xl text-xs text-slate-400 shadow-md">
          <div>
            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, filteredBookings.length)} of{' '}
            {filteredBookings.length} bookings
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg bg-[#11233e] hover:bg-[#183158] disabled:opacity-30 disabled:pointer-events-none text-slate-300 border border-[#203b68] cursor-pointer"
            >
              <ChevronLeft className="size-4" />
            </button>

            <span className="px-2.5 font-mono text-white font-bold">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg bg-[#11233e] hover:bg-[#183158] disabled:opacity-30 disabled:pointer-events-none text-slate-300 border border-[#203b68] cursor-pointer"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* 4. Booking Details Inspection Modal */}
      {selectedBooking && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedBooking(null);
          }}
        >
          <div className="w-full max-w-xl bg-[#0b1c34] border border-[#233a5e] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-[#1e3455] flex items-center justify-between bg-[#081528]">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-[#0059bb]/20 border border-[#0059bb]/40 text-[#60a5fa] flex items-center justify-center">
                  <CalendarClock className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    Booking #{selectedBooking.ref || selectedBooking.row}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Received: {selectedBooking.received || 'Live via Web Portal'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#0e203a] border border-[#1d3558] space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Customer &amp; Contact
                </div>
                <div className="text-sm font-bold text-white">{selectedBooking.name}</div>
                <div className="grid grid-cols-2 gap-2 text-slate-300">
                  <div>
                    <span className="text-slate-500">Phone: </span>
                    <span className="font-mono text-white">{selectedBooking.phone}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Email: </span>
                    <span className="text-white truncate">{selectedBooking.email || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0e203a] border border-[#1d3558] space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Service Request Details
                </div>
                <div>
                  <span className="text-slate-500">Selected Service: </span>
                  <span className="font-semibold text-white">{selectedBooking.service}</span>
                </div>
                <div>
                  <span className="text-slate-500">Device Description: </span>
                  <span className="text-slate-200">{selectedBooking.devices || 'Not specified'}</span>
                </div>
                <div>
                  <span className="text-slate-500">Problem Reported: </span>
                  <p className="text-slate-200 mt-1 p-2 rounded bg-[#091526] border border-[#162a47]">
                    {selectedBooking.problem || 'No specific description provided.'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0e203a] border border-[#1d3558] space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Logistics &amp; Scheduling
                </div>
                <div>
                  <span className="text-slate-500">Mode: </span>
                  <span className="font-semibold text-white">
                    {selectedBooking.type === 'doorstep' ? 'Doorstep Technician Pickup' : 'Walk-in Diagnostic Center'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Preferred Date &amp; Slot: </span>
                  <span className="text-white font-mono">{selectedBooking.date} ({selectedBooking.slot})</span>
                </div>
                <div>
                  <span className="text-slate-500">Area: </span>
                  <span className="text-white">{selectedBooking.area || 'Bengaluru'}</span>
                </div>
                {selectedBooking.address && (
                  <div>
                    <span className="text-slate-500">Full Address: </span>
                    <span className="text-slate-200">{selectedBooking.address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-[#1e3455] bg-[#081528] flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Current Status: <strong className="text-white">{selectedBooking.status || 'New'}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 rounded-xl bg-[#142847] hover:bg-[#1b3560] text-xs font-semibold text-white border border-[#23426e] cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardBookingsView;
