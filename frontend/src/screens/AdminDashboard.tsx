import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  adminGoogleLogin,
  adminLogout,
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
import type { Quotation } from '../types';

// Dashboard layout & components
import { DashboardSidebar, ITK_WORKSPACES, WorkspaceItem } from '../components/dashboard-sidebar';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { DashboardSearchDialog } from '../components/dashboard/DashboardSearchDialog';
import { DashboardOverview } from '../components/dashboard/DashboardOverview';
import { DashboardBookingsView } from '../components/dashboard/DashboardBookingsView';
import { DashboardLeadsView } from '../components/dashboard/DashboardLeadsView';
import { DashboardJobsView, JobEditDraft } from '../components/dashboard/DashboardJobsView';
import { DashboardProductsView } from '../components/dashboard/DashboardProductsView';
import { DashboardServicesView } from '../components/dashboard/DashboardServicesView';
import { DashboardBlogView } from '../components/dashboard/DashboardBlogView';
import { DashboardSettingsView } from '../components/dashboard/DashboardSettingsView';
import { DashboardLoginView } from '../components/dashboard/DashboardLoginView';
import { DashboardQuotesView } from '../components/dashboard/DashboardQuotesView';

// Unconnected secondary views kept for reference
import { DashboardInventoryView } from '../components/dashboard/DashboardInventoryView';
import { DashboardSalesView } from '../components/dashboard/DashboardSalesView';
import { DashboardCustomersView } from '../components/dashboard/DashboardCustomersView';
import { DashboardAuditLogsView } from '../components/dashboard/DashboardAuditLogsView';
import { DashboardAnalyticsView } from '../components/dashboard/DashboardAnalyticsView';
import { DashboardTestimonialsView } from '../components/dashboard/DashboardTestimonialsView';
import { DashboardCoverageView } from '../components/dashboard/DashboardCoverageView';
import { DashboardWarrantyView } from '../components/dashboard/DashboardWarrantyView';
import { DashboardNotificationsView } from '../components/dashboard/DashboardNotificationsView';

import { SEO } from '../components/SEO';

export interface AdminDashboardProps {
  onBackToSite?: () => void;
}

export type TabType =
  | 'overview'
  | 'bookings'
  | 'leads'
  | 'quotes'
  | 'jobs'
  | 'products'
  | 'services'
  | 'blog'
  | 'settings'
  | 'inventory'
  | 'sales'
  | 'customers'
  | 'testimonials'
  | 'coverage'
  | 'warranty'
  | 'analytics'
  | 'audit-logs'
  | 'notifications'
  | 'login';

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

const SESSION_STORAGE_KEY = 'itk_admin_session';
const SESSION_EMAIL_KEY = 'itk_admin_email';
const SESSION_NAME_KEY = 'itk_admin_name';

function getStoredSession(): string | null {
  try {
    return sessionStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setStoredSession(token: string, email: string, name: string): void {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, token);
    sessionStorage.setItem(SESSION_EMAIL_KEY, email);
    sessionStorage.setItem(SESSION_NAME_KEY, name);
  } catch (err) {
    console.warn('Could not set admin session in sessionStorage:', err);
  }
}

function clearStoredSession(): void {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_EMAIL_KEY);
    sessionStorage.removeItem(SESSION_NAME_KEY);
  } catch (err) {
    console.warn('Could not clear admin session from sessionStorage:', err);
  }
}

function getActiveTabTitle(tab: TabType): string {
  switch (tab) {
    case 'overview':
      return 'Executive Overview';
    case 'bookings':
      return 'Customer Repair Bookings';
    case 'leads':
      return 'Service Requests & Inquiries';
    case 'quotes':
      return 'Commercial & Quote Inquiries';
    case 'jobs':
      return 'Repair Tracker (Jobs)';
    case 'products':
      return 'Hardware Products Catalog';
    case 'services':
      return 'Service Offerings';
    case 'blog':
      return 'Technical Guides & Knowledge Base';
    case 'settings':
      return 'Hub Contact & Website Settings';
    case 'inventory':
      return 'Inventory & Stock Control (Not Connected)';
    case 'sales':
      return 'Sales Ledger (Not Connected)';
    case 'customers':
      return 'Customer Directory (Not Connected)';
    case 'testimonials':
      return 'Customer Testimonials (Not Connected)';
    case 'coverage':
      return 'Hub Coverage (Not Connected)';
    case 'warranty':
      return 'Warranty & SLA (Not Connected)';
    case 'analytics':
      return 'Telemetry & Analytics (Not Connected)';
    case 'audit-logs':
      return 'Audit Logs (Not Connected)';
    case 'notifications':
      return 'Alerts (Not Connected)';
    default:
      return 'Control Hub';
  }
}

function getActiveTabCategory(tab: TabType): string {
  switch (tab) {
    case 'overview':
    case 'bookings':
    case 'leads':
    case 'quotes':
    case 'jobs':
      return 'Core Operations';
    case 'products':
    case 'services':
    case 'blog':
      return 'Catalog & Content';
    case 'settings':
      return 'Configuration';
    default:
      return 'System';
  }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToSite }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Authentication State
  const [sessionToken, setSessionToken] = useState<string | null>(getStoredSession);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => Boolean(getStoredSession()));
  const [adminEmail, setAdminEmail] = useState<string>(() => sessionStorage.getItem(SESSION_EMAIL_KEY) || '');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Derive initial tab from URL
  const parseCurrentTab = useCallback((): TabType => {
    const rawPath = location.pathname.replace(/^\/admin\/?/, '').toLowerCase();
    const hash = window.location.hash.replace(/^#\/admin\/?/, '').toLowerCase();
    const target = rawPath || hash;

    if (target === 'login') return 'login';
    if (target === 'services') return 'services';
    if (target === 'products') return 'products';
    if (target === 'bookings') return 'bookings';
    if (target === 'leads') return 'leads';
    if (target === 'quotes') return 'quotes';
    if (target === 'jobs') return 'jobs';
    if (target === 'blog') return 'blog';
    if (target === 'settings') return 'settings';

    // Unconnected views fallback
    if (target === 'inventory') return 'inventory';
    if (target === 'sales') return 'sales';
    if (target === 'customers') return 'customers';
    if (target === 'testimonials') return 'testimonials';
    if (target === 'coverage') return 'coverage';
    if (target === 'warranty') return 'warranty';
    if (target === 'analytics' || target === 'reports') return 'analytics';
    if (target === 'audit-logs') return 'audit-logs';
    if (target === 'notifications') return 'notifications';

    return 'overview';
  }, [location.pathname]);

  const [activeTab, setActiveTab] = useState<TabType>(parseCurrentTab);

  // Sync tab on route change
  useEffect(() => {
    const detected = parseCurrentTab();
    if (detected !== activeTab) {
      setActiveTab(detected);
    }
  }, [location.pathname, parseCurrentTab]);

  // Layout states
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchDialogOpen, setSearchDialogOpen] = useState(false);
  const [currentWorkspace, setCurrentWorkspace] = useState<WorkspaceItem>(ITK_WORKSPACES[0]);

  // Google Sheet Data States
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [products, setProducts] = useState<AdminContentProduct[]>([]);
  const [services, setServices] = useState<AdminContentService[]>([]);
  const [posts, setPosts] = useState<AdminContentPost[]>([]);
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<AdminStatuses>({
    lead: ['New', 'Contacted', 'Won', 'Lost'],
    booking: ['New', 'Confirmed', 'Done', 'Cancelled'],
    job: ['Received', 'Diagnosed', 'Repair', 'Handover'],
  });

  // UI & Mutation State
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(new Date());
  const [countdown, setCountdown] = useState(60);
  const [actionInProgress, setActionInProgress] = useState<Record<string, boolean>>({});
  const [successBanner, setSuccessBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [notifyPreferences, setNotifyPreferences] = useState<Record<number, boolean>>({});
  const [jobEdits, setJobEdits] = useState<Record<number, JobEditDraft>>({});
  const [settingStatusMsg, setSettingStatusMsg] = useState<
    Record<string, { type: 'success' | 'error'; msg: string }>
  >({});

  // Blog Editor State
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [isLoadingPost, setIsLoadingPost] = useState(false);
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
    category: 'Hardware Repair',
    summary: '',
    image: '',
    body: '',
    status: 'Draft',
    date: '',
  });

  // Handle Session Expiry
  const handleSessionExpired = useCallback(() => {
    clearStoredSession();
    setSessionToken(null);
    setIsAuthenticated(false);
    setAdminEmail('');
    setLoginError('session_expired');
    setErrorBanner('Your session has expired. Please sign in again.');
  }, []);

  // Fetch all Sheet Data
  const loadDashboardData = useCallback(
    async (quiet: boolean = false) => {
      const activeSession = sessionToken || getStoredSession();
      if (!activeSession) {
        setIsAuthenticated(false);
        return;
      }

      if (!quiet) setIsRefreshing(true);
      setErrorBanner('');

      try {
        const [listRes, contentRes] = await Promise.all([
          adminList(activeSession),
          adminContentList(activeSession),
        ]);

        if (listRes.error === 'session_expired' || contentRes.error === 'session_expired') {
          handleSessionExpired();
          return;
        }

        if (listRes.ok) {
          if (listRes.bookings) setBookings(listRes.bookings);
          if (listRes.leads) setLeads(listRes.leads);
          if (listRes.jobs) setJobs(listRes.jobs);
          if (listRes.statuses) {
            setStatuses({
              lead: listRes.statuses.lead || ['New', 'Contacted', 'Won', 'Lost'],
              booking: listRes.statuses.booking || ['New', 'Confirmed', 'Done', 'Cancelled'],
              job: listRes.statuses.job || ['Received', 'Diagnosed', 'Repair', 'Handover'],
            });
          }
        } else {
          console.warn('adminList error:', listRes.error);
        }

        if (contentRes.ok) {
          if (contentRes.products) setProducts(contentRes.products);
          if (contentRes.services) setServices(contentRes.services);
          if (contentRes.posts) setPosts(contentRes.posts);
          if (contentRes.settings) {
            const formMap: Record<string, string> = {};
            contentRes.settings.forEach((s) => {
              formMap[s.name] = s.value;
            });
            setSettingsForm(formMap);
          }
        } else {
          console.warn('adminContentList error:', contentRes.error);
        }

        setLastRefreshedAt(new Date());
        setCountdown(60);
      } catch (err: any) {
        console.error('Dashboard synchronization error:', err);
        setErrorBanner('Could not sync with Google Sheets backend. Please verify connection.');
      } finally {
        setIsRefreshing(false);
      }
    },
    [sessionToken, handleSessionExpired]
  );

  // Initial load
  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated, loadDashboardData]);

  // Periodic Auto-Refresh countdown
  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          loadDashboardData(true);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isAuthenticated, loadDashboardData]);

  // Tab switch handler
  const handleSelectTab = (tabId: string) => {
    const newTab = tabId as TabType;
    setActiveTab(newTab);
    const targetPath = newTab === 'overview' ? '/admin' : `/admin/${newTab}`;
    navigate(targetPath);
  };

  // Google Login Handler
  const handleGoogleLogin = async (credential: string) => {
    setErrorBanner('');
    setLoginError(null);
    try {
      const res = await adminGoogleLogin(credential);
      if (res.ok && res.session) {
        setStoredSession(res.session, res.email || '', res.name || '');
        setSessionToken(res.session);
        setAdminEmail(res.email || '');
        setIsAuthenticated(true);
        navigate('/admin');
        return { success: true };
      }
      return { success: false, error: res.error || 'unauthorized' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'google_unreachable' };
    }
  };

  // Logout Handler
  const handleLogout = async () => {
    const currentSession = sessionToken || getStoredSession();
    if (currentSession) {
      await adminLogout(currentSession);
    }
    clearStoredSession();
    setSessionToken(null);
    setIsAuthenticated(false);
    setAdminEmail('');
    if (onBackToSite) {
      onBackToSite();
    } else {
      navigate('/');
    }
  };

  // Quotes derived from Leads whose source is quote/b2b/business
  const mappedQuotesFromLeads: Quotation[] = useMemo(() => {
    return leads
      .filter((l) => {
        const src = (l.source || '').toLowerCase();
        return (
          src.includes('quote') ||
          src.includes('b2b') ||
          src.includes('business') ||
          src.includes('commercial')
        );
      })
      .map((l) => ({
        id: `QT-${l.row}`,
        customerName: l.name,
        customerPhone: l.phone,
        customerEmail: l.email,
        company: l.company,
        status: (l.status === 'Won' ? 'ACCEPTED' : l.status === 'Lost' ? 'EXPIRED' : 'DRAFT') as any,
        items: [
          {
            id: `line-${l.row}`,
            description: l.message || l.page || 'Equipment & Service Inquiry',
            quantity: 1,
            unitPrice: 0,
            amount: 0,
          },
        ],
        subtotal: 0,
        gstRate: 18,
        gstAmount: 0,
        totalAmount: 0,
        createdAt: l.received,
        validUntil: '',
        notes: l.message,
      }));
  }, [leads]);

  // ----------------------------------------------------
  // MUTATION HANDLERS (Connected exclusively to Apps Script)
  // ----------------------------------------------------

  // 1. Booking Status Change
  const handleToggleNotify = (row: number, val: boolean) => {
    setNotifyPreferences((prev) => ({ ...prev, [row]: val }));
  };

  const getEmailNotificationFeedback = (emailed?: boolean, reason?: string): string => {
    if (emailed) {
      return ' Email sent to the customer.';
    }
    if (reason === 'no_email') {
      return ' No email on file: add one above and save again.';
    }
    if (reason === 'send_failed') {
      return ' Email could not be sent (daily limit?). The update was saved.';
    }
    if (reason === 'status_has_no_email' || reason === 'not_requested') {
      return '';
    }
    return '';
  };

  const handleBookingStatusChange = async (booking: AdminBooking, newStatus: string) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    const shouldNotify = notifyPreferences[booking.row] ?? false;
    setActionInProgress((prev) => ({ ...prev, [`booking-status-${booking.row}`]: true }));
    setErrorBanner('');

    try {
      const res = await adminSetStatus(
        currentSession,
        'Bookings',
        booking.row,
        booking.phone,
        newStatus,
        shouldNotify
      );

      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        if (res.error === 'stale') {
          setErrorBanner(
            `Booking #${booking.ref} was modified on the Sheet by another user. Please reload the dashboard.`
          );
          return;
        }
        if (res.error === 'bad_email') {
          setErrorBanner('Customer email address format is invalid.');
          return;
        }
        setErrorBanner(`Failed to update booking status: ${res.error || 'Server error'}`);
        return;
      }

      const emailNote = getEmailNotificationFeedback(res.emailed, res.reason);
      setSuccessBanner(`Booking #${booking.ref} status updated to "${newStatus}".${emailNote}`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error updating booking: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [`booking-status-${booking.row}`]: false }));
    }
  };

  // 2. Start Tracking / Create Job from Booking
  const handleStartTrackingBooking = async (booking: AdminBooking) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    setActionInProgress((prev) => ({ ...prev, [`booking-track-${booking.row}`]: true }));
    setErrorBanner('');

    try {
      const res = await adminCreateJob(currentSession, booking.row, booking.phone);
      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        if (res.error === 'stale') {
          setErrorBanner(
            `Booking #${booking.ref} data has changed on the Sheet. Please reload and try again.`
          );
          return;
        }
        setErrorBanner(`Could not create repair tracker job: ${res.error || 'Server error'}`);
        return;
      }

      setSuccessBanner(
        res.existed
          ? `Repair job already active for reference #${res.ref}.`
          : `Repair tracker job created for booking #${res.ref}!`
      );
      await loadDashboardData(true);
      handleSelectTab('jobs');
    } catch (err: any) {
      setErrorBanner(`Error creating repair job: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [`booking-track-${booking.row}`]: false }));
    }
  };

  // 3. Lead Status Change
  const handleLeadStatusChange = async (lead: AdminLead, newStatus: string) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    setActionInProgress((prev) => ({ ...prev, [`lead-status-${lead.row}`]: true }));
    setErrorBanner('');

    try {
      const res = await adminSetStatus(
        currentSession,
        'Leads',
        lead.row,
        lead.phone,
        newStatus,
        false
      );

      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        if (res.error === 'stale') {
          setErrorBanner(
            `Lead for "${lead.name}" was modified on the Sheet by another user. Please reload the dashboard.`
          );
          return;
        }
        setErrorBanner(`Failed to update lead status: ${res.error || 'Server error'}`);
        return;
      }

      setSuccessBanner(`Lead status for "${lead.name}" updated to "${newStatus}".`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error updating lead: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [`lead-status-${lead.row}`]: false }));
    }
  };

  // 4. Job Save (Status, Customer Note & Customer Email)
  const handleSaveJob = async (
    job: AdminJob,
    status: string,
    note: string,
    email: string,
    notify: boolean
  ) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    setActionInProgress((prev) => ({ ...prev, [`job-save-${job.row}`]: true }));
    setErrorBanner('');

    try {
      const res = await adminSaveJob(
        currentSession,
        job.row,
        job.phone,
        status,
        note,
        email,
        notify
      );
      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        if (res.error === 'stale') {
          setErrorBanner(
            `Job #${job.ref} was modified on the Sheet. Please reload the dashboard before saving.`
          );
          return;
        }
        if (res.error === 'bad_email') {
          setErrorBanner('Customer email address format is invalid. Please check the email entered.');
          return;
        }
        setErrorBanner(`Failed to save job: ${res.error || 'Server error'}`);
        return;
      }

      const emailNote = getEmailNotificationFeedback(res.emailed, res.reason);
      setSuccessBanner(`Diagnostics status and note updated for job #${job.ref}.${emailNote}`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error updating job: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [`job-save-${job.row}`]: false }));
    }
  };

  // 5. Product Save & Toggle
  const handleSaveProduct = async (draft: {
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
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    setActionInProgress((prev) => ({ ...prev, 'save-product': true }));
    setErrorBanner('');

    try {
      const res = await adminSaveProduct(
        currentSession,
        {
          active: draft.active,
          name: draft.name,
          category: draft.category,
          price: draft.price,
          description: draft.description,
          image: draft.image,
          code: draft.code,
        },
        draft.row,
        draft.expect
      );

      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        if (res.error === 'stale') {
          setErrorBanner('Product row was modified on the Sheet. Please reload the dashboard.');
          return;
        }
        if (res.error === 'code_taken') {
          setErrorBanner(`Product code "${draft.code}" is already in use by another item.`);
          return;
        }
        setErrorBanner(`Failed to save product: ${res.error || 'Server error'}`);
        return;
      }

      setSuccessBanner(`Hardware product "${draft.name}" saved to Google Sheets!`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error saving product: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'save-product': false }));
    }
  };

  const handleToggleProductPublish = async (
    product: AdminContentProduct,
    active: boolean
  ) => {
    await handleSaveProduct({
      ...product,
      active,
      expect: product.name,
    });
  };

  // 6. Service Save & Toggle
  const handleSaveService = async (draft: {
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
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    setActionInProgress((prev) => ({ ...prev, 'save-service': true }));
    setErrorBanner('');

    try {
      const res = await adminSaveService(
        currentSession,
        {
          active: draft.active,
          order: draft.order,
          name: draft.name,
          slug: draft.slug,
          icon: draft.icon,
          short: draft.short,
          long: draft.long,
        },
        draft.row,
        draft.expect
      );

      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        if (res.error === 'stale') {
          setErrorBanner('Service row was modified on the Sheet. Please reload the dashboard.');
          return;
        }
        if (res.error === 'slug_taken') {
          setErrorBanner(`Service slug "${draft.slug}" is already in use.`);
          return;
        }
        setErrorBanner(`Failed to save service: ${res.error || 'Server error'}`);
        return;
      }

      setSuccessBanner(`Service "${draft.name}" saved to Google Sheets!`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error saving service: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'save-service': false }));
    }
  };

  const handleToggleServicePublish = async (
    service: AdminContentService,
    active: boolean
  ) => {
    await handleSaveService({
      ...service,
      active,
      expect: service.slug,
    });
  };

  // 7. Blog Post Edit & Save
  const handleOpenNewPost = () => {
    setPostDraft({
      title: '',
      slug: '',
      category: 'Hardware Repair',
      summary: '',
      image: '',
      body: '',
      status: 'Draft',
      date: new Date().toISOString().slice(0, 10),
    });
    setIsEditingPost(true);
  };

  const handleEditPost = async (p: AdminContentPost) => {
    const currentSession = sessionToken || getStoredSession();
    setIsEditingPost(true);
    setIsLoadingPost(true);

    try {
      let fullBody = p.body || '';
      if (!fullBody && currentSession && p.row) {
        const fullPostRes = await adminGetPost(currentSession, p.row);
        if (fullPostRes.ok && fullPostRes.post?.body) {
          fullBody = fullPostRes.post.body;
        }
      }

      setPostDraft({
        row: p.row,
        expect: p.slug,
        title: p.title,
        slug: p.slug,
        category: p.category,
        summary: p.summary,
        image: p.image,
        body: fullBody,
        status: p.status,
        date: p.date,
      });
    } catch (err) {
      console.warn('Could not fetch full post body:', err);
    } finally {
      setIsLoadingPost(false);
    }
  };

  const handleSavePost = async (
    draft: any,
    statusOverride?: 'Draft' | 'Published' | 'Archived'
  ) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    setActionInProgress((prev) => ({ ...prev, 'save-post': true }));
    setErrorBanner('');

    try {
      const finalStatus = statusOverride || draft.status || 'Draft';
      const res = await adminSavePost(
        currentSession,
        {
          title: draft.title,
          slug: draft.slug,
          category: draft.category,
          summary: draft.summary,
          image: draft.image,
          body: draft.body,
          status: finalStatus,
          date: draft.date,
        },
        draft.row,
        draft.expect || draft.slug
      );

      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        if (res.error === 'stale') {
          setErrorBanner('Blog post was modified on the Sheet. Please reload before saving.');
          return;
        }
        if (res.error === 'slug_taken') {
          setErrorBanner(`Post slug "${draft.slug}" is already in use by another article.`);
          return;
        }
        setErrorBanner(`Failed to save article: ${res.error || 'Server error'}`);
        return;
      }

      setSuccessBanner(`Article "${draft.title}" saved to Google Sheets as ${finalStatus}!`);
      setIsEditingPost(false);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error saving article: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'save-post': false }));
    }
  };

  const handleTogglePostStatus = async (
    post: AdminContentPost,
    status: 'Draft' | 'Published' | 'Archived'
  ) => {
    await handleSavePost(
      {
        ...post,
        expect: post.slug,
      },
      status
    );
  };

  // 8. Settings Save (Using field `name`, not `key`)
  const handleSaveSetting = async (fieldName: string) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    const val = settingsForm[fieldName] ?? '';
    setActionInProgress((prev) => ({ ...prev, [`setting-${fieldName}`]: true }));
    setErrorBanner('');

    try {
      const res = await adminSaveSetting(currentSession, fieldName, val);
      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        const errMap: Record<string, string> = {
          bad_key: 'Unknown setting field key.',
          bad_phone: 'Please enter a valid 10-digit Indian phone number.',
          bad_email: 'Please enter a valid email address.',
          bad_postal_code: 'Please enter a valid 6-digit postal code.',
          bad_url: 'Please enter a valid URL starting with https://',
        };
        const message = errMap[res.error || ''] || `Save failed (${res.error})`;
        setSettingStatusMsg((prev) => ({ ...prev, [fieldName]: { type: 'error', msg: message } }));
        setErrorBanner(`Setting "${fieldName}": ${message}`);
        return;
      }

      setSettingStatusMsg((prev) => ({
        ...prev,
        [fieldName]: { type: 'success', msg: 'Saved to Sheet' },
      }));
      setSuccessBanner(`Setting "${fieldName}" saved to Google Sheets.`);
      loadDashboardData(true);
    } catch (err: any) {
      setSettingStatusMsg((prev) => ({
        ...prev,
        [fieldName]: { type: 'error', msg: err?.message || 'Network error' },
      }));
    } finally {
      setActionInProgress((prev) => ({ ...prev, [`setting-${fieldName}`]: false }));
    }
  };

  // ----------------------------------------------------
  // Gating: If NOT Authenticated, Render Login View
  // ----------------------------------------------------
  if (!isAuthenticated || activeTab === 'login') {
    return (
      <>
        <SEO
          title="Control Hub Administration"
          description="Internal administrative portal for IT Kingdom control hub."
          noIndex={true}
        />
        <DashboardLoginView
          onGoogleLogin={handleGoogleLogin}
          onBackToSite={onBackToSite}
          initialError={loginError}
        />
      </>
    );
  }

  // ----------------------------------------------------
  // Authenticated Dashboard Layout
  // ----------------------------------------------------
  return (
    <div className="min-h-screen bg-[#071324] text-slate-100 font-sans flex overflow-hidden">
      <SEO
        title="Control Hub Administration"
        description="Internal administrative portal for IT Kingdom control hub."
        noIndex={true}
      />

      {/* 1. Sidebar Navigation */}
      <DashboardSidebar
        currentTab={activeTab}
        onSelectTab={handleSelectTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        workspaces={ITK_WORKSPACES}
        currentWorkspace={currentWorkspace}
        onSelectWorkspace={(ws) => setCurrentWorkspace(ws)}
        onOpenSearch={() => setSearchDialogOpen(true)}
        counts={{
          bookings: bookings.filter((b) => b.status === 'New').length,
          leads: leads.filter((l) => l.status === 'New').length,
          products: products.length,
          services: services.length,
          posts: posts.length,
        }}
        onBackToSite={onBackToSite}
        onLogout={handleLogout}
      />

      {/* 2. Main Workspace Body */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-[#f8f9ff]">
        {/* Compact Top Header */}
        <DashboardHeader
          activeTab={activeTab}
          activeTabTitle={getActiveTabTitle(activeTab)}
          categoryLabel={getActiveTabCategory(activeTab)}
          activeWorkspaceName={currentWorkspace.name}
          onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
          onOpenSearch={() => setSearchDialogOpen(true)}
          notificationsCount={bookings.filter((b) => b.status === 'New').length}
          onOpenNotifications={() => handleSelectTab('bookings')}
          onRefresh={() => loadDashboardData()}
          isRefreshing={isRefreshing}
          countdown={countdown}
          lastRefreshedAt={lastRefreshedAt}
          onBackToSite={onBackToSite}
          onLogout={handleLogout}
          userEmail={adminEmail}
        />

        {/* Feedback Banners */}
        {successBanner && (
          <div className="bg-emerald-600 text-white px-6 py-2 text-xs font-semibold flex items-center justify-between shadow-xs">
            <span>{successBanner}</span>
            <button
              type="button"
              onClick={() => setSuccessBanner('')}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {errorBanner && (
          <div className="bg-rose-600 text-white px-6 py-2 text-xs font-semibold flex items-center justify-between shadow-xs">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Scrollable View Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === 'overview' && (
            <DashboardOverview
              bookings={bookings}
              leads={leads}
              jobs={jobs}
              products={products}
              currentWorkspace={currentWorkspace}
              onNavigateTab={handleSelectTab}
              lastRefreshedAt={lastRefreshedAt}
            />
          )}

          {/* TAB 2: REPAIR BOOKINGS */}
          {activeTab === 'bookings' && (
            <DashboardBookingsView
              bookings={bookings}
              statuses={statuses.booking || ['New', 'Confirmed', 'Done', 'Cancelled']}
              onSetStatus={handleBookingStatusChange}
              onStartTracking={handleStartTrackingBooking}
              actionInProgress={actionInProgress}
              notifyPreferences={notifyPreferences}
              onToggleNotify={handleToggleNotify}
              isLoading={isRefreshing}
            />
          )}

          {/* TAB 3: LEADS & INQUIRIES */}
          {activeTab === 'leads' && (
            <DashboardLeadsView
              leads={leads}
              statuses={statuses.lead || ['New', 'Contacted', 'Won', 'Lost']}
              onSetStatus={handleLeadStatusChange}
              actionInProgress={actionInProgress}
            />
          )}

          {/* TAB 4: QUOTATIONS (Quotes from Leads) */}
          {activeTab === 'quotes' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl p-4 text-xs flex items-center justify-between">
                <span>
                  <strong>Connected to Google Sheets:</strong> Showing commercial inquiries, quote requests, and B2B leads from the <em>Leads</em> tab.
                </span>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  {mappedQuotesFromLeads.length} Inquiries
                </span>
              </div>
              <DashboardQuotesView
                quotes={mappedQuotesFromLeads}
                onCreateQuote={async () => ({ success: false, error: 'Direct creation unsupported on Sheets backend' })}
                onUpdateQuote={async () => ({ success: false, error: 'Edit on Sheets backend' })}
                onConvertQuote={async () => ({ success: false, error: 'Unsupported' })}
                onDeleteQuote={async () => ({ success: false, error: 'Unsupported' })}
                onRefresh={() => loadDashboardData()}
                isRefreshing={isRefreshing}
              />
            </div>
          )}

          {/* TAB 5: BENCH DIAGNOSTICS / JOBS */}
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

          {/* TAB 6: HARDWARE PRODUCTS */}
          {activeTab === 'products' && (
            <DashboardProductsView
              products={products}
              onSaveProduct={handleSaveProduct}
              onTogglePublish={handleToggleProductPublish}
              actionInProgress={actionInProgress}
            />
          )}

          {/* TAB 7: SERVICE CATEGORIES */}
          {activeTab === 'services' && (
            <DashboardServicesView
              services={services}
              onSaveService={handleSaveService}
              onTogglePublish={handleToggleServicePublish}
              actionInProgress={actionInProgress}
              availableIcons={AVAILABLE_SERVICE_ICONS}
            />
          )}

          {/* TAB 8: TECHNICAL BLOG CMS */}
          {activeTab === 'blog' && (
            <DashboardBlogView
              posts={posts}
              onOpenNewPost={handleOpenNewPost}
              onEditPost={handleEditPost}
              isEditingPost={isEditingPost}
              setIsEditingPost={setIsEditingPost}
              postDraft={postDraft}
              setPostDraft={setPostDraft}
              onSavePost={handleSavePost}
              onToggleStatus={handleTogglePostStatus}
              actionInProgress={actionInProgress}
              isLoadingFullPost={isLoadingPost}
            />
          )}

          {/* TAB 9: SETTINGS */}
          {activeTab === 'settings' && (
            <DashboardSettingsView
              settingsForm={settingsForm}
              setSettingsForm={setSettingsForm}
              onSaveSetting={handleSaveSetting}
              settingStatusMsg={settingStatusMsg}
              actionInProgress={actionInProgress}
            />
          )}

          {/* VIEWS NOT CONNECTED TO SHEETS BACKEND (Rendered with clear status banner if visited) */}
          {(activeTab === 'inventory' ||
            activeTab === 'sales' ||
            activeTab === 'customers' ||
            activeTab === 'testimonials' ||
            activeTab === 'coverage' ||
            activeTab === 'warranty' ||
            activeTab === 'analytics' ||
            activeTab === 'audit-logs' ||
            activeTab === 'notifications') && (
            <div className="space-y-5">
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 text-xs flex items-center justify-between">
                <span>
                  <strong>Not connected to the Sheets backend:</strong> This view requires an external relational database. Active production modules (Bookings, Leads, Jobs, Products, Services, Blog, Settings) are synchronized live with Google Sheets.
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectTab('overview')}
                  className="px-3 py-1 rounded-lg bg-amber-600 text-white font-medium hover:bg-amber-700 transition-colors"
                >
                  Return to Overview
                </button>
              </div>

              {activeTab === 'inventory' && (
                <DashboardInventoryView
                  products={[]}
                  movements={[]}
                  onAdjustStock={async () => ({ success: false, error: 'Not connected to Sheets backend' })}
                  onRefresh={() => {}}
                  isRefreshing={false}
                />
              )}

              {activeTab === 'sales' && (
                <DashboardSalesView
                  orders={[]}
                  products={[]}
                  onCreateSale={async () => ({ success: false, error: 'Not connected to Sheets backend' })}
                  onUpdateSale={async () => ({ success: false, error: 'Not connected to Sheets backend' })}
                  onDeleteSale={async () => ({ success: false, error: 'Not connected to Sheets backend' })}
                  onRefresh={() => {}}
                  isRefreshing={false}
                />
              )}

              {activeTab === 'customers' && (
                <DashboardCustomersView
                  customers={[]}
                  onRefresh={() => {}}
                  isRefreshing={false}
                />
              )}

              {activeTab === 'testimonials' && <DashboardTestimonialsView />}
              {activeTab === 'coverage' && <DashboardCoverageView />}
              {activeTab === 'warranty' && <DashboardWarrantyView />}
              {activeTab === 'analytics' && (
                <DashboardAnalyticsView
                  bookings={bookings as any}
                  products={products as any}
                  orders={[]}
                  quotes={[]}
                  leads={leads as any}
                  customers={[]}
                  onRefresh={() => {}}
                  isRefreshing={false}
                />
              )}
              {activeTab === 'audit-logs' && (
                <DashboardAuditLogsView
                  logs={[]}
                  onRefresh={() => {}}
                  isRefreshing={false}
                />
              )}
              {activeTab === 'notifications' && (
                <DashboardNotificationsView
                  bookings={bookings}
                  leads={leads}
                  jobs={jobs}
                  onNavigateTab={handleSelectTab}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* 3. Global Command Palette Dialog */}
      <DashboardSearchDialog
        isOpen={searchDialogOpen}
        onClose={() => setSearchDialogOpen(false)}
        onSelectTab={handleSelectTab}
      />
    </div>
  );
};

export default AdminDashboard;
