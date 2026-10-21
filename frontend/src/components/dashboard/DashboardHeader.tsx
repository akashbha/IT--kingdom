import React, { useState, useRef, useEffect } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import {
  Menu,
  Search,
  Bell,
  RefreshCw,
  ExternalLink,
  LogOut,
  ChevronRight,
  Shield,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building2,
  User,
  Sliders,
} from 'lucide-react';

export interface DashboardHeaderProps {
  activeTab: string;
  activeTabTitle: string;
  categoryLabel?: string;
  activeWorkspaceName?: string;
  onToggleMobileSidebar: () => void;
  onOpenSearch: () => void;
  notificationsCount?: number;
  onOpenNotifications: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  countdown: number;
  lastRefreshedAt: Date | null;
  onBackToSite?: () => void;
  onLogout?: () => void;
  userEmail?: string;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  activeTab,
  activeTabTitle,
  categoryLabel = 'Operations',
  activeWorkspaceName = 'Bengaluru Service Desk',
  onToggleMobileSidebar,
  onOpenSearch,
  notificationsCount = 0,
  onOpenNotifications,
  onRefresh,
  isRefreshing,
  countdown,
  lastRefreshedAt,
  onBackToSite,
  onLogout,
  userEmail,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    if (profileOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [profileOpen]);

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-2.5 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        {/* Left: Mobile Toggle & Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden size-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <Menu className="size-5" />
          </button>

          {/* Mobile Admin Header Branding */}
          <div className="lg:hidden shrink-0 flex items-center">
            <BrandLogo variant="light" iconOnly size="icon" className="size-7" />
          </div>

          <div className="min-w-0">
            {/* Breadcrumb Trail */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
              <span className="hidden sm:inline">IT Kingdom Control Hub</span>
              <ChevronRight className="size-3 text-slate-400 hidden sm:inline" />
              <span className="text-slate-500 truncate">{categoryLabel}</span>
              <ChevronRight className="size-3 text-slate-400" />
              <span className="text-[#0059bb] font-bold truncate">
                {activeTabTitle}
              </span>
            </div>

            {/* Active Page Title & Scope */}
            <div className="flex items-center gap-2 mt-0.5">
              <h1 className="text-sm sm:text-base font-extrabold text-[#0b1c30] tracking-tight truncate">
                {activeTabTitle}
              </h1>
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-semibold">
                <Building2 className="size-3 text-[#0059bb]" />
                <span className="truncate max-w-[160px]">{activeWorkspaceName}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Controls & Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Quick Search Button */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-medium transition-colors cursor-pointer"
            title="Search dashboard (Cmd+K)"
          >
            <Search className="size-3.5 text-slate-500" />
            <span className="hidden md:inline text-slate-600">Search</span>
            <kbd className="px-1.5 py-0.2 rounded bg-white border border-slate-200 text-[10px] font-mono text-slate-500 shadow-2xs">
              ⌘K
            </kbd>
          </button>

          {/* Sync / Refresh Status Pill */}
          <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Sync latest rows from Google Sheet & API"
              className="flex items-center gap-1.5 text-slate-700 hover:text-slate-900 disabled:opacity-50 cursor-pointer font-medium"
            >
              <RefreshCw
                className={`size-3.5 text-[#0059bb] ${isRefreshing ? 'animate-spin' : ''}`}
              />
              <span className="text-[11px]">
                {isRefreshing ? 'Syncing...' : 'Sync'}
              </span>
            </button>
            <span className="text-slate-300">·</span>
            <div className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{countdown}s</span>
            </div>
          </div>

          {/* Notifications Button */}
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="View notifications and dispatch alerts"
            className="relative size-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="size-4.5" />
            {notificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 size-4 rounded-full bg-[#ea580c] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shadow-2xs">
                {notificationsCount > 9 ? '9+' : notificationsCount}
              </span>
            )}
          </button>

          {/* User Profile Pill & Dropdown */}
          <div className="relative" ref={profileDropdownRef}>
            <button
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all cursor-pointer group"
              aria-haspopup="menu"
              aria-expanded={profileOpen}
            >
              <div className="size-6 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center p-0.5 shadow-2xs shrink-0 overflow-hidden">
                <BrandLogo variant="light" iconOnly size="icon" className="size-5" />
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-[#0b1c30] leading-tight">
                  Owner Desk
                </div>
                <div className="text-[10px] text-slate-500 leading-tight">
                  {userEmail ? userEmail.split('@')[0] : 'Administrator'}
                </div>
              </div>
            </button>

            {/* Profile Dropdown Menu */}
            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 text-slate-800">
                <div className="px-4 py-2 border-b border-slate-100">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="size-7 rounded-lg bg-slate-100 border border-slate-200 p-0.5 flex items-center justify-center shrink-0">
                      <BrandLogo variant="light" iconOnly size="icon" className="size-6" />
                    </div>
                    <div className="text-xs font-bold text-[#0b1c30] leading-tight">
                      IT Kingdom Owner Desk
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5 font-mono">
                    {userEmail || 'admin@itkingdom.in'}
                  </div>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-800">
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Authenticated · Session Active</span>
                  </div>
                </div>

                <div className="px-4 py-2 text-[11px] text-slate-500 border-b border-slate-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <span>Idle Timeout:</span>
                    <span className="font-mono text-slate-700 font-semibold">30 Mins</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Last Synced:</span>
                    <span className="font-mono text-slate-700 font-semibold">
                      {lastRefreshedAt ? lastRefreshedAt.toLocaleTimeString() : 'Live'}
                    </span>
                  </div>
                </div>

                <div className="p-1 space-y-0.5">
                  {onBackToSite && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onBackToSite();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2">
                        <ExternalLink className="size-3.5 text-[#0059bb]" />
                        <span>Public Website</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">/</span>
                    </button>
                  )}

                  {onLogout && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:text-rose-900 hover:bg-rose-50 transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="size-3.5 text-rose-600" />
                      <span>Sign Out</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
