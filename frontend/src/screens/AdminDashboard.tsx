import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  adminLogin,
  adminList,
  adminSetStatus,
  adminCreateJob,
  adminSaveJob,
  adminContentList,
  adminGetPost,
  adminSavePost,
  adminSaveService,
  adminSaveProduct,
  adminSaveSetting,
  AdminBooking,
  AdminLead,
  AdminJob,
  AdminStatuses,
  AdminContentPost,
  AdminContentService,
  AdminContentProduct,
  AdminContentSetting,
  sanitizeIndianPhone,
} from '../services/sheetService';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { invalidateContentCache } from '../lib/content';

const SESSION_STORAGE_KEY = 'itk_admin_auth_key';
const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes idle timeout
const AUTO_REFRESH_INTERVAL_SEC = 60; // 60 seconds

interface AdminDashboardProps {
  onBackToSite?: () => void;
}

type TabType = 'bookings' | 'leads' | 'jobs' | 'blog' | 'services' | 'products' | 'settings';

const AVAILABLE_SERVICE_ICONS = [
  { value: 'laptop_chromebook', label: 'Laptop / Display' },
  { value: 'battery_charging_full', label: 'Battery / Power' },
  { value: 'memory', label: 'Chip-Level / Logic Board' },
  { value: 'videocam', label: 'CCTV Surveillance' },
  { value: 'hub', label: 'Network / Cabling' },
  { value: 'handshake', label: 'Corporate AMC' },
  { value: 'hard_drive', label: 'Data Recovery' },
  { value: 'keyboard', label: 'Keyboard / Trackpad' },
  { value: 'mode_fan', label: 'Thermal / Cooling' },
  { value: 'dns', label: 'Server / NAS Storage' },
  { value: 'build', label: 'General Diagnostics' },
  { value: 'desktop_windows', label: 'PC / Workstation' },
  { value: 'security', label: 'Security / Antivirus' },
  { value: 'devices', label: 'Hardware Devices' },
];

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

  // Dashboard active tab
  const [activeTab, setActiveTab] = useState<TabType>('bookings');

  // Operations data
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [statuses, setStatuses] = useState<AdminStatuses>({
    lead: ['New', 'Contacted', 'Won', 'Lost'],
    booking: ['New', 'Confirmed', 'Done', 'Cancelled'],
    job: ['Received', 'Diagnosed', 'Repair', 'Handover'],
  });

  // Content data
  const [contentPosts, setContentPosts] = useState<AdminContentPost[]>([]);
  const [contentServices, setContentServices] = useState<AdminContentService[]>([]);
  const [contentProducts, setContentProducts] = useState<AdminContentProduct[]>([]);
  const [settingsValues, setSettingsValues] = useState<Record<string, string>>({
    phone: '',
    whatsapp: '',
    hours: '',
    address: '',
    email: '',
    announcement: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [successBanner, setSuccessBanner] = useState('');
  const [lastSavedLink, setLastSavedLink] = useState<{ url: string; label: string } | null>(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(null);
  const [refreshCountdown, setRefreshCountdown] = useState<number>(AUTO_REFRESH_INTERVAL_SEC);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('All');
  const [leadStatusFilter, setLeadStatusFilter] = useState('All');
  const [jobStatusFilter, setJobStatusFilter] = useState('All');
  const [blogStatusFilter, setBlogStatusFilter] = useState('All');

  // Row action states (Email customer toggle per booking row)
  const [notifyPreferences, setNotifyPreferences] = useState<Record<number, boolean>>({});
  // Editing state for jobs: row -> { status, note }
  const [jobEdits, setJobEdits] = useState<Record<number, { status: string; note: string }>>({});
  // In-flight action row tracking
  const [actionInProgress, setActionInProgress] = useState<Record<string, boolean>>({});

  // ----------------------------------------------------
  // Blog Editor State
  // ----------------------------------------------------
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [postDraft, setPostDraft] = useState<{
    row?: number;
    expect?: string;
    title: string;
    slug: string;
    category: string;
    summary: string;
    image: string;
    body: string;
    status: string;
    date: string;
  }>({
    title: '',
    slug: '',
    category: 'Laptop Repair',
    summary: '',
    image: '',
    body: '',
    status: 'Draft',
    date: '',
  });
  const [isPostDirty, setIsPostDirty] = useState(false);
  const [postBodyTab, setPostBodyTab] = useState<'write' | 'preview'>('write');
  const [isAutoSlugEnabled, setIsAutoSlugEnabled] = useState(true);
  const [isLoadingFullPost, setIsLoadingFullPost] = useState(false);

  // ----------------------------------------------------
  // Services Editor State
  // ----------------------------------------------------
  const [isEditingService, setIsEditingService] = useState(false);
  const [serviceDraft, setServiceDraft] = useState<{
    row?: number;
    expect?: string;
    active: boolean;
    order: number;
    name: string;
    slug: string;
    icon: string;
    short: string;
    long: string;
  }>({
    active: true,
    order: 1,
    name: '',
    slug: '',
    icon: 'build',
    short: '',
    long: '',
  });
  const [serviceBodyTab, setServiceBodyTab] = useState<'write' | 'preview'>('write');

  // ----------------------------------------------------
  // Products Editor State
  // ----------------------------------------------------
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [productDraft, setProductDraft] = useState<{
    row?: number;
    expect?: string;
    active: boolean;
    name: string;
    category: string;
    price: string;
    description: string;
    image: string;
    code: string;
  }>({
    active: true,
    name: '',
    category: 'Laptops',
    price: 'Call for price',
    description: '',
    image: '',
    code: '',
  });

  // ----------------------------------------------------
  // Settings Editor State
  // ----------------------------------------------------
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({
    phone: '',
    whatsapp: '',
    hours: '',
    address: '',
    email: '',
    announcement: '',
  });
  const [settingStatusMsg, setSettingStatusMsg] = useState<Record<string, { type: 'success' | 'error'; msg: string }>>({});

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
    setContentPosts([]);
    setContentServices([]);
    setContentProducts([]);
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

  // Load all data from Apps Script backend (operations + content)
  const loadData = useCallback(
    async (keyToUse: string, isSilent = false) => {
      if (!keyToUse) return;
      if (!isSilent) setIsLoading(true);
      setErrorBanner('');

      try {
        const [opRes, contentRes] = await Promise.all([
          adminList(keyToUse),
          adminContentList(keyToUse),
        ]);

        if (opRes.ok) {
          setBookings(opRes.bookings || []);
          setLeads(opRes.leads || []);
          setJobs(opRes.jobs || []);
          if (opRes.statuses) {
            setStatuses(opRes.statuses);
          }
          const drafts: Record<number, { status: string; note: string }> = {};
          (opRes.jobs || []).forEach((j) => {
            drafts[j.row] = { status: j.status || 'Received', note: j.note || '' };
          });
          setJobEdits(drafts);
        } else {
          if (opRes.error === 'unauthorized') {
            handleLogout('Session expired or unauthorized key. Please log in again.');
            return;
          }
        }

        if (contentRes.ok) {
          setContentPosts(contentRes.posts || []);
          setContentServices(contentRes.services || []);
          setContentProducts(contentRes.products || []);

          const map: Record<string, string> = {
            phone: '',
            whatsapp: '',
            hours: '',
            address: '',
            email: '',
            announcement: '',
          };
          (contentRes.settings || []).forEach((s) => {
            if (s.name) map[s.name] = s.value ?? '';
          });
          setSettingsValues(map);
          setSettingsForm(map);
        }

        setLastRefreshedAt(new Date());
        setRefreshCountdown(AUTO_REFRESH_INTERVAL_SEC);
      } catch (err: any) {
        setErrorBanner(`Failed to load data: ${err?.message || 'Connection error'}`);
      } finally {
        if (!isSilent) setIsLoading(false);
      }
    },
    [handleLogout]
  );

  // Auto-login if key in sessionStorage on mount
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
    if (!isAuthenticated || !adminKey || isEditingPost || isEditingService || isEditingProduct) return;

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
  }, [isAuthenticated, adminKey, loadData, isEditingPost, isEditingService, isEditingProduct]);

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

  // Helper for stale reload
  const handleStaleReload = useCallback(async () => {
    setErrorBanner('Sheet data was updated elsewhere (stale lock). Refreshing latest sheet rows...');
    await loadData(adminKey);
  }, [adminKey, loadData]);

  // ----------------------------------------------------
  // Blog Management Handlers
  // ----------------------------------------------------
  const handleOpenNewPost = () => {
    setPostDraft({
      title: '',
      slug: '',
      category: 'Laptop Repair',
      summary: '',
      image: '',
      body: '',
      status: 'Draft',
      date: new Date().toISOString().split('T')[0],
    });
    setIsAutoSlugEnabled(true);
    setIsPostDirty(false);
    setIsEditingPost(true);
    setPostBodyTab('write');
  };

  const handleEditPost = async (p: AdminContentPost) => {
    setIsLoadingFullPost(true);
    setErrorBanner('');
    try {
      const res = await adminGetPost(adminKey, p.row);
      if (res.ok && res.post) {
        setPostDraft({
          row: res.post.row,
          expect: res.post.slug,
          title: res.post.title || '',
          slug: res.post.slug || '',
          category: res.post.category || 'Laptop Repair',
          summary: res.post.summary || '',
          image: res.post.image || '',
          body: res.post.body || '',
          status: res.post.status || 'Draft',
          date: res.post.date || '',
        });
        setIsAutoSlugEnabled(false);
        setIsPostDirty(false);
        setIsEditingPost(true);
        setPostBodyTab('write');
      } else if (res.error === 'unauthorized') {
        handleLogout('Session expired. Please log in again.');
      } else {
        setErrorBanner(`Failed to load full post content: ${res.error || 'Server error'}`);
      }
    } catch (err: any) {
      setErrorBanner(`Error loading post: ${err?.message}`);
    } finally {
      setIsLoadingFullPost(false);
    }
  };

  const handleSavePostAction = async (targetStatus: 'Draft' | 'Published' | 'Archived') => {
    if (!postDraft.title.trim()) {
      setErrorBanner('Post title is required.');
      return;
    }

    if (targetStatus === 'Published' && postDraft.body.trim().length < 20) {
      setErrorBanner('Published posts require a body of at least 20 characters.');
      return;
    }

    if (postDraft.image && !postDraft.image.startsWith('https://')) {
      setErrorBanner('Cover image URL must start with https:// or be left blank.');
      return;
    }

    const actionKey = 'save-post';
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

    try {
      const res = await adminSavePost(
        adminKey,
        {
          title: postDraft.title.trim(),
          slug: postDraft.slug.trim() || undefined,
          category: postDraft.category.trim(),
          summary: postDraft.summary.trim(),
          image: postDraft.image.trim(),
          body: postDraft.body,
          status: targetStatus,
          date: postDraft.date || undefined,
        },
        postDraft.row,
        postDraft.expect
      );

      if (res.ok) {
        const finalSlug = res.slug || postDraft.slug;
        setSuccessBanner(`Post successfully saved as ${targetStatus}!`);
        setLastSavedLink({
          url: `/blog/${finalSlug}`,
          label: `View live: /blog/${finalSlug}`,
        });
        setIsPostDirty(false);
        invalidateContentCache();
        await loadData(adminKey, true);
        if (res.row) {
          setPostDraft((prev) => ({
            ...prev,
            row: res.row,
            expect: finalSlug,
            slug: finalSlug,
            status: targetStatus,
            date: res.date || prev.date,
          }));
        }
      } else if (res.error === 'stale') {
        await handleStaleReload();
      } else if (res.error === 'unauthorized') {
        handleLogout('Session expired. Please log in again.');
      } else {
        setErrorBanner(`Save failed: ${res.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      setErrorBanner(`Error saving post: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [actionKey]: false }));
    }
  };

  // ----------------------------------------------------
  // Services Management Handlers
  // ----------------------------------------------------
  const handleOpenNewService = () => {
    const nextOrder = contentServices.length > 0 ? Math.max(...contentServices.map((s) => s.order || 0)) + 1 : 1;
    setServiceDraft({
      active: true,
      order: nextOrder,
      name: '',
      slug: '',
      icon: 'build',
      short: '',
      long: '',
    });
    setIsEditingService(true);
    setServiceBodyTab('write');
  };

  const handleEditService = (s: AdminContentService) => {
    setServiceDraft({
      row: s.row,
      expect: s.slug,
      active: Boolean(s.active),
      order: s.order || 1,
      name: s.name || '',
      slug: s.slug || '',
      icon: s.icon || 'build',
      short: s.short || '',
      long: s.long || '',
    });
    setIsEditingService(true);
    setServiceBodyTab('write');
  };

  const handleSaveServiceAction = async () => {
    if (!serviceDraft.name.trim()) {
      setErrorBanner('Service name is required.');
      return;
    }

    const actionKey = 'save-service';
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

    try {
      const res = await adminSaveService(
        adminKey,
        {
          active: serviceDraft.active,
          order: Number(serviceDraft.order) || 1,
          name: serviceDraft.name.trim(),
          slug: serviceDraft.slug.trim() || undefined,
          icon: serviceDraft.icon,
          short: serviceDraft.short.trim(),
          long: serviceDraft.long.trim(),
        },
        serviceDraft.row,
        serviceDraft.expect
      );

      if (res.ok) {
        const finalSlug = res.slug || serviceDraft.slug;
        setSuccessBanner(`Service "${serviceDraft.name}" saved successfully!`);
        setLastSavedLink({
          url: `/services/${finalSlug}`,
          label: `View live: /services/${finalSlug}`,
        });
        invalidateContentCache();
        await loadData(adminKey, true);
        setIsEditingService(false);
      } else if (res.error === 'stale') {
        await handleStaleReload();
      } else if (res.error === 'unauthorized') {
        handleLogout('Session expired. Please log in again.');
      } else {
        setErrorBanner(`Save failed: ${res.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      setErrorBanner(`Error saving service: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [actionKey]: false }));
    }
  };

  // ----------------------------------------------------
  // Products Management Handlers
  // ----------------------------------------------------
  const handleOpenNewProduct = () => {
    setProductDraft({
      active: true,
      name: '',
      category: 'Laptops',
      price: 'Call for price',
      description: '',
      image: '',
      code: '',
    });
    setIsEditingProduct(true);
  };

  const handleEditProduct = (p: AdminContentProduct) => {
    setProductDraft({
      row: p.row,
      expect: p.name,
      active: Boolean(p.active),
      name: p.name || '',
      category: p.category || 'Laptops',
      price: p.price || '',
      description: p.description || '',
      image: p.image || '',
      code: p.code || '',
    });
    setIsEditingProduct(true);
  };

  const handleSaveProductAction = async () => {
    if (!productDraft.name.trim()) {
      setErrorBanner('Product name is required.');
      return;
    }

    const actionKey = 'save-product';
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

    try {
      const res = await adminSaveProduct(
        adminKey,
        {
          active: productDraft.active,
          name: productDraft.name.trim(),
          category: productDraft.category.trim(),
          price: productDraft.price.trim(),
          description: productDraft.description.trim(),
          image: productDraft.image.trim(),
          code: productDraft.code.trim(),
        },
        productDraft.row,
        productDraft.expect
      );

      if (res.ok) {
        setSuccessBanner(`Product "${productDraft.name}" saved successfully!`);
        invalidateContentCache();
        await loadData(adminKey, true);
        setIsEditingProduct(false);
      } else if (res.error === 'stale') {
        await handleStaleReload();
      } else if (res.error === 'unauthorized') {
        handleLogout('Session expired. Please log in again.');
      } else {
        setErrorBanner(`Save failed: ${res.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      setErrorBanner(`Error saving product: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [actionKey]: false }));
    }
  };

  // ----------------------------------------------------
  // Settings Management Handlers (Per-field Save)
  // ----------------------------------------------------
  const handleSaveSingleSetting = async (fieldName: string) => {
    const val = settingsForm[fieldName] ?? '';
    const actionKey = `setting-${fieldName}`;
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setSettingStatusMsg((prev) => ({ ...prev, [fieldName]: undefined as any }));

    try {
      const res = await adminSaveSetting(adminKey, fieldName, val);
      if (res.ok) {
        setSettingStatusMsg((prev) => ({
          ...prev,
          [fieldName]: { type: 'success', msg: 'Saved' },
        }));
        setSettingsValues((prev) => ({ ...prev, [fieldName]: res.value ?? val }));
        invalidateContentCache();
      } else if (res.error === 'unauthorized') {
        handleLogout('Session expired. Please log in again.');
      } else {
        setSettingStatusMsg((prev) => ({
          ...prev,
          [fieldName]: { type: 'error', msg: res.error || 'Save failed' },
        }));
      }
    } catch (err: any) {
      setSettingStatusMsg((prev) => ({
        ...prev,
        [fieldName]: { type: 'error', msg: err?.message || 'Network error' },
      }));
    } finally {
      setActionInProgress((prev) => ({ ...prev, [actionKey]: false }));
    }
  };

  // Operation Actions
  const handleSetBookingStatus = async (booking: AdminBooking, newStatus: string) => {
    const actionKey = `booking-status-${booking.row}`;
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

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
      (b.service || '').toLowerCase().includes(q);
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
      (l.company || '').toLowerCase().includes(q);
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
      (j.phone || '').includes(q);
    return matchesFilter && matchesSearch;
  });

  const filteredBlogPosts = contentPosts.filter((p) => {
    const matchesFilter =
      blogStatusFilter === 'All' ||
      (p.status || '').toLowerCase() === blogStatusFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (p.title || '').toLowerCase().includes(q) ||
      (p.slug || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  // Badge counts
  const newBookingsCount = bookings.filter((b) => (b.status || '').toLowerCase() === 'new').length;
  const newLeadsCount = leads.filter((l) => (l.status || '').toLowerCase() === 'new').length;
  const newJobsCount = jobs.filter((j) => (j.status || '').toLowerCase() === 'received').length;

  // ----------------------------------------------------
  // Render: LOGIN SCREEN
  // ----------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#071324] text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#0059bb]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#0059bb] to-[#2563eb] shadow-xl shadow-blue-500/20 mb-4 border border-blue-400/20">
              <span className="material-symbols-outlined text-[32px] text-white">admin_panel_settings</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              IT Kingdom Owner Portal
            </h1>
            <p className="text-sm text-slate-400 mt-1.5">
              Secure Operations &amp; Content Management Desk
            </p>
          </div>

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
                Sheet Content &amp; Ops API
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
                    IT Kingdom Control Hub
                  </h1>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                    Live Sheet API
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Operations &amp; Content Management · 30m idle session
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
            <div className="text-right text-xs">
              <div className="text-slate-400 text-[11px] flex items-center gap-1.5 justify-end">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Auto-refresh in {refreshCountdown}s</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {lastRefreshedAt ? `Updated ${lastRefreshedAt.toLocaleTimeString()}` : 'Loading...'}
              </div>
            </div>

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

            {onBackToSite && (
              <button
                onClick={onBackToSite}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold rounded-lg border border-slate-700 transition-colors cursor-pointer"
              >
                Public Site
              </button>
            )}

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
              <div className="flex items-center gap-2">
                <span className="font-medium">{successBanner}</span>
                {lastSavedLink && (
                  <a
                    href={lastSavedLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-emerald-300 font-bold ml-2 hover:text-white"
                  >
                    {lastSavedLink.label} ↗
                  </a>
                )}
              </div>
            </div>
            <button
              onClick={() => {
                setSuccessBanner('');
                setLastSavedLink(null);
              }}
              className="text-emerald-300 hover:text-white text-xs font-bold px-2 py-1"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tab Navigation Header */}
        <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-4 shadow-lg space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {/* Operations Tabs */}
              <button
                onClick={() => {
                  setActiveTab('bookings');
                  setIsEditingPost(false);
                  setIsEditingService(false);
                  setIsEditingProduct(false);
                }}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === 'bookings'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                <span>Bookings</span>
                {newBookingsCount > 0 && (
                  <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-emerald-500 text-white">
                    {newBookingsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  setActiveTab('leads');
                  setIsEditingPost(false);
                  setIsEditingService(false);
                  setIsEditingProduct(false);
                }}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === 'leads'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">contact_phone</span>
                <span>Leads</span>
                {newLeadsCount > 0 && (
                  <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-emerald-500 text-white">
                    {newLeadsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  setActiveTab('jobs');
                  setIsEditingPost(false);
                  setIsEditingService(false);
                  setIsEditingProduct(false);
                }}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === 'jobs'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">build</span>
                <span>Repair Tracker</span>
              </button>

              <div className="h-6 w-px bg-slate-700 mx-1 shrink-0" />

              {/* Content Management Tabs */}
              <button
                onClick={() => {
                  setActiveTab('blog');
                  setIsEditingPost(false);
                  setIsEditingService(false);
                  setIsEditingProduct(false);
                }}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === 'blog'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">article</span>
                <span>Blog Posts</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-700 text-slate-300">
                  {contentPosts.length}
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('services');
                  setIsEditingPost(false);
                  setIsEditingService(false);
                  setIsEditingProduct(false);
                }}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === 'services'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">engineering</span>
                <span>Services</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-700 text-slate-300">
                  {contentServices.length}
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('products');
                  setIsEditingPost(false);
                  setIsEditingService(false);
                  setIsEditingProduct(false);
                }}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === 'products'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">storefront</span>
                <span>Products</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-700 text-slate-300">
                  {contentProducts.length}
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('settings');
                  setIsEditingPost(false);
                  setIsEditingService(false);
                  setIsEditingProduct(false);
                }}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === 'settings'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">settings</span>
                <span>Site Settings</span>
              </button>
            </div>

            {/* Search Input (shown on list views) */}
            {!isEditingPost && !isEditingService && !isEditingProduct && activeTab !== 'settings' && (
              <div className="relative w-full md:w-64 shrink-0">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Search entries..."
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
            )}
          </div>

          {/* Filter Chips Toolbar */}
          {!isEditingPost && !isEditingService && !isEditingProduct && (
            <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-700/60 pb-1">
              {activeTab === 'bookings' && (
                <>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                    Status:
                  </span>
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
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                    Status:
                  </span>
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
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                    Status:
                  </span>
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

              {activeTab === 'blog' && (
                <>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                    Status:
                  </span>
                  {['All', 'Draft', 'Published', 'Archived', 'Scheduled'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setBlogStatusFilter(st)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                        blogStatusFilter.toLowerCase() === st.toLowerCase()
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        {/* ------------------------------------------------ */}
        {/* TAB: BLOG POSTS */}
        {/* ------------------------------------------------ */}
        {activeTab === 'blog' && (
          <div className="space-y-4">
            {isEditingPost ? (
              /* Blog Editor Form */
              <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-6 shadow-xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-700 gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-indigo-400">edit_document</span>
                      <span>{postDraft.row ? `Edit Post (Row #${postDraft.row})` : 'Create New Blog Post'}</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Markdown body, auto-slugging, cover image preview, and scheduling.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (isPostDirty && !window.confirm('You have unsaved changes. Discard them and return to list?')) {
                          return;
                        }
                        setIsEditingPost(false);
                      }}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg border border-slate-700"
                    >
                      ← Back to List
                    </button>
                    <button
                      type="button"
                      disabled={actionInProgress['save-post']}
                      onClick={() => handleSavePostAction('Draft')}
                      className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      disabled={actionInProgress['save-post']}
                      onClick={() => handleSavePostAction('Published')}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow cursor-pointer flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[16px]">publish</span>
                      <span>Publish</span>
                    </button>
                    {postDraft.row && (
                      <button
                        type="button"
                        disabled={actionInProgress['save-post']}
                        onClick={() => handleSavePostAction('Archived')}
                        className="px-3 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-700/60 text-red-200 text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Archive
                      </button>
                    )}
                  </div>
                </div>

                {isLoadingFullPost ? (
                  <div className="py-12 text-center text-slate-400">
                    <div className="w-8 h-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto mb-2" />
                    <span>Loading full article content...</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Title & Slug */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                          Post Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={postDraft.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setIsPostDirty(true);
                            setPostDraft((prev) => {
                              const updated = { ...prev, title: val };
                              if (isAutoSlugEnabled) {
                                updated.slug = val
                                  .toLowerCase()
                                  .replace(/[^a-z0-9]+/g, '-')
                                  .replace(/(^-|-$)/g, '');
                              }
                              return updated;
                            });
                          }}
                          placeholder="e.g. 5 Warning Signs of MacBook Logic Board Short Circuit"
                          className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                            URL Slug *
                          </label>
                          <span className="text-[10px] text-indigo-300 font-mono">
                            /blog/{postDraft.slug || '...'}
                          </span>
                        </div>
                        <input
                          type="text"
                          required
                          value={postDraft.slug}
                          onChange={(e) => {
                            setIsAutoSlugEnabled(false);
                            setIsPostDirty(true);
                            setPostDraft((prev) => ({
                              ...prev,
                              slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                            }));
                          }}
                          placeholder="e.g. macbook-logic-board-short-circuit-signs"
                          className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    {/* Category & Publish Date */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                          Category / Topic
                        </label>
                        <input
                          type="text"
                          value={postDraft.category}
                          onChange={(e) => {
                            setIsPostDirty(true);
                            setPostDraft((prev) => ({ ...prev, category: e.target.value }));
                          }}
                          placeholder="e.g. Laptop Repair, Data Recovery, CCTV"
                          className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                            Publish Date (YYYY-MM-DD)
                          </label>
                          <span className="text-[10px] text-slate-400">
                            Blank = Today. Future = Scheduled
                          </span>
                        </div>
                        <input
                          type="date"
                          value={postDraft.date}
                          onChange={(e) => {
                            setIsPostDirty(true);
                            setPostDraft((prev) => ({ ...prev, date: e.target.value }));
                          }}
                          className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    {/* Summary with Counter */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                          Summary / Excerpt (SEO Snippet)
                        </label>
                        <span
                          className={`text-[11px] font-mono ${
                            postDraft.summary.length > 160 ? 'text-amber-400 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {postDraft.summary.length}/160 chars
                          {postDraft.summary.length <= 160 && ' (Recommended under 160 for Google Search)'}
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={postDraft.summary}
                        onChange={(e) => {
                          setIsPostDirty(true);
                          setPostDraft((prev) => ({ ...prev, summary: e.target.value }));
                        }}
                        placeholder="Concise 1-2 sentence overview shown in Google search results and blog listing cards..."
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Cover Image URL with Live Preview */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Cover Image URL (https:// only or blank)
                      </label>
                      <input
                        type="url"
                        value={postDraft.image}
                        onChange={(e) => {
                          setIsPostDirty(true);
                          setPostDraft((prev) => ({ ...prev, image: e.target.value }));
                        }}
                        placeholder="https://images.unsplash.com/photo-..."
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />

                      {postDraft.image && (
                        <div className="mt-2 flex items-center gap-3 bg-[#071324] p-2.5 rounded-xl border border-slate-800">
                          <img
                            src={postDraft.image}
                            alt="Cover Preview"
                            className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                          <div className="text-[11px] text-slate-400">
                            Cover Image Live Preview
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Markdown Body with Simple Toolbar & Write/Preview Tabs */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                          Article Body (Markdown)
                        </label>
                        <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg border border-slate-700">
                          <button
                            type="button"
                            onClick={() => setPostBodyTab('write')}
                            className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                              postBodyTab === 'write' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Write
                          </button>
                          <button
                            type="button"
                            onClick={() => setPostBodyTab('preview')}
                            className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                              postBodyTab === 'preview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Live Preview
                          </button>
                        </div>
                      </div>

                      {postBodyTab === 'write' ? (
                        <div className="space-y-2">
                          {/* Markdown Toolbar */}
                          <div className="flex flex-wrap items-center gap-1.5 p-2 bg-[#162744] rounded-t-xl border border-slate-700 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setIsPostDirty(true);
                                setPostDraft((prev) => ({ ...prev, body: `${prev.body}\n\n### Heading 3` }));
                              }}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold"
                            >
                              H3 Heading
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsPostDirty(true);
                                setPostDraft((prev) => ({ ...prev, body: `${prev.body} **Bold Text** ` }));
                              }}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold"
                            >
                              Bold
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsPostDirty(true);
                                setPostDraft((prev) => ({ ...prev, body: `${prev.body}\n- Bullet item` }));
                              }}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                            >
                              • Bullet List
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsPostDirty(true);
                                setPostDraft((prev) => ({ ...prev, body: `${prev.body} [Link text](https://example.com) ` }));
                              }}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                            >
                              🔗 Link
                            </button>
                          </div>

                          <textarea
                            rows={14}
                            required
                            value={postDraft.body}
                            onChange={(e) => {
                              setIsPostDirty(true);
                              setPostDraft((prev) => ({ ...prev, body: e.target.value }));
                            }}
                            placeholder="Write your article in Markdown... Supports headings (###), bold (**text**), bullet lists (- item), and links ([text](https://...))."
                            className="w-full bg-[#162744] border border-t-0 border-slate-700 rounded-b-xl p-3 text-xs sm:text-sm text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      ) : (
                        <div className="bg-white text-slate-900 p-6 rounded-xl border border-slate-200 min-h-[300px]">
                          {postDraft.body ? (
                            <SafeMarkdown content={postDraft.body} />
                          ) : (
                            <p className="text-slate-400 italic">No content written yet.</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Blog Posts List View */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">
                    Showing <strong className="text-white">{filteredBlogPosts.length}</strong> posts (Newest first)
                  </span>
                  <button
                    onClick={handleOpenNewPost}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                    <span>Create New Post</span>
                  </button>
                </div>

                {filteredBlogPosts.length === 0 ? (
                  <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-12 text-center text-slate-400">
                    <span className="material-symbols-outlined text-4xl mb-2 text-slate-500">
                      article
                    </span>
                    <p className="text-sm font-medium">No blog posts found matching your criteria.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {filteredBlogPosts.map((p) => {
                      const st = (p.status || 'Draft').toLowerCase();
                      let badge = 'bg-slate-700 text-slate-300';
                      if (st === 'published') badge = 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
                      if (st === 'draft') badge = 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
                      if (st === 'archived') badge = 'bg-red-500/20 text-red-300 border border-red-500/30';
                      if (st === 'scheduled') badge = 'bg-blue-500/20 text-blue-300 border border-blue-500/30';

                      return (
                        <div
                          key={`post-${p.row}-${p.slug}`}
                          className="bg-[#0b1c34] border border-slate-700/80 hover:border-slate-600 rounded-xl p-4 shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge}`}>
                                {p.status || 'Draft'}
                              </span>
                              <span className="text-xs text-slate-400 font-mono">
                                Row #{p.row}
                              </span>
                              {p.category && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-indigo-300">
                                  {p.category}
                                </span>
                              )}
                              <span className="text-xs text-slate-500">
                                Date: {p.date || 'TBD'}
                              </span>
                            </div>

                            <h3 className="font-bold text-sm text-white">{p.title}</h3>
                            <div className="text-[11px] text-slate-400 font-mono">
                              /blog/{p.slug}
                            </div>
                            {p.summary && (
                              <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                                {p.summary}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {p.status === 'Published' && (
                              <a
                                href={`/blog/${p.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white text-xs font-semibold rounded-lg border border-slate-700 transition-colors inline-flex items-center gap-1"
                              >
                                <span>View</span>
                                <span>↗</span>
                              </a>
                            )}
                            <button
                              onClick={() => handleEditPost(p)}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                            >
                              Edit Post
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------ */}
        {/* TAB: SERVICES */}
        {/* ------------------------------------------------ */}
        {activeTab === 'services' && (
          <div className="space-y-4">
            {isEditingService ? (
              /* Service Editor */
              <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-6 shadow-xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-700 gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-indigo-400">engineering</span>
                      <span>{serviceDraft.row ? `Edit Service (Row #${serviceDraft.row})` : 'New Service'}</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Configure name, slug, icon, short summary, order and full Markdown details.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingService(false)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg border border-slate-700"
                    >
                      ← Back to Services
                    </button>
                    <button
                      type="button"
                      disabled={actionInProgress['save-service']}
                      onClick={handleSaveServiceAction}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow cursor-pointer flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[16px]">save</span>
                      <span>Save Service</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Service Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={serviceDraft.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setServiceDraft((prev) => ({
                            ...prev,
                            name: val,
                            slug: prev.slug || val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                          }));
                        }}
                        placeholder="e.g. MacBook Logic Board Rework"
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={serviceDraft.slug}
                        onChange={(e) =>
                          setServiceDraft((prev) => ({
                            ...prev,
                            slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                          }))
                        }
                        placeholder="e.g. macbook-logic-board-rework"
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Icon (Material Symbol)
                      </label>
                      <select
                        value={serviceDraft.icon}
                        onChange={(e) => setServiceDraft((prev) => ({ ...prev, icon: e.target.value }))}
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {AVAILABLE_SERVICE_ICONS.map((ic) => (
                          <option key={ic.value} value={ic.value}>
                            {ic.label} ({ic.value})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Order # (Ascending)
                      </label>
                      <input
                        type="number"
                        value={serviceDraft.order}
                        onChange={(e) => setServiceDraft((prev) => ({ ...prev, order: Number(e.target.value) || 1 }))}
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-6">
                      <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-bold text-slate-200">
                        <input
                          type="checkbox"
                          checked={serviceDraft.active}
                          onChange={(e) => setServiceDraft((prev) => ({ ...prev, active: e.target.checked }))}
                          className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-800 border-slate-600"
                        />
                        <span>Active / Published</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Short Description (Max 200 chars)
                      </label>
                      <span className="text-[11px] font-mono text-slate-400">
                        {serviceDraft.short.length}/200
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={200}
                      value={serviceDraft.short}
                      onChange={(e) => setServiceDraft((prev) => ({ ...prev, short: e.target.value }))}
                      placeholder="Brief overview displayed on service cards..."
                      className="w-full bg-[#162744] border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Long Description &amp; Specifications (Markdown)
                      </label>
                      <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg border border-slate-700">
                        <button
                          type="button"
                          onClick={() => setServiceBodyTab('write')}
                          className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                            serviceBodyTab === 'write' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Write
                        </button>
                        <button
                          type="button"
                          onClick={() => setServiceBodyTab('preview')}
                          className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                            serviceBodyTab === 'preview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Preview
                        </button>
                      </div>
                    </div>

                    {serviceBodyTab === 'write' ? (
                      <textarea
                        rows={10}
                        value={serviceDraft.long}
                        onChange={(e) => setServiceDraft((prev) => ({ ...prev, long: e.target.value }))}
                        placeholder="Write detailed service specifications, cleanroom procedures, and diagnostic steps in Markdown..."
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    ) : (
                      <div className="bg-white text-slate-900 p-6 rounded-xl border border-slate-200 min-h-[200px]">
                        {serviceDraft.long ? (
                          <SafeMarkdown content={serviceDraft.long} />
                        ) : (
                          <p className="text-slate-400 italic">No specifications entered yet.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Services List */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">
                    Showing <strong className="text-white">{contentServices.length}</strong> services
                  </span>
                  <button
                    onClick={handleOpenNewService}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                    <span>Add New Service</span>
                  </button>
                </div>

                {contentServices.length === 0 ? (
                  <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-12 text-center text-slate-400">
                    <span className="material-symbols-outlined text-4xl mb-2 text-slate-500">
                      engineering
                    </span>
                    <p className="text-sm font-medium">No services registered in Google Sheet yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {contentServices
                      .slice()
                      .sort((a, b) => (a.order || 0) - (b.order || 0))
                      .map((s) => (
                        <div
                          key={`svc-${s.row}-${s.slug}`}
                          className="bg-[#0b1c34] border border-slate-700/80 hover:border-slate-600 rounded-xl p-4 shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3 flex-1">
                            <div className="w-10 h-10 rounded-xl bg-slate-800 text-indigo-400 flex items-center justify-center shrink-0">
                              <span className="material-symbols-outlined text-[20px]">{s.icon || 'build'}</span>
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-white">{s.name}</span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    s.active
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                      : 'bg-slate-700 text-slate-400'
                                  }`}
                                >
                                  {s.active ? 'Active' : 'Inactive'}
                                </span>
                                <span className="text-xs text-slate-500 font-mono">Order: #{s.order}</span>
                              </div>
                              <p className="text-xs text-slate-400 line-clamp-1">{s.short}</p>
                              <div className="text-[11px] text-slate-500 font-mono">/services/{s.slug}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={`/services/${s.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white text-xs font-semibold rounded-lg border border-slate-700 transition-colors inline-flex items-center gap-1"
                            >
                              <span>View</span>
                              <span>↗</span>
                            </a>
                            <button
                              onClick={() => handleEditService(s)}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                            >
                              Edit Service
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------ */}
        {/* TAB: PRODUCTS */}
        {/* ------------------------------------------------ */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            {isEditingProduct ? (
              /* Product Editor */
              <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-6 shadow-xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-700 gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-indigo-400">storefront</span>
                      <span>{productDraft.row ? `Edit Product (Row #${productDraft.row})` : 'New Product'}</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Configure name, category, price, description, code, and active visibility.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingProduct(false)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg border border-slate-700"
                    >
                      ← Back to Products
                    </button>
                    <button
                      type="button"
                      disabled={actionInProgress['save-product']}
                      onClick={handleSaveProductAction}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow cursor-pointer flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[16px]">save</span>
                      <span>Save Product</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={productDraft.name}
                        onChange={(e) => setProductDraft((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g. Dell Latitude 7420 Business Ultrabook"
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Enquiry Code
                      </label>
                      <input
                        type="text"
                        value={productDraft.code}
                        onChange={(e) => setProductDraft((prev) => ({ ...prev, code: e.target.value }))}
                        placeholder="e.g. ITK-DL-7420"
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Category
                      </label>
                      <input
                        type="text"
                        value={productDraft.category}
                        onChange={(e) => setProductDraft((prev) => ({ ...prev, category: e.target.value }))}
                        placeholder="e.g. Laptops, Workstations, CCTV"
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Price (Free Text)
                      </label>
                      <input
                        type="text"
                        value={productDraft.price}
                        onChange={(e) => setProductDraft((prev) => ({ ...prev, price: e.target.value }))}
                        placeholder="e.g. Rs 42,500 or Call for price"
                        className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-6">
                      <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-bold text-slate-200">
                        <input
                          type="checkbox"
                          checked={productDraft.active}
                          onChange={(e) => setProductDraft((prev) => ({ ...prev, active: e.target.checked }))}
                          className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-800 border-slate-600"
                        />
                        <span>Active in Shop</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                      Product Image URL
                    </label>
                    <input
                      type="url"
                      value={productDraft.image}
                      onChange={(e) => setProductDraft((prev) => ({ ...prev, image: e.target.value }))}
                      placeholder="https://..."
                      className="w-full bg-[#162744] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {productDraft.image && (
                      <div className="mt-2 flex items-center gap-3 bg-[#071324] p-2.5 rounded-xl border border-slate-800">
                        <img
                          src={productDraft.image}
                          alt="Product Preview"
                          className="w-16 h-14 object-cover rounded-lg border border-slate-700"
                        />
                        <span className="text-xs text-slate-400">Image Preview</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={4}
                      value={productDraft.description}
                      onChange={(e) => setProductDraft((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Product specs, processor, RAM, warranty terms..."
                      className="w-full bg-[#162744] border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Products List */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">
                    Showing <strong className="text-white">{contentProducts.length}</strong> items
                  </span>
                  <button
                    onClick={handleOpenNewProduct}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                    <span>Add New Product</span>
                  </button>
                </div>

                {contentProducts.length === 0 ? (
                  <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-12 text-center text-slate-400">
                    <span className="material-symbols-outlined text-4xl mb-2 text-slate-500">
                      storefront
                    </span>
                    <p className="text-sm font-medium">No products registered in Google Sheet yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {contentProducts.map((p) => (
                      <div
                        key={`prod-${p.row}-${p.code || p.name}`}
                        className="bg-[#0b1c34] border border-slate-700/80 rounded-xl p-4 shadow flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                p.active
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-slate-700 text-slate-400'
                              }`}
                            >
                              {p.active ? 'Active' : 'Hidden'}
                            </span>
                            {p.code && (
                              <span className="text-[10px] font-mono text-indigo-300 bg-slate-800 px-2 py-0.5 rounded">
                                {p.code}
                              </span>
                            )}
                          </div>

                          {p.image && (
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-full h-32 object-cover rounded-lg bg-slate-800"
                            />
                          )}

                          <h3 className="font-bold text-sm text-white line-clamp-2">{p.name}</h3>
                          <div className="text-emerald-400 font-bold text-xs">{p.price || 'Call for price'}</div>
                          <p className="text-xs text-slate-400 line-clamp-2">{p.description}</p>
                        </div>

                        <div className="pt-3 mt-3 border-t border-slate-700/60 flex items-center justify-between">
                          <span className="text-[11px] text-slate-500">{p.category}</span>
                          <button
                            onClick={() => handleEditProduct(p)}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------ */}
        {/* TAB: SETTINGS */}
        {/* ------------------------------------------------ */}
        {activeTab === 'settings' && (
          <div className="bg-[#0b1c34] border border-slate-700/80 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="pb-4 border-b border-slate-700">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-indigo-400">tune</span>
                <span>Business &amp; Announcement Settings</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Saved directly to the Sheet settings tab. Each field is saved individually and updates public headers, footers, and WhatsApp buttons.
              </p>
            </div>

            <div className="space-y-6 max-w-3xl">
              {/* Field 1: Phone */}
              <div className="bg-[#162744] p-4 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Primary Phone Number (10-Digit Indian Mobile)
                  </label>
                  {settingStatusMsg['phone'] && (
                    <span
                      className={`text-xs font-semibold ${
                        settingStatusMsg['phone'].type === 'success' ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {settingStatusMsg['phone'].msg}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="e.g. 9620969619 or 095352 44594"
                    className="flex-1 bg-[#0b1c34] border border-slate-600 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    disabled={actionInProgress['setting-phone']}
                    onClick={() => handleSaveSingleSetting('phone')}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {actionInProgress['setting-phone'] ? 'Saving...' : 'Save Phone'}
                  </button>
                </div>
              </div>

              {/* Field 2: WhatsApp */}
              <div className="bg-[#162744] p-4 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    WhatsApp Number (10 Digits or 91 Prefix)
                  </label>
                  {settingStatusMsg['whatsapp'] && (
                    <span
                      className={`text-xs font-semibold ${
                        settingStatusMsg['whatsapp'].type === 'success' ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {settingStatusMsg['whatsapp'].msg}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settingsForm.whatsapp}
                    onChange={(e) => setSettingsForm((prev) => ({ ...prev, whatsapp: e.target.value }))}
                    placeholder="e.g. 919620969619"
                    className="flex-1 bg-[#0b1c34] border border-slate-600 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    disabled={actionInProgress['setting-whatsapp']}
                    onClick={() => handleSaveSingleSetting('whatsapp')}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {actionInProgress['setting-whatsapp'] ? 'Saving...' : 'Save WhatsApp'}
                  </button>
                </div>
              </div>

              {/* Field 3: Hours */}
              <div className="bg-[#162744] p-4 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Business Hours
                  </label>
                  {settingStatusMsg['hours'] && (
                    <span
                      className={`text-xs font-semibold ${
                        settingStatusMsg['hours'].type === 'success' ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {settingStatusMsg['hours'].msg}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settingsForm.hours}
                    onChange={(e) => setSettingsForm((prev) => ({ ...prev, hours: e.target.value }))}
                    placeholder="e.g. Mon-Sun 10:00 AM - 9:30 PM"
                    className="flex-1 bg-[#0b1c34] border border-slate-600 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    disabled={actionInProgress['setting-hours']}
                    onClick={() => handleSaveSingleSetting('hours')}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {actionInProgress['setting-hours'] ? 'Saving...' : 'Save Hours'}
                  </button>
                </div>
              </div>

              {/* Field 4: Address */}
              <div className="bg-[#162744] p-4 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Operating Address / Hub Locations
                  </label>
                  {settingStatusMsg['address'] && (
                    <span
                      className={`text-xs font-semibold ${
                        settingStatusMsg['address'].type === 'success' ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {settingStatusMsg['address'].msg}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm((prev) => ({ ...prev, address: e.target.value }))}
                    placeholder="e.g. Kengeri & Indiranagar, Bengaluru"
                    className="flex-1 bg-[#0b1c34] border border-slate-600 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    disabled={actionInProgress['setting-address']}
                    onClick={() => handleSaveSingleSetting('address')}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {actionInProgress['setting-address'] ? 'Saving...' : 'Save Address'}
                  </button>
                </div>
              </div>

              {/* Field 5: Email */}
              <div className="bg-[#162744] p-4 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Support Email
                  </label>
                  {settingStatusMsg['email'] && (
                    <span
                      className={`text-xs font-semibold ${
                        settingStatusMsg['email'].type === 'success' ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {settingStatusMsg['email'].msg}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="e.g. support@itkingdom.in"
                    className="flex-1 bg-[#0b1c34] border border-slate-600 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    disabled={actionInProgress['setting-email']}
                    onClick={() => handleSaveSingleSetting('email')}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {actionInProgress['setting-email'] ? 'Saving...' : 'Save Email'}
                  </button>
                </div>
              </div>

              {/* Field 6: Announcement Banner */}
              <div className="bg-[#162744] p-4 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-200 block">
                      Announcement Banner
                    </label>
                    <span className="text-[11px] text-slate-400">
                      Renders as a dismissible top banner across the site. Leave blank to disable banner.
                    </span>
                  </div>
                  {settingStatusMsg['announcement'] && (
                    <span
                      className={`text-xs font-semibold ${
                        settingStatusMsg['announcement'].type === 'success' ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {settingStatusMsg['announcement'].msg}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settingsForm.announcement}
                    onChange={(e) => setSettingsForm((prev) => ({ ...prev, announcement: e.target.value }))}
                    placeholder="e.g. Free doorstep pickup active across all Bengaluru hubs today!"
                    className="flex-1 bg-[#0b1c34] border border-slate-600 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    disabled={actionInProgress['setting-announcement']}
                    onClick={() => handleSaveSingleSetting('announcement')}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {actionInProgress['setting-announcement'] ? 'Saving...' : 'Save Banner'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------ */}
        {/* TAB: BOOKINGS (EXISTING) */}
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

                      <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-700/60 shrink-0">
                        <label
                          className={`flex items-center gap-2 text-xs cursor-pointer select-none ${
                            !hasEmail ? 'opacity-40 cursor-not-allowed text-slate-500' : 'text-slate-300'
                          }`}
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
        {/* TAB: LEADS (EXISTING) */}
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

                      <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-700/60 shrink-0">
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
        {/* TAB: REPAIR TRACKER JOBS (EXISTING) */}
        {/* ------------------------------------------------ */}
        {activeTab === 'jobs' && (
          <div className="space-y-4">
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

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs bg-[#071324] p-3 rounded-xl border border-slate-800">
                        <div>
                          <span className="text-slate-400 font-semibold block">Customer &amp; Phone:</span>
                          <span className="text-white font-bold text-sm">{j.name}</span>
                          <div className="text-slate-300 flex items-center gap-2 mt-1">
                            <span className="font-mono">{j.phone}</span>
                            <a href={`tel:${j.phone}`} className="text-blue-400 hover:underline">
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
                            >
                              WhatsApp
                            </a>
                          </div>
                        </div>

                        <div>
                          <span className="text-slate-400 font-semibold block">Device / Service:</span>
                          <span className="text-white font-medium">{j.service || 'Repair Service'}</span>
                          <div className="text-slate-400 text-[11px] mt-0.5">Status Step: {j.status}</div>
                        </div>

                        <div>
                          <span className="text-slate-400 font-semibold block">Live Tracker Visibility:</span>
                          <span className="text-emerald-400 text-[11px] font-medium flex items-center gap-1 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Customer checks with Ref + Phone
                          </span>
                        </div>
                      </div>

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
                          placeholder="e.g. Motherboard power IC replaced, running 48-hour thermal stress test."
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
