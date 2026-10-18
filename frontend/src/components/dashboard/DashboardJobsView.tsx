import React, { useState, useMemo } from 'react';
import {
  Cpu,
  Search,
  CheckCircle2,
  Clock,
  Phone,
  Save,
  MessageSquare,
  Wrench,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
} from 'lucide-react';
import { AdminJob } from '../../services/sheetService';

interface DashboardJobsViewProps {
  jobs: AdminJob[];
  statuses: string[];
  jobEdits: Record<number, { status: string; note: string }>;
  setJobEdits: React.Dispatch<React.SetStateAction<Record<number, { status: string; note: string }>>>;
  onSaveJob: (job: AdminJob) => Promise<void>;
  actionInProgress: Record<string, boolean>;
}

export const DashboardJobsView: React.FC<DashboardJobsViewProps> = ({
  jobs,
  statuses,
  jobEdits,
  setJobEdits,
  onSaveJob,
  actionInProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const filteredJobs = useMemo(() => {
    return jobs.filter((j) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (j.status || '').toLowerCase() === statusFilter.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (j.ref || '').toLowerCase().includes(q) ||
        (j.name || '').toLowerCase().includes(q) ||
        (j.phone || '').includes(q) ||
        (j.service || '').toLowerCase().includes(q) ||
        (j.note || '').toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [jobs, statusFilter, searchQuery]);

  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage) || 1;
  const paginatedJobs = filteredJobs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStepIndex = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s.includes('received')) return 0;
    if (s.includes('diagnos')) return 1;
    if (s.includes('repair')) return 2;
    if (s.includes('handover') || s.includes('delivered') || s.includes('done')) return 3;
    return 0;
  };

  const STEPS = [
    { title: 'Received', desc: 'In Lab Intake' },
    { title: 'Diagnosed', desc: 'BGA Analysis' },
    { title: 'Repair', desc: 'Micro-soldering' },
    { title: 'Handover', desc: 'QC & Collection' },
  ];

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <Cpu className="size-5 text-amber-400" />
              <span>Chip-Level Bench Diagnostics &amp; Repair Tracking</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live token tracker jobs. Updates sync directly to the customer token portal.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Bench Tokens:</span>
            <span className="px-2 py-0.5 rounded-lg bg-[#142847] text-amber-300 font-mono font-bold border border-[#23426e]">
              {jobs.length}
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
              placeholder="Search by repair reference token, customer, phone, or service..."
              className="w-full bg-[#081528] border border-[#203759] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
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
            {['All', 'Received', 'Diagnosed', 'Repair', 'Handover'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  statusFilter === st
                    ? 'bg-amber-500 text-black'
                    : 'bg-[#102038] text-slate-400 hover:text-white hover:bg-[#162c4d]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Jobs List */}
      {paginatedJobs.length === 0 ? (
        <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-12 text-center text-slate-400 shadow-lg">
          <Cpu className="size-10 mx-auto mb-3 text-slate-500" />
          <h3 className="text-sm font-bold text-white">No repair tracking tokens found</h3>
          <p className="text-xs text-slate-500 mt-1">
            Initialize a bench job from the Bookings tab to start precision diagnostic tracking.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {paginatedJobs.map((job) => {
            const currentDraft = jobEdits[job.row] || {
              status: job.status || 'Received',
              note: job.note || '',
            };
            const currentStep = getStepIndex(currentDraft.status);
            const isSaving = actionInProgress[`job-save-${job.row}`];

            return (
              <div
                key={job.row}
                className="bg-[#0b1c34] border border-[#1e3455] hover:border-amber-500/50 rounded-2xl p-4 sm:p-5 shadow-lg transition-all space-y-4"
              >
                {/* Top Info Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#182a45]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-amber-300 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30">
                      {job.ref || `JOB-${job.row}`}
                    </span>
                    <span className="text-xs text-white font-bold">{job.name}</span>
                    <span className="text-xs font-mono text-slate-400">· {job.phone}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="size-3.5 text-slate-500" />
                    <span>Last updated: {job.updated || 'Recent'}</span>
                  </div>
                </div>

                {/* 4-Phase Diagnostic Stepper */}
                <div className="p-3.5 rounded-xl bg-[#081528] border border-[#1a3050]">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2.5">
                    Repair Progress Pipeline
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {STEPS.map((st, idx) => {
                      const isComplete = idx <= currentStep;
                      const isCurrent = idx === currentStep;

                      return (
                        <div
                          key={st.title}
                          className={`p-2 rounded-lg border text-center transition-all ${
                            isCurrent
                              ? 'bg-amber-500/20 border-amber-500/60 text-white font-bold'
                              : isComplete
                              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                              : 'bg-[#0f1d33] border-[#182944] text-slate-500'
                          }`}
                        >
                          <div className="text-[10px] font-mono">Step {idx + 1}</div>
                          <div className="text-xs font-bold truncate mt-0.5">{st.title}</div>
                          <div className="hidden sm:block text-[9px] text-slate-400 truncate mt-0.5">
                            {st.desc}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inline Editing Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                      Status Stage
                    </label>
                    <select
                      value={currentDraft.status}
                      disabled={isSaving}
                      onChange={(e) => {
                        const newStatus = e.target.value;
                        setJobEdits((prev) => ({
                          ...prev,
                          [job.row]: { ...currentDraft, status: newStatus },
                        }));
                      }}
                      className="w-full bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                      Technician Diagnostic Note (Visible to Customer Tracker)
                    </label>
                    <input
                      type="text"
                      value={currentDraft.note}
                      disabled={isSaving}
                      onChange={(e) => {
                        const newNote = e.target.value;
                        setJobEdits((prev) => ({
                          ...prev,
                          [job.row]: { ...currentDraft, note: newNote },
                        }));
                      }}
                      placeholder="e.g. Logic board ultrasonically cleaned, PPBUS_G3H short cleared. Running QC stress test."
                      className="w-full bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 placeholder-slate-500"
                    />
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span className="text-slate-500">Device Service:</span>
                    <span className="text-white font-medium">{job.service || 'Precision Repair'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`https://wa.me/91${job.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                        `Hello ${job.name}, your IT Kingdom repair token #${job.ref} is currently marked as: ${currentDraft.status}. Diagnostic note: ${currentDraft.note}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="size-3.5 text-emerald-400" />
                      <span>WhatsApp Update</span>
                    </a>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => onSaveJob(job)}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Save className="size-3.5" />
                      <span>{isSaving ? 'Saving...' : 'Save Job Changes'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {filteredJobs.length > itemsPerPage && (
        <div className="flex items-center justify-between p-4 bg-[#0b1c34] border border-[#1e3455] rounded-2xl text-xs text-slate-400 shadow-md">
          <div>
            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, filteredJobs.length)} of {filteredJobs.length} bench jobs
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

export default DashboardJobsView;
