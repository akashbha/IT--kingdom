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
  Plus,
  Trash2,
  AlertTriangle,
  Save,
} from 'lucide-react';
import { AdminBooking } from '../../services/sheetService';

interface DashboardBookingsViewProps {
  bookings: AdminBooking[];
  statuses: string[];
  onSetStatus: (booking: AdminBooking, newStatus: string) => Promise<void>;
  onStartTracking: (booking: AdminBooking) => Promise<void>;
  onCreateBooking?: (booking: any) => Promise<void>;
  onDeleteBooking?: (booking: AdminBooking) => Promise<void>;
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
  onCreateBooking,
  onDeleteBooking,
  actionInProgress,
  notifyPreferences,
  onToggleNotify,
  isLoading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'all' | 'doorstep' | 'centre' | 'online'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState<AdminBooking | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [newBookingForm, setNewBookingForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    deviceCategory: 'Laptop',
    deviceModel: '',
    issueType: 'Motherboard Diagnostics',
    issueDescription: '',
    serviceMode: 'walkin',
    hubLocation: 'Main Service Lab',
    timeSlot: 'Today - Immediate Intake',
    address: '',
  });
  const itemsPerPage = 8;

  // Selected booking for detailed drawer modal
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);

  const getSimpleBookingStatus = (status?: string): 'Started' | 'Completed' | 'Cancelled' => {
    const s = (status || '').toLowerCase().trim();
    if (s === 'cancelled') return 'Cancelled';
    if (s === 'done' || s === 'completed' || s === 'handover') return 'Completed';
    return 'Started';
  };

  // Filter bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const simple = getSimpleBookingStatus(b.status);
      const matchesStatus =
        statusFilter === 'All' ||
        simple === statusFilter ||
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
    const s = getSimpleBookingStatus(status);
    if (s === 'Started') return 'bg-blue-50 text-blue-700 border-blue-200';
    if (s === 'Completed') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (s === 'Cancelled') return 'bg-rose-50 text-rose-700 border-rose-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-5">
      {/* 1. Header & Controls Bar */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CalendarClock className="size-5 text-[#0059bb] dark:text-[#38bdf8]" />
              <span>Customer Repair Bookings</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pickup appointments, walk-in diagnostic schedules, and dispatch status.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Filtered:</span>
              <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#0059bb] dark:bg-blue-950/60 dark:text-blue-300 font-mono font-bold border border-blue-200 dark:border-blue-900/60">
                {filteredBookings.length} of {bookings.length}
              </span>
            </div>
            {onCreateBooking && (
              <button
                type="button"
                onClick={() => {
                  setNewBookingForm({
                    customerName: '',
                    customerPhone: '',
                    customerEmail: '',
                    deviceCategory: 'Laptop',
                    deviceModel: '',
                    issueType: 'Motherboard Diagnostics',
                    issueDescription: '',
                    serviceMode: 'walkin',
                    hubLocation: 'Main Service Lab',
                    timeSlot: 'Today - Immediate Intake',
                    address: '',
                  });
                  setIsCreatingBooking(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] dark:bg-[#2563eb] dark:hover:bg-[#1d4ed8] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="size-4" />
                <span>New Walk-in Intake</span>
              </button>
            )}
          </div>
        </div>

        {/* Filters and Search Row */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 pt-2 border-t border-slate-100 dark:border-[#1e2d42]">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by ref, customer, phone, device, area, or problem..."
              className="w-full bg-slate-50 dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/20 focus:border-[#0059bb] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Simplified Status Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 shrink-0">
            {['All', 'Started', 'Completed', 'Cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  statusFilter === st
                    ? 'bg-[#0059bb] dark:bg-[#2563eb] text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-[#18263e] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-[#203452]'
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
            className="bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/20 focus:border-[#0059bb] shrink-0 cursor-pointer"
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
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 shadow-2xs">
          <CalendarClock className="size-10 mx-auto mb-3 text-slate-400 dark:text-slate-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">No repair bookings matched your filter</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto">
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
              className="mt-4 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203452] text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552] cursor-pointer transition-colors"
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

            const simpleBookingStatus = getSimpleBookingStatus(b.status);
            return (
              <div
                key={b.row}
                className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-slate-300 dark:hover:border-[#2d446a] rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-sm transition-all space-y-4"
              >
                {/* Top Row: Ref, Type, Date, Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100 dark:border-[#1e2d42]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-[#0059bb] dark:text-[#38bdf8] px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60">
                      {b.ref || `ROW-${b.row}`}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase border ${getStatusColor(
                        b.status
                      )}`}
                    >
                      {simpleBookingStatus}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                      {b.type === 'doorstep'
                        ? '🚗 Doorstep Pickup'
                        : b.type === 'centre'
                        ? '🏢 Walk-in Lab'
                        : '🌐 Online Request'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="size-3.5 text-slate-400 dark:text-slate-500" />
                    <span>
                      {b.date ? `${b.date} (${b.slot || 'Standard'})` : b.received || 'Recent'}
                    </span>
                  </div>
                </div>

                {/* Middle Grid: Customer, Device, Issue, Address */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* Customer Information */}
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                      Customer Info
                    </div>
                    <div className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">{b.name}</div>
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <Phone className="size-3.5 text-[#0059bb] dark:text-[#38bdf8] shrink-0" />
                      <a
                        href={`tel:${b.phone}`}
                        className="font-mono hover:text-[#0059bb] dark:hover:text-[#38bdf8] transition-colors"
                      >
                        {b.phone}
                      </a>
                    </div>
                    {b.email && (
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 truncate">
                        <Mail className="size-3 text-slate-400 dark:text-slate-500 shrink-0" />
                        <span className="truncate">{b.email}</span>
                      </div>
                    )}
                  </div>

                  {/* Device & Service Mode */}
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                      Service &amp; Device
                    </div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{b.service}</div>
                    <div className="text-slate-600 dark:text-slate-400">{b.devices || 'Standard Laptop / PC'}</div>
                    {b.problem && (
                      <div className="text-slate-500 dark:text-slate-400 italic line-clamp-2 mt-1">
                        "{b.problem}"
                      </div>
                    )}
                  </div>

                  {/* Location & Dispatch Area */}
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                      Dispatch Address
                    </div>
                    <div className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                      <MapPin className="size-3.5 text-[#ea580c] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-slate-900 dark:text-slate-100">{b.area || 'Bengaluru'}</div>
                        {b.address && (
                          <div className="text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">{b.address}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Actions Bar */}
                <div className="pt-3 border-t border-slate-100 dark:border-[#1e2d42] flex flex-wrap items-center justify-between gap-3">
                  {/* Left: Status changer & Email toggle */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 text-xs flex-wrap">
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Update Status:</span>
                      <select
                        value={simpleBookingStatus}
                        disabled={isSavingStatus}
                        onChange={(e) => onSetStatus(b, e.target.value)}
                        className="bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-lg px-2.5 py-1 text-xs text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0059bb]/20 focus:border-[#0059bb] cursor-pointer disabled:opacity-50"
                      >
                        <option value="Started">Started</option>
                        <option value="Completed">Completed</option>
                        {simpleBookingStatus === 'Cancelled' && (
                          <option value="Cancelled">Cancelled</option>
                        )}
                      </select>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isSavingStatus || simpleBookingStatus === 'Started'}
                          onClick={() => onSetStatus(b, 'Started')}
                          className={`py-1 px-2.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                            simpleBookingStatus === 'Started'
                              ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-900/60 opacity-60 cursor-default'
                              : 'bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203452] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552]'
                          }`}
                        >
                          Mark as Started
                        </button>
                        <button
                          type="button"
                          disabled={isSavingStatus || simpleBookingStatus === 'Completed'}
                          onClick={() => onSetStatus(b, 'Completed')}
                          className={`py-1 px-2.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                            simpleBookingStatus === 'Completed'
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60 opacity-60 cursor-default'
                              : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                          }`}
                        >
                          Mark as Completed
                        </button>
                      </div>
                    </div>

                    {b.email && (
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={shouldEmail}
                          onChange={(e) => onToggleNotify(b.row, e.target.checked)}
                          className="rounded border-slate-300 text-[#0059bb]"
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
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203454] text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white border border-slate-200 dark:border-[#223552] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="size-3.5 text-[#0059bb] dark:text-[#38bdf8]" />
                      <span>View Details</span>
                    </button>

                    {/* WhatsApp Quick Message */}
                    <a
                      href={`https://wa.me/91${b.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                        `Hello ${b.name}, this is IT Kingdom Bengaluru regarding your repair booking #${b.ref || b.row}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>WhatsApp</span>
                    </a>
                    {/* Initialize Bench Repair Job */}
                    <button
                      type="button"
                      onClick={() => onStartTracking(b)}
                      disabled={isCreatingJob}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#0059bb] to-[#004596] hover:from-[#004ca0] hover:to-[#003c82] dark:from-[#2563eb] dark:to-[#1d4ed8] disabled:opacity-50 text-white text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Cpu className="size-3.5" />
                      <span>{isCreatingJob ? 'Initializing...' : 'Bench Job'}</span>
                    </button>

                    {/* Cancel / Delete booking */}
                    {onDeleteBooking && (
                      <button
                        type="button"
                        onClick={() => setBookingToDelete(b)}
                        title="Cancel or delete booking ticket"
                        className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Trash2 className="size-3.5 text-rose-600 dark:text-rose-400" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Pagination Controls */}
      {filteredBookings.length > itemsPerPage && (
        <div className="flex items-center justify-between p-4 bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl text-xs text-slate-600 dark:text-slate-400 shadow-2xs">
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
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203452] disabled:opacity-30 disabled:pointer-events-none text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552] cursor-pointer transition-colors"
            >
              <ChevronLeft className="size-4" />
            </button>

            <span className="px-2.5 font-mono text-slate-900 dark:text-slate-100 font-bold">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203452] disabled:opacity-30 disabled:pointer-events-none text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552] cursor-pointer transition-colors"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedBooking(null);
          }}
        >
          <div className="w-full max-w-xl bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#1e2d42] flex items-center justify-between bg-slate-50/75 dark:bg-[#142034]">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center">
                  <CalendarClock className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                    Booking #{selectedBooking.ref || selectedBooking.row}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Received: {selectedBooking.received || 'Live via Web Portal'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg cursor-pointer transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#152238] border border-slate-200/80 dark:border-[#1e2d42] space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                  Customer &amp; Contact
                </div>
                <div className="text-sm font-bold text-[#0b1c30] dark:text-white">{selectedBooking.name}</div>
                <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-300">
                  <div>
                    <span className="text-slate-400 dark:text-slate-500">Phone: </span>
                    <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold">{selectedBooking.phone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-slate-500">Email: </span>
                    <span className="text-slate-800 dark:text-slate-200 truncate">{selectedBooking.email || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#152238] border border-slate-200/80 dark:border-[#1e2d42] space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                  Service Request Details
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500">Selected Service: </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedBooking.service}</span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500">Device Description: </span>
                  <span className="text-slate-700 dark:text-slate-300">{selectedBooking.devices || 'Not specified'}</span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500">Problem Reported: </span>
                  <p className="text-slate-700 dark:text-slate-300 mt-1 p-2.5 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-[#223552]">
                    {selectedBooking.problem || 'No specific description provided.'}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#152238] border border-slate-200/80 dark:border-[#1e2d42] space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                  Logistics &amp; Scheduling
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500">Mode: </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedBooking.type === 'doorstep' ? 'Doorstep Technician Pickup' : 'Walk-in Diagnostic Center'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500">Preferred Date &amp; Slot: </span>
                  <span className="text-slate-800 dark:text-slate-200 font-mono font-medium">{selectedBooking.date} ({selectedBooking.slot})</span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500">Area: </span>
                  <span className="text-slate-800 dark:text-slate-200">{selectedBooking.area || 'Bengaluru'}</span>
                </div>
                {selectedBooking.address && (
                  <div>
                    <span className="text-slate-400 dark:text-slate-500">Full Address: </span>
                    <span className="text-slate-700 dark:text-slate-300">{selectedBooking.address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-[#1e2d42] bg-slate-50/75 dark:bg-[#142034] flex items-center justify-between">
              <div>
                {onDeleteBooking && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedBooking;
                      setSelectedBooking(null);
                      setBookingToDelete(target);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Cancel / Delete Ticket</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Current Status: <strong className="text-[#0b1c30] dark:text-white">{getSimpleBookingStatus(selectedBooking.status)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1e2d42] hover:bg-slate-200 dark:hover:bg-[#283b54] text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#2b3e58] cursor-pointer transition-colors"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Walk-in Intake Creation Modal */}
      {isCreatingBooking && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSubmittingBooking) setIsCreatingBooking(false);
          }}
        >
          <div className="w-full max-w-lg bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#1e2d42] flex items-center justify-between bg-slate-50/75 dark:bg-[#142034]">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center">
                  <CalendarClock className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                    Walk-in Diagnostic Intake
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Register a repair token directly for front-desk walk-in customers.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatingBooking(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg cursor-pointer transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!onCreateBooking || !newBookingForm.customerName || !newBookingForm.customerPhone) return;
                setIsSubmittingBooking(true);
                try {
                  await onCreateBooking(newBookingForm);
                  setIsCreatingBooking(false);
                } finally {
                  setIsSubmittingBooking(false);
                }
              }}
              className="p-5 sm:p-6 overflow-y-auto space-y-3.5 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newBookingForm.customerName}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, customerName: e.target.value })}
                    placeholder="e.g. Anand Sharma"
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Mobile Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newBookingForm.customerPhone}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, customerPhone: e.target.value })}
                    placeholder="e.g. 9845012345"
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newBookingForm.customerEmail}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, customerEmail: e.target.value })}
                    placeholder="customer@domain.com"
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Service Mode
                  </label>
                  <select
                    value={newBookingForm.serviceMode}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, serviceMode: e.target.value })}
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 cursor-pointer"
                  >
                    <option value="walkin" className="dark:bg-[#0b111e]">🏢 Walk-in Front Desk Intake</option>
                    <option value="pickup" className="dark:bg-[#0b111e]">🚗 Doorstep Technician Pickup</option>
                  </select>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Device Model *
                  </label>
                  <input
                    type="text"
                    required
                    value={newBookingForm.deviceModel}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, deviceModel: e.target.value })}
                    placeholder="e.g. ThinkPad T14 / Dell Latitude 5420"
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Service Category
                  </label>
                  <select
                    value={newBookingForm.issueType}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, issueType: e.target.value })}
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Motherboard Diagnostics" className="dark:bg-[#0b111e]">Motherboard Diagnostics</option>
                    <option value="Display / Screen Replacement" className="dark:bg-[#0b111e]">Display / Screen Replacement</option>
                    <option value="Battery Replacement" className="dark:bg-[#0b111e]">Battery Replacement</option>
                    <option value="Liquid Damage Recovery" className="dark:bg-[#0b111e]">Liquid Damage Cleaning & Inspection</option>
                    <option value="Thermal Overheating / Fan Service" className="dark:bg-[#0b111e]">Thermal Paste & Heat Sink Service</option>
                    <option value="OS Installation / SSD Upgrade" className="dark:bg-[#0b111e]">SSD Upgrade & Data Migration</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Issue Description &amp; Symptoms
                  </label>
                  <textarea
                    rows={2}
                    value={newBookingForm.issueDescription}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, issueDescription: e.target.value })}
                    placeholder="No power, kernel panic on boot, blinking amber light..."
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 dark:border-[#1e2d42] bg-slate-50/75 dark:bg-[#142034] flex items-center justify-between -mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
                <button
                  type="button"
                  onClick={() => setIsCreatingBooking(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1e2d42] hover:bg-slate-200 dark:hover:bg-[#283b54] text-slate-700 dark:text-slate-200 font-semibold border border-slate-200 dark:border-[#2b3e58] cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingBooking}
                  className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] disabled:opacity-50 text-white font-bold flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                >
                  <Save className="size-4" />
                  <span>{isSubmittingBooking ? 'Registering...' : 'Register Repair Intake'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete / Cancel Booking Confirmation Modal */}
      {bookingToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setBookingToDelete(null);
          }}
        >
          <div className="w-full max-w-md bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                  Cancel Repair Booking
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This action removes or cancels the active repair ticket.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#152238] border border-slate-200 dark:border-[#1e2d42] text-xs space-y-1">
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">Booking Ticket:</div>
              <div className="font-bold text-[#0b1c30] dark:text-white text-sm">#{bookingToDelete.ref || bookingToDelete.row} - {bookingToDelete.name}</div>
              <div className="flex items-center gap-2 font-mono text-slate-500 dark:text-slate-400 text-[10px]">
                <span>{bookingToDelete.service}</span>
                <span>·</span>
                <span>{bookingToDelete.phone}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Are you sure you want to cancel or delete this repair booking? The ticket will be removed from active dispatch schedules.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1e2d42]">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setBookingToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1e2d42] hover:bg-slate-200 dark:hover:bg-[#283b54] text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-[#2b3e58] cursor-pointer disabled:opacity-50 transition-colors"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  if (!onDeleteBooking) return;
                  setIsDeleting(true);
                  try {
                    await onDeleteBooking(bookingToDelete);
                    setBookingToDelete(null);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="size-3.5" />
                <span>{isDeleting ? 'Cancelling...' : 'Cancel Booking'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardBookingsView;
