import React, { useState, useMemo } from 'react';
import type { AdminDesktopQuote, DesktopQuoteStatus } from '../../types';
import { adminSetDesktopQuoteStatus } from '../../services/sheetService';
import { DesktopQuotePdfView, QuotePdfData } from '../quote/DesktopQuotePdfView';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { SearchInput } from '../ui/input';
import { Dialog, DialogHeader } from '../ui/dialog';
import {
  Monitor,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Printer,
  FileText,
  PhoneCall,
  MessageSquare,
  AlertCircle,
  Building2,
  Cpu,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  User,
  MapPin,
  Calendar,
  Send,
  Eye,
} from 'lucide-react';

interface DashboardDesktopQuotesViewProps {
  quotes: AdminDesktopQuote[];
  sessionToken: string;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

const DESKTOP_QUOTE_STATUSES: DesktopQuoteStatus[] = [
  'New',
  'Under Review',
  'Clarification Required',
  'Quotation Sent',
  'Approved',
  'Closed',
];

export const DashboardDesktopQuotesView: React.FC<DashboardDesktopQuotesViewProps> = ({
  quotes,
  sessionToken,
  onRefresh,
  isRefreshing = false,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedUsage, setSelectedUsage] = useState<string>('All');

  // Modal / Drawer state for viewing full specifications
  const [inspectingQuote, setInspectingQuote] = useState<AdminDesktopQuote | null>(null);
  const [inspectingPdfMode, setInspectingPdfMode] = useState<boolean>(false);

  // Status updating state
  const [updatingRow, setUpdatingRow] = useState<number | null>(null);
  const [notifyCustomerOnStatus, setNotifyCustomerOnStatus] = useState<boolean>(true);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string>('');
  const [actionErrorMsg, setActionErrorMsg] = useState<string>('');

  // Filtered quotes
  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => {
      const qRef = (q.ref || '').toLowerCase();
      const qName = (q.name || '').toLowerCase();
      const qPhone = (q.phone || '').toLowerCase();
      const qEmail = (q.email || '').toLowerCase();
      const qCompany = (q.company || '').toLowerCase();
      const qLoc = (q.location || '').toLowerCase();
      const query = searchQuery.toLowerCase().trim();

      const matchesSearch =
        !query ||
        qRef.includes(query) ||
        qName.includes(query) ||
        qPhone.includes(query) ||
        qEmail.includes(query) ||
        qCompany.includes(query) ||
        qLoc.includes(query);

      const matchesStatus =
        selectedStatus === 'All' ||
        (q.status || 'New').toLowerCase() === selectedStatus.toLowerCase();

      const matchesUsage =
        selectedUsage === 'All' ||
        (q.primaryUsage || '').toLowerCase().includes(selectedUsage.toLowerCase());

      return matchesSearch && matchesStatus && matchesUsage;
    });
  }, [quotes, searchQuery, selectedStatus, selectedUsage]);

  // Statistics
  const stats = useMemo(() => {
    const total = quotes.length;
    const newCount = quotes.filter((q) => (q.status || 'New') === 'New').length;
    const reviewCount = quotes.filter((q) => q.status === 'Under Review').length;
    const sentCount = quotes.filter((q) => q.status === 'Quotation Sent').length;
    const totalUnits = quotes.reduce((acc, q) => acc + (Number(q.quantity) || 1), 0);
    return { total, newCount, reviewCount, sentCount, totalUnits };
  }, [quotes]);

  const handleUpdateStatus = async (
    quote: AdminDesktopQuote,
    newStatus: string,
    notify: boolean = notifyCustomerOnStatus
  ) => {
    if (!sessionToken || !quote.row) return;

    setUpdatingRow(quote.row);
    setActionSuccessMsg('');
    setActionErrorMsg('');

    try {
      const res = await adminSetDesktopQuoteStatus(
        sessionToken,
        quote.row,
        quote.phone,
        newStatus,
        notify
      );

      if (res.ok) {
        setActionSuccessMsg(
          `Status for ${quote.ref} updated to "${newStatus}"${res.emailed ? ' and customer notified via email.' : '.'}`
        );
        onRefresh();
        if (inspectingQuote && inspectingQuote.row === quote.row) {
          setInspectingQuote({ ...inspectingQuote, status: newStatus });
        }
      } else {
        setActionErrorMsg(res.error || 'Failed to update quote status in Google Sheets.');
      }
    } catch (err: any) {
      console.error('Status update failed:', err);
      setActionErrorMsg('Network error while persisting status update.');
    } finally {
      setUpdatingRow(null);
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'New':
        return 'bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/30';
      case 'Under Review':
        return 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30';
      case 'Clarification Required':
        return 'bg-orange-50 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-500/30';
      case 'Quotation Sent':
        return 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30';
      case 'Approved':
        return 'bg-teal-50 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-500/30';
      case 'Closed':
        return 'bg-slate-100 dark:bg-slate-500/20 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-500/30';
      default:
        return 'bg-slate-100 dark:bg-slate-500/20 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-500/30';
    }
  };

  // Convert AdminDesktopQuote to printable QuotePdfData
  const getPdfData = (q: AdminDesktopQuote): QuotePdfData => {
    return {
      ref: q.ref,
      received: q.received,
      status: q.status || 'New',
      name: q.name,
      phone: q.phone,
      email: q.email,
      company: q.company,
      location: q.location,
      primaryUsage: q.primaryUsage,
      configPref: q.configPref,
      budget: q.budget,
      quantity: q.quantity,
      cpu: q.cpu || 'Recommend best option',
      motherboard: q.motherboard || 'Recommend compatible chipset',
      ram: q.ram,
      primaryStorage: q.primaryStorage,
      secondaryStorage: q.secondaryStorage,
      gpu: q.gpu,
      psu: q.psu,
      cabinet: q.cabinet,
      cooling: q.cooling,
      monitor: q.monitor,
      peripherals: q.peripherals,
      connectivity: q.connectivity,
      osSoftware: q.os,
      warranty: q.warranty,
      delivery: q.delivery,
      requiredDate: q.requiredDate,
      additionalNotes: q.additionalNotes,
      gst: q.gst,
    };
  };

  // If viewing printable PDF mode
  if (inspectingPdfMode && inspectingQuote) {
    return (
      <div className="p-4 sm:p-8">
        <DesktopQuotePdfView
          quote={getPdfData(inspectingQuote)}
          onBack={() => setInspectingPdfMode(false)}
          showBack={true}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Title & Refresh Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Monitor className="size-6 text-[#0059bb] dark:text-blue-400" />
            <span>Assembled Desktop Quotes</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-500/20 text-[#0059bb] dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 font-mono font-bold">
              {quotes.length} Total
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Customer-submitted PC specifications, custom rig enquiries, and bulk corporate fleets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 bg-white dark:bg-[#0e1d33] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <RefreshCw className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </Button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            Total Quote Inquiries
          </span>
          <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">{stats.total}</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Across all categories</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-[#0059bb] dark:text-blue-400 uppercase tracking-wider block">
            New / Unreviewed
          </span>
          <span className="text-2xl font-bold font-mono text-[#0059bb] dark:text-blue-400">{stats.newCount}</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Requires engineering review</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">
            Under Review
          </span>
          <span className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">{stats.reviewCount}</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Parts checking in progress</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
            Total Desktops Requested
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{stats.totalUnits} Units</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Cumulative hardware volume</span>
        </div>
      </div>

      {/* Action Banners */}
      {actionSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{actionSuccessMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionSuccessMsg('')}
            className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {actionErrorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{actionErrorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionErrorMsg('')}
            className="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters & Search Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ref, customer, phone, company..."
            className="bg-white dark:bg-[#071324] border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
          />
        </div>

        <div className="w-full sm:w-auto flex flex-wrap items-center gap-2.5">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span>Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-white dark:bg-[#071324] border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              <option value="All" className="dark:bg-[#071324]">All Statuses</option>
              {DESKTOP_QUOTE_STATUSES.map((st) => (
                <option key={st} value={st} className="dark:bg-[#071324]">
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Usage Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span>Usage:</span>
            <select
              value={selectedUsage}
              onChange={(e) => setSelectedUsage(e.target.value)}
              className="bg-white dark:bg-[#071324] border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              <option value="All" className="dark:bg-[#071324]">All Categories</option>
              <option value="Office" className="dark:bg-[#071324]">Office &amp; Business</option>
              <option value="Gaming" className="dark:bg-[#071324]">Gaming</option>
              <option value="CAD" className="dark:bg-[#071324]">CAD / Engineering / 3D</option>
              <option value="Corporate" className="dark:bg-[#071324]">Corporate Bulk</option>
              <option value="Programming" className="dark:bg-[#071324]">Programming</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quotes Table */}
      <div className="rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#071324] text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200/80 dark:border-[#1e2d42] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Quote Ref / Date</th>
                <th className="py-3.5 px-4">Customer &amp; Contact</th>
                <th className="py-3.5 px-4">Usage &amp; Budget</th>
                <th className="py-3.5 px-4">Core Components</th>
                <th className="py-3.5 px-4">Qty</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1e2d42] text-slate-700 dark:text-slate-300">
              {filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 dark:text-slate-500">
                    <Monitor className="size-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No desktop quote requests found</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      {searchQuery || selectedStatus !== 'All'
                        ? 'Try clearing your search filters'
                        : 'Customer submissions will automatically appear here once submitted'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredQuotes.map((q, idx) => {
                  const isUpdating = updatingRow === q.row;
                  const waUrl = `https://wa.me/91${(q.phone || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                    `Hi ${q.name}, this is IT Kingdom Bengaluru regarding your custom desktop quote request (${q.ref}).`
                  )}`;

                  return (
                    <tr
                      key={q.ref || idx}
                      className="hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Ref & Date */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-[#0059bb] dark:text-blue-400 block">{q.ref}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock className="size-3" />
                          <span>{q.received}</span>
                        </span>
                      </td>

                      {/* Customer */}
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 dark:text-white block">{q.name}</span>
                        <span className="text-slate-600 dark:text-slate-400 block">{q.phone}</span>
                        {q.company ? (
                          <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium flex items-center gap-1">
                            <Building2 className="size-3" />
                            <span>{q.company}</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500">{q.location}</span>
                        )}
                      </td>

                      {/* Usage & Budget */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block">{q.primaryUsage}</span>
                        <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                          {q.budget}
                        </span>
                      </td>

                      {/* Components brief */}
                      <td className="py-3.5 px-4 max-w-[200px] truncate">
                        <span className="text-slate-800 dark:text-slate-300 font-medium block truncate">
                          {q.cpu || 'CPU not specified'}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                          {q.ram} | {q.primaryStorage}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate">
                          {q.gpu || 'Standard Graphics'}
                        </span>
                      </td>

                      {/* Quantity */}
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 font-mono font-bold text-xs">
                          {q.quantity || 1}
                        </span>
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-3.5 px-4">
                        <div className="relative inline-block">
                          <select
                            disabled={isUpdating}
                            value={q.status || 'New'}
                            onChange={(e) => handleUpdateStatus(q, e.target.value)}
                            className={`text-[11px] font-bold rounded-lg px-2.5 py-1 border appearance-none pr-6 cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500 ${getStatusBadgeVariant(
                              q.status || 'New'
                            )}`}
                          >
                            {DESKTOP_QUOTE_STATUSES.map((st) => (
                              <option key={st} value={st} className="bg-white dark:bg-[#0b1c30] text-slate-800 dark:text-slate-200">
                                {st}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="size-3 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Inspect Full Specs Button */}
                          <button
                            type="button"
                            title="View Full Specifications"
                            onClick={() => setInspectingQuote(q)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-slate-800 dark:hover:bg-blue-600 text-slate-600 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
                          >
                            <Eye className="size-3.5" />
                          </button>

                          {/* Print / Save PDF Button */}
                          <button
                            type="button"
                            title="Generate / Print PDF Specification"
                            onClick={() => {
                              setInspectingQuote(q);
                              setInspectingPdfMode(true);
                            }}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-600 hover:text-white dark:bg-slate-800 dark:hover:bg-emerald-600 text-slate-600 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
                          >
                            <Printer className="size-3.5" />
                          </button>

                          {/* WhatsApp Customer Link */}
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Chat on WhatsApp"
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 hover:text-white dark:bg-slate-800 dark:hover:bg-emerald-600 text-emerald-700 dark:text-emerald-400 dark:hover:text-white transition-colors cursor-pointer border border-emerald-200 dark:border-slate-700"
                          >
                            <MessageSquare className="size-3.5" />
                          </a>

                          {/* Phone Call Link */}
                          <a
                            href={`tel:${q.phone}`}
                            title="Call Customer"
                            className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 hover:text-white dark:bg-slate-800 dark:hover:bg-blue-600 text-[#0059bb] dark:text-blue-400 dark:hover:text-white transition-colors cursor-pointer border border-blue-200 dark:border-slate-700"
                          >
                            <PhoneCall className="size-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Specification Inspection Modal */}
      {inspectingQuote && !inspectingPdfMode && (
        <Dialog isOpen={Boolean(inspectingQuote)} onClose={() => setInspectingQuote(null)} maxWidth="lg">
          <DialogHeader
            theme="navy"
            title={`Desktop Quote — ${inspectingQuote.ref}`}
            subtitle={`Submitted on ${inspectingQuote.received}`}
            icon={<Cpu className="size-5 text-blue-400" />}
            onClose={() => setInspectingQuote(null)}
          />

          <div className="p-6 space-y-6 text-xs text-slate-700 dark:text-slate-300 max-h-[75vh] overflow-y-auto">
            {/* Top Customer Info */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                  Customer
                </span>
                <span className="text-base font-bold text-slate-900 dark:text-white block">{inspectingQuote.name}</span>
                <span className="text-slate-600 dark:text-slate-400">
                  {inspectingQuote.phone} &nbsp;|&nbsp; {inspectingQuote.email || 'No email provided'}
                </span>
                {inspectingQuote.company && (
                  <p className="text-amber-700 dark:text-amber-300 font-medium mt-0.5">Company: {inspectingQuote.company}</p>
                )}
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Location: {inspectingQuote.location}</p>
                {inspectingQuote.gst && (
                  <p className="text-slate-500 dark:text-slate-400">GSTIN / Billing: {inspectingQuote.gst}</p>
                )}
              </div>

              <div className="sm:text-right">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                  Current Status
                </span>
                <Badge
                  variant="surface"
                  size="default"
                  className={`font-bold mt-1 ${getStatusBadgeVariant(inspectingQuote.status || 'New')}`}
                >
                  {inspectingQuote.status || 'New'}
                </Badge>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2 font-mono">
                  Units: <strong className="text-slate-900 dark:text-white">{inspectingQuote.quantity || 1}</strong>
                </p>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                  Budget: {inspectingQuote.budget}
                </p>
              </div>
            </div>

            {/* Specification Grid */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-2">
                Hardware Specifications
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Primary Usage</span>
                  <span className="text-slate-900 dark:text-slate-200 font-bold">{inspectingQuote.primaryUsage}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Config Preference</span>
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.configPref}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Processor (CPU)</span>
                  <span className="text-slate-900 dark:text-slate-200 font-bold">{inspectingQuote.cpu || 'Not specified'}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Motherboard</span>
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.motherboard || 'Recommend compatible'}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">RAM (Memory)</span>
                  <span className="text-slate-900 dark:text-slate-200 font-bold">{inspectingQuote.ram}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Primary Storage</span>
                  <span className="text-slate-900 dark:text-slate-200 font-bold">{inspectingQuote.primaryStorage}</span>
                </div>

                {inspectingQuote.secondaryStorage && inspectingQuote.secondaryStorage !== 'None' && (
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                    <span className="text-slate-500 font-semibold block text-[11px]">Secondary Storage</span>
                    <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.secondaryStorage}</span>
                  </div>
                )}

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Graphics (GPU)</span>
                  <span className="text-slate-900 dark:text-slate-200 font-bold">{inspectingQuote.gpu}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Power Supply (PSU)</span>
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.psu}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Cabinet / Chassis</span>
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.cabinet}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">CPU Cooling</span>
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.cooling}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Monitor</span>
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.monitor}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Peripherals</span>
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.peripherals}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Connectivity</span>
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.connectivity}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Operating System</span>
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.os}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Warranty &amp; Delivery</span>
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.warranty} | {inspectingQuote.delivery}</span>
                </div>
              </div>

              {inspectingQuote.additionalNotes && (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold block text-[11px]">Additional Notes / BOM</span>
                  <p className="text-slate-800 dark:text-slate-200 mt-1 whitespace-pre-wrap">{inspectingQuote.additionalNotes}</p>
                </div>
              )}
            </div>

            {/* Quick Status Updater */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <span className="text-xs font-bold text-slate-900 dark:text-white block">Update Quotation Status</span>
              <div className="flex flex-wrap items-center gap-2">
                {DESKTOP_QUOTE_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={updatingRow === inspectingQuote.row || inspectingQuote.status === st}
                    onClick={() => handleUpdateStatus(inspectingQuote, st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      inspectingQuote.status === st
                        ? 'bg-[#0059bb] text-white shadow-xs'
                        : 'bg-slate-200/70 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyCustomerOnStatus}
                  onChange={(e) => setNotifyCustomerOnStatus(e.target.checked)}
                  className="rounded text-blue-500 cursor-pointer"
                />
                <span>Send automated customer notification email on status change</span>
              </label>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setInspectingPdfMode(true)}
              className="inline-flex items-center gap-1.5 bg-[#0059bb] hover:bg-[#004799] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Printer className="size-3.5" />
              <span>Print / Download PDF</span>
            </button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setInspectingQuote(null)}
              className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Close
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
};
