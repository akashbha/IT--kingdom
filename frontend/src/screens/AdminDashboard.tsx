import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  api,
  getStoredAdminToken,
  setStoredAdminToken,
  clearStoredAdminToken,
} from '../services/api';
import {
  RepairBooking,
  ProductItem,
  BlogPost,
  ServiceItem,
  Order,
  Quotation,
  LeadItem,
  StockMovement,
  CustomerProfile,
  AdminAuditLog,
  HubSettings,
  INITIAL_BOOKINGS,
  PRODUCTS_DATA,
  SERVICES_DATA,
  BLOG_POSTS,
} from '../data/mockData';
import {
  AdminBooking,
  AdminLead,
  AdminJob,
  AdminStatuses,
  AdminContentPost,
  AdminContentService,
  AdminContentProduct,
} from '../services/sheetService';

// Dashboard layout & components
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

// Dedicated New Specialized Modules
import { DashboardLoginView } from '../components/dashboard/DashboardLoginView';
import { DashboardInventoryView } from '../components/dashboard/DashboardInventoryView';
import { DashboardQuotesView } from '../components/dashboard/DashboardQuotesView';
import { DashboardSalesView } from '../components/dashboard/DashboardSalesView';
import { DashboardCustomersView } from '../components/dashboard/DashboardCustomersView';
import { DashboardAuditLogsView } from '../components/dashboard/DashboardAuditLogsView';
import { DashboardAnalyticsView } from '../components/dashboard/DashboardAnalyticsView';

export interface AdminDashboardProps {
  onBackToSite?: () => void;
}

export type TabType =
  | 'overview'
  | 'bookings'
  | 'leads'
  | 'quotes'
  | 'sales'
  | 'jobs'
  | 'products'
  | 'inventory'
  | 'services'
  | 'customers'
  | 'blog'
  | 'testimonials'
  | 'coverage'
  | 'warranty'
  | 'analytics'
  | 'audit-logs'
  | 'notifications'
  | 'settings'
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

function getActiveTabTitle(tab: TabType): string {
  switch (tab) {
    case 'overview':
      return 'Executive Overview';
    case 'bookings':
      return 'Customer Repair Bookings';
    case 'leads':
      return 'Service Requests & Inquiries';
    case 'quotes':
      return 'Commercial Quotations';
    case 'sales':
      return 'Sales & Orders Ledger';
    case 'jobs':
      return 'Chip-Level Bench Diagnostics';
    case 'products':
      return 'Hardware Products';
    case 'inventory':
      return 'Inventory & Stock Control';
    case 'services':
      return 'Service Categories & Capabilities';
    case 'customers':
      return 'Customer Intelligence CRM';
    case 'blog':
      return 'Technical Guides & Knowledge Base';
    case 'testimonials':
      return 'Customer Testimonials & Reviews';
    case 'coverage':
      return 'Hub Coverage & Dispatch Fleet';
    case 'warranty':
      return 'Warranty & Maintenance SLA';
    case 'analytics':
      return 'Performance Telemetry & Analytics';
    case 'audit-logs':
      return 'Administrative Audit History';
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
    case 'quotes':
    case 'sales':
    case 'jobs':
      return 'Core Operations';
    case 'products':
    case 'inventory':
    case 'services':
    case 'blog':
    case 'testimonials':
      return 'Catalog & Inventory';
    case 'customers':
    case 'coverage':
    case 'warranty':
      return 'Clients & Network';
    case 'analytics':
    case 'audit-logs':
    case 'notifications':
    case 'settings':
      return 'System & Intelligence';
    default:
      return 'Operations';
  }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToSite }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return Boolean(getStoredAdminToken());
  });
  const [adminEmail, setAdminEmail] = useState<string>('rachutinexit4545@gmail.com');

  // Derive initial tab from URL pathname or hash
  const parseCurrentTab = useCallback((): TabType => {
    const rawPath = location.pathname.replace(/^\/admin\/?/, '').toLowerCase();
    const hash = window.location.hash.replace(/^#\/admin\/?/, '').toLowerCase();
    const target = rawPath || hash;

    if (target === 'login') return 'login';
    if (target === 'services') return 'services';
    if (target === 'products') return 'products';
    if (target === 'inventory') return 'inventory';
    if (target === 'bookings') return 'bookings';
    if (target === 'customers') return 'customers';
    if (target === 'leads') return 'leads';
    if (target === 'quotes') return 'quotes';
    if (target === 'sales') return 'sales';
    if (target === 'blog') return 'blog';
    if (target === 'analytics' || target === 'reports') return 'analytics';
    if (target === 'settings') return 'settings';
    if (target === 'audit-logs') return 'audit-logs';
    if (target === 'jobs') return 'jobs';
    if (target === 'coverage') return 'coverage';
    if (target === 'warranty') return 'warranty';
    if (target === 'testimonials') return 'testimonials';
    if (target === 'notifications') return 'notifications';

    return 'overview';
  }, [location.pathname]);

  const [activeTab, setActiveTab] = useState<TabType>(parseCurrentTab);

  // Sync tab when browser URL changes (e.g. forward/back buttons)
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

  // Real Data states
  const [rawBookings, setRawBookings] = useState<RepairBooking[]>([]);
  const [rawProducts, setRawProducts] = useState<ProductItem[]>([]);
  const [rawServices, setRawServices] = useState<ServiceItem[]>([]);
  const [rawBlogs, setRawBlogs] = useState<BlogPost[]>([]);
  const [rawOrders, setRawOrders] = useState<Order[]>([]);
  const [rawLeads, setRawLeads] = useState<LeadItem[]>([]);
  const [rawQuotes, setRawQuotes] = useState<Quotation[]>([]);
  const [rawMovements, setRawMovements] = useState<StockMovement[]>([]);
  const [rawCustomers, setRawCustomers] = useState<CustomerProfile[]>([]);
  const [rawAuditLogs, setRawAuditLogs] = useState<AdminAuditLog[]>([]);
  const [hubSettings, setHubSettings] = useState<HubSettings | null>(null);

  // Refresh & Telemetry
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(new Date());
  const [countdown, setCountdown] = useState(60);
  const [actionInProgress, setActionInProgress] = useState<Record<string, boolean>>({});
  const [successBanner, setSuccessBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Blog Editor Draft state
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [postDraft, setPostDraft] = useState<{
    row?: number;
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
    date: new Date().toLocaleDateString(),
  });

  // Settings form
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});
  const [settingStatusMsg, setSettingStatusMsg] = useState<
    Record<string, { type: 'success' | 'error'; msg: string }>
  >({});

  // ----------------------------------------------------
  // Verify Session on Mount
  // ----------------------------------------------------
  useEffect(() => {
    const token = getStoredAdminToken();
    if (token) {
      api.adminVerifySession().then((isValid) => {
        setIsAuthenticated(isValid);
        if (!isValid) {
          clearStoredAdminToken();
        }
      });
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  // ----------------------------------------------------
  // Fetch All Backend Data
  // ----------------------------------------------------
  const loadDashboardData = useCallback(async (quiet: boolean = false) => {
    if (!quiet) setIsRefreshing(true);
    setErrorBanner('');

    try {
      const [
        bookingsData,
        productsData,
        servicesData,
        blogsData,
        ordersData,
        leadsData,
        quotesData,
        movementsData,
        customersData,
        auditLogsData,
        settingsData,
      ] = await Promise.all([
        api.getBookings(),
        api.getProducts(),
        api.getServices(),
        api.getBlogPosts(),
        api.getOrders(),
        api.adminGetLeads(),
        api.adminGetQuotes(),
        api.adminGetStockMovements(),
        api.adminGetCustomers(),
        api.adminGetAuditLogs(),
        api.adminGetSettings(),
      ]);

      if (bookingsData) setRawBookings(bookingsData);
      if (productsData) setRawProducts(productsData);
      if (servicesData) setRawServices(servicesData);
      if (blogsData) setRawBlogs(blogsData);
      if (ordersData) setRawOrders(ordersData);
      if (leadsData) setRawLeads(leadsData);
      if (quotesData) setRawQuotes(quotesData);
      if (movementsData) setRawMovements(movementsData);
      if (customersData) setRawCustomers(customersData);
      if (auditLogsData) setRawAuditLogs(auditLogsData);
      if (settingsData) {
        setHubSettings(settingsData);
        setSettingsForm({
          phone: settingsData.supportPhone,
          whatsapp: settingsData.whatsappPhone,
          email: settingsData.supportEmail,
          address: settingsData.headquartersAddress,
          gstin: settingsData.gstin,
          banner: settingsData.announcementBanner || '',
        });
      }

      setLastRefreshedAt(new Date());
      setCountdown(60);
    } catch (err: any) {
      console.warn('Dashboard sync note:', err);
      setErrorBanner('Could not sync with central API. Displaying local fallback data.');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Initial load when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated, loadDashboardData]);

  // Periodic Auto-Refresh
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

  // ----------------------------------------------------
  // Tab Switch Handler with Route Sync
  // ----------------------------------------------------
  const handleSelectTab = (tabId: string) => {
    const newTab = tabId as TabType;
    setActiveTab(newTab);
    const targetPath = newTab === 'overview' ? '/admin' : `/admin/${newTab}`;
    navigate(targetPath);
  };

  // ----------------------------------------------------
  // Authentication Handlers
  // ----------------------------------------------------
  const handleLogin = async (email: string, pass: string, remember: boolean) => {
    const res = await api.adminLogin(email, pass, remember);
    if (res.authenticated && res.token) {
      setIsAuthenticated(true);
      setAdminEmail(res.email || email);
      navigate('/admin');
      loadDashboardData();
      return { success: true };
    }
    return { success: false, error: res.error || 'Invalid administrator credentials' };
  };

  const handleLogout = async () => {
    await api.adminLogout();
    setIsAuthenticated(false);
    if (onBackToSite) {
      onBackToSite();
    } else {
      navigate('/');
    }
  };

  // ----------------------------------------------------
  // Mapped Data Adapters
  // ----------------------------------------------------
  const mappedBookings: AdminBooking[] = useMemo(() => {
    return rawBookings.map((b, idx) => ({
      row: idx + 1,
      received: b.createdAt,
      ref: b.id,
      timestamp: b.createdAt,
      type: b.serviceMode === 'pickup' ? 'doorstep' : 'centre',
      service: b.deviceCategory || b.issueType,
      date: b.timeSlot,
      slot: b.timeSlot,
      name: b.customerName,
      phone: b.customerPhone,
      area: b.hubLocation,
      address: b.address || '',
      devices: b.deviceModel,
      problem: b.issueDescription,
      status: b.status,
      email: b.customerEmail || '',
    }));
  }, [rawBookings]);

  const mappedJobs: AdminJob[] = useMemo(() => {
    return rawBookings.map((b, idx) => ({
      row: idx + 1,
      ref: b.id,
      phone: b.customerPhone,
      name: b.customerName,
      service: `${b.deviceModel} (${b.issueType})`,
      status: b.status,
      updated: b.createdAt,
      note: b.diagnosticNotes || '',
    }));
  }, [rawBookings]);

  const mappedLeads: AdminLead[] = useMemo(() => {
    return rawLeads.map((l, idx) => ({
      row: idx + 1,
      received: l.createdAt,
      timestamp: l.createdAt,
      source: l.source,
      page: l.serviceCategory || 'Direct Inquiry',
      name: l.name,
      phone: l.phone,
      company: l.company || '',
      message: l.notes || '',
      status: l.status,
      email: l.email || '',
    }));
  }, [rawLeads]);

  const mappedProducts: AdminContentProduct[] = useMemo(() => {
    return rawProducts.map((p, idx) => ({
      row: idx + 1,
      active: p.published !== false && p.inStock,
      name: p.name,
      category: p.category,
      price: String(p.price),
      description: p.specs?.join(' • ') || p.name,
      image: p.image || '',
      code: p.sku || p.id,
    }));
  }, [rawProducts]);

  const mappedServices: AdminContentService[] = useMemo(() => {
    return rawServices.map((s, idx) => ({
      row: idx + 1,
      active: s.published !== false,
      order: idx + 1,
      name: s.title,
      slug: s.slug || s.id,
      icon: s.icon || 'build',
      short: s.shortDesc || '',
      long: s.fullDesc || '',
    }));
  }, [rawServices]);

  const mappedPosts: AdminContentPost[] = useMemo(() => {
    return rawBlogs.map((b, idx) => ({
      row: idx + 1,
      status: b.status || 'Published',
      title: b.title,
      slug: b.slug || b.id,
      category: b.category,
      summary: b.excerpt || '',
      image: b.image || '',
      date: b.date || '',
      updated: b.updated || '',
      body: b.body || (b.content ? b.content.join('\n\n') : ''),
    }));
  }, [rawBlogs]);

  // ----------------------------------------------------
  // Mutation Handlers
  // ----------------------------------------------------
  // Stock Adjustment
  const handleAdjustStock = async (
    productId: string,
    delta: number,
    reason: StockMovement['reason'],
    notes: string
  ) => {
    const res = await api.adminAdjustStock(productId, delta, reason, notes);
    if (res?.success) {
      setSuccessBanner(`Inventory updated (${delta > 0 ? '+' + delta : delta} units).`);
      loadDashboardData(true);
      return { success: true };
    }
    return { success: false, error: 'Could not update inventory' };
  };

  // Quotes
  const handleCreateQuote = async (quote: Omit<Quotation, 'id' | 'createdAt'>) => {
    const res = await api.adminCreateQuote(quote);
    if (res) {
      setSuccessBanner(`Quotation ${res.id} issued successfully!`);
      loadDashboardData(true);
      return { success: true };
    }
    return { success: false, error: 'Failed to create quotation' };
  };

  const handleUpdateQuote = async (id: string, updates: Partial<Quotation>) => {
    const res = await api.adminUpdateQuote(id, updates);
    if (res) {
      setSuccessBanner(`Quotation ${id} updated.`);
      loadDashboardData(true);
      return { success: true };
    }
    return { success: false, error: 'Failed to update quotation' };
  };

  const handleConvertQuote = async (id: string) => {
    const res = await api.adminConvertQuoteToOrder(id);
    if (res?.success) {
      setSuccessBanner(`Quote converted to Sales Order #${res.order?.id}`);
      loadDashboardData(true);
      return { success: true, orderId: res.order?.id };
    }
    return { success: false, error: 'Could not convert quote' };
  };

  const handleDeleteQuote = async (id: string) => {
    const ok = await api.adminDeleteQuote(id);
    if (ok) {
      setSuccessBanner(`Quotation ${id} deleted.`);
      loadDashboardData(true);
      return { success: true };
    }
    return { success: false, error: 'Could not delete quotation' };
  };

  // Sales
  const handleCreateSale = async (sale: Omit<Order, 'id' | 'createdAt'>) => {
    const res = await api.submitOrder(sale);
    if (res.success) {
      setSuccessBanner(`Direct counter sale ${res.orderId} recorded!`);
      loadDashboardData(true);
      return { success: true };
    }
    return { success: false, error: 'Could not record sale' };
  };

  const handleUpdateSale = async (id: string, updates: Partial<Order>) => {
    const res = await api.updateOrder(id, updates);
    if (res) {
      setSuccessBanner(`Sales order ${id} status updated.`);
      loadDashboardData(true);
      return { success: true };
    }
    return { success: false, error: 'Could not update sale' };
  };

  const handleDeleteSale = async (id: string) => {
    const ok = await api.deleteOrder(id);
    if (ok) {
      setSuccessBanner(`Sales order ${id} deleted.`);
      loadDashboardData(true);
      return { success: true };
    }
    return { success: false, error: 'Could not delete order' };
  };

  // Bookings CRUD
  const handleCreateBookingAction = async (form: any) => {
    setActionInProgress((prev) => ({ ...prev, 'create-booking': true }));
    try {
      const created = await api.createBooking({
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        customerEmail: form.customerEmail,
        deviceCategory: form.deviceCategory,
        deviceModel: form.deviceModel,
        issueType: form.issueType,
        issueDescription: form.issueDescription,
        serviceMode: form.serviceMode,
        hubLocation: form.hubLocation,
        timeSlot: form.timeSlot,
        address: form.address,
        status: 'Pending Dispatch',
      });
      setSuccessBanner(`Repair booking ${created.id} registered successfully!`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Failed to create repair booking: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'create-booking': false }));
    }
  };

  const handleDeleteBookingAction = async (booking: AdminBooking) => {
    setActionInProgress((prev) => ({ ...prev, 'delete-booking': true }));
    try {
      const target = rawBookings.find(
        (b) =>
          b.id === booking.ref ||
          (b.customerPhone === booking.phone && b.customerName === booking.name)
      );
      const targetId = target?.id || booking.ref;
      const ok = await api.deleteBooking(targetId);
      if (ok) {
        setSuccessBanner(`Booking ticket #${targetId} cancelled and deleted.`);
        loadDashboardData(true);
      } else {
        setErrorBanner(`Could not delete booking #${targetId}`);
      }
    } catch (err: any) {
      setErrorBanner(`Error deleting booking: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'delete-booking': false }));
    }
  };

  // Leads CRUD
  const handleCreateLeadAction = async (leadData: any) => {
    setActionInProgress((prev) => ({ ...prev, 'create-lead': true }));
    try {
      const created = await api.adminCreateLead({
        name: leadData.name,
        phone: leadData.phone,
        email: leadData.email,
        company: leadData.company,
        serviceCategory: leadData.serviceCategory,
        source: leadData.source || 'Manual Intake',
        notes: leadData.message,
        status: 'NEW',
        priority: 'NORMAL',
        estimatedValue: 0,
      });
      if (created) {
        setSuccessBanner(`Service inquiry recorded for ${created.name}!`);
        loadDashboardData(true);
      } else {
        setErrorBanner('Failed to create lead inquiry.');
      }
    } catch (err: any) {
      setErrorBanner(`Error creating lead: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'create-lead': false }));
    }
  };

  const handleDeleteLeadAction = async (lead: AdminLead) => {
    setActionInProgress((prev) => ({ ...prev, 'delete-lead': true }));
    try {
      const target = rawLeads.find(
        (l) =>
          (lead.email && l.email === lead.email) ||
          l.phone === lead.phone ||
          l.name === lead.name
      );
      if (!target) {
        setErrorBanner('Lead record not found for deletion.');
        return;
      }
      const ok = await api.adminDeleteLead(target.id);
      if (ok) {
        setSuccessBanner(`Customer inquiry from "${lead.name}" deleted.`);
        loadDashboardData(true);
      } else {
        setErrorBanner('Could not delete inquiry.');
      }
    } catch (err: any) {
      setErrorBanner(`Error deleting lead: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'delete-lead': false }));
    }
  };

  // Services CRUD
  const handleSaveServiceAction = async (draft: {
    row?: number;
    active: boolean;
    order: number;
    name: string;
    slug?: string;
    icon: string;
    short: string;
    long: string;
  }) => {
    setActionInProgress((prev) => ({ ...prev, 'save-service': true }));
    try {
      const existing = rawServices.find((s) => s.slug === draft.slug || s.title === draft.name);
      if (existing) {
        await api.updateService(existing.id, {
          title: draft.name,
          slug: draft.slug,
          icon: draft.icon,
          shortDesc: draft.short,
          fullDesc: draft.long,
          published: draft.active,
        });
      } else {
        await api.createService({
          id: (draft.slug || draft.name).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          title: draft.name,
          slug: draft.slug,
          category: 'laptop',
          icon: draft.icon,
          badge: 'Verified Lab',
          shortDesc: draft.short,
          fullDesc: draft.long,
          startingPrice: 1500,
          priceDisplay: 'From ₹1,500',
          warranty: '6 Months Warranty',
          turnaround: '2 - 4 Hours',
          highlights: ['OEM Genuine Parts', 'Cleanroom Calibration'],
          published: draft.active,
        });
      }
      setSuccessBanner(`Service "${draft.name}" saved!`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error saving service: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'save-service': false }));
    }
  };

  const handleDeleteServiceAction = async (service: AdminContentService) => {
    setActionInProgress((prev) => ({ ...prev, 'delete-service': true }));
    try {
      const existing = rawServices.find(
        (s) => s.slug === service.slug || s.title === service.name || s.id === service.slug
      );
      const targetId = existing?.id || service.slug || service.name;
      const ok = await api.deleteService(targetId);
      if (ok) {
        setSuccessBanner(`Service category "${service.name}" deleted successfully.`);
        loadDashboardData(true);
      } else {
        setErrorBanner(`Failed to delete service "${service.name}".`);
      }
    } catch (err: any) {
      setErrorBanner(`Error deleting service: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'delete-service': false }));
    }
  };

  const handleToggleServicePublish = async (service: AdminContentService, active: boolean) => {
    try {
      const existing = rawServices.find(
        (s) => s.slug === service.slug || s.title === service.name || s.id === service.slug
      );
      if (!existing) return;
      await api.updateService(existing.id, { published: active });
      setSuccessBanner(`Service "${service.name}" is now ${active ? 'Active' : 'Inactive'}.`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Could not update service status: ${err?.message}`);
    }
  };

  // Products CRUD
  const handleSaveProductAction = async (draft: {
    row?: number;
    active: boolean;
    name: string;
    category: string;
    price: string;
    description: string;
    image: string;
    code: string;
  }) => {
    setActionInProgress((prev) => ({ ...prev, 'save-product': true }));
    try {
      const existing = rawProducts.find((p) => p.sku === draft.code || p.name === draft.name);
      const parsedPrice = parseFloat(draft.price.replace(/[^\d.]/g, '')) || 0;

      if (existing) {
        await api.updateProduct(existing.id, {
          name: draft.name,
          category: draft.category,
          price: parsedPrice,
          image: draft.image,
          sku: draft.code,
          published: draft.active,
        });
      } else {
        await api.createProduct({
          id: `prod-${Date.now()}`,
          name: draft.name,
          category: draft.category,
          brand: 'IT Kingdom',
          price: parsedPrice,
          mrp: parsedPrice * 1.2,
          condition: 'Brand New',
          warranty: '1-Year Full Warranty',
          inStock: draft.active,
          hubLocation: 'Chandra Layout Super Hub (HQ)',
          specs: [draft.description],
          gstRate: 18,
          icon: 'computer',
          image: draft.image,
          sku: draft.code,
          published: draft.active,
          stockQuantity: 5,
        });
      }
      setSuccessBanner(`Product "${draft.name}" saved!`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error saving product: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'save-product': false }));
    }
  };

  const handleDeleteProductAction = async (product: AdminContentProduct) => {
    setActionInProgress((prev) => ({ ...prev, 'delete-product': true }));
    try {
      const existing = rawProducts.find(
        (p) => p.sku === product.code || p.id === product.code || p.name === product.name
      );
      const targetId = existing?.id || product.code;
      const ok = await api.deleteProduct(targetId);
      if (ok) {
        setSuccessBanner(`Hardware product "${product.name}" deleted successfully.`);
        loadDashboardData(true);
      } else {
        setErrorBanner(`Failed to delete product "${product.name}".`);
      }
    } catch (err: any) {
      setErrorBanner(`Error deleting product: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'delete-product': false }));
    }
  };

  const handleToggleProductPublish = async (product: AdminContentProduct, active: boolean) => {
    try {
      const existing = rawProducts.find(
        (p) => p.sku === product.code || p.id === product.code || p.name === product.name
      );
      if (!existing) return;
      await api.updateProduct(existing.id, { published: active, inStock: active });
      setSuccessBanner(`Product "${product.name}" is now ${active ? 'Active' : 'Inactive'}.`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Could not update product status: ${err?.message}`);
    }
  };

  // Blog Posts CRUD
  const handleSavePostAction = async (
    draft: any,
    statusOverride?: 'Draft' | 'Published' | 'Archived'
  ) => {
    setActionInProgress((prev) => ({ ...prev, 'save-post': true }));
    try {
      const finalStatus = statusOverride || draft.status || 'Draft';
      const existing = rawBlogs.find((b) => b.slug === draft.slug || b.title === draft.title);
      if (existing) {
        await api.updateBlogPost({
          ...existing,
          title: draft.title,
          slug: draft.slug,
          category: draft.category,
          excerpt: draft.summary,
          image: draft.image,
          body: draft.body,
          status: finalStatus,
        });
      } else {
        await api.createBlogPost({
          id: (draft.slug || draft.title).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          title: draft.title,
          slug: draft.slug,
          category: draft.category,
          readTime: '5 min read',
          author: 'IT Kingdom Engineering Lab',
          authorRole: 'Master BGA Diagnostics Specialist',
          date: draft.date || new Date().toLocaleDateString(),
          image: draft.image || '/assets/admin/welcome-pattern.svg',
          excerpt: draft.summary,
          content: [draft.body],
          keyTakeaways: ['Preventive diagnostics', 'OEM verified components'],
          body: draft.body,
          status: finalStatus,
        });
      }
      setSuccessBanner(`Article "${draft.title}" saved as ${finalStatus}!`);
      setIsEditingPost(false);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Error saving post: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'save-post': false }));
    }
  };

  const handleDeletePostAction = async (post: AdminContentPost) => {
    setActionInProgress((prev) => ({ ...prev, 'delete-post': true }));
    try {
      const existing = rawBlogs.find(
        (b) => b.slug === post.slug || b.id === post.slug || b.title === post.title
      );
      const targetId = existing?.id || post.slug;
      const ok = await api.deleteBlogPost(targetId);
      if (ok) {
        setSuccessBanner(`Technical article "${post.title}" deleted.`);
        loadDashboardData(true);
      } else {
        setErrorBanner(`Failed to delete article "${post.title}".`);
      }
    } catch (err: any) {
      setErrorBanner(`Error deleting article: ${err?.message}`);
    } finally {
      setActionInProgress((prev) => ({ ...prev, 'delete-post': false }));
    }
  };

  const handleTogglePostStatus = async (
    post: AdminContentPost,
    status: 'Draft' | 'Published' | 'Archived'
  ) => {
    try {
      const existing = rawBlogs.find(
        (b) => b.slug === post.slug || b.id === post.slug || b.title === post.title
      );
      if (!existing) return;
      await api.updateBlogPost({ ...existing, status });
      setSuccessBanner(`Article "${post.title}" status changed to ${status}.`);
      loadDashboardData(true);
    } catch (err: any) {
      setErrorBanner(`Could not update article status: ${err?.message}`);
    }
  };

  // Settings
  const handleSaveSingleSetting = async (fieldName: string) => {
    const val = settingsForm[fieldName] ?? '';
    setActionInProgress((prev) => ({ ...prev, [`setting-${fieldName}`]: true }));
    try {
      const updatePayload: Partial<HubSettings> = {};
      if (fieldName === 'phone') updatePayload.supportPhone = val;
      if (fieldName === 'whatsapp') updatePayload.whatsappPhone = val;
      if (fieldName === 'email') updatePayload.supportEmail = val;
      if (fieldName === 'address') updatePayload.headquartersAddress = val;
      if (fieldName === 'gstin') updatePayload.gstin = val;
      if (fieldName === 'banner') updatePayload.announcementBanner = val;

      await api.adminUpdateSettings(updatePayload);
      setSettingStatusMsg((prev) => ({
        ...prev,
        [fieldName]: { type: 'success', msg: 'Saved' },
      }));
      setSuccessBanner('Hub settings saved!');
    } catch (err: any) {
      setSettingStatusMsg((prev) => ({
        ...prev,
        [fieldName]: { type: 'error', msg: err?.message || 'Failed' },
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
      <DashboardLoginView
        onLogin={handleLogin}
        onBackToSite={onBackToSite}
        defaultEmail={adminEmail}
      />
    );
  }

  // ----------------------------------------------------
  // Authenticated Dashboard Layout
  // ----------------------------------------------------
  return (
    <div className="min-h-screen bg-[#071324] text-slate-100 font-sans flex overflow-hidden">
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
          bookings: rawBookings.filter(
            (b) => b.status === 'Pending Dispatch' || b.status === 'Technician Assigned'
          ).length,
          leads: rawLeads.filter((l) => l.status === 'NEW').length,
          products: rawProducts.length,
          services: rawServices.length,
          posts: rawBlogs.length,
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
          notificationsCount={
            rawBookings.filter((b) => b.status === 'Pending Dispatch').length +
            rawProducts.filter((p) => (p.stockQuantity ?? 0) <= (p.lowStockThreshold ?? 3)).length
          }
          onOpenNotifications={() => handleSelectTab('notifications')}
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
              bookings={mappedBookings}
              leads={mappedLeads}
              jobs={mappedJobs}
              products={mappedProducts}
              currentWorkspace={currentWorkspace}
              onNavigateTab={handleSelectTab}
              lastRefreshedAt={lastRefreshedAt}
            />
          )}

          {/* TAB 2: REPAIR BOOKINGS */}
          {activeTab === 'bookings' && (
            <DashboardBookingsView
              bookings={mappedBookings}
              statuses={[
                'Pending Dispatch',
                'Technician Assigned',
                'Device Received in Lab',
                'BGA Diagnostics in Progress',
                'Awaiting OEM Parts',
                'Quality Testing & QC',
                'Ready for Delivery',
                'Completed & Invoiced',
                'Completed & Closed',
              ]}
              onSetStatus={async (b, newStatus) => {
                const target = rawBookings.find(
                  (x) => x.customerPhone === b.phone || x.customerName === b.name
                );
                if (target) {
                  await api.updateBooking(target.id, { status: newStatus as any });
                  setSuccessBanner(`Ticket ${target.id} status updated to ${newStatus}`);
                  loadDashboardData(true);
                }
              }}
              onStartTracking={async (b) => {
                handleSelectTab('jobs');
              }}
              onCreateBooking={handleCreateBookingAction}
              onDeleteBooking={handleDeleteBookingAction}
              actionInProgress={actionInProgress}
              notifyPreferences={{}}
              onToggleNotify={() => {}}
            />
          )}

          {/* TAB 3: LEADS & INQUIRIES */}
          {activeTab === 'leads' && (
            <DashboardLeadsView
              leads={mappedLeads}
              statuses={['NEW', 'CONTACTED', 'IN_PROGRESS', 'CONVERTED', 'LOST']}
              onSetStatus={async (lead, newStatus) => {
                const target = rawLeads.find((x) => x.phone === lead.phone || x.name === lead.name);
                if (target) {
                  await api.adminUpdateLead(target.id, { status: newStatus as any });
                  setSuccessBanner(`Lead status changed to ${newStatus}`);
                  loadDashboardData(true);
                }
              }}
              onCreateLead={handleCreateLeadAction}
              onDeleteLead={handleDeleteLeadAction}
              actionInProgress={actionInProgress}
            />
          )}

          {/* TAB 4: QUOTATIONS */}
          {activeTab === 'quotes' && (
            <DashboardQuotesView
              quotes={rawQuotes}
              onCreateQuote={handleCreateQuote}
              onUpdateQuote={handleUpdateQuote}
              onConvertQuote={handleConvertQuote}
              onDeleteQuote={handleDeleteQuote}
              onRefresh={() => loadDashboardData()}
              isRefreshing={isRefreshing}
            />
          )}

          {/* TAB 5: SALES & ORDERS LEDGER */}
          {activeTab === 'sales' && (
            <DashboardSalesView
              orders={rawOrders}
              products={rawProducts}
              onCreateSale={handleCreateSale}
              onUpdateSale={handleUpdateSale}
              onDeleteSale={handleDeleteSale}
              onRefresh={() => loadDashboardData()}
              isRefreshing={isRefreshing}
            />
          )}

          {/* TAB 6: BENCH DIAGNOSTICS */}
          {activeTab === 'jobs' && (
            <DashboardJobsView
              jobs={mappedJobs}
              statuses={['Received', 'Diagnosed', 'Repair', 'Handover']}
              jobEdits={{}}
              setJobEdits={() => {}}
              onSaveJob={async (job, st, note) => {
                await api.updateBooking(job.ref, { diagnosticNotes: note, status: st as any });
                setSuccessBanner(`Lab notes saved for ticket ${job.ref}`);
                loadDashboardData(true);
              }}
              actionInProgress={actionInProgress}
            />
          )}

          {/* TAB 7: HARDWARE PRODUCTS */}
          {activeTab === 'products' && (
            <DashboardProductsView
              products={mappedProducts}
              onSaveProduct={handleSaveProductAction}
              onDeleteProduct={handleDeleteProductAction}
              onTogglePublish={handleToggleProductPublish}
              actionInProgress={actionInProgress}
            />
          )}

          {/* TAB 8: INVENTORY & STOCK CONTROL */}
          {activeTab === 'inventory' && (
            <DashboardInventoryView
              products={rawProducts}
              movements={rawMovements}
              onAdjustStock={handleAdjustStock}
              onRefresh={() => loadDashboardData()}
              isRefreshing={isRefreshing}
            />
          )}

          {/* TAB 9: SERVICE CATEGORIES */}
          {activeTab === 'services' && (
            <DashboardServicesView
              services={mappedServices}
              onSaveService={handleSaveServiceAction}
              onDeleteService={handleDeleteServiceAction}
              onTogglePublish={handleToggleServicePublish}
              actionInProgress={actionInProgress}
              availableIcons={AVAILABLE_SERVICE_ICONS}
            />
          )}

          {/* TAB 10: CUSTOMER INTELLIGENCE */}
          {activeTab === 'customers' && (
            <DashboardCustomersView
              customers={rawCustomers}
              onRefresh={() => loadDashboardData()}
              isRefreshing={isRefreshing}
            />
          )}

          {/* TAB 11: TECHNICAL BLOG CMS */}
          {activeTab === 'blog' && (
            <DashboardBlogView
              posts={mappedPosts}
              onOpenNewPost={() => {
                setPostDraft({
                  title: '',
                  slug: '',
                  category: 'Hardware Repair',
                  summary: '',
                  image: '',
                  body: '',
                  status: 'Draft',
                  date: new Date().toLocaleDateString(),
                });
                setIsEditingPost(true);
              }}
              onEditPost={(p) => {
                setPostDraft({
                  row: p.row,
                  title: p.title,
                  slug: p.slug,
                  category: p.category,
                  summary: p.summary,
                  image: p.image,
                  body: p.body || '',
                  status: p.status,
                  date: p.date,
                });
                setIsEditingPost(true);
              }}
              isEditingPost={isEditingPost}
              setIsEditingPost={setIsEditingPost}
              postDraft={postDraft}
              setPostDraft={setPostDraft}
              onSavePost={handleSavePostAction}
              onDeletePost={handleDeletePostAction}
              onToggleStatus={handleTogglePostStatus}
              actionInProgress={actionInProgress}
              isLoadingFullPost={false}
            />
          )}

          {/* TAB 12: ANALYTICS & TELEMETRY */}
          {activeTab === 'analytics' && (
            <DashboardAnalyticsView
              bookings={rawBookings}
              products={rawProducts}
              orders={rawOrders}
              quotes={rawQuotes}
              leads={rawLeads}
              customers={rawCustomers}
              onRefresh={() => loadDashboardData()}
              isRefreshing={isRefreshing}
            />
          )}

          {/* TAB 13: IMMUTABLE AUDIT LOG */}
          {activeTab === 'audit-logs' && (
            <DashboardAuditLogsView
              logs={rawAuditLogs}
              onRefresh={() => loadDashboardData()}
              isRefreshing={isRefreshing}
            />
          )}

          {/* TAB 14: SETTINGS */}
          {activeTab === 'settings' && (
            <DashboardSettingsView
              settingsForm={settingsForm}
              setSettingsForm={setSettingsForm}
              onSaveSetting={handleSaveSingleSetting}
              settingStatusMsg={settingStatusMsg}
              actionInProgress={actionInProgress}
            />
          )}

          {/* SECONDARY OPERATIONAL MODULES */}
          {activeTab === 'testimonials' && <DashboardTestimonialsView />}
          {activeTab === 'coverage' && <DashboardCoverageView />}
          {activeTab === 'warranty' && <DashboardWarrantyView />}
          {activeTab === 'notifications' && (
            <DashboardNotificationsView
              bookings={mappedBookings}
              leads={mappedLeads}
              jobs={mappedJobs}
              onNavigateTab={handleSelectTab}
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
