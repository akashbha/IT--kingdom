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
  technician?: string;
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
    notify: boolean,
    technician?: string
  ) => Promise<void>;
  actionInProgress: Record<string, boolean>;
}

const TECHNICIANS = [
  'Unassigned',
  'Technician Desk 1 (Chip-Level)',
  'Technician Desk 2 (Spares & Assembly)',
  'Senior Diagnostics Lead',
  'Lab QC Master',
];

const BENCH_STATUSES = ['Pending', 'On Bench', 'Testing', 'Ready'];

export const DashboardJobsView: React.FC<DashboardJobsViewProps> = ({
  jobs,
  statuses,
  jobEdits,
  setJobEdits,
  onSaveJob,
  actionInProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<Record<number, string>>({});
  const itemsPerPage = 8;

  const normalizeBenchStatus = (status?: string): 'Pending' | 'On Bench' | 'Testing' | 'Ready' => {
    const s = (status || '').toLowerCase().trim();
    if (s.includes('ready') || s.includes('complete') || s.includes('delivered') || s.includes('done')) {
      return 'Ready';
    }
    if (s.includes('test')) {
      return 'Testing';
    }
    if (s.includes('bench') || s.includes('repair') || s.includes('started')) {
      return 'On Bench';
    }
    return 'Pending';
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((j) => {
      const benchStatus = normalizeBenchStatus(j.status);
      const matchesStatus =
        statusFilter === 'All' ||
        benchStatus === statusFilter ||
        (j.status || '').toLowerCase() === statusFilter.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (j.ref || '').toLowerCase().includes(q) ||
        (j.token || '').toLowerCase().includes(q) ||
        (j.name || '').toLowerCase().includes(q) ||
        (j.phone || '').includes(q) ||
        (j.technician || '').toLowerCase().includes(q) ||
        (j.device || '').toLowerCase().includes(q) ||
        (j.service || '').toLowerCase().includes(q) ||
        (j.issue || '').toLowerCase().includes(q) ||
        (j.note || '').toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [jobs, statusFilter, searchQuery]);

  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage) || 1;
  const paginatedJobs = filteredJobs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadge = (status: string) => {
    const s = normalizeBenchStatus(status);
    if (s === 'Pending')
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/60';
    if (s === 'On Bench')
      return 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900/60';
    if (s === 'Testing')
      return 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-900/60';
    return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/60';
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Cpu className="size-5 text-amber-600 dark:text-amber-400" />
              <span>Bench Jobs &amp; Technician Work Queue</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Internal queue for technicians. Manage status, assign technicians, and track bench test time.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#152238] rounded-xl border border-slate-200 dark:border-[#223552] text-xs">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-[#1e2d42] text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Table View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-[#1e2d42] text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Card View
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Queue:</span>
              <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 font-mono font-bold border border-amber-200 dark:border-amber-900/60">
                {jobs.length}
              </span>
            </div>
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
              placeholder="Search by token (e.g. ITK-...), device, technician, or issue..."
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

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
            {['All', 'Pending', 'On Bench', 'Testing', 'Ready'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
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

      {/* Jobs List / Table */}
      {paginatedJobs.length === 0 ? (
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 shadow-2xs">
          <Cpu className="size-10 mx-auto mb-3 text-slate-400 dark:text-slate-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">No bench jobs matched your filter</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            New repair bookings automatically populate into the bench technician queue.
          </p>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW (Section 3.6 Requirement) */
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 dark:bg-[#152238] border-b border-slate-200/80 dark:border-[#1e2d42] text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Token</th>
                  <th className="py-3 px-4">Device</th>
                  <th className="py-3 px-4">Issue Summary</th>
                  <th className="py-3 px-4">Tech Assigned</th>
                  <th className="py-3 px-4">Time on Bench / Date In</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1e2d42]">
                {paginatedJobs.map((job) => {
                  const rawDraft = jobEdits[job.row];
                  const currentDraft: JobEditDraft = rawDraft || {
                    status: normalizeBenchStatus(job.status),
                    technician: job.technician || 'Technician Desk 1 (Chip-Level)',
                    note: job.issue || job.note || '',
                    email: job.email || '',
                    notify: true,
                  };
                  const isSaving = actionInProgress[`job-save-${job.row}`];

                  return (
                    <tr
                      key={job.row}
                      className="hover:bg-slate-50/60 dark:hover:bg-[#152238]/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-extrabold text-amber-700 dark:text-amber-300">
                        {job.token || job.ref || `JOB-${job.row}`}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-slate-100 max-w-[150px] truncate">
                        {job.device || job.service || 'Laptop Unit'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-[200px] truncate">
                        <input
                          type="text"
                          value={currentDraft.note}
                          disabled={isSaving}
                          onChange={(e) => {
                            const val = e.target.value;
                            setJobEdits((prev) => ({
                              ...prev,
                              [job.row]: { ...currentDraft, note: val },
                            }));
                          }}
                          placeholder="Diagnostic observation"
                          className="w-full bg-slate-50 dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={currentDraft.technician || 'Technician Desk 1 (Chip-Level)'}
                          disabled={isSaving}
                          onChange={(e) => {
                            const val = e.target.value;
                            setJobEdits((prev) => ({
                              ...prev,
                              [job.row]: { ...currentDraft, technician: val },
                            }));
                          }}
                          className="bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:border-amber-500 cursor-pointer"
                        >
                          {TECHNICIANS.map((tech) => (
                            <option key={tech} value={tech}>
                              {tech}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 font-mono text-[11px] whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="size-3 text-slate-400" />
                          <span>{job.dateIn ? new Date(job.dateIn).toLocaleDateString() : job.updated || 'Active'}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={normalizeBenchStatus(currentDraft.status)}
                          disabled={isSaving}
                          onChange={(e) => {
                            const val = e.target.value;
                            setJobEdits((prev) => ({
                              ...prev,
                              [job.row]: { ...currentDraft, status: val },
                            }));
                          }}
                          className={`border rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer focus:outline-none ${getStatusBadge(
                            currentDraft.status
                          )}`}
                        >
                          {BENCH_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={async () => {
                            setRowErrors((prev) => ({ ...prev, [job.row]: '' }));
                            setSaveSuccessMsg((prev) => ({ ...prev, [job.row]: '' }));
                            try {
                              await onSaveJob(
                                job,
                                currentDraft.status,
                                currentDraft.note,
                                currentDraft.email || '',
                                currentDraft.notify ?? true,
                                currentDraft.technician
                              );
                              setSaveSuccessMsg((prev) => ({
                                ...prev,
                                [job.row]: 'Saved!',
                              }));
                              setTimeout(() => {
                                setSaveSuccessMsg((prev) => ({ ...prev, [job.row]: '' }));
                              }, 3000);
                            } catch (err: any) {
                              setRowErrors((prev) => ({
                                ...prev,
                                [job.row]: err?.message || 'Save failed',
                              }));
                            }
                          }}
                          className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold transition-all shadow-xs inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Save className="size-3" />
                          <span>{isSaving ? '...' : 'Save'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CARD VIEW */
        <div className="space-y-4">
          {paginatedJobs.map((job) => {
            const rawDraft = jobEdits[job.row];
            const currentDraft: JobEditDraft = rawDraft || {
              status: normalizeBenchStatus(job.status),
              technician: job.technician || 'Technician Desk 1 (Chip-Level)',
              note: job.issue || job.note || '',
              email: job.email || '',
              notify: true,
            };
            const currentBenchStatus = normalizeBenchStatus(currentDraft.status);
            const isSaving = actionInProgress[`job-save-${job.row}`];

            return (
              <div
                key={job.row}
                className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-amber-300 dark:hover:border-amber-600/50 rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-sm transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100 dark:border-[#1e2d42]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-extrabold text-amber-800 dark:text-amber-300 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/60">
                      {job.token || job.ref || `JOB-${job.row}`}
                    </span>
                    <span className="text-xs text-slate-900 dark:text-slate-100 font-bold">{job.name}</span>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">· {job.phone}</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                        currentBenchStatus
                      )}`}
                    >
                      {currentBenchStatus}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="size-3.5 text-slate-400 dark:text-slate-500" />
                    <span>Time on Bench: {job.dateIn ? new Date(job.dateIn).toLocaleDateString() : job.updated || 'Active'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                      Technician Assigned
                    </label>
                    <select
                      value={currentDraft.technician || 'Technician Desk 1 (Chip-Level)'}
                      disabled={isSaving}
                      onChange={(e) => {
                        const val = e.target.value;
                        setJobEdits((prev) => ({
                          ...prev,
                          [job.row]: { ...currentDraft, technician: val },
                        }));
                      }}
                      className="w-full bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      {TECHNICIANS.map((tech) => (
                        <option key={tech} value={tech}>
                          {tech}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                      Bench Status
                    </label>
                    <select
                      value={currentBenchStatus}
                      disabled={isSaving}
                      onChange={(e) => {
                        const val = e.target.value;
                        setJobEdits((prev) => ({
                          ...prev,
                          [job.row]: { ...currentDraft, status: val },
                        }));
                      }}
                      className="w-full bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      {BENCH_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                      Issue Description / Bench Notes
                    </label>
                    <input
                      type="text"
                      value={currentDraft.note}
                      disabled={isSaving}
                      onChange={(e) => {
                        const val = e.target.value;
                        setJobEdits((prev) => ({
                          ...prev,
                          [job.row]: { ...currentDraft, note: val },
                        }));
                      }}
                      placeholder="Voltage checks, replaced parts, testing notes..."
                      className="w-full bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {saveSuccessMsg[job.row] && (
                  <div className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{saveSuccessMsg[job.row]}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-[#1e2d42]">
                  <div className="text-xs text-slate-500">
                    Device: <strong className="text-slate-800 dark:text-slate-200">{job.device || job.service || 'Diagnostic Unit'}</strong>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`https://wa.me/91${job.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                        `Hello ${job.name}, your repair ticket #${job.token || job.ref} is currently on bench with status: ${currentBenchStatus}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <MessageSquare className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={async () => {
                        setRowErrors((prev) => ({ ...prev, [job.row]: '' }));
                        setSaveSuccessMsg((prev) => ({ ...prev, [job.row]: '' }));
                        try {
                          await onSaveJob(
                            job,
                            currentBenchStatus,
                            currentDraft.note,
                            currentDraft.email || '',
                            currentDraft.notify ?? true,
                            currentDraft.technician
                          );
                          setSaveSuccessMsg((prev) => ({
                            ...prev,
                            [job.row]: 'Bench job saved!',
                          }));
                          setTimeout(() => {
                            setSaveSuccessMsg((prev) => ({ ...prev, [job.row]: '' }));
                          }, 3000);
                        } catch (err: any) {
                          setRowErrors((prev) => ({
                            ...prev,
                            [job.row]: err?.message || 'Save failed',
                          }));
                        }
                      }}
                      className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Save className="size-3.5" />
                      <span>{isSaving ? 'Saving...' : 'Save Job'}</span>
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
