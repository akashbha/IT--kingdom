import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  CalendarClock,
  PhoneCall,
  Cpu,
  Package,
  Layers,
  BookOpen,
  MessageSquareQuote,
  MapPin,
  ShieldCheck,
  BarChart3,
  Bell,
  Sliders,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  LogOut,
  Building2,
  Check,
  X,
  Sparkles,
  Command,
  ArrowRight,
  Compass,
  Boxes,
  FileText,
  CreditCard,
  Users,
  ShieldAlert,
  History,
} from 'lucide-react';

export interface NavItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  badgeVariant?: 'default' | 'orange' | 'emerald' | 'amber';
  description?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export interface WorkspaceItem {
  id: string;
  name: string;
  zone: string;
  pincode: string;
  activeStatus: string;
}

export const ITK_WORKSPACES: WorkspaceItem[] = [
  {
    id: 'all',
    name: 'All Hubs (Bengaluru Central)',
    zone: 'Metro Grid',
    pincode: '560001',
    activeStatus: '14 Nodes Online',
  },
  {
    id: 'chandra',
    name: 'Chandra Layout Super Hub (HQ)',
    zone: 'West Zone',
    pincode: '560040',
    activeStatus: 'Primary BGA Cleanroom',
  },
  {
    id: 'indiranagar',
    name: 'Indiranagar 100ft Rd Hub',
    zone: 'East Zone',
    pincode: '560038',
    activeStatus: 'Express Walk-in Center',
  },
  {
    id: 'hsr',
    name: 'HSR Sector 3 Dispatch Node',
    zone: 'South Zone',
    pincode: '560102',
    activeStatus: 'Doorstep Fleet Hub',
  },
  {
    id: 'kumbalgodu',
    name: 'Kumbalgodu Industrial Fleet',
    zone: 'SW Industrial',
    pincode: '560074',
    activeStatus: 'Enterprise AMC Unit',
  },
];

export interface DashboardSidebarProps {
  currentTab: string;
  onSelectTab: (tabId: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  workspaces?: WorkspaceItem[];
  currentWorkspace?: WorkspaceItem;
  onSelectWorkspace?: (workspace: WorkspaceItem) => void;
  onOpenSearch: () => void;
  counts?: {
    bookings?: number;
    leads?: number;
    jobs?: number;
    products?: number;
    services?: number;
    posts?: number;
    reviews?: number;
  };
  onBackToSite?: () => void;
  onLogout?: () => void;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  currentTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  workspaces = ITK_WORKSPACES,
  currentWorkspace = ITK_WORKSPACES[0],
  onSelectWorkspace,
  onOpenSearch,
  counts = {},
  onBackToSite,
  onLogout,
}) => {
  // Expandable group states
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    operations: true,
    catalog: true,
    network: true,
    system: true,
  });

  // Workspace dropdown state
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const workspaceDropdownRef = useRef<HTMLDivElement>(null);

  // Toggle group accordion
  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  // Close workspace dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        workspaceDropdownRef.current &&
        !workspaceDropdownRef.current.contains(e.target as Node)
      ) {
        setWorkspaceMenuOpen(false);
      }
    };
    if (workspaceMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [workspaceMenuOpen]);

  // Navigation definition tailored for IT Kingdom operations
  const navGroups: NavGroup[] = [
    {
      id: 'operations',
      label: 'Core Operations',
      items: [
        {
          id: 'overview',
          title: 'Overview',
          icon: LayoutDashboard,
          description: 'Telemetry KPI cards & activity feed',
        },
        {
          id: 'bookings',
          title: 'Repair Bookings',
          icon: CalendarClock,
          badge: counts.bookings && counts.bookings > 0 ? counts.bookings : undefined,
          badgeVariant: 'emerald',
          description: 'Doorstep pickup & walk-in requests',
        },
        {
          id: 'leads',
          title: 'Service Requests',
          icon: PhoneCall,
          badge: counts.leads && counts.leads > 0 ? counts.leads : undefined,
          badgeVariant: 'orange',
          description: 'Customer inquiries & corporate leads',
        },
        {
          id: 'quotes',
          title: 'Quotations',
          icon: FileText,
          description: 'Commercial RFPs & line item quotes',
        },
        {
          id: 'sales',
          title: 'Sales & Orders',
          icon: CreditCard,
          description: 'Genuine order ledger & tax invoices',
        },
        {
          id: 'jobs',
          title: 'Bench Diagnostics',
          icon: Cpu,
          badge: counts.jobs && counts.jobs > 0 ? counts.jobs : undefined,
          badgeVariant: 'amber',
          description: 'Chip-level lab repair tracking tokens',
        },
      ],
    },
    {
      id: 'catalog',
      label: 'Catalog & Inventory',
      items: [
        {
          id: 'products',
          title: 'Hardware Products',
          icon: Package,
          badge: counts.products,
          description: 'Laptops, parts, RAM & workstations',
        },
        {
          id: 'inventory',
          title: 'Inventory & Stock',
          icon: Boxes,
          description: 'Live counts, thresholds & movements',
        },
        {
          id: 'services',
          title: 'Service Categories',
          icon: Layers,
          badge: counts.services,
          description: 'Logic board, display, battery & AMC',
        },
        {
          id: 'blog',
          title: 'Technical Guides',
          icon: BookOpen,
          badge: counts.posts,
          description: 'Troubleshooting articles & tutorials',
        },
        {
          id: 'testimonials',
          title: 'Testimonials',
          icon: MessageSquareQuote,
          badge: counts.reviews,
          description: 'Customer reviews & verified feedback',
        },
      ],
    },
    {
      id: 'network',
      label: 'Clients & Network',
      items: [
        {
          id: 'customers',
          title: 'Customer Directory',
          icon: Users,
          description: 'Verified clients & service history',
        },
        {
          id: 'coverage',
          title: 'Hub Coverage & Dispatch',
          icon: MapPin,
          description: '14 Bengaluru nodes, pincodes & vans',
        },
        {
          id: 'warranty',
          title: 'Warranty & Maintenance',
          icon: ShieldCheck,
          description: 'SLA policies, 1-year terms & terms',
        },
      ],
    },
    {
      id: 'system',
      label: 'System & Intelligence',
      items: [
        {
          id: 'analytics',
          title: 'Performance Analytics',
          icon: BarChart3,
          description: 'Real database telemetry & conversions',
        },
        {
          id: 'audit-logs',
          title: 'Audit History',
          icon: ShieldAlert,
          description: 'Immutable admin activity trail',
        },
        {
          id: 'notifications',
          title: 'Notifications',
          icon: Bell,
          badgeVariant: 'orange',
          description: 'Real-time booking and dispatch alerts',
        },
        {
          id: 'settings',
          title: 'Hub Settings',
          icon: Sliders,
          description: 'Phone, WhatsApp, address & alerts',
        },
      ],
    },
  ];

  const handleItemClick = (id: string) => {
    onSelectTab(id);
    if (mobileOpen) {
      onCloseMobile();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0a1628] text-slate-200 border-r border-[#1e2f47] select-none">
      {/* 1. Header & Brand Surface */}
      <div className="p-3.5 border-b border-[#1e2f47] bg-[#071324]/80 backdrop-blur-md shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div
            onClick={() => handleItemClick('overview')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="relative size-10 rounded-xl bg-gradient-to-tr from-[#0059bb] via-[#0070ea] to-[#2563eb] flex items-center justify-center text-white shadow-md shadow-[#0059bb]/30 border border-blue-400/30 shrink-0 group-hover:scale-105 transition-transform duration-200">
              <Compass className="size-5.5 text-white" />
              <div className="absolute -bottom-0.5 -right-0.5 size-2.5 bg-emerald-500 rounded-full border-2 border-[#071324] animate-pulse" />
            </div>

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-sm tracking-tight text-white uppercase font-headline">
                    IT Kingdom
                  </span>
                  <span className="px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider rounded bg-[#cd4811] text-white">
                    PRO
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">Control Hub · Bengaluru</p>
              </div>
            )}
          </div>

          {/* Desktop Collapse Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex size-8 rounded-lg bg-[#14233a] hover:bg-[#1c3050] text-slate-400 hover:text-white border border-[#233858] items-center justify-center transition-colors cursor-pointer"
          >
            {collapsed ? (
              <ChevronsRight className="size-4" />
            ) : (
              <ChevronsLeft className="size-4" />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar drawer"
            className="lg:hidden size-8 rounded-lg bg-[#14233a] hover:bg-[#1c3050] text-slate-300 hover:text-white border border-[#233858] flex items-center justify-center cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* 2. Workspace / Operational Hub Selector */}
        {!collapsed ? (
          <div className="mt-3 relative" ref={workspaceDropdownRef}>
            <button
              type="button"
              onClick={() => setWorkspaceMenuOpen(!workspaceMenuOpen)}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#112037] hover:bg-[#172c4c] border border-[#203759] text-left transition-all cursor-pointer group"
              aria-haspopup="listbox"
              aria-expanded={workspaceMenuOpen}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="size-6 rounded-lg bg-[#0059bb]/20 border border-[#0059bb]/40 text-[#93c5fd] flex items-center justify-center shrink-0">
                  <Building2 className="size-3.5" />
                </div>
                <div className="min-w-0 truncate">
                  <div className="text-xs font-semibold text-white truncate">
                    {currentWorkspace.name}
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <span>{currentWorkspace.zone}</span>
                    <span>·</span>
                    <span className="text-emerald-400 font-medium">
                      {currentWorkspace.activeStatus}
                    </span>
                  </div>
                </div>
              </div>
              <ChevronDown
                className={`size-3.5 text-slate-400 group-hover:text-white transition-transform shrink-0 ml-1 ${
                  workspaceMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {workspaceMenuOpen && (
              <div className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-[#0d1a2d] border border-[#243e65] rounded-xl shadow-2xl py-1 backdrop-blur-xl animate-in fade-in zoom-in-95">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-[#1b3152]">
                  Select Operational Hub
                </div>
                {workspaces.map((ws) => {
                  const isSelected = ws.id === currentWorkspace.id;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => {
                        onSelectWorkspace?.(ws);
                        setWorkspaceMenuOpen(false);
                      }}
                      className={`w-full flex items-start justify-between px-2.5 py-2 text-left hover:bg-[#162a49] transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#142845]' : ''
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div
                          className={`text-xs font-semibold ${
                            isSelected ? 'text-[#60a5fa]' : 'text-slate-200'
                          }`}
                        >
                          {ws.name}
                        </div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <span className="px-1 py-0.2 rounded bg-slate-800 text-slate-300 font-mono text-[9px]">
                            {ws.pincode}
                          </span>
                          <span>{ws.zone}</span>
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="size-4 text-[#60a5fa] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-2 flex justify-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              title={currentWorkspace.name}
              className="size-9 rounded-xl bg-[#112037] hover:bg-[#172c4c] border border-[#203759] text-[#93c5fd] flex items-center justify-center cursor-pointer"
            >
              <Building2 className="size-4" />
            </button>
          </div>
        )}

        {/* 3. Search Bar / Command Palette Trigger */}
        {!collapsed ? (
          <div className="mt-2.5">
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#112037] hover:bg-[#172c4c] border border-[#203759] text-slate-400 hover:text-white transition-all cursor-pointer group text-xs"
            >
              <div className="flex items-center gap-2">
                <Search className="size-3.5 text-slate-400 group-hover:text-[#60a5fa] transition-colors" />
                <span>Search dashboard...</span>
              </div>
              <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#1a2f50] border border-[#294673] text-[10px] font-mono text-slate-300">
                <Command className="size-2.5" />
                <span>K</span>
              </div>
            </button>
          </div>
        ) : (
          <div className="mt-2 flex justify-center">
            <button
              type="button"
              onClick={onOpenSearch}
              title="Search dashboard (Cmd+K)"
              className="size-9 rounded-xl bg-[#112037] hover:bg-[#172c4c] border border-[#203759] text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <Search className="size-4" />
            </button>
          </div>
        )}
      </div>

      {/* 4. Scrollable Navigation List */}
      <nav
        className="flex-1 overflow-y-auto px-2 py-3 space-y-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"
        aria-label="Sidebar Navigation"
      >
        {navGroups.map((group) => {
          const isExpanded = expandedGroups[group.id] ?? true;

          return (
            <div key={group.id} className="space-y-1">
              {/* Group Label */}
              {!collapsed ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-200 transition-colors cursor-pointer group"
                >
                  <span className="flex items-center gap-1.5">
                    <span className="size-1 rounded-full bg-[#0059bb]" />
                    <span>{group.label}</span>
                  </span>
                  <ChevronRight
                    className={`size-3 text-slate-500 group-hover:text-slate-300 transition-transform duration-200 ${
                      isExpanded ? 'rotate-90' : ''
                    }`}
                  />
                </button>
              ) : (
                <div className="h-px bg-[#182944] my-2 mx-1" />
              )}

              {/* Group Items */}
              {(isExpanded || collapsed) && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive = currentTab === item.id;
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleItemClick(item.id)}
                        title={collapsed ? `${item.title}${item.badge ? ` (${item.badge})` : ''}` : undefined}
                        className={`w-full group relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                          collapsed ? 'justify-center px-0 size-10 mx-auto' : 'justify-between'
                        } ${
                          isActive
                            ? 'bg-gradient-to-r from-[#0059bb] to-[#1d4ed8] text-white shadow-md shadow-[#0059bb]/30 font-bold border border-blue-400/30'
                            : 'text-slate-300 hover:text-white hover:bg-[#13233c]'
                        }`}
                      >
                        {/* Active vertical accent bar */}
                        {isActive && !collapsed && (
                          <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#ffb59d] rounded-r-full shadow-sm" />
                        )}

                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`size-4.5 shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                              isActive
                                ? 'text-white'
                                : 'text-slate-400 group-hover:text-[#60a5fa]'
                            }`}
                          />
                          {!collapsed && (
                            <span className="truncate tracking-tight">{item.title}</span>
                          )}
                        </div>

                        {/* Badges */}
                        {!collapsed && item.badge !== undefined && (
                          <span
                            className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full shrink-0 font-mono ${
                              item.badgeVariant === 'orange'
                                ? 'bg-[#cd4811] text-white'
                                : item.badgeVariant === 'emerald'
                                ? 'bg-emerald-500 text-white'
                                : item.badgeVariant === 'amber'
                                ? 'bg-amber-500 text-black'
                                : isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-800 text-slate-300 border border-slate-700'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}

                        {/* Collapsed notification dot */}
                        {collapsed && item.badge !== undefined && (
                          <span
                            className={`absolute top-1.5 right-1.5 size-2 rounded-full ring-2 ring-[#0a1628] ${
                              item.badgeVariant === 'orange'
                                ? 'bg-[#cd4811]'
                                : item.badgeVariant === 'emerald'
                                ? 'bg-emerald-500'
                                : 'bg-blue-400'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* 5. Footer Surface: Back to Site & Sign Out */}
      <div className="p-3 border-t border-[#1e2f47] bg-[#071324]/90 backdrop-blur-md space-y-2 shrink-0">
        {!collapsed ? (
          <>
            {onBackToSite && (
              <button
                type="button"
                onClick={onBackToSite}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#112037] hover:bg-[#172c4c] text-slate-300 hover:text-white border border-[#203759] text-xs font-semibold transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <ExternalLink className="size-3.5 text-blue-400" />
                  <span>Public Website</span>
                </div>
                <ArrowRight className="size-3 text-slate-500" />
              </button>
            )}

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/50 text-red-300 hover:text-red-100 border border-red-800/40 text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="size-3.5" />
                <span>Sign Out Desk</span>
              </button>
            )}

            <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 px-1">
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>v1.0 Bengaluru HQ</span>
              </span>
              <span className="font-mono text-slate-400">Sheet API Live</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {onBackToSite && (
              <button
                type="button"
                onClick={onBackToSite}
                title="Return to Public Website"
                className="size-9 rounded-xl bg-[#112037] hover:bg-[#172c4c] text-blue-400 flex items-center justify-center border border-[#203759] cursor-pointer"
              >
                <ExternalLink className="size-4" />
              </button>
            )}

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                className="size-9 rounded-xl bg-red-950/40 hover:bg-red-900/50 text-red-300 flex items-center justify-center border border-red-800/40 cursor-pointer"
              >
                <LogOut className="size-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-300 h-screen sticky top-0 z-30 ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity duration-200"
            onClick={onCloseMobile}
          />

          {/* Drawer Panel */}
          <div className="relative w-[280px] max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardSidebar;
