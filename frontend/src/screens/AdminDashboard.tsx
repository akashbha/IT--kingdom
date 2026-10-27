import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import {
  adminGoogleLogin,
  adminCredentialLogin,
  adminLogout,
  adminList,
  adminSetStatus,
  adminCreateJob,
  adminSaveJob,
  adminContentList,
  adminGetPost,
  adminSavePost,
  adminSaveService,
  adminDeleteService,
  adminToggleServiceFeatured,
  adminToggleServiceStatus,
  adminReorderServices,
  adminSaveProduct,
  adminDeleteProduct,
  adminSeedDemoProducts,
  adminRemoveDemoProducts,
  adminSeedAllDemoData,
  adminRemoveAllDemoData,
  adminDeletePost,
  adminDeleteBooking,
  adminSaveSetting,
  AdminBooking,
  AdminLead,
  AdminDesktopQuote,
  AdminJob,
  AdminLogItem,
  AdminStatuses,
  AdminContentPost,
  AdminContentService,
  AdminContentProduct,
  AdminContentSetting,
} from '../services/sheetService';

import { DashboardSidebar, ITK_WORKSPACES, WorkspaceItem } from '../components/dashboard-sidebar';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { DashboardSearchDialog } from '../components/dashboard/DashboardSearchDialog';
import { DashboardOverview } from '../components/dashboard/DashboardOverview';
import { DashboardBookingsView } from '../components/dashboard/DashboardBookingsView';
import { DashboardOrdersView, AdminOrder } from '../components/dashboard/DashboardOrdersView';
import { DashboardLeadsView } from '../components/dashboard/DashboardLeadsView';
import { DashboardDesktopQuotesView } from '../components/dashboard/DashboardDesktopQuotesView';
import { DashboardJobsView, JobEditDraft } from '../components/dashboard/DashboardJobsView';
import { DashboardProductsView } from '../components/dashboard/DashboardProductsView';
import AdminProducts from '../pages/admin/Products';
import { DashboardServicesView } from '../components/dashboard/DashboardServicesView';
import { DashboardBlogView } from '../components/dashboard/DashboardBlogView';
import { GoogleReviewsManager } from '../components/dashboard/GoogleReviewsManager';
import { DashboardAuditLogsView } from '../components/dashboard/DashboardAuditLogsView';
import { DashboardSettingsView } from '../components/dashboard/DashboardSettingsView';
import { DashboardLoginView } from '../components/dashboard/DashboardLoginView';
import { GoogleSyncSection } from '../components/dashboard/GoogleSyncSection';
import { SEO } from '../components/SEO';
import { invalidateContentCache, EMPTY_SETTINGS } from '../lib/content';
import { useSettings } from '../context/SettingsContext';

export interface AdminDashboardProps {
  onBackToSite?: () => void;
}

export type TabType =
  | 'overview'
  | 'orders'
  | 'bookings'
  | 'leads'
  | 'desktop-quotes'
  | 'jobs'
  | 'products'
  | 'services'
  | 'blog'
  | 'reviews'
  | 'audit'
  | 'settings'
  | 'sync'
  | 'login';

export const AVAILABLE_SERVICE_ICONS = [
  { value: 'laptop_chromebook', label: 'Laptop / Display' },
  { value: 'battery_charging_full', label: 'Battery / Power' },
  { value: 'memory', label: 'Motherboard / Board' },
  { value: 'videocam', label: 'CCTV Surveillance' },
  { value: 'hub', label: 'Network / Cabling' },
  { value: 'handshake', label: 'Corporate Support' },
  { value: 'hard_drive', label: 'Data Recovery' },
  { value: 'keyboard', label: 'Keyboard / Trackpad' },
  { value: 'mode_fan', label: 'Thermal / Cooling' },
  { value: 'dns', label: 'Server / NAS Storage' },
  { value: 'build', label: 'General Diagnostics' },
  { value: 'desktop_windows', label: 'PC / Workstation' },
  { value: 'security', label: 'Security Support' },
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
    case 'desktop-quotes':
      return 'Assembled Desktop Quotes';
    case 'jobs':
      return 'Repair Tracker (Jobs)';
    case 'audit':
      return 'Audit & Security Logs';
    case 'products':
      return 'Hardware Products Catalog';
    case 'services':
      return 'Service Offerings';
    case 'blog':
      return 'Blog Manager';
    case 'reviews':
      return 'Google Reviews & Customer Testimonials';
    case 'settings':
      return 'Settings & Website Configuration';
    case 'sync':
      return 'Google Workspace Live Mirror';
    default:
      return 'Control Hub';
  }
}

function getActiveTabCategory(tab: TabType): string {
  switch (tab) {
    case 'overview':
    case 'bookings':
    case 'leads':
    case 'desktop-quotes':
    case 'jobs':
    case 'audit':
      return 'Core Operations';
    case 'products':
    case 'services':
    case 'blog':
    case 'reviews':
      return 'Content Management';
    case 'settings':
    case 'sync':
      return 'Configuration';
    default:
      return 'System';
  }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToSite }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshSettings } = useSettings();

  // Authentication State
  const [sessionToken, setSessionToken] = useState<string | null>(getStoredSession);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => Boolean(getStoredSession()));
  const [adminEmail, setAdminEmail] = useState<string>(() => sessionStorage.getItem(SESSION_EMAIL_KEY) || '');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Derive initial tab from URL
  const parseCurrentTab = useCallback((): TabType => {
    const rawPath = location.pathname.replace(/^\/(admin|dashboard)\/?/, '').toLowerCase();
    const hash = window.location.hash.replace(/^#\/(admin|dashboard)\/?/, '').toLowerCase();
    const target = rawPath || hash;

    if (target === 'login') return 'login';
    if (target === 'orders' || target === 'order' || target === 'enquiries') return 'orders';
    if (target === 'services') return 'services';
    if (target === 'products') return 'products';
    if (target === 'bookings') return 'bookings';
    if (target === 'leads') return 'leads';
    if (target === 'desktop-quotes' || target === 'quotes' || target === 'desktop-quote') return 'desktop-quotes';
    if (target === 'jobs') return 'jobs';
    if (target === 'audit' || target === 'logs') return 'audit';
    if (target === 'blog') return 'blog';
    if (target === 'settings') return 'settings';
    if (target === 'sync') return 'sync';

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
  const [desktopQuotes, setDesktopQuotes] = useState<AdminDesktopQuote[]>([]);
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminLogItem[]>([]);
  const [products, setProducts] = useState<AdminContentProduct[]>([]);
  const [services, setServices] = useState<AdminContentService[]>([]);
  const [posts, setPosts] = useState<AdminContentPost[]>([]);
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<AdminStatuses>({
    lead: ['New', 'Contacted', 'Won', 'Lost'],
    booking: ['New', 'Confirmed', 'Done', 'Cancelled'],
    job: ['Received', 'Diagnosed', 'Repair', 'Handover'],
  });

  // Derived Shop Enquiries from Leads (source: 'shop_enquiry' or Hardware Enquiry)
  const shopEnquiries: AdminOrder[] = useMemo(() => {
    return (leads || [])
      .filter(
        (l) =>
          (l.source && l.source.toLowerCase() === 'shop_enquiry') ||
          l.service === 'Hardware Enquiry / Shop' ||
          (l.requirementType && l.requirementType.toLowerCase().includes('hardware'))
      )
      .map((l) => ({
        orderId: l.leadId || l.id || '',
        createdAt: l.createdAt || l.timestamp || '',
        customerName: l.name || '',
        phone: l.phone || '',
        email: l.email || '',
        address: l.company || '',
        itemSummary:
          l.message ||
          (l.requirementType ? `${l.requirementType} (Qty: ${l.quantity || 1})` : 'Hardware Enquiry'),
        fulfillmentStatus: l.status || 'Enquiry Received',
        notes: l.message || '',
      }));
  }, [leads]);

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

  // Phase 6: 5500ms Status Update Toast State
  const [toastNotification, setToastNotification] = useState<{
    text: string;
    token: string;
    status: string;
  } | null>(null);

  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);
  const toastRemainingRef = useRef<number>(5500);
  const toastStartTimeRef = useRef<number>(0);

  const showStatusToast = (token: string, status: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const text = `Booking #${token} status updated to "${status}"`;
    setToastNotification({ text, token, status });
    toastRemainingRef.current = 5500;
    toastStartTimeRef.current = Date.now();

    toastTimerRef.current = setTimeout(() => {
      setToastNotification(null);
    }, 5500);
  };

  const handleToastMouseEnter = () => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
      const elapsed = Date.now() - toastStartTimeRef.current;
      toastRemainingRef.current = Math.max(0, toastRemainingRef.current - elapsed);
    }
  };

  const handleToastMouseLeave = () => {
    if (toastRemainingRef.current > 0) {
      toastStartTimeRef.current = Date.now();
      toastTimerRef.current = setTimeout(() => {
        setToastNotification(null);
      }, toastRemainingRef.current);
    } else {
      setToastNotification(null);
    }
  };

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
    author?: string;
    authorRole?: string;
    seoTitle?: string;
    metaDescription?: string;
    socialImage?: string;
    tags?: string;
  }>({
    title: '',
    slug: '',
    category: 'Laptop Repair',
    summary: '',
    image: '',
    body: '',
    status: 'Draft',
    date: '',
    author: 'IT Kingdom Technical Team',
    authorRole: 'Hardware Support Staff',
    seoTitle: '',
    metaDescription: '',
    socialImage: '',
    tags: '',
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

  const handleUpdateFulfillment = async (orderId: string, status: string): Promise<boolean> => {
    try {
      const activeSession = sessionToken || getStoredSession() || '';
      const targetLead = leads.find((l) => l.leadId === orderId || l.id === orderId || String(l.row) === orderId);
      const res = await adminSetStatus(
        activeSession,
        'Leads',
        targetLead ? targetLead.row : 0,
        targetLead ? targetLead.phone : '',
        status,
        false,
        orderId
      );
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.leadId === orderId || l.id === orderId || String(l.row) === orderId ? { ...l, status } : l))
        );
        showStatusToast(orderId, status);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to update shop enquiry status:', err);
      return false;
    }
  };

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
          if (listRes.desktopQuotes) setDesktopQuotes(listRes.desktopQuotes);
          if (listRes.jobs) setJobs(listRes.jobs);
          if (listRes.logs) setAuditLogs(listRes.logs);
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
            if (!formMap.servicesTitle) formMap.servicesTitle = EMPTY_SETTINGS.servicesTitle || '';
            if (!formMap.servicesDescription) formMap.servicesDescription = EMPTY_SETTINGS.servicesDescription || '';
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
      return { success: false, error: res.details || res.error || 'unauthorized' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'backend_unreachable' };
    }
  };

  // Administrative Credential Login Handler
  const handleCredentialLogin = async (loginEmail: string, loginPass: string) => {
    setErrorBanner('');
    setLoginError(null);
    try {
      const res = await adminCredentialLogin(loginEmail, loginPass);
      if (res.ok && res.session) {
        setStoredSession(res.session, res.email || loginEmail, res.name || 'Admin');
        setSessionToken(res.session);
        setAdminEmail(res.email || loginEmail);
        setIsAuthenticated(true);
        navigate('/admin');
        return { success: true };
      }
      return { success: false, error: res.details || res.error || 'Invalid administrator credentials' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Authentication failed' };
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
        shouldNotify,
        booking.ref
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

      // Phase 6: Trigger pauseable 5500ms high-contrast toast
      showStatusToast(booking.ref, newStatus);

      // Invalidate and refetch bookings list and KPI metrics immediately
      await loadDashboardData(true);

      // Broadcast update across open tabs (customer tracker + other admin windows)
      try {
        const bc = new BroadcastChannel('itk:booking-updated');
        bc.postMessage({ token: booking.ref, status: newStatus, timestamp: Date.now() });
        bc.close();
      } catch {}

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('itk-booking-updated', {
            detail: { token: booking.ref, status: newStatus },
          })
        );
      }
    } catch (err: any) {
      setErrorBanner(`Error updating booking: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [`booking-status-${booking.row}`]: false }));
    }
  };

  const handleUpdateBookingDetails = async (
    booking: AdminBooking,
    updates: { status: string; technicianNotes: string; notifyCustomer: boolean }
  ) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    const token = booking.ref || booking.token || booking.tokenId || String(booking.row);
    setActionInProgress((prev) => ({ ...prev, [`booking-detail-${booking.row}`]: true }));
    setErrorBanner('');

    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(token)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentSession}`,
        },
        body: JSON.stringify({
          status: updates.status,
          technicianNotes: updates.technicianNotes,
          notifyCustomer: updates.notifyCustomer,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setErrorBanner(errData.error || 'Failed to update booking details');
        return;
      }

      setSuccessBanner(`Booking #${token} updated to "${updates.status}" with internal notes.`);
      showStatusToast(token, updates.status);
      await loadDashboardData(true);

      try {
        const bc = new BroadcastChannel('itk:booking-updated');
        bc.postMessage({ token, status: updates.status, timestamp: Date.now() });
        bc.close();
      } catch {}

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('itk-booking-updated', {
            detail: { token, status: updates.status },
          })
        );
      }
    } catch (err: any) {
      setErrorBanner(`Error updating booking: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [`booking-detail-${booking.row}`]: false }));
    }
  };

  // Delete Booking ticket
  const handleDeleteBooking = async (booking: AdminBooking) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    const token = booking.ref || booking.token || booking.tokenId || String(booking.row);
    setActionInProgress((prev) => ({ ...prev, [`booking-delete-${booking.row}`]: true }));
    setErrorBanner('');

    try {
      const res = await adminDeleteBooking(currentSession, token);
      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        setErrorBanner(`Failed to delete booking: ${res.error || 'Server error'}`);
        return;
      }

      setSuccessBanner(`Booking #${token} (${booking.name}) deleted successfully.`);
      // Optimistically remove from state so the UI reflects it instantly
      setBookings((prev) => prev.filter((b) => (b.ref || b.token || b.tokenId || String(b.row)) !== token));
      // Reload in quiet background
      await loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error deleting booking: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [`booking-delete-${booking.row}`]: false }));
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
      const res = await adminCreateJob(currentSession, booking.row, booking.phone, booking.ref);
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

      showStatusToast(booking.ref, 'Under Inspection');

      try {
        const bc = new BroadcastChannel('itk:booking-updated');
        bc.postMessage({ token: booking.ref, status: 'Under Inspection', timestamp: Date.now() });
        bc.close();
      } catch {}

      // Instantly switch to the Bench Jobs view so the admin lands immediately on the workbench
      handleSelectTab('jobs');

      // Refresh data in background to ensure synchronized counts
      await loadDashboardData(true);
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
        false,
        lead.leadId || lead.id || lead.phone || String(lead.row)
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

  // 4. Job Save (Status, Technician, Customer Note & Customer Email)
  const handleSaveJob = async (
    job: AdminJob,
    status: string,
    note: string,
    email: string,
    notify: boolean,
    technician?: string
  ) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    const token = job.ref || job.token || job.tokenId || String(job.row);
    setActionInProgress((prev) => ({ ...prev, [`job-save-${job.row}`]: true }));
    setErrorBanner('');

    try {
      // 1. Update bench jobs API route
      fetch(`/api/admin/benchjobs/${encodeURIComponent(token)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentSession}`,
        },
        body: JSON.stringify({
          status,
          technician: technician || 'Unassigned',
          issue: note,
          device: job.device || job.service || 'Laptop',
        }),
      }).catch(() => {});

      const res = await adminSaveJob(
        currentSession,
        job.row,
        job.phone,
        status,
        note,
        email,
        notify,
        token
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
      setSuccessBanner(`Diagnostics status and technician assignment updated for job #${job.ref}.${emailNote}`);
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
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error saving product: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'save-product': false }));
    }
  };

    const handleDeleteProduct = async (product: AdminContentProduct) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    setActionInProgress((prev) => ({ ...prev, 'delete-product': true }));
    setErrorBanner('');

    try {
      const res = await adminDeleteProduct(currentSession, product.row, product.name);
      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        if (res.error === 'stale') {
          setErrorBanner('Product was modified on the Sheet. Please reload the dashboard.');
          return;
        }
        setErrorBanner(`Failed to delete product: ${res.error || 'Server error'}`);
        return;
      }

      setSuccessBanner(`Hardware product "${product.name}" removed from inventory!`);
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error deleting product: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'delete-product': false }));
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

  const handleSeedDemoProducts = async () => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }
    setActionInProgress((prev) => ({ ...prev, 'seed-demo-products': true }));
    setErrorBanner('');
    try {
      const res = await adminSeedDemoProducts(currentSession);
      if (!res.ok) {
        setErrorBanner(`Failed to seed demo products: ${res.error || 'Server error'}`);
        return;
      }
      setSuccessBanner(`Seeded ${res.added ?? 5} demo products into inventory!`);
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error seeding demo products: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'seed-demo-products': false }));
    }
  };

  const handleRemoveDemoProducts = async () => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }
    setActionInProgress((prev) => ({ ...prev, 'remove-demo-products': true }));
    setErrorBanner('');
    try {
      const res = await adminRemoveDemoProducts(currentSession);
      if (!res.ok) {
        setErrorBanner(`Failed to remove demo products: ${res.error || 'Server error'}`);
        return;
      }
      setSuccessBanner(`Removed ${res.removed ?? 0} demo products from inventory.`);
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error removing demo products: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'remove-demo-products': false }));
    }
  };

  const handleSeedAllDemoData = async () => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }
    setActionInProgress((prev) => ({ ...prev, 'seed-all-demo': true }));
    setErrorBanner('');
    try {
      const res = await adminSeedAllDemoData(currentSession);
      if (!res.ok) {
        setErrorBanner(`Failed to seed demo dataset: ${res.error || 'Server error'}`);
        return;
      }
      setSuccessBanner(`Successfully seeded 5 demo records across all applicable categories!`);
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error seeding demo dataset: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'seed-all-demo': false }));
    }
  };

  const handleRemoveAllDemoData = async () => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }
    setActionInProgress((prev) => ({ ...prev, 'remove-all-demo': true }));
    setErrorBanner('');
    try {
      const res = await adminRemoveAllDemoData(currentSession);
      if (!res.ok) {
        setErrorBanner(`Failed to remove demo dataset: ${res.error || 'Server error'}`);
        return;
      }
      setSuccessBanner(`Safely removed all demo records. Real business records preserved.`);
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error removing demo dataset: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'remove-all-demo': false }));
    }
  };

  // 6. Service Save, Toggle, Reorder, Archive & Delete
  const handleSaveService = async (draft: Partial<AdminContentService> & { name: string }) => {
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
        draft,
        draft.row,
        draft.slug || draft.name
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

      setSuccessBanner(`Service "${draft.name}" saved to Google Sheets and catalog!`);
      invalidateContentCache();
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
    const status = active ? 'Published' : 'Draft';
    await handleToggleServiceStatus(service, status);
  };

  const handleToggleServiceFeatured = async (
    service: AdminContentService,
    featured: boolean
  ) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }
    const id = service.id || service.slug;
    setActionInProgress((prev) => ({ ...prev, [`service-featured-${id}`]: true }));
    try {
      const res = await adminToggleServiceFeatured(currentSession, id, featured);
      if (!res.ok) {
        setErrorBanner(`Failed to update homepage visibility: ${res.error || 'Server error'}`);
        return;
      }
      setSuccessBanner(`Service "${service.name}" ${featured ? 'featured on homepage' : 'removed from homepage feature'}.`);
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error toggling homepage feature: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [`service-featured-${id}`]: false }));
    }
  };

  const handleToggleServiceStatus = async (
    service: AdminContentService,
    status: string
  ) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }
    const id = service.id || service.slug;
    setActionInProgress((prev) => ({ ...prev, [`service-status-${id}`]: true }));
    try {
      const res = await adminToggleServiceStatus(currentSession, id, status);
      if (!res.ok) {
        setErrorBanner(`Failed to update service status: ${res.error || 'Server error'}`);
        return;
      }
      setSuccessBanner(`Service "${service.name}" status updated to ${status}.`);
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error updating service status: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [`service-status-${id}`]: false }));
    }
  };

  const handleReorderServices = async (items: { id: string; order: number }[]) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }
    setActionInProgress((prev) => ({ ...prev, 'reorder-services': true }));
    try {
      const res = await adminReorderServices(currentSession, items);
      if (!res.ok) {
        setErrorBanner(`Failed to reorder services: ${res.error || 'Server error'}`);
        return;
      }
      setSuccessBanner('Service display order updated successfully!');
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error reordering services: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'reorder-services': false }));
    }
  };

  const handleDeleteService = async (service: AdminContentService, archive?: boolean) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    const actionKey = archive ? 'archive-service' : 'delete-service';
    setActionInProgress((prev) => ({ ...prev, [actionKey]: true }));
    setErrorBanner('');

    try {
      const res = await adminDeleteService(currentSession, service.row, service.id || service.slug, archive);
      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        if (res.error === 'stale') {
          setErrorBanner('Service row was modified on the Sheet. Please reload the dashboard.');
          return;
        }
        setErrorBanner(`Failed to ${archive ? 'archive' : 'delete'} service: ${res.error || 'Server error'}`);
        return;
      }

      setSuccessBanner(`Service "${service.name}" ${archive ? 'archived' : 'deleted'} successfully!`);
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error processing service: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, [actionKey]: false }));
    }
  };

  // 7. Blog Post Edit & Save
  const handleOpenNewPost = () => {
    setPostDraft({
      title: '',
      slug: '',
      category: 'Laptop Repair',
      summary: '',
      image: '',
      body: '',
      status: 'Draft',
      date: new Date().toISOString().slice(0, 10),
      author: 'IT Kingdom Technical Team',
      authorRole: 'Hardware Support Staff',
      seoTitle: '',
      metaDescription: '',
      socialImage: '',
      tags: 'laptop repair, motherboard diagnostics, bengaluru',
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
        author: p.author || 'IT Kingdom Technical Team',
        authorRole: p.authorRole || 'Hardware Support Staff',
        seoTitle: p.seoTitle || '',
        metaDescription: p.metaDescription || p.summary || '',
        socialImage: p.socialImage || p.image || '',
        tags: Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags || ''),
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
          author: draft.author,
          tags: draft.tags,
          seoTitle: draft.seoTitle,
          metaDescription: draft.metaDescription,
          socialImage: draft.socialImage,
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
      invalidateContentCache();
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

  const handleDeletePost = async (post: AdminContentPost) => {
    const currentSession = sessionToken || getStoredSession();
    if (!currentSession) {
      handleSessionExpired();
      return;
    }

    setActionInProgress((prev) => ({ ...prev, 'delete-post': true }));
    setErrorBanner('');

    try {
      const res = await adminDeletePost(currentSession, post.row, post.slug);
      if (!res.ok) {
        if (res.error === 'session_expired') {
          handleSessionExpired();
          return;
        }
        if (res.error === 'stale') {
          setErrorBanner('Blog post was modified on the Sheet. Please reload the dashboard.');
          return;
        }
        setErrorBanner(`Failed to delete post: ${res.error || 'Server error'}`);
        return;
      }

      setSuccessBanner(`Article "${post.title}" deleted from Google Sheets!`);
      invalidateContentCache();
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error deleting post: ${err?.message || 'Network error'}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'delete-post': false }));
    }
  };

  const mappedAuditLogs = useMemo(() => {
    return auditLogs.map((l, idx) => ({
      id: `log-${l.row || idx + 1}`,
      timestamp: l.time || new Date().toISOString(),
      adminEmail: l.admin || 'admin',
      action: (l.action ? l.action.toUpperCase() : 'UPDATE') as any,
      entityType: 'SETTINGS' as any,
      entityId: String(l.row || idx + 1),
      details: l.detail || l.action || 'Admin mutation executed',
    }));
  }, [auditLogs]);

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
      invalidateContentCache();
      try {
        await refreshSettings();
      } catch (e) {
        console.warn('Failed to refresh local settings context:', e);
      }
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
          onCredentialLogin={handleCredentialLogin}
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
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b111e] text-slate-900 dark:text-slate-100 font-sans flex overflow-hidden transition-colors duration-200">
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
          desktopQuotes: desktopQuotes.filter((q) => (q.status || 'New') === 'New').length,
          jobs: jobs.length,
          products: products.length,
          services: services.length,
          posts: posts.length,
          logs: auditLogs.length,
        }}
        onBackToSite={onBackToSite}
        onLogout={handleLogout}
      />

      {/* 2. Main Workspace Body */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-slate-50 dark:bg-[#0b111e] transition-colors duration-200">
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
          onOpenPasswordSettings={() => handleSelectTab('settings')}
        />

        {/* Feedback Banners */}
        {/* Phase 6: Accessible 5500ms Status Update Toast */}
        {toastNotification && (
          <div
            role="status"
            aria-live="polite"
            onMouseEnter={handleToastMouseEnter}
            onMouseLeave={handleToastMouseLeave}
            className="fixed top-6 right-6 z-[9999] max-w-md w-[calc(100vw-3rem)] sm:w-auto bg-slate-900 dark:bg-slate-950 text-white border-2 border-emerald-500 rounded-2xl shadow-2xl p-4 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
                <CheckCircle2 className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white tracking-wide">
                  {toastNotification.text}
                </p>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                  State, KPIs &amp; public reference synchronized · Hover to pause
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToastNotification(null)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
              aria-label="Dismiss toast"
            >
              ✕
            </button>
          </div>
        )}

        {successBanner && (
          <div className="bg-emerald-600 text-white px-6 py-2.5 text-xs font-semibold flex items-center justify-between shadow-xs">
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
          <div className="bg-rose-600 text-white px-6 py-2.5 text-xs font-semibold flex items-center justify-between shadow-xs">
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
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-50 dark:bg-[#0b111e] text-slate-900 dark:text-slate-100">
          {/* TAB: SHOP ENQUIRIES */}
          {activeTab === 'orders' && (
            <DashboardOrdersView
              orders={shopEnquiries}
              isLoading={isRefreshing}
              onRefresh={() => loadDashboardData(true)}
              onUpdateFulfillment={handleUpdateFulfillment}
            />
          )}

          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === 'overview' && (
            <DashboardOverview
              bookings={bookings}
              leads={leads}
              jobs={jobs}
              products={products}
              postsCount={posts.length}
              currentWorkspace={currentWorkspace}
              onNavigateTab={handleSelectTab}
              lastRefreshedAt={lastRefreshedAt}
            />
          )}

          {/* TAB 2: REPAIR BOOKINGS */}
          {activeTab === 'bookings' && (
            <DashboardBookingsView
              bookings={bookings}
              statuses={['New', 'Received', 'Diagnosed', 'In Repair', 'Testing', 'Completed', 'Cancelled']}
              onSetStatus={handleBookingStatusChange}
              onUpdateBookingDetails={handleUpdateBookingDetails}
              onStartTracking={handleStartTrackingBooking}
              onDeleteBooking={handleDeleteBooking}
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
              statuses={
                statuses.lead && statuses.lead.length > 0
                  ? Array.from(new Set([...statuses.lead, 'Available', 'Unavailable']))
                  : ['New', 'Contacted', 'Available', 'Unavailable', 'Won', 'Lost']
              }
              onSetStatus={handleLeadStatusChange}
              actionInProgress={actionInProgress}
            />
          )}

          {/* TAB: ASSEMBLED DESKTOP QUOTES */}
          {activeTab === 'desktop-quotes' && (
            <DashboardDesktopQuotesView
              quotes={desktopQuotes}
              sessionToken={sessionToken || getStoredSession() || ''}
              onRefresh={() => loadDashboardData(true)}
              isRefreshing={isRefreshing}
            />
          )}



          {/* TAB 5: BENCH DIAGNOSTICS / JOBS */}
          {activeTab === 'jobs' && (
            <DashboardJobsView
              jobs={jobs}
              statuses={['Started', 'Completed']}
              jobEdits={jobEdits}
              setJobEdits={setJobEdits}
              onSaveJob={handleSaveJob}
              actionInProgress={actionInProgress}
            />
          )}

          {/* TAB 6: HARDWARE PRODUCTS / SHOP INVENTORY */}
          {activeTab === 'products' && (
            <AdminProducts
              sessionToken={sessionToken || getStoredSession() || ''}
              onBackToSite={onBackToSite}
            />
          )}

          {/* TAB 7: SERVICE CATEGORIES */}
          {activeTab === 'services' && (
            <DashboardServicesView
              services={services}
              onSaveService={handleSaveService}
              onDeleteService={handleDeleteService}
              onTogglePublish={handleToggleServicePublish}
              onToggleFeatured={handleToggleServiceFeatured}
              onToggleStatus={handleToggleServiceStatus}
              onReorderServices={handleReorderServices}
              actionInProgress={actionInProgress}
              availableIcons={AVAILABLE_SERVICE_ICONS}
              settingsForm={settingsForm}
              setSettingsForm={setSettingsForm}
              onSaveSetting={handleSaveSetting}
              settingStatusMsg={settingStatusMsg}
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
              onDeletePost={handleDeletePost}
              onToggleStatus={handleTogglePostStatus}
              actionInProgress={actionInProgress}
              isLoadingFullPost={isLoadingPost}
            />
          )}

          {/* TAB: GOOGLE REVIEWS MANAGER */}
          {activeTab === 'reviews' && (
            <GoogleReviewsManager
              sessionToken={sessionToken || getStoredSession() || ''}
              onErrorBanner={(msg) => setErrorBanner(msg)}
              onSuccessBanner={(msg) => setSuccessBanner(msg)}
            />
          )}

          {/* TAB: AUDIT & SECURITY LOGS */}
          {activeTab === 'audit' && (
            <DashboardAuditLogsView
              logs={mappedAuditLogs}
              onRefresh={() => loadDashboardData()}
              isRefreshing={isRefreshing}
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
              sessionToken={sessionToken || getStoredSession() || ''}
              onErrorBanner={(msg) => setErrorBanner(msg)}
              onSuccessBanner={(msg) => setSuccessBanner(msg)}
            />
          )}



          {/* TAB 11: GOOGLE WORKSPACE LIVE MIRROR */}
          {activeTab === 'sync' && (
            <GoogleSyncSection
              sessionToken={sessionToken || getStoredSession() || ''}
              onErrorBanner={(msg) => setErrorBanner(msg)}
              onSuccessBanner={(msg) => setSuccessBanner(msg)}
            />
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
