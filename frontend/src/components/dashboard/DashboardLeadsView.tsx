import React, { useState, useMemo } from 'react';
import {
  PhoneCall,
  Search,
  Building,
  Mail,
  Phone,
  Clock,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  X,
  FileText,
  User,
  ExternalLink,
  Plus,
  Trash2,
  AlertTriangle,
  Save,
  MapPin,
} from 'lucide-react';
import { AdminLead } from '../../services/sheetService';

interface DashboardLeadsViewProps {
  leads: AdminLead[];
  statuses: string[];
  onSetStatus: (lead: AdminLead, newStatus: string) => Promise<void>;
  onCreateLead?: (lead: {
    name: string;
    phone: string;
    email?: string;
    company?: string;
    serviceCategory?: string;
    source?: string;
    message?: string;
  }) => Promise<void>;
  onDeleteLead?: (lead: AdminLead) => Promise<void>;
  actionInProgress: Record<string, boolean>;
}

export const DashboardLeadsView: React.FC<DashboardLeadsViewProps> = ({
  leads,
  statuses,
  onSetStatus,
  onCreateLead,
  onDeleteLead,
  actionInProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreatingLead, setIsCreatingLead] = useState(false);
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState<AdminLead | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    serviceCategory: 'Laptop Repair',
    source: 'Manual Intake',
    message: '',
  });
  const itemsPerPage = 8;

  // Selected lead for detail inspection
  const [selectedLead, setSelectedLead] = useState<AdminLead | null>(null);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (l.status || '').toLowerCase() === statusFilter.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (l.name || '').toLowerCase().includes(q) ||
        (l.phone || '').includes(q) ||
        (l.company || '').toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        (l.message || '').toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [leads, statusFilter, searchQuery]);

  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage) || 1;
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const effectiveStatuses = useMemo(() => {
    const list = Array.isArray(statuses) && statuses.length > 0 ? statuses : ['New', 'Contacted', 'Won', 'Lost'];
    return Array.from(new Set([...list, 'Available', 'Unavailable']));
  }, [statuses]);

  const getStatusColor = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'new') return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60';
    if (s === 'contacted') return 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/60';
    if (s === 'available') return 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800/60';
    if (s === 'unavailable') return 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60';
    if (s === 'won') return 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800/60';
    if (s === 'lost') return 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60';
    return 'bg-slate-100 dark:bg-[#18263e] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#223552]';
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] dark:text-white flex items-center gap-2">
              <PhoneCall className="size-5 text-[#ea580c]" />
              <span>Service Requests &amp; Corporate Leads</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              General inquiries, enterprise AMC consultations, and product interest contacts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Total Leads:</span>
              <span className="px-2.5 py-0.5 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-[#ea580c] dark:text-orange-400 font-mono font-bold border border-orange-200 dark:border-orange-800/50">
                {leads.length}
              </span>
            </div>
            {onCreateLead && (
              <button
                type="button"
                onClick={() => {
                  setNewLeadForm({
                    name: '',
                    phone: '',
                    email: '',
                    company: '',
                    serviceCategory: 'Laptop Repair',
                    source: 'Manual Intake',
                    message: '',
                  });
                  setIsCreatingLead(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#ea580c] hover:bg-[#d44d08] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="size-4" />
                <span>New Inquiry</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-slate-100 dark:border-[#1e2d42]">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by customer, company, phone, email, or message..."
              className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20 focus:border-[#ea580c]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
            {['All', ...effectiveStatuses].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  statusFilter === st
                    ? 'bg-[#ea580c] text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-[#18263e] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-[#203452]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Leads List */}
      {paginatedLeads.length === 0 ? (
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 shadow-xs">
          <PhoneCall className="size-10 mx-auto mb-3 text-slate-400 dark:text-slate-500" />
          <h3 className="text-sm font-bold text-[#0b1c30] dark:text-white">No inquiries found</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            New contact submissions from the website contact and corporate forms will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {paginatedLeads.map((lead) => {
            const isSaving = actionInProgress[`lead-status-${lead.row}`];

            return (
              <div
                key={lead.row}
                className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-slate-300 dark:hover:border-[#283b54] rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-sm transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100 dark:border-[#1e2d42]">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#0b1c30] dark:text-white text-sm">{lead.name}</span>
                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase border ${getStatusColor(
                        lead.status
                      )}`}
                    >
                      {lead.status || 'New'}
                    </span>
                    {lead.source && /area request/i.test(lead.source) && (
                      <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold flex items-center gap-1 border border-indigo-200 dark:border-indigo-800/50">
                        <MapPin className="size-3 text-indigo-600 dark:text-indigo-400" />
                        <span>Area Request</span>
                      </span>
                    )}
                    {lead.company && (
                      <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-[10px] font-semibold flex items-center gap-1 border border-blue-200 dark:border-blue-800/50">
                        <Building className="size-3 text-[#0059bb] dark:text-blue-400" />
                        <span>{lead.company}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="size-3.5 text-slate-400" />
                    <span>{lead.received || 'Live Submission'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <Phone className="size-3.5 text-[#0059bb] dark:text-blue-400 shrink-0" />
                      <a href={`tel:${lead.phone}`} className="font-mono hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors">
                        {lead.phone}
                      </a>
                    </div>
                    {lead.email && (
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Mail className="size-3 text-slate-400 shrink-0" />
                        <span className="truncate">{lead.email}</span>
                      </div>
                    )}
                    {lead.source && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Source: <span className="text-slate-700 dark:text-slate-300 font-mono">{lead.source}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    {lead.message ? (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-[#1e2d42] text-slate-700 dark:text-slate-300 text-xs italic">
                        "{lead.message}"
                      </div>
                    ) : (
                      <div className="text-slate-400 dark:text-slate-500 italic text-xs">No inquiry note provided.</div>
                    )}
                  </div>
                </div>

                {/* Actions Row */}
                <div className="pt-2.5 border-t border-slate-100 dark:border-[#1e2d42] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Status:</span>
                    <select
                      value={lead.status || 'New'}
                      disabled={isSaving}
                      onChange={(e) => onSetStatus(lead, e.target.value)}
                      className="bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-lg px-2.5 py-1 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20 focus:border-[#ea580c] cursor-pointer disabled:opacity-50"
                    >
                      {effectiveStatuses.map((st) => (
                        <option key={st} value={st} className="dark:bg-[#0b111e]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`https://wa.me/91${lead.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                        `Hello ${lead.name}, this is IT Kingdom Bengaluru responding to your corporate service inquiry.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <MessageSquare className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={`tel:${lead.phone}`}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#18263e] hover:bg-slate-200 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#223552] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Phone className="size-3.5 text-[#0059bb] dark:text-blue-400" />
                      <span>Call Lead</span>
                    </a>

                    {onDeleteLead && (
                      <button
                        type="button"
                        onClick={() => setLeadToDelete(lead)}
                        title="Delete or archive inquiry"
                        className="p-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors"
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

      {/* Pagination */}
      {filteredLeads.length > itemsPerPage && (
        <div className="flex items-center justify-between p-4 bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl text-xs text-slate-600 dark:text-slate-400 shadow-xs">
          <div>
            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, filteredLeads.length)} of {filteredLeads.length} leads
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203452] disabled:opacity-30 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552] cursor-pointer transition-colors"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="px-2.5 font-mono text-[#0b1c30] dark:text-white font-bold">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203452] disabled:opacity-30 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552] cursor-pointer transition-colors"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* Create Lead Modal */}
      {isCreatingLead && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSubmittingNew) setIsCreatingLead(false);
          }}
        >
          <div className="w-full max-w-lg bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#1e2d42] flex items-center justify-between bg-slate-50/75 dark:bg-[#142034]">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-900/50 text-[#ea580c] dark:text-orange-400 flex items-center justify-center">
                  <PhoneCall className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                    Create Service Inquiry / Corporate Lead
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Direct manual inquiry intake.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatingLead(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg cursor-pointer transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!onCreateLead || !newLeadForm.name || !newLeadForm.phone) return;
                setIsSubmittingNew(true);
                try {
                  await onCreateLead(newLeadForm);
                  setIsCreatingLead(false);
                } finally {
                  setIsSubmittingNew(false);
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
                    value={newLeadForm.name}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#ea580c]"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Mobile Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    placeholder="e.g. 9845012345"
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#ea580c]"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newLeadForm.email}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                    placeholder="client@company.in"
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#ea580c]"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    value={newLeadForm.company}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, company: e.target.value })}
                    placeholder="e.g. Infosys Ltd / Personal"
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#ea580c]"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Service Interest
                  </label>
                  <select
                    value={newLeadForm.serviceCategory}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, serviceCategory: e.target.value })}
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#ea580c] cursor-pointer"
                  >
                    <option value="Laptop Repair" className="dark:bg-[#0b111e]">Laptop / Computer Hardware Repair</option>
                    <option value="CCTV Security" className="dark:bg-[#0b111e]">CCTV & Surveillance Installation</option>
                    <option value="Network Infrastructure" className="dark:bg-[#0b111e]">Enterprise Networking & NAS Storage</option>
                    <option value="Corporate AMC" className="dark:bg-[#0b111e]">Annual Maintenance Contract (AMC)</option>
                    <option value="Hardware Procurement" className="dark:bg-[#0b111e]">Enterprise Hardware Procurement</option>
                  </select>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Source
                  </label>
                  <input
                    type="text"
                    value={newLeadForm.source}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, source: e.target.value })}
                    placeholder="Walk-in Desk, Phone, Referral..."
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#ea580c]"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                    Inquiry Notes / Specific Requirements
                  </label>
                  <textarea
                    rows={3}
                    value={newLeadForm.message}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, message: e.target.value })}
                    placeholder="Enter customer device specifications, budget, or timeline requirements..."
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#ea580c]"
                  />
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 dark:border-[#1e2d42] bg-slate-50/75 dark:bg-[#142034] flex items-center justify-between -mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
                <button
                  type="button"
                  onClick={() => setIsCreatingLead(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1e2d42] hover:bg-slate-200 dark:hover:bg-[#283b54] text-slate-700 dark:text-slate-200 font-semibold border border-slate-200 dark:border-[#2b3e58] cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingNew}
                  className="px-4 py-2 rounded-xl bg-[#ea580c] hover:bg-[#d44d08] disabled:opacity-50 text-white font-bold flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                >
                  <Save className="size-4" />
                  <span>{isSubmittingNew ? 'Saving...' : 'Record Lead'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {leadToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setLeadToDelete(null);
          }}
        >
          <div className="w-full max-w-md bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                  Confirm Lead Deletion
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This action removes the customer inquiry record.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#152238] border border-slate-200 dark:border-[#1e2d42] text-xs space-y-1">
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">Customer Inquiry:</div>
              <div className="font-bold text-[#0b1c30] dark:text-white text-sm">{leadToDelete.name}</div>
              <div className="flex items-center gap-2 font-mono text-slate-500 dark:text-slate-400 text-[10px]">
                <span>Phone: {leadToDelete.phone}</span>
                {leadToDelete.company && <span>· {leadToDelete.company}</span>}
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Are you sure you want to delete this customer inquiry? It will be permanently removed.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1e2d42]">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setLeadToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1e2d42] hover:bg-slate-200 dark:hover:bg-[#283b54] text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-[#2b3e58] cursor-pointer disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  if (!onDeleteLead) return;
                  setIsDeleting(true);
                  try {
                    await onDeleteLead(leadToDelete);
                    setLeadToDelete(null);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="size-3.5" />
                <span>{isDeleting ? 'Deleting...' : 'Delete Inquiry'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLeadsView;
