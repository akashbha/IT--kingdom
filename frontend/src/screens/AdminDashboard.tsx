import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  adminLogin,
  adminList,
  adminSetStatus,
  adminCreateJob,
  adminSaveJob,
  AdminBooking,
  AdminLead,
  AdminJob,
  AdminStatuses,
  sanitizeIndianPhone,
} from '../services/sheetService';

const SESSION_STORAGE_KEY = 'itk_admin_auth_key';
const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes idle timeout
const AUTO_REFRESH_INTERVAL_SEC = 60; // 60 seconds

interface AdminDashboardProps {
  onBackToSite?: () => void;
}

type TabType = 'bookings' | 'leads' | 'jobs';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToSite }) => {
  // Session key (kept in memory & sessionStorage only)
  const [adminKey, setAdminKey] = useState<string>(() => {
    return sessionStorage.getItem(SESSION_STORAGE_KEY) || '';
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Login form state
  const [inputPassword, setInputPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Dashboard data state
  const [activeTab, setActiveTab] = useState<TabType>('bookings');
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [statuses, setStatuses] = useState<AdminStatuses>({
    lead: ['New', 'Contacted', 'Won', 'Lost'],
    booking: ['New', 'Confirmed', 'Done', 'Cancelled'],
    job: ['Received', 'Diagnosed', 'Repair', 'Handover'],
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [successBanner, setSuccessBanner] = useState('');
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(null);
  const [refreshCountdown, setRefreshCountdown] = useState<number>(AUTO_REFRESH_INTERVAL_SEC);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('All');
  const [leadStatusFilter, setLeadStatusFilter] = useState('All');
  const [jobStatusFilter, setJobStatusFilter] = useState('All');

  // Row action states (Email customer toggle per booking row)
  const [notifyPreferences, setNotifyPreferences] = useState<Record<number, boolean>>({});
  // Editing state for jobs: row -> { status, note }
  const [jobEdits, setJobEdits] = useState<Record<number, { status: string; note: string }>>({});
  // In-flight action row tracking
  const [actionInProgress, setActionInProgress] = useState<Record<string, boolean>>({});

  // Idle tracking
  const lastActivityRef = useRef<number>(Date.now());

  // Logout handler
  const handleLogout = useCallback((reason?: string) => {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    setAdminKey('');
    setIsAuthenticated(false);
    setInputPassword('');
    setBookings([]);
    setLeads([]);
    setJobs([]);
    if (reason) {
      setLoginError(reason);
    }
  }, []);

  // Reset idle timer on user interaction
  const recordUserActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, recordUserActivity));

    const interval = setInterval(() => {
      if (isAuthenticated && Date.now() - lastActivityRef.current > IDLE_TIMEOUT_MS) {
        handleLogout('Session expired after 30 minutes of inactivity. Please log in again.');
      }
    }, 10000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, recordUserActivity));
      clearInterval(interval);
    };
  }, [isAuthenticated, handleLogout, recordUserActivity]);

  // Load list data from Apps Script backend
  const loadData = useCallback(
    async (keyToUse: string, isSilent = false) => {
      if (!keyToUse) return;
      if (!isSilent) setIsLoading(true);
      setErrorBanner('');

      const res = await adminList(keyToUse);

      if (res.ok) {
        setBookings(res.bookings || []);
        setLeads(res.leads || []);
        setJobs(res.jobs || []);
        if (res.statuses) {
          setStatuses(res.statuses);
        }
        setLastRefreshedAt(new Date());
        setRefreshCountdown(AUTO_REFRESH_INTERVAL_SEC);

        // Pre-initialize job edit drafts
        const drafts: Record<number, { status: string; note: string }> = {};
        (res.jobs || []).forEach((j) => {
          drafts[j.row] = { status: j.status || 'Received', note: j.note || '' };
        });
        setJobEdits(drafts);
      } else {
        if (res.error === 'unauthorized') {
          handleLogout('Session expired or unauthorized key. Please log in again.');
        } else if (res.error === 'admin_off') {
          setErrorBanner('Admin backend is currently inactive or not configured.');
        } else {
          setErrorBanner(`Failed to load data: ${res.error || 'Connection error'}`);
        }
      }
      if (!isSilent) setIsLoading(false);
    },
    [handleLogout]
  );

  // Auto-login if key is already in sessionStorage on mount
  useEffect(() => {
    const existingKey = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existingKey) {
      adminLogin(existingKey).then((res) => {
        if (res.ok) {
          setAdminKey(existingKey);
          setIsAuthenticated(true);
          loadData(existingKey);
        } else {
          sessionStorage.removeItem(SESSION_STORAGE_KEY);
          setAdminKey('');
        }
      });
    }
  }, [loadData]);

  // 60-Second Auto Refresh Timer
  useEffect(() => {
    if (!isAuthenticated || !adminKey) return;

    const timer = setInterval(() => {
      setRefreshCountdown((prev) => {
        if (prev <= 1) {
          loadData(adminKey, true);
          return AUTO_REFRESH_INTERVAL_SEC;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAuthenticated, adminKey, loadData]);

  // Login submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const key = inputPassword.trim();
    if (!key) {
      setLoginError('Please enter your owner access key.');
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await adminLogin(key);
      if (res.ok) {
        sessionStorage.setItem(SESSION_STORAGE_KEY, key);
        setAdminKey(key);
        setIsAuthenticated(true);
        lastActivityRef.current = Date.now();
        await loadData(key);
      } else {
        if (res.error === 'unauthorized') {
          setLoginError('Wrong password');
        } else if (res.error === 'locked') {
          setLoginError('Too many tries, try again in an hour');
        } else if (res.error === 'admin_off') {
          setLoginError('Admin is not set up yet');
        } else {
          setLoginError(`Login failed (${res.error || 'unknown error'})`);
        }
      }
    } catch (err: any) {
      setLoginError(err?.message || 'Network error while attempting login.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Clear banners after 5 seconds
  useEffect(() => {
    if (successBanner) {
      const timer = setTimeout(() => setSuccessBanner(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [successBanner]);

  // Helper to handle stale data reloading
  const handleStaleReload = useCallback(async () => {
    setErrorBanner('Sheet data was updated elsewhere (stale lock). Refreshing latest sheet rows...');
    await loadData(adminKey);
  }, [adminKey, loadData]);

  // Action: Change Booking Status
  const handleSetBookingStatus = async (booking: AdminBooking, newStatus: string) => {
    const actionKey = `booking-status-${booking.row}`;
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

    // notify: true emails customer when Confirmed, Done, Cancelled, and only if booking has email
    const shouldNotify =
      Boolean(booking.email && booking.email.trim()) &&
      (notifyPreferences[booking.row] ?? true);

    try {
      const res = await adminSetStatus(
        adminKey,
        'Bookings',
        booking.row,
        booking.phone,
        newStatus,
        shouldNotify
      );

      if (res.ok) {
        setSuccessBanner(
          `Booking ${booking.ref} marked as ${newStatus}${
            res.emailed ? ' (Email dispatched to customer)' : ''
          }.`
        );
        // Optimistically update or reload
        setBookings((prev) =>
          prev.map((b) => (b.row === booking.row ? { ...b, status: newStatus } : b))
        );
      } else if (res.error === 'stale') {
        await handleStaleReload();
      } else {
        setErrorBanner(`Failed to update booking: ${res.error || 'Server error'}`);
      }
    } catch (err: any) {
      setErrorBanner(`Error updating booking status: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [actionKey]: false }));
    }
  };

  // Action: Start Repair Tracking (createJob from Booking)
  const handleStartTracking = async (booking: AdminBooking) => {
    const actionKey = `booking-create-job-${booking.row}`;
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

    try {
      const res = await adminCreateJob(adminKey, booking.row, booking.phone);
      if (res.ok) {
        setSuccessBanner(`Repair tracking job initialized successfully! Ref: ${res.ref || booking.ref}`);
        await loadData(adminKey, true);
        setActiveTab('jobs');
      } else if (res.error === 'stale') {
        await handleStaleReload();
      } else {
        setErrorBanner(`Could not create repair job: ${res.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      setErrorBanner(`Error creating repair job: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [actionKey]: false }));
    }
  };

  // Action: Change Lead Status
  const handleSetLeadStatus = async (lead: AdminLead, newStatus: string) => {
    const actionKey = `lead-status-${lead.row}`;
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

    try {
      const res = await adminSetStatus(
        adminKey,
        'Leads',
        lead.row,
        lead.phone,
        newStatus,
        false
      );

      if (res.ok) {
        setSuccessBanner(`Lead from ${lead.name} updated to ${newStatus}.`);
        setLeads((prev) =>
          prev.map((l) => (l.row === lead.row ? { ...l, status: newStatus } : l))
        );
      } else if (res.error === 'stale') {
        await handleStaleReload();
      } else {
        setErrorBanner(`Failed to update lead: ${res.error || 'Server error'}`);
      }
    } catch (err: any) {
      setErrorBanner(`Error updating lead status: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [actionKey]: false }));
    }
  };

  // Action: Save Job Note & Status
  const handleSaveJob = async (job: AdminJob) => {
    const draft = jobEdits[job.row] || { status: job.status, note: job.note || '' };
    const actionKey = `job-save-${job.row}`;
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

    try {
      const res = await adminSaveJob(
        adminKey,
        job.row,
        job.phone,
        draft.status,
        draft.note
      );

      if (res.ok) {
        setSuccessBanner(`Job ${job.ref} saved successfully.`);
        setJobs((prev) =>
          prev.map((j) =>
            j.row === job.row
              ? { ...j, status: draft.status, note: draft.note, updated: 'Just now' }
              : j
          )
        );
      } else if (res.error === 'stale') {
        await handleStaleReload();
      } else {
        setErrorBanner(`Failed to save job: ${res.error || 'Server error'}`);
      }
    } catch (err: any) {
      setErrorBanner(`Error saving job: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [actionKey]: false }));
    }
  };

  // Filtered lists
  const filteredBookings = bookings.filter((b) => {
    const matchesFilter =
      bookingStatusFilter === 'All' ||
      (b.status || '').toLowerCase() === bookingStatusFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (b.name || '').toLowerCase().includes(q) ||
      (b.phone || '').includes(q) ||
      (b.ref || '').toLowerCase().includes(q) ||
      (b.service || '').toLowerCase().includes(q) ||
      (b.devices || '').toLowerCase().includes(q) ||
      (b.email || '').toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const filteredLeads = leads.filter((l) => {
    const matchesFilter =
      leadStatusFilter === 'All' ||
      (l.status || '').toLowerCase() === leadStatusFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (l.name || '').toLowerCase().includes(q) ||
      (l.phone || '').includes(q) ||
      (l.email || '').toLowerCase().includes(q) ||
      (l.company || '').toLowerCase().includes(q) ||
      (l.message || '').toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const filteredJobs = jobs.filter((j) => {
    const matchesFilter =
      jobStatusFilter === 'All' ||
      (j.status || '').toLowerCase() === jobStatusFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (j.ref || '').toLowerCase().includes(q) ||
      (j.name || '').toLowerCase().includes(q) ||
      (j.phone || '').includes(q) ||
      (j.service || '').toLowerCase().includes(q) ||
      (j.note || '').toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  // Badges: Count of 'New' / Initial items
  const newBookingsCount = bookings.filter((b) => (b.status || '').toLowerCase() === 'new').length;
  const newLeadsCount = leads.filter((l) => (l.status || '').toLowerCase() === 'new').length;
  const newJobsCount = jobs.filter((j) => (j.status || '').toLowerCase() === 'received').length;

  // ----------------------------------------------------
  // Render: LOGIN SCREEN
  // ----------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#071324] text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#0059bb]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md relative z-10">
          {/* Brand & Heading */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#0059bb] to-[#2563eb] shadow-xl shadow-blue-500/20 mb-4 border border-blue-400/20">
              <span className="material-symbols-outlined text-[32px] text-white">admin_panel_settings</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              IT Kingdom Owner Portal
            </h1>
            <p className="text-sm text-slate-400 mt-1.5">
              Secure Google Sheet Management Dashboard
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-[#0e1e36]/90 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-6 sm:p-8 shadow-2xl">
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  Owner Access Key
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[20px]">
                    lock
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoFocus
                    placeholder="Enter owner access key"
                    value={inputPassword}
                    onChange={(e) => {
                      setInputPassword(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    className="w-full bg-[#162744] border border-slate-600/70 rounded-xl pl-11 pr-11 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <span className="material-symbols-outlined text-[19px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="p-3.5 bg-red-950/60 border border-red-500/40 rounded-xl text-red-300 text-xs flex items-start gap-2.5 animate-shake">
                  <span className="material-symbols-outlined text-[18px] text-red-400 shrink-0 mt-0.5">
                    error
                  </span>
                  <span className="font-medium leading-relaxed">{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoggingIn ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Verifying Access...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[19px]">login</span>
                    <span>Unlock Dashboard</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-700/50 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Sheet API Connected
              </span>
              {onBackToSite && (
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="text-blue-400 hover:text-blue-300 hover:underline cursor-pointer flex items-center gap-1 font-semibold"
                >
                  <span>← Public Site</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // Render: MAIN AUTHENTICATED DASHBOARD
  // ----------------------------------------------------
  return (
    <div className="min-h-screen bg-[#071324] text-slate-100 font-sans flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0b1c34]/95 backdrop-blur-md border-b border-slate-700/80 px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Left Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <span className="material-symbols-outlined text-[22px]">admin_panel_settings</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-base sm:text-lg text-white leading-tight">
                    IT Kingdom Desk
                  </h1>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                    Live Sheet
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Auto-logged out after 30 min idle · Key in memory only
                </p>
              </div>
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center gap-2 sm:hidden">
              <button
                onClick={() => loadData(adminKey)}
                disabled={isLoading}
                title="Refresh from Sheet"
                className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white"
              >
                <span className={`material-symbols-outlined text-[18px] ${isLoading ? 'animate-spin' : ''}`}>
                  sync
                </span>
              </button>
              <button
                onClick={() => handleLogout()}
                title="Sign out"
                className="w-9 h-9 rounded-lg bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-300"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
              </button>
            </div>
          </div>

          {/* Right Controls */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Auto-refresh indicator */}
            <div className="text-right text-xs">
              <div className="text-slate-400 text-[11px] flex items-center gap-1.5 justify-end">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Auto-refresh in {refreshCountdown}s</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {lastRefreshedAt ? `Updated ${lastRefreshedAt.toLocaleTimeString()}` : 'Loading...'}
              </div>
            </div>

            {/* Manual Refresh Button */}
            <button
              onClick={() => loadData(adminKey)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors cursor-pointer"
            >
              <span className={`material-symbols-outlined text-[16px] ${isLoading ? 'animate-spin' : ''}`}>
                sync
              </span>
              <span>{isLoading ? 'Syncing...' : 'Refresh'}</span>
            </button>

            {/* Back to site */}
            {onBackToSite && (
              <button
                onClick={onBackToSite}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold rounded-lg border border-slate-700 transition-colors cursor-pointer"
              >
                Public Site
              </button>
            )}

            {/* Logout */}
            <button
              onClick={() => handleLogout()}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-950/60 hover:bg-red-900/60 text-red-200 text-xs font-semibold rounded-lg border border-red-800/50 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 flex flex-col space-y-5">
        {/* Global Feedback Banners */}
        {errorBanner && (
          <div className="p-4 bg-red-950/80 border border-red-600/60 rounded-xl text-red-200 text-sm flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-red-400 text-[22px]">error</span>
              <span className="font-medium">{errorBanner}</span>
            </div>
            <button
              onClick={() => setErrorBanner('')}
              className="text-red-300 hover:text-white text-xs font-bold px-2 py-1"
            >
              Dismiss
            </button>
          </div>
        )}

        {successBanner && (
          <div className="p-4 bg-emerald-950/80 border border-emerald-600/60 rounded-xl text-emerald-200 text-sm flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-emerald-400 text-[22px]">check_circle</span>
              <span className="font-medium">{successBanner}</span>
            </div>
            <button
              onClick={() => setSuccessBanner('')}
              className="text-emerald-300 hover:text-white text-xs font-bold px-2 py-1"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tab Navigation & Search Bar Header */}
        <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-4 shadow-lg space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <button
                onClick={() => setActiveTab('bookings')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === 'bookings'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                <span>Bookings</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    activeTab === 'bookings'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {bookings.length}
                </span>
                {newBookingsCount > 0 && (
                  <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-emerald-500 text-white animate-pulse">
                    {newBookingsCount} New
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('leads')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === 'leads'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">contact_phone</span>
                <span>Leads</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    activeTab === 'leads'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {leads.length}
                </span>
                {newLeadsCount > 0 && (
                  <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-emerald-500 text-white animate-pulse">
                    {newLeadsCount} New
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('jobs')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === 'jobs'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">build</span>
                <span>Repair Jobs</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    activeTab === 'jobs'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {jobs.length}
                </span>
                {newJobsCount > 0 && (
                  <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-emerald-500 text-white animate-pulse">
                    {newJobsCount} New
                  </span>
                )}
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[18px]">
                search
              </span>
              <input
                type="text"
                placeholder="Search by name, phone, ref..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#162744] border border-slate-700 rounded-xl pl-10 pr-8 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Status Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-700/60 pb-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
              Status Filter:
            </span>

            {activeTab === 'bookings' && (
              <>
                {['All', ...statuses.booking].map((st) => (
                  <button
                    key={st}
                    onClick={() => setBookingStatusFilter(st)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                      bookingStatusFilter.toLowerCase() === st.toLowerCase()
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </>
            )}

            {activeTab === 'leads' && (
              <>
                {['All', ...statuses.lead].map((st) => (
                  <button
                    key={st}
                    onClick={() => setLeadStatusFilter(st)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                      leadStatusFilter.toLowerCase() === st.toLowerCase()
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </>
            )}

            {activeTab === 'jobs' && (
              <>
                {['All', ...statuses.job].map((st) => (
                  <button
                    key={st}
                    onClick={() => setJobStatusFilter(st)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                      jobStatusFilter.toLowerCase() === st.toLowerCase()
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>

        {/* ------------------------------------------------ */}
        {/* TAB 1: BOOKINGS */}
        {/* ------------------------------------------------ */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            {filteredBookings.length === 0 ? (
              <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-12 text-center text-slate-400">
                <span className="material-symbols-outlined text-4xl mb-2 text-slate-500">
                  inbox
                </span>
                <p className="text-sm font-medium">No bookings found matching current filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredBookings.map((b) => {
                  const cleanPhone = sanitizeIndianPhone(b.phone || '');
                  const hasEmail = Boolean(b.email && b.email.trim());
                  const isNotifyOn = hasEmail && (notifyPreferences[b.row] ?? true);
                  const isCurrentActionBusy = actionInProgress[`booking-status-${b.row}`] || actionInProgress[`booking-create-job-${b.row}`];

                  // Status badge style
                  const statusNormalized = (b.status || 'New').toLowerCase();
                  let badgeBg = 'bg-slate-700 text-slate-300';
                  if (statusNormalized === 'new') badgeBg = 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
                  if (statusNormalized === 'confirmed') badgeBg = 'bg-blue-500/20 text-blue-300 border border-blue-500/30';
                  if (statusNormalized === 'done') badgeBg = 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
                  if (statusNormalized === 'cancelled') badgeBg = 'bg-red-500/20 text-red-300 border border-red-500/30';

                  return (
                    <div
                      key={`booking-${b.row}-${b.ref}`}
                      className="bg-[#0b1c34] border border-slate-700/80 hover:border-slate-600 rounded-2xl p-5 shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                    >
                      {/* Left: Booking Details */}
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-900/60 text-blue-200 border border-blue-700/50">
                            {b.ref}
                          </span>
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${badgeBg}`}>
                            {b.status || 'New'}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">
                            Row #{b.row} · Received: {b.received || 'N/A'}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase font-semibold text-[10px]">
                            {b.type || 'doorstep'}
                          </span>
                        </div>

                        {/* Customer & Issue Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs pt-1">
                          <div>
                            <span className="text-slate-400 font-semibold block">Customer:</span>
                            <span className="text-white font-bold text-sm">{b.name}</span>
                            <div className="text-slate-300 flex items-center gap-1 mt-0.5">
                              <span className="material-symbols-outlined text-[14px] text-blue-400">call</span>
                              <span className="font-mono">{b.phone}</span>
                            </div>
                            {b.email ? (
                              <div className="text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                                <span className="material-symbols-outlined text-[14px] text-indigo-400">mail</span>
                                <span>{b.email}</span>
                              </div>
                            ) : (
                              <div className="text-slate-500 text-[11px] italic mt-0.5">No email provided</div>
                            )}
                          </div>

                          <div>
                            <span className="text-slate-400 font-semibold block">Service &amp; Slot:</span>
                            <span className="text-white font-medium">{b.service || 'Repair Service'}</span>
                            <div className="text-slate-300 mt-0.5">
                              📅 {b.date || 'TBD'} · {b.slot || 'Flexible'}
                            </div>
                            <div className="text-slate-400 mt-0.5 text-[11px]">
                              📍 {b.area || 'Bengaluru'} - {b.address || 'Address on file'}
                            </div>
                          </div>

                          <div>
                            <span className="text-slate-400 font-semibold block">Problem / Device:</span>
                            <div className="text-slate-200 font-medium line-clamp-2">
                              {b.problem || b.devices || 'Standard Diagnostics'}
                            </div>
                            {b.devices && b.problem && (
                              <div className="text-slate-400 text-[11px] mt-0.5">
                                Device: {b.devices}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-700/60 shrink-0">
                        {/* Email customer checkbox */}
                        <label
                          className={`flex items-center gap-2 text-xs cursor-pointer select-none ${
                            !hasEmail ? 'opacity-40 cursor-not-allowed text-slate-500' : 'text-slate-300'
                          }`}
                          title={!hasEmail ? 'Booking has no customer email' : 'Send automatic status email'}
                        >
                          <input
                            type="checkbox"
                            disabled={!hasEmail}
                            checked={isNotifyOn}
                            onChange={(e) =>
                              setNotifyPreferences((prev) => ({
                                ...prev,
                                [b.row]: e.target.checked,
                              }))
                            }
                            className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-blue-500 bg-slate-800 border-slate-600"
                          />
                          <span>Email customer</span>
                          {!hasEmail && <span className="text-[10px] text-slate-500">(no email)</span>}
                        </label>

                        {/* Status Change Buttons */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            onClick={() => handleSetBookingStatus(b, 'Confirmed')}
                            disabled={isCurrentActionBusy || b.status === 'Confirmed'}
                            className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => handleSetBookingStatus(b, 'Done')}
                            disabled={isCurrentActionBusy || b.status === 'Done'}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            Mark done
                          </button>
                          <button
                            onClick={() => handleSetBookingStatus(b, 'Cancelled')}
                            disabled={isCurrentActionBusy || b.status === 'Cancelled'}
                            className="px-2.5 py-1.5 bg-red-800 hover:bg-red-700 disabled:opacity-40 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>

                        {/* Direct Contacts & Job Tracking */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <a
                            href={`tel:${b.phone}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[15px] text-blue-400">call</span>
                            <span>Call</span>
                          </a>

                          <a
                            href={`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
                              `Hello ${b.name}, this is IT Kingdom regarding your booking (${b.ref}) for ${b.service}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-200 text-xs font-medium rounded-lg transition-colors"
                          >
                            <span className="material-symbols-outlined text-[15px] text-emerald-400">chat</span>
                            <span>WhatsApp</span>
                          </a>

                          <button
                            onClick={() => handleStartTracking(b)}
                            disabled={isCurrentActionBusy}
                            title="Create tracker job using this booking ref"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-900/80 hover:bg-indigo-800 border border-indigo-700/60 text-indigo-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[15px]">build</span>
                            <span>Start repair tracking</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------ */}
        {/* TAB 2: LEADS */}
        {/* ------------------------------------------------ */}
        {activeTab === 'leads' && (
          <div className="space-y-4">
            {filteredLeads.length === 0 ? (
              <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-12 text-center text-slate-400">
                <span className="material-symbols-outlined text-4xl mb-2 text-slate-500">
                  contacts
                </span>
                <p className="text-sm font-medium">No leads found matching current filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredLeads.map((l) => {
                  const cleanPhone = sanitizeIndianPhone(l.phone || '');
                  const isCurrentActionBusy = actionInProgress[`lead-status-${l.row}`];

                  // Status badge style
                  const statusNormalized = (l.status || 'New').toLowerCase();
                  let badgeBg = 'bg-slate-700 text-slate-300';
                  if (statusNormalized === 'new') badgeBg = 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
                  if (statusNormalized === 'contacted') badgeBg = 'bg-blue-500/20 text-blue-300 border border-blue-500/30';
                  if (statusNormalized === 'won') badgeBg = 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
                  if (statusNormalized === 'lost') badgeBg = 'bg-red-500/20 text-red-300 border border-red-500/30';

                  return (
                    <div
                      key={`lead-${l.row}-${l.phone}`}
                      className="bg-[#0b1c34] border border-slate-700/80 hover:border-slate-600 rounded-2xl p-5 shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                    >
                      {/* Left: Lead Details */}
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${badgeBg}`}>
                            {l.status || 'New'}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">
                            Row #{l.row} · Received: {l.received || 'N/A'}
                          </span>
                          {l.source && (
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-slate-800 text-slate-300 rounded">
                              Source: {l.source}
                            </span>
                          )}
                          {l.page && (
                            <span className="text-[10px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded truncate max-w-xs">
                              Page: {l.page}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs pt-1">
                          <div>
                            <span className="text-slate-400 font-semibold block">Prospect:</span>
                            <span className="text-white font-bold text-sm">{l.name}</span>
                            <div className="text-slate-300 flex items-center gap-1 mt-0.5">
                              <span className="material-symbols-outlined text-[14px] text-blue-400">call</span>
                              <span className="font-mono">{l.phone}</span>
                            </div>
                            {l.company && (
                              <div className="text-slate-300 text-[11px] mt-0.5">
                                🏢 {l.company}
                              </div>
                            )}
                          </div>

                          <div>
                            <span className="text-slate-400 font-semibold block">Email:</span>
                            {l.email ? (
                              <span className="text-slate-200 break-all">{l.email}</span>
                            ) : (
                              <span className="text-slate-500 italic">No email provided</span>
                            )}
                          </div>

                          <div className="sm:col-span-2 md:col-span-1">
                            <span className="text-slate-400 font-semibold block">Message / Inquiry:</span>
                            <p className="text-slate-200 mt-0.5 bg-[#162744] p-2.5 rounded-lg border border-slate-700/60 text-xs">
                              {l.message || 'No custom message specified.'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-700/60 shrink-0">
                        {/* Status Dropdown */}
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-slate-400 font-medium">Status:</label>
                          <select
                            disabled={isCurrentActionBusy}
                            value={l.status || 'New'}
                            onChange={(e) => handleSetLeadStatus(l, e.target.value)}
                            className="bg-slate-800 border border-slate-600 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-semibold"
                          >
                            {statuses.lead.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Direct Contacts */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <a
                            href={`tel:${l.phone}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[15px] text-blue-400">call</span>
                            <span>Call</span>
                          </a>

                          <a
                            href={`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
                              `Hello ${l.name}, this is IT Kingdom following up on your inquiry.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-200 text-xs font-medium rounded-lg transition-colors"
                          >
                            <span className="material-symbols-outlined text-[15px] text-emerald-400">chat</span>
                            <span>WhatsApp</span>
                          </a>

                          {l.email && (
                            <a
                              href={`mailto:${l.email}?subject=${encodeURIComponent(
                                'IT Kingdom - Response to your inquiry'
                              )}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/60 text-indigo-200 text-xs font-medium rounded-lg transition-colors"
                            >
                              <span className="material-symbols-outlined text-[15px] text-indigo-400">mail</span>
                              <span>Email</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------ */}
        {/* TAB 3: REPAIR JOBS */}
        {/* ------------------------------------------------ */}
        {activeTab === 'jobs' && (
          <div className="space-y-4">
            {/* Warning banner about customer visibility */}
            <div className="p-3.5 bg-amber-950/70 border border-amber-500/50 rounded-xl text-amber-200 text-xs flex items-start gap-2.5 shadow-md">
              <span className="material-symbols-outlined text-amber-400 text-[20px] shrink-0 mt-0.5">
                warning
              </span>
              <div>
                <span className="font-bold">Public Tracker Note Warning:</span> The note below is directly shown to the customer when tracking their repair token online. <strong className="underline">Never enter internal vendor costs, repair margins, or private customer data here.</strong>
              </div>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-12 text-center text-slate-400">
                <span className="material-symbols-outlined text-4xl mb-2 text-slate-500">
                  build_circle
                </span>
                <p className="text-sm font-medium">No repair tracker jobs found matching current filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredJobs.map((j) => {
                  const draft = jobEdits[j.row] || { status: j.status, note: j.note || '' };
                  const isCurrentActionBusy = actionInProgress[`job-save-${j.row}`];
                  const cleanPhone = sanitizeIndianPhone(j.phone || '');

                  // Status badge style
                  const statusNormalized = (j.status || 'Received').toLowerCase();
                  let badgeBg = 'bg-slate-700 text-slate-300';
                  if (statusNormalized === 'received') badgeBg = 'bg-slate-500/20 text-slate-300 border border-slate-500/30';
                  if (statusNormalized === 'diagnosed') badgeBg = 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
                  if (statusNormalized === 'repair') badgeBg = 'bg-blue-500/20 text-blue-300 border border-blue-500/30';
                  if (statusNormalized === 'handover') badgeBg = 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';

                  return (
                    <div
                      key={`job-${j.row}-${j.ref}`}
                      className="bg-[#0b1c34] border border-slate-700/80 hover:border-slate-600 rounded-2xl p-5 shadow-md transition-all space-y-4"
                    >
                      {/* Top Job Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-extrabold px-2.5 py-0.5 rounded bg-blue-900/60 text-blue-200 border border-blue-700/50">
                            {j.ref}
                          </span>
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${badgeBg}`}>
                            {j.status || 'Received'}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">
                            Row #{j.row} · Updated: {j.updated || 'N/A'}
                          </span>
                        </div>

                        {/* Status Selector & Save Button */}
                        <div className="flex items-center gap-2">
                          <select
                            disabled={isCurrentActionBusy}
                            value={draft.status}
                            onChange={(e) =>
                              setJobEdits((prev) => ({
                                ...prev,
                                [j.row]: { ...draft, status: e.target.value },
                              }))
                            }
                            className="bg-slate-800 border border-slate-600 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-semibold"
                          >
                            {statuses.job.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => handleSaveJob(j)}
                            disabled={isCurrentActionBusy}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]">save</span>
                            <span>{isCurrentActionBusy ? 'Saving...' : 'Save Job'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Job Info Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs bg-[#071324] p-3 rounded-xl border border-slate-800">
                        <div>
                          <span className="text-slate-400 font-semibold block">Customer &amp; Phone:</span>
                          <span className="text-white font-bold text-sm">{j.name}</span>
                          <div className="text-slate-300 flex items-center gap-2 mt-1">
                            <span className="font-mono">{j.phone}</span>
                            <a
                              href={`tel:${j.phone}`}
                              className="text-blue-400 hover:underline"
                              title="Call"
                            >
                              Call
                            </a>
                            <span>·</span>
                            <a
                              href={`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
                                `Hello ${j.name}, this is IT Kingdom regarding repair token ${j.ref}.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-emerald-400 hover:underline"
                              title="WhatsApp"
                            >
                              WhatsApp
                            </a>
                          </div>
                        </div>

                        <div>
                          <span className="text-slate-400 font-semibold block">Device / Service:</span>
                          <span className="text-white font-medium">{j.service || 'Repair Service'}</span>
                          <div className="text-slate-400 text-[11px] mt-0.5">
                            Status Step: {j.status}
                          </div>
                        </div>

                        <div>
                          <span className="text-slate-400 font-semibold block">Live Tracker Visibility:</span>
                          <span className="text-emerald-400 text-[11px] font-medium flex items-center gap-1 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Customer checks with Ref + Phone
                          </span>
                        </div>
                      </div>

                      {/* Note Editor */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-bold text-slate-300">
                            Public Diagnostic Note (Customer Visible):
                          </label>
                          <span className="text-[10px] text-slate-400">
                            Updates live on the public tracker
                          </span>
                        </div>
                        <textarea
                          rows={2}
                          disabled={isCurrentActionBusy}
                          value={draft.note}
                          onChange={(e) =>
                            setJobEdits((prev) => ({
                              ...prev,
                              [j.row]: { ...draft, note: e.target.value },
                            }))
                          }
                          placeholder="e.g. Component diagnosed. Motherboard power IC replaced, running 48-hour thermal stress test."
                          className="w-full bg-[#162744] border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
