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
} from 'lucide-react';
import { AdminLead } from '../../services/sheetService';

interface DashboardLeadsViewProps {
  leads: AdminLead[];
  statuses: string[];
  onSetStatus: (lead: AdminLead, newStatus: string) => Promise<void>;
  actionInProgress: Record<string, boolean>;
}

export const DashboardLeadsView: React.FC<DashboardLeadsViewProps> = ({
  leads,
  statuses,
  onSetStatus,
  actionInProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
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

  const getStatusColor = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'new') return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    if (s === 'contacted') return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    if (s === 'won') return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    if (s === 'lost') return 'bg-red-500/20 text-red-300 border-red-500/30';
    return 'bg-slate-700/40 text-slate-300 border-slate-600/40';
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <PhoneCall className="size-5 text-[#ffb59d]" />
              <span>Service Requests &amp; Corporate Leads</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              General inquiries, enterprise AMC consultations, and product interest contacts.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Total Leads:</span>
            <span className="px-2 py-0.5 rounded-lg bg-[#142847] text-white font-mono font-bold border border-[#23426e]">
              {leads.length}
            </span>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-[#182a45]">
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
              className="w-full bg-[#081528] border border-[#203759] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#0059bb]"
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

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
            {['All', 'New', 'Contacted', 'Won', 'Lost'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  statusFilter === st
                    ? 'bg-[#cd4811] text-white'
                    : 'bg-[#102038] text-slate-400 hover:text-white hover:bg-[#162c4d]'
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
        <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-12 text-center text-slate-400 shadow-lg">
          <PhoneCall className="size-10 mx-auto mb-3 text-slate-500" />
          <h3 className="text-sm font-bold text-white">No inquiries found</h3>
          <p className="text-xs text-slate-500 mt-1">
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
                className="bg-[#0b1c34] border border-[#1e3455] hover:border-[#274875] rounded-2xl p-4 sm:p-5 shadow-md transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-[#182a45]">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{lead.name}</span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border ${getStatusColor(
                        lead.status
                      )}`}
                    >
                      {lead.status || 'New'}
                    </span>
                    {lead.company && (
                      <span className="px-2 py-0.5 rounded bg-[#10233e] text-slate-300 text-[10px] flex items-center gap-1 border border-[#1c395e]">
                        <Building className="size-3 text-blue-400" />
                        <span>{lead.company}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="size-3.5 text-slate-500" />
                    <span>{lead.received || 'Live Submission'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Phone className="size-3.5 text-blue-400 shrink-0" />
                      <a href={`tel:${lead.phone}`} className="font-mono hover:text-white">
                        {lead.phone}
                      </a>
                    </div>
                    {lead.email && (
                      <div className="flex items-center gap-2 text-slate-400">
                        <Mail className="size-3 text-slate-500 shrink-0" />
                        <span className="truncate">{lead.email}</span>
                      </div>
                    )}
                    {lead.source && (
                      <div className="text-[11px] text-slate-500">
                        Source: <span className="text-slate-300 font-mono">{lead.source}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    {lead.message ? (
                      <div className="p-2.5 rounded-xl bg-[#0e203a] border border-[#1d3558] text-slate-300 text-xs italic">
                        "{lead.message}"
                      </div>
                    ) : (
                      <div className="text-slate-500 italic text-xs">No inquiry note provided.</div>
                    )}
                  </div>
                </div>

                {/* Actions Row */}
                <div className="pt-2.5 border-t border-[#182a45] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400 font-medium">Status:</span>
                    <select
                      value={lead.status || 'New'}
                      disabled={isSaving}
                      onChange={(e) => onSetStatus(lead, e.target.value)}
                      className="bg-[#081528] border border-[#203759] rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#cd4811] cursor-pointer disabled:opacity-50"
                    >
                      {statuses.map((st) => (
                        <option key={st} value={st}>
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
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="size-3.5 text-emerald-400" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={`tel:${lead.phone}`}
                      className="px-2.5 py-1.5 rounded-lg bg-[#142847] hover:bg-[#1b3560] text-slate-200 hover:text-white border border-[#23426e] text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Phone className="size-3.5 text-blue-400" />
                      <span>Call Lead</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {filteredLeads.length > itemsPerPage && (
        <div className="flex items-center justify-between p-4 bg-[#0b1c34] border border-[#1e3455] rounded-2xl text-xs text-slate-400 shadow-md">
          <div>
            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, filteredLeads.length)} of {filteredLeads.length} leads
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg bg-[#11233e] hover:bg-[#183158] disabled:opacity-30 text-slate-300 border border-[#203b68]"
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
              className="p-1.5 rounded-lg bg-[#11233e] hover:bg-[#183158] disabled:opacity-30 text-slate-300 border border-[#203b68]"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLeadsView;
