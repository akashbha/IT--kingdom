import React, { useState, useRef, useEffect } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import {
  Menu,
  Search,
  Bell,
  RefreshCw,
  ExternalLink,
  LogOut,
  ChevronRight,
  Building2,
  KeyRound,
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
  onOpenPasswordSettings?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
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
  onOpenPasswordSettings,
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
    <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 px-4 sm:px-6 py-2.5 shadow-2xs transition-colors duration-200">
      <div className="flex items-center justify-between gap-3">
        {/* Left: Mobile Toggle & Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden size-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 dark:bg-[#131d2e] dark:hover:bg-[#1c2b42] dark:text-slate-300 dark:hover:text-white dark:border-[#22334e] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <Menu className="size-5" />
          </button>

          {/* Dashboard Left Side Branding Logo */}
          <div className="shrink-0 flex items-center">
            <BrandLogo variant="auto" iconOnly size="icon" className="size-8" />
          </div>

          <div className="min-w-0">
            {/* Breadcrumb Trail */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              <span className="hidden sm:inline">IT Kingdom Control Hub</span>
              <ChevronRight className="size-3 text-slate-400 dark:text-slate-600 hidden sm:inline" />
              <span className="truncate">{categoryLabel}</span>
              <ChevronRight className="size-3 text-slate-400 dark:text-slate-600" />
              <span className="text-[#0059bb] dark:text-[#38bdf8] font-bold truncate">
                {activeTabTitle}
              </span>
            </div>

            {/* Active Page Title & Scope */}
            <div className="flex items-center gap-2 mt-0.5">
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 tracking-tight truncate">
                {activeTabTitle}
              </h1>
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900/60 text-[10px] font-semibold">
                <Building2 className="size-3 text-[#0059bb] dark:text-[#38bdf8]" />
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
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 dark:bg-[#131d2e] dark:hover:bg-[#1c2b42] dark:text-slate-300 dark:border-[#22334e] text-xs font-medium transition-colors cursor-pointer"
            title="Search dashboard (Cmd+K)"
          >
            <Search className="size-3.5 text-slate-500 dark:text-slate-400" />
            <span className="hidden md:inline text-slate-600 dark:text-slate-300">Search</span>
            <kbd className="px-1.5 py-0.2 rounded bg-white dark:bg-[#1e2c44] border border-slate-200 dark:border-[#2b3e5f] text-[10px] font-mono text-slate-500 dark:text-slate-300 shadow-2xs">
              ⌘K
            </kbd>
          </button>

          {/* Sync / Refresh Status Pill */}
          <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 dark:bg-[#131d2e] dark:border-[#22334e] text-xs text-slate-700 dark:text-slate-300">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Sync latest rows from Google Sheet & API"
              className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 cursor-pointer font-medium"
            >
              <RefreshCw
                className={`size-3.5 text-[#0059bb] dark:text-[#38bdf8] ${isRefreshing ? 'animate-spin' : ''}`}
              />
              <span className="text-[11px]">
                {isRefreshing ? 'Syncing...' : 'Sync'}
              </span>
            </button>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{countdown}s</span>
            </div>
          </div>

          {/* Global Light / Dark Mode Toggle */}
          <ThemeToggle variant="button" size="md" />

          {/* Notifications Button */}
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="View notifications and dispatch alerts"
            className="relative size-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 dark:bg-[#131d2e] dark:hover:bg-[#1c2b42] dark:text-slate-300 dark:hover:text-white dark:border-[#22334e] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="size-4.5" />
            {notificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 size-4 rounded-full bg-[#ea580c] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-[#0f172a] shadow-2xs">
                {notificationsCount > 9 ? '9+' : notificationsCount}
              </span>
            )}
          </button>

          {/* Prominent Admin Email Badge */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#131d2e] border border-slate-200 dark:border-[#22334e] text-xs font-mono text-slate-700 dark:text-slate-300">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {userEmail || 'itkingdom.support.in@gmail.com'}
            </span>
          </div>

          {/* Direct Logout Button */}
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold transition-all cursor-pointer"
              title="Logout from Admin Portal"
            >
              <LogOut className="size-3.5 text-rose-600 dark:text-rose-400" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          )}

          {/* User Profile Pill & Dropdown */}
          <div className="relative" ref={profileDropdownRef}>
            <button
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 dark:bg-[#131d2e] dark:hover:bg-[#1c2b42] dark:border-[#22334e] transition-all cursor-pointer group"
              aria-haspopup="menu"
              aria-expanded={profileOpen}
            >
              <div className="size-6 rounded-lg bg-white dark:bg-[#1a283f] border border-slate-200/80 dark:border-[#2c4061] flex items-center justify-center p-0.5 shadow-2xs shrink-0 overflow-hidden">
                <BrandLogo variant="auto" iconOnly size="icon" className="size-5" />
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
                  Owner Desk
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                  {userEmail ? userEmail.split('@')[0] : 'Administrator'}
                </div>
              </div>
            </button>

            {/* Profile Dropdown Menu */}
            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#223552] rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 text-slate-800 dark:text-slate-200">
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="size-7 rounded-lg bg-slate-100 dark:bg-[#1a283f] border border-slate-200 dark:border-[#2c4061] p-0.5 flex items-center justify-center shrink-0">
                      <BrandLogo variant="auto" iconOnly size="icon" className="size-6" />
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
                      IT Kingdom Owner Desk
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 font-mono">
                    {userEmail || 'itkingdom.support.in@gmail.com'}
                  </div>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Authenticated · Session Active</span>
                  </div>
                </div>

                <div className="px-4 py-2 text-[11px] text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span>Idle Timeout:</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">30 Mins</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Last Synced:</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">
                      {lastRefreshedAt ? lastRefreshedAt.toLocaleTimeString() : 'Live'}
                    </span>
                  </div>
                </div>

                <div className="p-1 space-y-0.5">
                  {onOpenPasswordSettings && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenPasswordSettings();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1a283f] transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2">
                        <KeyRound className="size-3.5 text-blue-600 dark:text-blue-400" />
                        <span>Change Password</span>
                      </div>
                      <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">Settings</span>
                    </button>
                  )}

                  {onBackToSite && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onBackToSite();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1a283f] transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2">
                        <ExternalLink className="size-3.5 text-[#0059bb] dark:text-[#38bdf8]" />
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
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-400 hover:text-rose-900 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="size-3.5 text-rose-600 dark:text-rose-400" />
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
