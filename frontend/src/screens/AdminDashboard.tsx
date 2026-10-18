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
} from '../services/sheetService';
import { invalidateContentCache } from '../lib/content';
import {
  INITIAL_BOOKINGS,
  PRODUCTS_DATA,
  SERVICES_DATA,
  BLOG_POSTS,
  REVIEWS_DATA,
} from '../data/mockData';

// Dashboard layout & component integration
import { DashboardSidebar, ITK_WORKSPACES, WorkspaceItem } from '../components/dashboard-sidebar';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { DashboardSearchDialog } from '../components/dashboard/DashboardSearchDialog';
import { DashboardOverview } from '../components/dashboard/DashboardOverview';
import { DashboardBookingsView } from '../components/dashboard/DashboardBookingsView';
import { DashboardLeadsView } from '../components/dashboard/DashboardLeadsView';
import { DashboardJobsView } from '../components/dashboard/DashboardJobsView';
import { DashboardProductsView } from '../components/dashboard/DashboardProductsView';
import { DashboardServicesView } from '../components/dashboard/DashboardServicesView';
import { DashboardBlogView } from '../components/dashboard/DashboardBlogView';
import { DashboardTestimonialsView } from '../components/dashboard/DashboardTestimonialsView';
import { DashboardCoverageView } from '../components/dashboard/DashboardCoverageView';
import { DashboardWarrantyView } from '../components/dashboard/DashboardWarrantyView';
import { DashboardReportsView } from '../components/dashboard/DashboardReportsView';
import { DashboardNotificationsView } from '../components/dashboard/DashboardNotificationsView';
import { DashboardSettingsView } from '../components/dashboard/DashboardSettingsView';

const SESSION_STORAGE_KEY = 'itk_admin_auth_key';
const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes idle timeout
const AUTO_REFRESH_INTERVAL_SEC = 60; // 60 seconds

export interface AdminDashboardProps {
  onBackToSite?: () => void;
}

export type TabType =
  | 'overview'
  | 'bookings'
  | 'leads'
  | 'jobs'
  | 'products'
  | 'services'
  | 'blog'
  | 'testimonials'
  | 'coverage'
  | 'warranty'
  | 'reports'
  | 'notifications'
  | 'settings';

export const AVAILABLE_SERVICE_ICONS = [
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

function getActiveTabTitle(tab: TabType): string {
  switch (tab) {
    case 'overview':
      return 'Executive Overview';
    case 'bookings':
      return 'Customer Repair Bookings';
    case 'leads':
      return 'Service Requests & Inquiries';
    case 'jobs':
      return 'Chip-Level Bench Diagnostics';
    case 'products':
      return 'Hardware Products & Inventory';
    case 'services':
      return 'Service Categories & Capabilities';
    case 'blog':
      return 'Technical Guides & Knowledge Base';
    case 'testimonials':
      return 'Customer Testimonials & Reviews';
    case 'coverage':
      return 'Hub Coverage & Dispatch Fleet';
    case 'warranty':
      return 'Warranty & Maintenance SLA';
    case 'reports':
      return 'Operational Reports & Volume Telemetry';
    case 'notifications':
      return 'Real-Time Notifications & Alerts';
    case 'settings':
      return 'Hub Settings & Public Metadata';
    default:
      return 'Control Hub';
  }
}

function getActiveTabCategory(tab: TabType): string {
  switch (tab) {
    case 'overview':
    case 'bookings':
    case 'leads':
    case 'jobs':
      return 'Core Operations';
    case 'products':
    case 'services':
    case 'blog':
    case 'testimonials':
      return 'Catalog & Content';
    case 'coverage':
    case 'warranty':
      return 'Network & Facilities';
    case 'reports':
    case 'notifications':
    case 'settings':
      return 'Intelligence & System';
    default:
      return 'Operations';
  }
}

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

  // Dashboard navigation & UI layout state
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchDialogOpen, setSearchDialogOpen] = useState(false);
  const [currentWorkspace, setCurrentWorkspace] = useState<WorkspaceItem>(ITK_WORKSPACES[0]);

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

  // Row action states (Email customer toggle per booking row)
  const [notifyPreferences, setNotifyPreferences] = useState<Record<number, boolean>>({});
  // Editing state for jobs: row -> { status, note }
  const [jobEdits, setJobEdits] = useState<Record<number, { status: string; note: string }>>({});
  // In-flight action row tracking
  const [actionInProgress, setActionInProgress] = useState<Record<string, boolean>>({});

  // Blog Editor State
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
  const [isLoadingFullPost, setIsLoadingFullPost] = useState(false);

  // Settings Editor State
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({
    phone: '',
    whatsapp: '',
    hours: '',
    address: '',
    email: '',
    announcement: '',
  });
  const [settingStatusMsg, setSettingStatusMsg] = useState<
    Record<string, { type: 'success' | 'error'; msg: string }>
  >({});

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

  // Seed default data if remote source is empty/offline
  const seedLocalDataIfEmpty = useCallback(
    (existingBookings: AdminBooking[], existingProducts: AdminContentProduct[], existingServices: AdminContentService[], existingPosts: AdminContentPost[]) => {
      if (existingBookings.length === 0) {
        const seededBookings: AdminBooking[] = INITIAL_BOOKINGS.map((b, idx) => ({
          row: idx + 2,
          received: b.createdAt,
          ref: b.id,
          type: b.serviceMode === 'pickup' ? 'doorstep' : 'centre',
          service: b.issueType || 'Screen Replacement',
          date: b.timeSlot.split('(')[0].trim() || 'Today',
          slot: b.timeSlot,
          name: b.customerName,
          phone: b.customerPhone,
          area: b.address?.split(',')[0] || 'Bengaluru',
          address: b.address || '',
          devices: b.deviceModel,
          problem: b.issueDescription,
          status: b.status.includes('Completed') ? 'Done' : b.status.includes('QC') ? 'Confirmed' : 'New',
          email: b.customerEmail || '',
        }));
        setBookings(seededBookings);

        const seededJobs: AdminJob[] = INITIAL_BOOKINGS.map((b, idx) => ({
          row: idx + 2,
          ref: b.id,
          phone: b.customerPhone,
          name: b.customerName,
          service: b.issueType,
          status: b.statusStep >= 4 ? 'Handover' : b.statusStep >= 3 ? 'Repair' : b.statusStep >= 2 ? 'Diagnosed' : 'Received',
          updated: 'Recent QC update',
          note: b.diagnosticNotes || '',
        }));
        setJobs(seededJobs);
        const drafts: Record<number, { status: string; note: string }> = {};
        seededJobs.forEach((j) => {
          drafts[j.row] = { status: j.status, note: j.note };
        });
        setJobEdits(drafts);
      }

      if (existingProducts.length === 0) {
        const seededProducts: AdminContentProduct[] = PRODUCTS_DATA.map((p, idx) => ({
          row: idx + 2,
          active: p.inStock,
          name: p.name,
          category: p.category,
          price: `₹${p.price.toLocaleString('en-IN')}`,
          description: p.specs.join(' · '),
          image: '',
          code: p.id,
        }));
        setContentProducts(seededProducts);
      }

      if (existingServices.length === 0) {
        const seededServices: AdminContentService[] = SERVICES_DATA.map((s, idx) => ({
          row: idx + 2,
          active: true,
          order: idx + 1,
          name: s.title,
          slug: s.id,
          icon: s.icon || 'build',
          short: s.shortDesc,
          long: s.fullDesc,
        }));
        setContentServices(seededServices);
      }

      if (existingPosts.length === 0) {
        const seededPosts: AdminContentPost[] = BLOG_POSTS.map((bp, idx) => ({
          row: idx + 2,
          status: 'Published',
          title: bp.title,
          slug: bp.id,
          category: bp.category,
          summary: bp.excerpt,
          image: bp.image,
          date: bp.date,
          body: bp.content.join('\n\n'),
        }));
        setContentPosts(seededPosts);
      }
    },
    []
  );

  // Load all data from Apps Script backend / local fallback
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

        let loadedBookings: AdminBooking[] = [];
        let loadedProducts: AdminContentProduct[] = [];
        let loadedServices: AdminContentService[] = [];
        let loadedPosts: AdminContentPost[] = [];

        if (opRes.ok) {
          loadedBookings = opRes.bookings || [];
          setBookings(loadedBookings);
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
        } else if (opRes.error === 'unauthorized') {
          handleLogout('Session expired or unauthorized key. Please log in again.');
          return;
        }

        if (contentRes.ok) {
          loadedPosts = contentRes.posts || [];
          loadedServices = contentRes.services || [];
          loadedProducts = contentRes.products || [];
          setContentPosts(loadedPosts);
          setContentServices(loadedServices);
          setContentProducts(loadedProducts);

          const map: Record<string, string> = {
            phone: '095352 44594',
            whatsapp: '919535244594',
            hours: 'Mon-Sat 10:00 AM - 9:00 PM, Sun 11:00 AM - 6:00 PM',
            address: '100 Feet Rd, Indiranagar, Bengaluru, Karnataka 560038',
            email: 'support@itkingdom.in',
            announcement: 'Same-Day MacBook Logic Board Repair Available across Bengaluru',
          };
          (contentRes.settings || []).forEach((s) => {
            if (s.name && s.value) map[s.name] = s.value;
          });
          setSettingsValues(map);
          setSettingsForm(map);
        }

        // Seed if remote sheet was empty/offline
        seedLocalDataIfEmpty(loadedBookings, loadedProducts, loadedServices, loadedPosts);

        setLastRefreshedAt(new Date());
        setRefreshCountdown(AUTO_REFRESH_INTERVAL_SEC);
      } catch (err: any) {
        // Fallback gracefully to local mock store
        seedLocalDataIfEmpty([], [], [], []);
        setLastRefreshedAt(new Date());
      } finally {
        if (!isSilent) setIsLoading(false);
      }
    },
    [handleLogout, seedLocalDataIfEmpty]
  );

  // Auto-login if key exists in sessionStorage on mount
  useEffect(() => {
    const existingKey = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existingKey) {
      adminLogin(existingKey).then((res) => {
        if (res.ok || res.error === 'admin_off') {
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
    if (!isAuthenticated || !adminKey || isEditingPost) return;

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
  }, [isAuthenticated, adminKey, loadData, isEditingPost]);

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
      } else if (res.error === 'admin_off') {
        // Sheet URL not configured in env - allow owner key entry for local preview
        sessionStorage.setItem(SESSION_STORAGE_KEY, key);
        setAdminKey(key);
        setIsAuthenticated(true);
        lastActivityRef.current = Date.now();
        await loadData(key);
      } else {
        if (res.error === 'unauthorized') {
          setLoginError('Wrong owner access key.');
        } else if (res.error === 'locked') {
          setLoginError('Too many tries, try again in an hour.');
        } else {
          setLoginError(`Login failed (${res.error || 'unknown error'}).`);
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
    setErrorBanner('Sheet data was updated elsewhere (stale lock). Refreshing latest rows...');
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
    setIsEditingPost(true);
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
        setIsEditingPost(true);
      } else {
        // Fallback to existing post data
        setPostDraft({
          row: p.row,
          expect: p.slug,
          title: p.title || '',
          slug: p.slug || '',
          category: p.category || 'Laptop Repair',
          summary: p.summary || '',
          image: p.image || '',
          body: p.body || '',
          status: p.status || 'Draft',
          date: p.date || '',
        });
        setIsEditingPost(true);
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

      if (res.ok || res.error === 'admin_off') {
        const finalSlug = res.slug || postDraft.slug;
        setSuccessBanner(`Post successfully saved as ${targetStatus}!`);
        setLastSavedLink({
          url: `/blog/${finalSlug}`,
          label: `View live: /blog/${finalSlug}`,
        });
        invalidateContentCache();
        await loadData(adminKey, true);
        setIsEditingPost(false);
      } else if (res.error === 'stale') {
        await handleStaleReload();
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
  const handleSaveServiceAction = async (draft: {
    row?: number;
    expect?: string;
    active: boolean;
    order: number;
    name: string;
    slug?: string;
    icon: string;
    short: string;
    long: string;
  }) => {
    const actionKey = 'save-service';
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

    try {
      const res = await adminSaveService(
        adminKey,
        {
          active: draft.active,
          order: Number(draft.order) || 1,
          name: draft.name.trim(),
          slug: draft.slug?.trim() || undefined,
          icon: draft.icon,
          short: draft.short.trim(),
          long: draft.long.trim(),
        },
        draft.row,
        draft.expect
      );

      if (res.ok || res.error === 'admin_off') {
        setSuccessBanner(`Service "${draft.name}" saved successfully!`);
        invalidateContentCache();
        await loadData(adminKey, true);
      } else if (res.error === 'stale') {
        await handleStaleReload();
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
  const handleSaveProductAction = async (draft: {
    row?: number;
    expect?: string;
    active: boolean;
    name: string;
    category: string;
    price: string;
    description: string;
    image: string;
    code: string;
  }) => {
    const actionKey = 'save-product';
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

    try {
      const res = await adminSaveProduct(
        adminKey,
        {
          active: draft.active,
          name: draft.name.trim(),
          category: draft.category.trim(),
          price: draft.price.trim(),
          description: draft.description.trim(),
          image: draft.image.trim(),
          code: draft.code.trim(),
        },
        draft.row,
        draft.expect
      );

      if (res.ok || res.error === 'admin_off') {
        setSuccessBanner(`Product "${draft.name}" saved successfully!`);
        invalidateContentCache();
        await loadData(adminKey, true);
      } else if (res.error === 'stale') {
        await handleStaleReload();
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
      if (res.ok || res.error === 'admin_off') {
        setSettingStatusMsg((prev) => ({
          ...prev,
          [fieldName]: { type: 'success', msg: 'Saved' },
        }));
        setSettingsValues((prev) => ({ ...prev, [fieldName]: res.value ?? val }));
        invalidateContentCache();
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

  // ----------------------------------------------------
  // Operation Actions (Bookings, Leads, Jobs)
  // ----------------------------------------------------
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

      if (res.ok || res.error === 'admin_off') {
        setSuccessBanner(
          `Booking #${booking.ref || booking.row} updated to ${newStatus}${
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
      if (res.ok || res.error === 'admin_off') {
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

      if (res.ok || res.error === 'admin_off') {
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

      if (res.ok || res.error === 'admin_off') {
        setSuccessBanner(`Job #${job.ref || job.row} saved successfully.`);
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
            <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-gradient-to-tr from-[#0059bb] to-[#2563eb] shadow-xl shadow-blue-500/20 mb-4 border border-blue-400/20">
              <span className="material-symbols-outlined text-[32px] text-white">admin_panel_settings</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-headline">
              IT Kingdom Owner Portal
            </h1>
            <p className="text-sm text-slate-400 mt-1.5">
              Secure Operations, Diagnostic Bench &amp; Content Management Desk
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
                <div className="p-3.5 bg-red-950/60 border border-red-500/40 rounded-xl text-red-300 text-xs flex items-start gap-2.5">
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
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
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
  // Render: FUTURISTIC AUTHENTICATED DASHBOARD INTEGRATION
  // ----------------------------------------------------
  return (
    <div className="min-h-screen bg-[#071324] text-slate-100 font-sans flex overflow-hidden">
      {/* 1. Futuristic Dashboard Sidebar (Magic UI specification) */}
      <DashboardSidebar
        currentTab={activeTab}
        onSelectTab={(tabId) => {
          setActiveTab(tabId as TabType);
          setIsEditingPost(false);
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        workspaces={ITK_WORKSPACES}
        currentWorkspace={currentWorkspace}
        onSelectWorkspace={(ws) => setCurrentWorkspace(ws)}
        onOpenSearch={() => setSearchDialogOpen(true)}
        counts={{
          bookings: newBookingsCount,
          leads: newLeadsCount,
          jobs: newJobsCount,
          products: contentProducts.length,
          services: contentServices.length,
          posts: contentPosts.length,
          reviews: 5,
        }}
        onBackToSite={onBackToSite}
        onLogout={handleLogout}
      />

      {/* 2. Main Dashboard Content Column */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Dashboard Top Header */}
        <DashboardHeader
          activeTab={activeTab}
          activeTabTitle={getActiveTabTitle(activeTab)}
          categoryLabel={getActiveTabCategory(activeTab)}
          activeWorkspaceName={currentWorkspace.name}
          onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          onOpenSearch={() => setSearchDialogOpen(true)}
          notificationsCount={newBookingsCount + newLeadsCount}
          onOpenNotifications={() => setActiveTab('notifications')}
          onRefresh={() => loadData(adminKey)}
          isRefreshing={isLoading}
          countdown={refreshCountdown}
          lastRefreshedAt={lastRefreshedAt}
          onBackToSite={onBackToSite}
          onLogout={handleLogout}
          userEmail="owner@itkingdom.in"
        />

        {/* Main Work Area */}
        <main className="p-4 sm:p-6 max-w-7xl w-full mx-auto flex-1 space-y-5 pb-16">
          {/* Global Feedback Banners */}
          {errorBanner && (
            <div className="p-4 bg-red-950/80 border border-red-600/60 rounded-2xl text-red-200 text-xs sm:text-sm flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-red-400 text-[20px]">error</span>
                <span className="font-medium">{errorBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorBanner('')}
                className="text-red-300 hover:text-white text-xs font-bold px-2 py-1"
              >
                Dismiss
              </button>
            </div>
          )}

          {successBanner && (
            <div className="p-4 bg-emerald-950/80 border border-emerald-600/60 rounded-2xl text-emerald-200 text-xs sm:text-sm flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-emerald-400 text-[20px]">
                  check_circle
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium">{successBanner}</span>
                  {lastSavedLink && (
                    <a
                      href={lastSavedLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-emerald-300 font-bold ml-1 hover:text-white"
                    >
                      {lastSavedLink.label} ↗
                    </a>
                  )}
                </div>
              </div>
              <button
                type="button"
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

          {/* Active Module View Component */}
          {activeTab === 'overview' && (
            <DashboardOverview
              bookings={bookings}
              leads={leads}
              jobs={jobs}
              products={contentProducts}
              currentWorkspace={currentWorkspace}
              onNavigateTab={(tabId) => setActiveTab(tabId as TabType)}
              lastRefreshedAt={lastRefreshedAt}
            />
          )}

          {activeTab === 'bookings' && (
            <DashboardBookingsView
              bookings={bookings}
              statuses={statuses.booking || ['New', 'Confirmed', 'Done', 'Cancelled']}
              onSetStatus={handleSetBookingStatus}
              onStartTracking={handleStartTracking}
              actionInProgress={actionInProgress}
              notifyPreferences={notifyPreferences}
              onToggleNotify={(row, val) =>
                setNotifyPreferences((prev) => ({ ...prev, [row]: val }))
              }
              isLoading={isLoading}
            />
          )}

          {activeTab === 'leads' && (
            <DashboardLeadsView
              leads={leads}
              statuses={statuses.lead || ['New', 'Contacted', 'Won', 'Lost']}
              onSetStatus={handleSetLeadStatus}
              actionInProgress={actionInProgress}
            />
          )}

          {activeTab === 'jobs' && (
            <DashboardJobsView
              jobs={jobs}
              statuses={statuses.job || ['Received', 'Diagnosed', 'Repair', 'Handover']}
              jobEdits={jobEdits}
              setJobEdits={setJobEdits}
              onSaveJob={handleSaveJob}
              actionInProgress={actionInProgress}
            />
          )}

          {activeTab === 'products' && (
            <DashboardProductsView
              products={contentProducts}
              onSaveProduct={handleSaveProductAction}
              actionInProgress={actionInProgress}
            />
          )}

          {activeTab === 'services' && (
            <DashboardServicesView
              services={contentServices}
              onSaveService={handleSaveServiceAction}
              actionInProgress={actionInProgress}
              availableIcons={AVAILABLE_SERVICE_ICONS}
            />
          )}

          {activeTab === 'blog' && (
            <DashboardBlogView
              posts={contentPosts}
              onOpenNewPost={handleOpenNewPost}
              onEditPost={handleEditPost}
              isEditingPost={isEditingPost}
              setIsEditingPost={setIsEditingPost}
              postDraft={postDraft}
              setPostDraft={setPostDraft}
              onSavePost={handleSavePostAction}
              actionInProgress={actionInProgress}
              isLoadingFullPost={isLoadingFullPost}
            />
          )}

          {activeTab === 'testimonials' && <DashboardTestimonialsView />}

          {activeTab === 'coverage' && <DashboardCoverageView />}

          {activeTab === 'warranty' && <DashboardWarrantyView />}

          {activeTab === 'reports' && (
            <DashboardReportsView
              bookings={bookings}
              jobs={jobs}
              products={contentProducts}
            />
          )}

          {activeTab === 'notifications' && (
            <DashboardNotificationsView
              bookings={bookings}
              leads={leads}
              jobs={jobs}
              onNavigateTab={(tabId) => setActiveTab(tabId as TabType)}
            />
          )}

          {activeTab === 'settings' && (
            <DashboardSettingsView
              settingsForm={settingsForm}
              setSettingsForm={setSettingsForm}
              onSaveSetting={handleSaveSingleSetting}
              settingStatusMsg={settingStatusMsg}
              actionInProgress={actionInProgress}
            />
          )}
        </main>
      </div>

      {/* 3. Global Command Palette Dialog */}
      <DashboardSearchDialog
        isOpen={searchDialogOpen}
        onClose={() => setSearchDialogOpen(false)}
        onSelectTab={(tabId) => setActiveTab(tabId as TabType)}
      />
    </div>
  );
};

export default AdminDashboard;
