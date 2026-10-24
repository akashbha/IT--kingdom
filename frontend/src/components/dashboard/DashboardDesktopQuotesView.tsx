import React, { useState, useMemo, useEffect, useRef } from 'react';
import type { AdminDesktopQuote, DesktopQuoteStatus } from '../../types';
import { adminUpdateDesktopQuote } from '../../services/sheetService';
import { DesktopQuotePdfView, QuotePdfData } from '../quote/DesktopQuotePdfView';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { SearchInput } from '../ui/input';
import { Dialog, DialogHeader } from '../ui/dialog';
import { useSettings } from '../../context/SettingsContext';
import { resolveWhatsAppNumber, buildWhatsAppUrl } from '../../lib/content';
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
  Save,
  Check,
  X,
  Share2,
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
  const { settings } = useSettings();
  const configuredWhatsApp = resolveWhatsAppNumber(settings);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedUsage, setSelectedUsage] = useState<string>('All');

  // Modal / Drawer state
  const [inspectingQuote, setInspectingQuote] = useState<AdminDesktopQuote | null>(null);
  const [inspectingPdfMode, setInspectingPdfMode] = useState<boolean>(false);

  // Drawer edit state
  const [drawerStatus, setDrawerStatus] = useState<string>('New');
  const [drawerAdminNotes, setDrawerAdminNotes] = useState<string>('');
  const [drawerPdfDriveUrl, setDrawerPdfDriveUrl] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [showWhatsAppTemplates, setShowWhatsAppTemplates] = useState<boolean>(false);

  // 5.5-second status toast state
  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(message);
    setToastType(type);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage('');
    }, 5500); // exactly 5.5 seconds
  };

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  // Sync drawer state when inspecting quote changes
  useEffect(() => {
    if (inspectingQuote) {
      setDrawerStatus(inspectingQuote.status || 'New');
      setDrawerAdminNotes(inspectingQuote.adminNotes || '');
      setDrawerPdfDriveUrl(inspectingQuote.pdfDriveUrl || '');
      setShowWhatsAppTemplates(false);
    }
  }, [inspectingQuote]);

  // Filtered quotes
  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => {
      const qRef = (q.quoteId || q.ref || '').toLowerCase();
      const qName = (q.customerName || q.name || '').toLowerCase();
      const qPhone = (q.phone || '').toLowerCase();
      const qEmail = (q.email || '').toLowerCase();
      const qCompany = (q.companyName || q.company || '').toLowerCase();
      const qLoc = (q.location || q.area || '').toLowerCase();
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

      const matchesCategory =
        selectedCategory === 'All' ||
        (q.category || '').toLowerCase() === selectedCategory.toLowerCase() ||
        (q.category || '').toLowerCase().includes(selectedCategory.toLowerCase()) ||
        (q.useCase || '').toLowerCase().includes(selectedCategory.toLowerCase());

      const matchesUsage =
        selectedUsage === 'All' ||
        (q.useCase || q.primaryUsage || '').toLowerCase().includes(selectedUsage.toLowerCase());

      return matchesSearch && matchesStatus && matchesCategory && matchesUsage;
    });
  }, [quotes, searchQuery, selectedStatus, selectedUsage]);

  // Statistics
  const stats = useMemo(() => {
    const total = quotes.length;
    const newCount = quotes.filter((q) => (q.status || 'New') === 'New').length;
    const reviewCount = quotes.filter((q) => q.status === 'Under Review').length;
    const sentCount = quotes.filter((q) => q.status === 'Quotation Sent').length;
    const totalUnits = quotes.reduce((acc, q) => acc + (Number(q.quantity || q.qty) || 1), 0);
    return { total, newCount, reviewCount, sentCount, totalUnits };
  }, [quotes]);

  const handleSaveDrawer = async (notify: boolean) => {
    if (!inspectingQuote) return;
    const targetRef = inspectingQuote.quoteId || inspectingQuote.ref || inspectingQuote.phone;

    setIsSaving(true);
    try {
      const res = await adminUpdateDesktopQuote(sessionToken, targetRef, {
        status: drawerStatus,
        adminNotes: drawerAdminNotes,
        pdfDriveUrl: drawerPdfDriveUrl,
        notify,
      });

      if (res.ok) {
        const msg = notify
          ? `Quote #${targetRef} updated to '${drawerStatus}' — customer notified`
          : `Quote #${targetRef} updated as draft`;
        triggerToast(msg, 'success');
        onRefresh();

        // Update local inspecting object
        setInspectingQuote((prev) =>
          prev
            ? {
                ...prev,
                status: drawerStatus,
                adminNotes: drawerAdminNotes,
                pdfDriveUrl: drawerPdfDriveUrl,
              }
            : null
        );
      } else {
        triggerToast(res.error || 'Failed to update quotation.', 'error');
      }
    } catch (err: any) {
      console.error('Save quote error:', err);
      triggerToast('Network error while saving quote.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'New':
        return 'bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/30';
      case 'Under Review':
        return 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30';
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
      ref: q.quoteId || q.ref,
      received: q.received || q.time,
      status: q.status || 'New',
      name: q.customerName || q.name,
      phone: q.phone,
      email: q.email,
      company: q.companyName || q.company,
      location: q.location || q.area,
      primaryUsage: q.useCase || q.primaryUsage,
      configPref: q.configPref || 'Custom Component Specification',
      workloadTier: q.workloadTier || q.targetTier || 'Standard Productivity',
      quantity: q.quantity || q.qty,
      cpu: q.cpu || 'Recommend best option',
      motherboard: q.motherboard || q.mobo || 'Recommend compatible chipset',
      ram: q.ram,
      primaryStorage: q.primaryStorage || q.ssd,
      secondaryStorage: q.secondaryStorage || q.hdd,
      gpu: q.gpu,
      psu: q.psu,
      cabinet: q.cabinet || q.case,
      cooling: q.cooling || q.cooler,
      monitor: q.monitor,
      peripherals: q.peripherals,
      connectivity: q.connectivity || q.wifi,
      osSoftware: q.os,
      warranty: q.warranty,
      delivery: q.delivery,
      requiredDate: q.requiredDate || '',
      additionalNotes: q.adminNotes ? `${q.additionalNotes || ''}\n\n[Technician Notes]: ${q.adminNotes}` : q.additionalNotes,
      gst: q.gstin || q.gst,
    };
  };

  // WhatsApp Follow-up Message Templates (Zero prices, zero payment references)
  const getWhatsAppTemplates = (q: AdminDesktopQuote) => {
    const name = q.customerName || q.name || 'Customer';
    const ref = q.quoteId || q.ref;
    const trackUrl = `${window.location.origin}/custom-desktop-quote/track/${ref}`;

    return [
      {
        id: 'clarification',
        label: '1. Ask for Clarification',
        text: `Hi ${name}, this is IT Kingdom Bengaluru regarding your custom desktop quote request (${ref}). We would like to clarify a couple of details on your component preferences to give you the most accurate build specification and compatibility check. Could we speak for a few minutes?`,
      },
      {
        id: 'revised',
        label: '2. Send Quotation Ready',
        text: `Hi ${name}, your custom desktop quotation (${ref}) from IT Kingdom Bengaluru is ready! You can review your build specifications and track live progress here: ${trackUrl}. Please call or WhatsApp us to review.`,
      },
      {
        id: 'approval',
        label: '3. Ready for Approval',
        text: `Hi ${name}, your custom desktop build specification (${ref}) has been finalized and is ready for your approval! Please review and confirm to begin assembly: ${trackUrl}`,
      },
      {
        id: 'reminder',
        label: '4. Build Review Follow-up',
        text: `Hi ${name}, this is a gentle follow-up regarding your custom desktop quote ${ref} from IT Kingdom Bengaluru. Please let us know if you need any adjustments or if you are ready to proceed with assembly.`,
      },
    ];
  };

  const handleLaunchWhatsAppTemplate = (phone: string, text: string) => {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    const url = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setShowWhatsAppTemplates(false);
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
      {/* 5.5-Second Persistent Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 shadow-md transition-all duration-300 animate-in fade-in slide-in-from-top-2 ${
            toastType === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-600/40 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/80 border-rose-200 dark:border-rose-600/40 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toastType === 'success' ? (
              <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="size-5 shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <span className="text-xs font-semibold">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-xs font-medium cursor-pointer"
            aria-label="Dismiss toast"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Top Title & Refresh Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Monitor className="size-6 text-[#0059bb] dark:text-blue-400" />
            <span>Custom PC Quotes Workbench</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-500/20 text-[#0059bb] dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 font-mono font-bold">
              {quotes.length} Total
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            "Build Your Desktop" customer inquiries, atomic reference numbers, hardware specs, and pricing reviews.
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
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Requires parts checking</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">
            Under Review
          </span>
          <span className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">{stats.reviewCount}</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Pricing &amp; quote in prep</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
            Total Desktops Requested
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{stats.totalUnits} Units</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Cumulative hardware volume</span>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by quoteId, customer, phone..."
            className="bg-white dark:bg-[#071324] border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
          />
        </div>

        <div className="w-full sm:w-auto flex flex-wrap items-center gap-2.5">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span>Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white dark:bg-[#071324] border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              <option value="All" className="dark:bg-[#071324]">All 4 Categories</option>
              <option value="office-business" className="dark:bg-[#071324]">Office &amp; Business PCs</option>
              <option value="gaming-pc" className="dark:bg-[#071324]">Gaming PCs</option>
              <option value="design-workstation" className="dark:bg-[#071324]">Design &amp; Workstations</option>
              <option value="bulk-corporate" className="dark:bg-[#071324]">Bulk Corporate Orders</option>
            </select>
          </div>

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
              <option value="All" className="dark:bg-[#071324]">All Use Cases</option>
              <option value="Gaming" className="dark:bg-[#071324]">Gaming</option>
              <option value="4K Editing" className="dark:bg-[#071324]">4K Editing / Color Grading</option>
              <option value="CAD" className="dark:bg-[#071324]">CAD / Revit / Engineering</option>
              <option value="3D" className="dark:bg-[#071324]">3D Rendering / Blender</option>
              <option value="Office" className="dark:bg-[#071324]">Office / Accounting</option>
              <option value="AI" className="dark:bg-[#071324]">AI / Machine Learning</option>
              <option value="Streaming" className="dark:bg-[#071324]">Streaming / Content Creation</option>
            </select>
          </div>
        </div>
      </div>

      {/* Aligned Quotes Table: quoteId, customerName, phone, useCase, tier, status, updatedAt */}
      <div className="rounded-2xl bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#071324] text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200/80 dark:border-[#1e2d42] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Quote ID</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Customer Name</th>
                <th className="py-3.5 px-4">Phone</th>
                <th className="py-3.5 px-4">Use Case</th>
                <th className="py-3.5 px-4">Budget / Tier</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Updated At</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1e2d42] text-slate-700 dark:text-slate-300">
              {filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 dark:text-slate-500">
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
                  const qId = q.quoteId || q.ref;
                  const cName = q.customerName || q.name;
                  const uCase = q.useCase || q.primaryUsage;
                  const bRange = q.workloadTier || q.targetTier || q.configPref || 'Standard';
                  const upAt = q.updatedAt || q.received || q.time || '—';

                  const cleanPhone = (q.phone || '').replace(/\D/g, '').slice(-10);
                  const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
                    `Hi ${cName}, this is IT Kingdom Bengaluru regarding your custom desktop quote request (${qId}).`
                  )}`;

                  return (
                    <tr
                      key={qId || idx}
                      className="hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Quote ID */}
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => setInspectingQuote(q)}
                          className="font-mono font-bold text-[#0059bb] dark:text-blue-400 hover:underline cursor-pointer block"
                        >
                          {qId}
                        </button>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                          Qty: {q.quantity || q.qty || 1}
                        </span>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        {(() => {
                          const catSlug = String(q.category || q.useCase || '').toLowerCase();
                          if (catSlug.includes('game') || catSlug === 'gaming-pc') {
                            return <Badge variant="surface" size="sm" className="bg-orange-50 dark:bg-orange-950/40 text-[#cd4811] dark:text-orange-400 border border-orange-200 dark:border-orange-800 text-[10px] font-bold">Gaming</Badge>;
                          }
                          if (catSlug.includes('design') || catSlug.includes('workstation') || catSlug.includes('render') || catSlug === 'design-workstation') {
                            return <Badge variant="surface" size="sm" className="bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-[10px] font-bold">Workstation</Badge>;
                          }
                          if (catSlug.includes('bulk') || catSlug.includes('corporate') || catSlug === 'bulk-corporate') {
                            return <Badge variant="surface" size="sm" className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">Corporate</Badge>;
                          }
                          return <Badge variant="surface" size="sm" className="bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-400 border border-blue-200 dark:border-blue-800 text-[10px] font-bold">Office</Badge>;
                        })()}
                      </td>

                      {/* Customer Name */}
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                        <span>{cName}</span>
                        {(q.companyName || q.company) && (
                          <span className="text-[10px] text-amber-700 dark:text-amber-400 block font-normal">
                            {q.companyName || q.company}
                          </span>
                        )}
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">
                        {q.phone}
                      </td>

                      {/* Use Case */}
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-800 dark:text-slate-200 block">{uCase}</span>
                        {q.cpu && (
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate max-w-[150px]">
                            {q.cpu}
                          </span>
                        )}
                      </td>

                      {/* Workload / Tier */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                          {bRange}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <Badge
                          variant="surface"
                          size="sm"
                          className={`font-semibold cursor-pointer ${getStatusBadgeVariant(q.status || 'New')}`}
                          onClick={() => setInspectingQuote(q)}
                        >
                          {q.status || 'New'}
                        </Badge>
                      </td>

                      {/* Updated At */}
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 text-[11px] whitespace-nowrap">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          <span>{upAt}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Inspect / Edit Drawer */}
                          <button
                            type="button"
                            title="Open Workbench Drawer"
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
                            title="Quick WhatsApp message"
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

      {/* ≤3-Step Detail & Action Drawer (Dialog) */}
      {inspectingQuote && !inspectingPdfMode && (
        <Dialog isOpen={Boolean(inspectingQuote)} onClose={() => setInspectingQuote(null)} maxWidth="xl">
          <DialogHeader
            theme="navy"
            title={`Quote Workbench — ${inspectingQuote.quoteId || inspectingQuote.ref}`}
            subtitle={`Customer: ${inspectingQuote.customerName || inspectingQuote.name} · Submitted: ${inspectingQuote.received || inspectingQuote.time}`}
            icon={<Cpu className="size-5 text-blue-400" />}
            onClose={() => setInspectingQuote(null)}
          />

          <div className="p-6 space-y-6 text-xs text-slate-700 dark:text-slate-300 max-h-[75vh] overflow-y-auto">
            {/* Step 1: Customer & Hardware Overview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <User className="size-3.5 text-blue-500" />
                  <span>Step 1: Customer &amp; Build Requirement</span>
                </span>
                <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                  Tier: {inspectingQuote.workloadTier || inspectingQuote.targetTier || inspectingQuote.configPref || 'Standard'} · Qty: {inspectingQuote.quantity || inspectingQuote.qty || 1}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 font-medium">Customer:</span>{' '}
                  <strong className="text-slate-900 dark:text-white">{inspectingQuote.customerName || inspectingQuote.name}</strong>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Phone:</span>{' '}
                  <strong className="font-mono text-slate-900 dark:text-white">{inspectingQuote.phone}</strong>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Email:</span>{' '}
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.email || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Location:</span>{' '}
                  <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.location || inspectingQuote.area || 'Bengaluru'}</span>
                </div>
                {(inspectingQuote.companyName || inspectingQuote.company) && (
                  <div>
                    <span className="text-slate-500 font-medium">Company:</span>{' '}
                    <span className="text-amber-700 dark:text-amber-300">{inspectingQuote.companyName || inspectingQuote.company}</span>
                  </div>
                )}
                {(inspectingQuote.gstin || inspectingQuote.gst) && (
                  <div>
                    <span className="text-slate-500 font-medium">GSTIN:</span>{' '}
                    <span className="font-mono text-slate-800 dark:text-slate-200">{inspectingQuote.gstin || inspectingQuote.gst}</span>
                  </div>
                )}
              </div>

              {/* Hardware Spec Grid */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold block">
                  Requested Hardware Specification
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500 block">Use Case</span>
                    <strong className="text-slate-900 dark:text-white">{inspectingQuote.useCase || inspectingQuote.primaryUsage}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">CPU</span>
                    <strong className="text-slate-900 dark:text-white">{inspectingQuote.cpu || 'Not specified'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Motherboard</span>
                    <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.motherboard || inspectingQuote.mobo || 'Recommended'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">RAM</span>
                    <strong className="text-slate-900 dark:text-white">{inspectingQuote.ram || 'Not specified'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Storage</span>
                    <strong className="text-slate-900 dark:text-white">{inspectingQuote.primaryStorage || inspectingQuote.ssd || 'Not specified'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">GPU</span>
                    <strong className="text-slate-900 dark:text-white">{inspectingQuote.gpu || 'Standard / Integrated'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">PSU</span>
                    <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.psu || 'Recommended wattage'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Cabinet</span>
                    <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.cabinet || inspectingQuote.case || 'Recommended'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Cooler</span>
                    <span className="text-slate-800 dark:text-slate-200">{inspectingQuote.cooling || inspectingQuote.cooler || 'Stock / Air'}</span>
                  </div>
                </div>

                {(inspectingQuote.specialRequirements || inspectingQuote.additionalNotes || inspectingQuote.notes) && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px]">
                    <span className="text-slate-500 block">Customer Special Requirements:</span>
                    <p className="text-slate-800 dark:text-slate-200 italic mt-0.5">
                      "{inspectingQuote.specialRequirements || inspectingQuote.additionalNotes || inspectingQuote.notes}"
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Step 2: Workbench Editor (Status, Estimated Total, Admin Notes, PDF URL) */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="size-3.5 text-blue-500" />
                  <span>Step 2: Quotation Review &amp; Pricing Update</span>
                </span>
                <span className="text-[11px] text-slate-400">Underlying state auto-syncs to Sheets &amp; MongoDB</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Status Selector */}
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Quotation Status
                  </label>
                  <select
                    value={drawerStatus}
                    onChange={(e) => setDrawerStatus(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    {DESKTOP_QUOTE_STATUSES.map((st) => (
                      <option key={st} value={st} className="dark:bg-[#071324]">
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Technician / Admin Notes */}
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Technician / Engineer Notes &amp; BOM Adjustments
                </label>
                <textarea
                  rows={3}
                  value={drawerAdminNotes}
                  onChange={(e) => setDrawerAdminNotes(e.target.value)}
                  placeholder="Notes explaining compatibility check, recommended upgrades, warranty coverage, or delivery timeline..."
                  className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* PDF Drive URL (Optional) */}
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Quotation PDF Drive Link (Optional)
                </label>
                <input
                  type="url"
                  value={drawerPdfDriveUrl}
                  onChange={(e) => setDrawerPdfDriveUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/d/..."
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Step 3: Dual Actions & WhatsApp Follow-up */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Send className="size-3.5 text-blue-500" />
                  <span>Step 3: Save &amp; Dispatch or WhatsApp Follow-up</span>
                </span>
              </div>

              {/* WhatsApp Quick Follow-up Section */}
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-600/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <MessageSquare className="size-4" />
                    <span>Contact Customer on WhatsApp</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowWhatsAppTemplates(!showWhatsAppTemplates)}
                    className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <span>{showWhatsAppTemplates ? 'Hide Templates' : 'Choose 4 Quick Templates'}</span>
                    <ChevronDown className={`size-3.5 transition-transform ${showWhatsAppTemplates ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {showWhatsAppTemplates && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-emerald-200 dark:border-emerald-700/50">
                    {getWhatsAppTemplates(inspectingQuote).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleLaunchWhatsAppTemplate(inspectingQuote.phone, t.text)}
                        className="text-left p-2.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-emerald-100/50 dark:hover:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800 text-xs transition-colors cursor-pointer"
                      >
                        <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1">{t.label}</span>
                        <p className="text-[10px] text-slate-600 dark:text-slate-400 line-clamp-2">{t.text}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Modal / Drawer Footer with Save Actions & Dynamic WhatsApp Number */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Resolved WhatsApp Number from Settings */}
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <span className="font-medium">Store WhatsApp:</span>
              <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                +{configuredWhatsApp || 'Not configured'}
              </strong>
              <span className="text-[10px] text-slate-400">(SiteSettings)</span>
            </div>

            {/* Save Buttons */}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSaving}
                onClick={() => handleSaveDrawer(false)}
                className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <Save className="size-3.5" />
                <span>Save as Draft</span>
              </Button>

              <Button
                type="button"
                variant="default"
                size="sm"
                disabled={isSaving}
                onClick={() => handleSaveDrawer(true)}
                className="flex items-center gap-1.5 bg-[#0059bb] hover:bg-[#004799] text-white shadow-xs cursor-pointer font-bold"
              >
                <Send className="size-3.5" />
                <span>{isSaving ? 'Saving...' : 'Save & Notify Customer'}</span>
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
};