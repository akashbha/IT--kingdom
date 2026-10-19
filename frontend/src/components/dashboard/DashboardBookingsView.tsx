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
    issueType: 'Chip-Level Motherboard Diagnostics',
    issueDescription: '',
    serviceMode: 'walkin',
    hubLocation: 'Chandra Layout Super Hub (HQ)',
    timeSlot: 'Today - Immediate Intake',
    address: '',
  });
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
    if (s === 'new') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (s === 'confirmed') return 'bg-blue-50 text-blue-700 border-blue-200';
    if (s === 'done' || s === 'completed') return 'bg-purple-50 text-purple-700 border-purple-200';
    if (s === 'cancelled') return 'bg-rose-50 text-rose-700 border-rose-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-5">
      {/* 1. Header & Controls Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] flex items-center gap-2">
              <CalendarClock className="size-5 text-[#0059bb]" />
              <span>Customer Repair Bookings</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pickup appointments, walk-in diagnostic schedules, and dispatch status.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500">Filtered:</span>
              <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#0059bb] font-mono font-bold border border-blue-200">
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
                    issueType: 'Chip-Level Motherboard Diagnostics',
                    issueDescription: '',
                    serviceMode: 'walkin',
                    hubLocation: 'Chandra Layout Super Hub (HQ)',
                    timeSlot: 'Today - Immediate Intake',
                    address: '',
                  });
                  setIsCreatingBooking(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="size-4" />
                <span>New Walk-in Intake</span>
              </button>
            )}
          </div>
        </div>

        {/* Filters and Search Row */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 pt-2 border-t border-slate-100">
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
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/20 focus:border-[#0059bb] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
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
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  statusFilter === st
                    ? 'bg-[#0059bb] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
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
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/20 focus:border-[#0059bb] shrink-0 cursor-pointer"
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
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-500 shadow-xs">
          <CalendarClock className="size-10 mx-auto mb-3 text-slate-400" />
          <h3 className="text-sm font-bold text-[#0b1c30]">No repair bookings matched your filter</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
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
              className="mt-4 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 border border-slate-200 cursor-pointer transition-colors"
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
                className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-sm transition-all space-y-4"
              >
                {/* Top Row: Ref, Type, Date, Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-[#0059bb] px-2.5 py-0.5 rounded-lg bg-blue-50 border border-blue-200">
                      {b.ref || `ROW-${b.row}`}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase border ${getStatusColor(
                        b.status
                      )}`}
                    >
                      {b.status || 'New'}
                    </span>
                    <span className="text-xs text-slate-600 font-medium">
                      {b.type === 'doorstep'
                        ? '🚗 Doorstep Pickup'
                        : b.type === 'centre'
                        ? '🏢 Walk-in Lab'
                        : '🌐 Online Request'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="size-3.5 text-slate-400" />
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
                    <div className="font-bold text-[#0b1c30] text-sm truncate">{b.name}</div>
                    <div className="flex items-center gap-2 text-slate-700">
                      <Phone className="size-3.5 text-[#0059bb] shrink-0" />
                      <a
                        href={`tel:${b.phone}`}
                        className="font-mono hover:text-[#0059bb] transition-colors"
                      >
                        {b.phone}
                      </a>
                    </div>
                    {b.email && (
                      <div className="flex items-center gap-2 text-slate-500 truncate">
                        <Mail className="size-3 text-slate-400 shrink-0" />
                        <span className="truncate">{b.email}</span>
                      </div>
                    )}
                  </div>

                  {/* Device & Service Mode */}
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      Service &amp; Device
                    </div>
                    <div className="font-semibold text-slate-800">{b.service}</div>
                    <div className="text-slate-600">{b.devices || 'Standard Laptop / PC'}</div>
                    {b.problem && (
                      <div className="text-slate-500 italic line-clamp-2 mt-1">
                        "{b.problem}"
                      </div>
                    )}
                  </div>

                  {/* Location & Dispatch Area */}
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      Dispatch Address
                    </div>
                    <div className="flex items-start gap-1.5 text-slate-700">
                      <MapPin className="size-3.5 text-[#ea580c] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-[#0b1c30]">{b.area || 'Bengaluru'}</div>
                        {b.address && (
                          <div className="text-slate-500 line-clamp-2 mt-0.5">{b.address}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Actions Bar */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  {/* Left: Status changer & Email toggle */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-slate-500 font-medium">Update Status:</span>
                      <select
                        value={b.status || 'New'}
                        disabled={isSavingStatus}
                        onChange={(e) => onSetStatus(b, e.target.value)}
                        className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/20 focus:border-[#0059bb] cursor-pointer disabled:opacity-50"
                      >
                        {statuses.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    {b.email && (
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-500 cursor-pointer select-none">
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
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="size-3.5 text-[#0059bb]" />
                      <span>Details</span>
                    </button>

                    {/* WhatsApp Quick Message */}
                    <a
                      href={`https://wa.me/91${b.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                        `Hello ${b.name}, this is IT Kingdom Bengaluru regarding your repair booking #${b.ref || b.row}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="size-3.5 text-emerald-600" />
                      <span>WhatsApp</span>
                    </a>

                    {/* Initialize Bench Repair Job */}
                    <button
                      type="button"
                      onClick={() => onStartTracking(b)}
                      disabled={isCreatingJob}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#0059bb] to-[#004596] hover:from-[#004ca0] hover:to-[#003c82] disabled:opacity-50 text-white text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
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
                        className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Trash2 className="size-3.5 text-rose-600" />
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
        <div className="flex items-center justify-between p-4 bg-white border border-slate-200/80 rounded-2xl text-xs text-slate-600 shadow-xs">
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
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:pointer-events-none text-slate-700 border border-slate-200 cursor-pointer transition-colors"
            >
              <ChevronLeft className="size-4" />
            </button>

            <span className="px-2.5 font-mono text-[#0b1c30] font-bold">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:pointer-events-none text-slate-700 border border-slate-200 cursor-pointer transition-colors"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedBooking(null);
          }}
        >
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/75">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-blue-50 border border-blue-200 text-[#0059bb] flex items-center justify-center">
                  <CalendarClock className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30]">
                    Booking #{selectedBooking.ref || selectedBooking.row}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Received: {selectedBooking.received || 'Live via Web Portal'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                  Customer &amp; Contact
                </div>
                <div className="text-sm font-bold text-[#0b1c30]">{selectedBooking.name}</div>
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <div>
                    <span className="text-slate-400">Phone: </span>
                    <span className="font-mono text-slate-800 font-semibold">{selectedBooking.phone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Email: </span>
                    <span className="text-slate-800 truncate">{selectedBooking.email || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                  Service Request Details
                </div>
                <div>
                  <span className="text-slate-400">Selected Service: </span>
                  <span className="font-semibold text-slate-800">{selectedBooking.service}</span>
                </div>
                <div>
                  <span className="text-slate-400">Device Description: </span>
                  <span className="text-slate-700">{selectedBooking.devices || 'Not specified'}</span>
                </div>
                <div>
                  <span className="text-slate-400">Problem Reported: </span>
                  <p className="text-slate-700 mt-1 p-2.5 rounded-xl bg-white border border-slate-200">
                    {selectedBooking.problem || 'No specific description provided.'}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                  Logistics &amp; Scheduling
                </div>
                <div>
                  <span className="text-slate-400">Mode: </span>
                  <span className="font-semibold text-slate-800">
                    {selectedBooking.type === 'doorstep' ? 'Doorstep Technician Pickup' : 'Walk-in Diagnostic Center'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Preferred Date &amp; Slot: </span>
                  <span className="text-slate-800 font-mono font-medium">{selectedBooking.date} ({selectedBooking.slot})</span>
                </div>
                <div>
                  <span className="text-slate-400">Area: </span>
                  <span className="text-slate-800">{selectedBooking.area || 'Bengaluru'}</span>
                </div>
                {selectedBooking.address && (
                  <div>
                    <span className="text-slate-400">Full Address: </span>
                    <span className="text-slate-700">{selectedBooking.address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50/75 flex items-center justify-between">
              <div>
                {onDeleteBooking && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedBooking;
                      setSelectedBooking(null);
                      setBookingToDelete(target);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Cancel / Delete Ticket</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-slate-500">
                  Current Status: <strong className="text-[#0b1c30]">{selectedBooking.status || 'New'}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 border border-slate-200 cursor-pointer transition-colors"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSubmittingBooking) setIsCreatingBooking(false);
          }}
        >
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/75">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-blue-50 border border-blue-200 text-[#0059bb] flex items-center justify-center">
                  <CalendarClock className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30]">
                    Walk-in Diagnostic Intake
                  </h3>
                  <p className="text-xs text-slate-500">
                    Register a repair token directly for front-desk walk-in customers.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatingBooking(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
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
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newBookingForm.customerName}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, customerName: e.target.value })}
                    placeholder="e.g. Anand Sharma"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb]"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Mobile Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newBookingForm.customerPhone}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, customerPhone: e.target.value })}
                    placeholder="e.g. 9845012345"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb]"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newBookingForm.customerEmail}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, customerEmail: e.target.value })}
                    placeholder="customer@domain.com"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb]"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Service Mode
                  </label>
                  <select
                    value={newBookingForm.serviceMode}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, serviceMode: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0059bb] cursor-pointer"
                  >
                    <option value="walkin">🏢 Walk-in Front Desk Intake</option>
                    <option value="pickup">🚗 Doorstep Technician Pickup</option>
                  </select>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Device Model *
                  </label>
                  <input
                    type="text"
                    required
                    value={newBookingForm.deviceModel}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, deviceModel: e.target.value })}
                    placeholder="e.g. MacBook Pro M1 2020 / ThinkPad X1"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb]"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Service Category
                  </label>
                  <select
                    value={newBookingForm.issueType}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, issueType: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0059bb] cursor-pointer"
                  >
                    <option value="Chip-Level Motherboard Diagnostics">Chip-Level Logic Board Diagnostics</option>
                    <option value="Display / Retina Screen Replacement">Display / Screen Replacement</option>
                    <option value="OEM Battery Replacement">OEM Battery Replacement</option>
                    <option value="Liquid Damage Recovery">Liquid Damage Chemical Bath & QC</option>
                    <option value="Thermal Overheating / Fan Service">Thermal Paste & Heat Sink Service</option>
                    <option value="OS Installation / SSD Upgrade">NVMe SSD Upgrade & Data Migration</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
                    Issue Description &amp; Symptoms
                  </label>
                  <textarea
                    rows={2}
                    value={newBookingForm.issueDescription}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, issueDescription: e.target.value })}
                    placeholder="No power, kernel panic on boot, blinking amber light..."
                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb]"
                  />
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50/75 flex items-center justify-between -mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
                <button
                  type="button"
                  onClick={() => setIsCreatingBooking(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold border border-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingBooking}
                  className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] disabled:opacity-50 text-white font-bold flex items-center gap-2 shadow-xs cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setBookingToDelete(null);
          }}
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c30]">
                  Cancel Repair Booking
                </h3>
                <p className="text-xs text-slate-500">
                  This action removes or cancels the active repair ticket.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="text-slate-500 text-[11px]">Booking Ticket:</div>
              <div className="font-bold text-[#0b1c30] text-sm">#{bookingToDelete.ref || bookingToDelete.row} - {bookingToDelete.name}</div>
              <div className="flex items-center gap-2 font-mono text-slate-500 text-[10px]">
                <span>{bookingToDelete.service}</span>
                <span>·</span>
                <span>{bookingToDelete.phone}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to cancel or delete this repair booking? The ticket will be removed from active dispatch schedules and archived in the immutable audit log.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setBookingToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 cursor-pointer disabled:opacity-50"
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
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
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
