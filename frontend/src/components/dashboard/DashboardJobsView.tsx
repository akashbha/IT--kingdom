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

export interface JobEditDraft {
  status: string;
  note: string;
  email?: string;
  notify?: boolean;
}

interface DashboardJobsViewProps {
  jobs: AdminJob[];
  statuses: string[];
  jobEdits: Record<number, JobEditDraft>;
  setJobEdits: React.Dispatch<React.SetStateAction<Record<number, JobEditDraft>>>;
  onSaveJob: (
    job: AdminJob,
    status: string,
    note: string,
    email: string,
    notify: boolean
  ) => Promise<void>;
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
  const [statusFilter, setStatusFilter] = useState<'All' | 'Started' | 'Completed'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<Record<number, string>>({});
  const itemsPerPage = 6;

  const getSimpleStatus = (status?: string): 'Started' | 'Completed' => {
    const s = (status || '').toLowerCase().trim();
    if (
      s.includes('complete') ||
      s.includes('handover') ||
      s.includes('delivered') ||
      s.includes('done')
    ) {
      return 'Completed';
    }
    return 'Started';
  };

  const isStatusEmailable = (_st: string) => true;

  const filteredJobs = useMemo(() => {
    return jobs.filter((j) => {
      const simple = getSimpleStatus(j.status);
      const matchesStatus = statusFilter === 'All' || simple === statusFilter;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (j.ref || '').toLowerCase().includes(q) ||
        (j.name || '').toLowerCase().includes(q) ||
        (j.phone || '').includes(q) ||
        (j.email || '').toLowerCase().includes(q) ||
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

  const STEPS = [
    { title: 'Started', desc: 'Device Intake & Service Underway' },
    { title: 'Completed', desc: 'QC Complete · Ready for Handover' },
  ];

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Cpu className="size-5 text-amber-600 dark:text-amber-400" />
              <span>Bench Diagnostics &amp; Repair Tracking</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live token tracker jobs. Updates sync directly to the customer token portal.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Bench Tokens:</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 font-mono font-bold border border-amber-200 dark:border-amber-900/60">
              {jobs.length}
            </span>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-slate-100 dark:border-[#1e2d42]">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by repair reference token, customer, phone, or service..."
              className="w-full bg-slate-50 dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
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

          {/* Simplified Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
            {(['All', 'Started', 'Completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  statusFilter === st
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                    : 'bg-slate-100 dark:bg-[#18263e] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-[#203452]'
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
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 shadow-2xs">
          <Cpu className="size-10 mx-auto mb-3 text-slate-400 dark:text-slate-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">No repair tracking tokens found</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Initialize a bench job from the Bookings tab to start precision diagnostic tracking.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {paginatedJobs.map((job) => {
            const rawDraft = jobEdits[job.row];
            const currentDraft: JobEditDraft = rawDraft || {
              status: getSimpleStatus(job.status),
              note: job.note || '',
              email: job.email || '',
              notify: true,
            };
            const currentSimple = getSimpleStatus(currentDraft.status);
            const currentStep = currentSimple === 'Completed' ? 1 : 0;
            const isSaving = actionInProgress[`job-save-${job.row}`];

            return (
              <div
                key={job.row}
                className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-amber-300 dark:hover:border-amber-600/50 rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-sm transition-all space-y-4"
              >
                {/* Top Info Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100 dark:border-[#1e2d42]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-extrabold text-amber-800 dark:text-amber-300 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/60">
                      {job.ref || `JOB-${job.row}`}
                    </span>
                    <span className="text-xs text-slate-900 dark:text-slate-100 font-bold">{job.name}</span>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">· {job.phone}</span>
                    {job.email ? (
                      <span className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#18263e] px-2 py-0.5 rounded border border-slate-200 dark:border-[#223552]">
                        {job.email}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-slate-500 italic">· No email on file</span>
                    )}
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-md border ${
                        currentSimple === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                          : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60'
                      }`}
                    >
                      {currentSimple}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="size-3.5 text-slate-400 dark:text-slate-500" />
                    <span>Last updated: {job.updated || 'Recent'}</span>
                  </div>
                </div>

                {/* 2-Phase Starting -> Ending Stepper Pipeline */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0c1424] border border-slate-200/80 dark:border-[#1e2d42]">
                  <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-2.5">
                    Repair Stage Pipeline (Started → Completed)
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {STEPS.map((st, idx) => {
                      const isComplete = idx <= currentStep;
                      const isCurrent = idx === currentStep;

                      return (
                        <div
                          key={st.title}
                          className={`p-2.5 rounded-xl border text-center transition-all ${
                            isCurrent
                              ? st.title === 'Completed'
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 font-bold shadow-2xs'
                                : 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700 text-blue-900 dark:text-blue-200 font-bold shadow-2xs'
                              : isComplete
                              ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                              : 'bg-white dark:bg-[#152238] border-slate-200 dark:border-[#223552] text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          <div className="text-[10px] font-mono">Stage {idx + 1}</div>
                          <div className="text-xs font-bold truncate mt-0.5">{st.title}</div>
                          <div className="hidden sm:block text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {st.desc}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inline Controls with Fast Action Buttons */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                      Status Stage
                    </label>
                    <div className="space-y-1.5">
                      <select
                        value={currentSimple}
                        disabled={isSaving}
                        onChange={(e) => {
                          const newStatus = e.target.value as 'Started' | 'Completed';
                          setJobEdits((prev) => ({
                            ...prev,
                            [job.row]: {
                              ...currentDraft,
                              status: newStatus,
                              notify: true,
                            },
                          }));
                        }}
                        className="w-full bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer"
                      >
                        <option value="Started">Started</option>
                        <option value="Completed">Completed</option>
                      </select>

                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          disabled={isSaving || currentSimple === 'Started'}
                          onClick={() => {
                            setJobEdits((prev) => ({
                              ...prev,
                              [job.row]: {
                                ...currentDraft,
                                status: 'Started',
                                notify: true,
                              },
                            }));
                          }}
                          className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                            currentSimple === 'Started'
                              ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-900/60 opacity-60 cursor-default'
                              : 'bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203452] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552]'
                          }`}
                        >
                          Mark as Started
                        </button>
                        <button
                          type="button"
                          disabled={isSaving || currentSimple === 'Completed'}
                          onClick={() => {
                            setJobEdits((prev) => ({
                              ...prev,
                              [job.row]: {
                                ...currentDraft,
                                status: 'Completed',
                                notify: true,
                              },
                            }));
                          }}
                          className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                            currentSimple === 'Completed'
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60 opacity-60 cursor-default'
                              : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                          }`}
                        >
                          Mark as Completed
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                      Customer Email
                    </label>
                    <input
                      type="email"
                      value={currentDraft.email ?? ''}
                      disabled={isSaving}
                      onChange={(e) => {
                        const newEmail = e.target.value;
                        setRowErrors((prev) => ({ ...prev, [job.row]: '' }));
                        setJobEdits((prev) => ({
                          ...prev,
                          [job.row]: { ...currentDraft, email: newEmail },
                        }));
                      }}
                      placeholder="e.g. name@domain.com"
                      className="w-full bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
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
                      className="w-full bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {rowErrors[job.row] && (
                  <div className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 rounded-lg px-3 py-1.5">
                    {rowErrors[job.row]}
                  </div>
                )}

                {saveSuccessMsg[job.row] && (
                  <div className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{saveSuccessMsg[job.row]}</span>
                  </div>
                )}

                {/* Bottom Actions */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-[#1e2d42]">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <span>Device Service:</span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium">{job.service || 'Precision Repair'}</span>
                    </div>

                    <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#152238] hover:bg-slate-100 dark:hover:bg-[#1c2e4a] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#223552] transition-colors">
                      <input
                        type="checkbox"
                        checked={currentDraft.notify ?? true}
                        disabled={isSaving}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setJobEdits((prev) => ({
                            ...prev,
                            [job.row]: { ...currentDraft, notify: checked },
                          }));
                        }}
                        className="rounded border-slate-300 dark:border-[#223552] text-amber-600 focus:ring-amber-500 size-4 cursor-pointer"
                      />
                      <span>Email customer when status changes</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`https://wa.me/91${job.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                        `Hello ${job.name}, your IT Kingdom repair token #${job.ref} is currently marked as: ${currentSimple}. Diagnostic note: ${currentDraft.note}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <MessageSquare className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>WhatsApp Update</span>
                    </a>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={async () => {
                        const typedEmail = (currentDraft.email ?? '').trim();
                        if (typedEmail && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(typedEmail)) {
                          setRowErrors((prev) => ({
                            ...prev,
                            [job.row]: 'Please enter a valid email address (e.g. name@domain.com) or leave it blank.',
                          }));
                          return;
                        }
                        setRowErrors((prev) => ({ ...prev, [job.row]: '' }));
                        setSaveSuccessMsg((prev) => ({ ...prev, [job.row]: '' }));
                        const shouldNotify = currentDraft.notify ?? true;
                        try {
                          await onSaveJob(
                            job,
                            currentSimple,
                            currentDraft.note,
                            typedEmail,
                            shouldNotify
                          );
                          setSaveSuccessMsg((prev) => ({
                            ...prev,
                            [job.row]: 'Changes saved successfully!',
                          }));
                          setTimeout(() => {
                            setSaveSuccessMsg((prev) => ({ ...prev, [job.row]: '' }));
                          }, 4000);
                        } catch (err: any) {
                          setRowErrors((prev) => ({
                            ...prev,
                            [job.row]: err?.message || 'Failed to save changes.',
                          }));
                        }
                      }}
                      className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Save className="size-3.5" />
                      <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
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
        <div className="flex items-center justify-between p-4 bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl text-xs text-slate-600 dark:text-slate-400 shadow-2xs">
          <div>
            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, filteredJobs.length)} of {filteredJobs.length} bench jobs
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
            <span className="px-2.5 font-mono text-slate-900 dark:text-slate-100 font-bold">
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
    </div>
  );
};

export default DashboardJobsView;
