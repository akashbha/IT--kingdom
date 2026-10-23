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
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  LogOut,
  Building2,
  Check,
  X,
  Command,
  ArrowRight,
  CreditCard,
  History,
  Sliders,
  Search,
  FileSpreadsheet,
} from 'lucide-react';
import { BrandLogo } from './common/BrandLogo';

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
    id: 'primary',
    name: 'Bengaluru Service Desk',
    zone: 'Bengaluru Central',
    pincode: '560060',
    activeStatus: 'Active Node',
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
    desktopQuotes?: number;
    jobs?: number;
    products?: number;
    services?: number;
    posts?: number;
    reviews?: number;
    logs?: number;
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
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    ops: true,
    catalog: true,
    system: true,
  });

  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const workspaceDropdownRef = useRef<HTMLDivElement>(null);

  // Close workspace dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        workspaceDropdownRef.current &&
        !workspaceDropdownRef.current.contains(event.target as Node)
      ) {
        setWorkspaceMenuOpen(false);
      }
    };
    if (workspaceMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [workspaceMenuOpen]);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const navGroups: NavGroup[] = [
    {
      id: 'ops',
      label: 'Core Operations',
      items: [
        {
          id: 'overview',
          title: 'Executive Overview',
          icon: LayoutDashboard,
          description: 'High-level business health & KPI cards',
        },
        {
          id: 'bookings',
          title: 'Repair Bookings',
          icon: CalendarClock,
          badge: counts.bookings,
          badgeVariant: 'orange',
          description: 'Customer pickup & doorstep requests',
        },
        {
          id: 'leads',
          title: 'Leads & Inquiries',
          icon: PhoneCall,
          badge: counts.leads,
          badgeVariant: 'emerald',
          description: 'Inbound contact queries & quotes',
        },
        {
          id: 'desktop-quotes',
          title: 'PC Build Quotes',
          icon: Cpu,
          badge: counts.desktopQuotes,
          badgeVariant: 'amber',
          description: 'Customer custom PC build configurations',
        },
        {
          id: 'jobs',
          title: 'Service Bench Tracker',
          icon: Cpu,
          badge: counts.jobs,
          description: 'Live diagnosis, repair stages & handover tokens',
        },
        {
          id: 'audit',
          title: 'Audit & Security Logs',
          icon: History,
          badge: counts.logs,
          description: 'Immutable system audit trail',
        },
      ],
    },
    {
      id: 'catalog',
      label: 'Content Management',
      items: [
        {
          id: 'products',
          title: 'Hardware Products',
          icon: Package,
          badge: counts.products,
          description: 'Laptops, parts, RAM & workstations',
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
          title: 'Blog Manager',
          icon: BookOpen,
          badge: counts.posts,
          description: 'Rich editor, drafts, publishing & PDF export',
        },
        {
          id: 'reviews',
          title: 'Google Reviews',
          icon: MessageSquareQuote,
          badge: counts.reviews,
          description: 'Verified Google reviews & featured showcase',
        },
      ],
    },
    {
      id: 'system',
      label: 'Configuration',
      items: [
        {
          id: 'sync',
          title: 'Google Sync & Mirror',
          icon: FileSpreadsheet,
          description: 'Live Sheets 10 tabs & Drive folder mirror',
        },
        {
          id: 'payment',
          title: 'Payment Gateway',
          icon: CreditCard,
          description: 'Razorpay keys, mode & webhooks',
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
    <div className="flex flex-col h-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-slate-200 border-r border-slate-200/90 dark:border-[#1e2f47] select-none transition-colors duration-200">
      {/* 1. Header & Brand Surface */}
      <div className={`${collapsed ? 'px-2 py-3' : 'p-3.5'} border-b border-slate-200/90 dark:border-[#1e2f47] bg-white/80 dark:bg-[#071324]/80 backdrop-blur-md shrink-0`}>
        {collapsed ? (
          /* Collapsed Mode */
          <div className="flex flex-col items-center gap-2">
            <div
              onClick={() => handleItemClick('overview')}
              className="relative size-10 rounded-xl bg-blue-50 dark:bg-[#0b1c30] border border-blue-200 dark:border-blue-500/30 flex items-center justify-center shadow-xs shrink-0 hover:scale-105 transition-transform duration-200 p-1 cursor-pointer"
              title="IT Kingdom Control Hub (Overview)"
            >
              <BrandLogo variant="auto" iconOnly size="sidebar-collapsed" animated={true} />
              <div className="absolute -bottom-0.5 -right-0.5 size-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-[#071324] animate-pulse" />
            </div>

            {/* Desktop Expand Toggle */}
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="hidden lg:flex size-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-[#14233a] dark:hover:bg-[#1c3050] dark:text-slate-300 dark:hover:text-white dark:border-[#233858] items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ChevronsRight className="size-4" />
            </button>
          </div>
        ) : (
          /* Expanded Mode */
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div
              onClick={() => handleItemClick('overview')}
              className="flex items-center gap-2 cursor-pointer group min-w-0 flex-1 overflow-hidden"
              title="IT Kingdom Control Hub"
            >
              <BrandLogo variant="auto" size="sidebar" animated={true} />
              <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-[#cd4811] text-white shrink-0">
                PRO
              </span>
            </div>

            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden lg:flex size-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 border border-slate-200 dark:bg-[#14233a] dark:hover:bg-[#1c3050] dark:text-slate-400 dark:hover:text-white dark:border-[#233858] items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ChevronsLeft className="size-4" />
            </button>

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar drawer"
              className="lg:hidden size-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-[#14233a] dark:hover:bg-[#1c3050] dark:text-slate-300 dark:hover:text-white dark:border-[#233858] flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* 2. Workspace Selector */}
        {!collapsed ? (
          <div className="mt-3 relative" ref={workspaceDropdownRef}>
            <button
              type="button"
              onClick={() => setWorkspaceMenuOpen(!workspaceMenuOpen)}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-[#112037] dark:hover:bg-[#172c4c] border border-slate-200 dark:border-[#203759] text-left transition-all cursor-pointer group shadow-2xs"
              aria-haspopup="listbox"
              aria-expanded={workspaceMenuOpen}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="size-6 rounded-lg bg-blue-50 dark:bg-[#0059bb]/20 border border-blue-200 dark:border-[#0059bb]/40 text-[#0059bb] dark:text-[#93c5fd] flex items-center justify-center shrink-0">
                  <Building2 className="size-3.5" />
                </div>
                <div className="min-w-0 truncate">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {currentWorkspace.name}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <span>{currentWorkspace.zone}</span>
                    <span>·</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      {currentWorkspace.activeStatus}
                    </span>
                  </div>
                </div>
              </div>
              <ChevronDown
                className={`size-3.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-white transition-transform shrink-0 ml-1 ${
                  workspaceMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {workspaceMenuOpen && (
              <div className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-white dark:bg-[#0d1a2d] border border-slate-200 dark:border-[#243e65] rounded-xl shadow-xl py-1 backdrop-blur-xl animate-in fade-in zoom-in-95 text-slate-800 dark:text-slate-200">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-[#1b3152]">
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
                      className={`w-full flex items-start justify-between px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-[#162a49] transition-colors cursor-pointer ${
                        isSelected ? 'bg-blue-50/70 dark:bg-[#142845]' : ''
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div
                          className={`text-xs font-semibold ${
                            isSelected ? 'text-[#0059bb] dark:text-[#60a5fa]' : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {ws.name}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <span className="px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[9px]">
                            {ws.pincode}
                          </span>
                          <span>{ws.zone}</span>
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="size-4 text-[#0059bb] dark:text-[#60a5fa] shrink-0 mt-0.5" />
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
              className="size-9 rounded-xl bg-white hover:bg-slate-100 dark:bg-[#112037] dark:hover:bg-[#172c4c] border border-slate-200 dark:border-[#203759] text-[#0059bb] dark:text-[#93c5fd] flex items-center justify-center cursor-pointer shadow-2xs"
            >
              <Building2 className="size-4" />
            </button>
          </div>
        )}

        {/* 3. Search Bar Trigger */}
        {!collapsed ? (
          <div className="mt-2.5">
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-[#112037] dark:hover:bg-[#172c4c] border border-slate-200 dark:border-[#203759] text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-all cursor-pointer group text-xs shadow-2xs"
            >
              <div className="flex items-center gap-2">
                <Search className="size-3.5 text-slate-400 group-hover:text-[#0059bb] dark:group-hover:text-[#60a5fa] transition-colors" />
                <span>Search dashboard...</span>
              </div>
              <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1a2f50] border border-slate-200 dark:border-[#294673] text-[10px] font-mono text-slate-600 dark:text-slate-300">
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
              className="size-9 rounded-xl bg-white hover:bg-slate-100 dark:bg-[#112037] dark:hover:bg-[#172c4c] border border-slate-200 dark:border-[#203759] text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center justify-center cursor-pointer shadow-2xs"
            >
              <Search className="size-4" />
            </button>
          </div>
        )}
      </div>

      {/* 4. Scrollable Navigation List */}
      <nav
        className="flex-1 overflow-y-auto px-2 py-3 space-y-4 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent"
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
                  className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer group"
                >
                  <span className="flex items-center gap-1.5">
                    <span className="size-1 rounded-full bg-[#0059bb] dark:bg-[#38bdf8]" />
                    <span>{group.label}</span>
                  </span>
                  <ChevronRight
                    className={`size-3 text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-transform duration-200 ${
                      isExpanded ? 'rotate-90' : ''
                    }`}
                  />
                </button>
              ) : (
                <div className="h-px bg-slate-200 dark:bg-[#182944] my-2 mx-1" />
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
                            ? 'bg-blue-50 text-[#0059bb] font-bold border border-blue-200 shadow-2xs dark:bg-gradient-to-r dark:from-[#0059bb] dark:to-[#1d4ed8] dark:text-white dark:shadow-md dark:shadow-[#0059bb]/30 dark:border-blue-400/30'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-[#13233c]'
                        }`}
                      >
                        {/* Active vertical accent bar */}
                        {isActive && !collapsed && (
                          <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#0059bb] dark:bg-[#ffb59d] rounded-r-full shadow-xs" />
                        )}

                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`size-4.5 shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                              isActive
                                ? 'text-[#0059bb] dark:text-white'
                                : 'text-slate-400 group-hover:text-[#0059bb] dark:group-hover:text-[#60a5fa]'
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
                                ? 'bg-[#ea580c] text-white'
                                : item.badgeVariant === 'emerald'
                                ? 'bg-emerald-600 text-white'
                                : item.badgeVariant === 'amber'
                                ? 'bg-amber-500 text-slate-950'
                                : isActive
                                ? 'bg-[#0059bb] text-white dark:bg-white/20 dark:text-white'
                                : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}

                        {/* Collapsed notification dot */}
                        {collapsed && item.badge !== undefined && (
                          <span
                            className={`absolute top-1.5 right-1.5 size-2 rounded-full ring-2 ring-white dark:ring-[#0a1628] ${
                              item.badgeVariant === 'orange'
                                ? 'bg-[#ea580c]'
                                : item.badgeVariant === 'emerald'
                                ? 'bg-emerald-500'
                                : 'bg-blue-500'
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
      <div className="p-3 border-t border-slate-200/90 dark:border-[#1e2f47] bg-white/90 dark:bg-[#071324]/90 backdrop-blur-md space-y-2 shrink-0">
        {!collapsed ? (
          <>
            {onBackToSite && (
              <button
                type="button"
                onClick={onBackToSite}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 dark:bg-[#112037] dark:hover:bg-[#172c4c] dark:text-slate-300 dark:hover:text-white dark:border-[#203759] text-xs font-semibold transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <ExternalLink className="size-3.5 text-[#0059bb] dark:text-blue-400" />
                  <span>Public Website</span>
                </div>
                <ArrowRight className="size-3 text-slate-400 dark:text-slate-500" />
              </button>
            )}

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 border border-rose-200 dark:bg-red-950/40 dark:hover:bg-red-900/50 dark:text-red-300 dark:hover:text-red-100 dark:border-red-800/40 text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="size-3.5" />
                <span>Sign Out Desk</span>
              </button>
            )}

            <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 px-1">
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>v1.0 Bengaluru HQ</span>
              </span>
              <span className="font-mono">Sheet API Live</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {onBackToSite && (
              <button
                type="button"
                onClick={onBackToSite}
                title="Return to Public Website"
                className="size-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0059bb] dark:bg-[#112037] dark:hover:bg-[#172c4c] dark:text-blue-400 flex items-center justify-center border border-slate-200 dark:border-[#203759] cursor-pointer shadow-2xs"
              >
                <ExternalLink className="size-4" />
              </button>
            )}

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                className="size-9 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-red-950/40 dark:hover:bg-red-900/50 dark:text-red-300 flex items-center justify-center border border-rose-200 dark:border-red-800/40 cursor-pointer shadow-2xs"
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
            className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-xs transition-opacity duration-200"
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
