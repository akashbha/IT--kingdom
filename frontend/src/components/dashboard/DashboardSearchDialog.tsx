import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  ArrowRight,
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
  Sparkles,
  Command,
  CornerDownLeft,
} from 'lucide-react';

export interface SearchItem {
  id: string;
  category: 'Navigation' | 'Quick Actions' | 'Hub Operations';
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  targetTab?: string;
  action?: () => void;
}

interface DashboardSearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tabId: string) => void;
  onAction?: (actionId: string) => void;
}

export const DashboardSearchDialog: React.FC<DashboardSearchDialogProps> = ({
  isOpen,
  onClose,
  onSelectTab,
  onAction,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const searchItems: SearchItem[] = [
    // Navigation
    {
      id: 'nav-overview',
      category: 'Navigation',
      title: 'Dashboard Overview',
      subtitle: 'Real-time telemetry, active repair counts & KPI cards',
      icon: LayoutDashboard,
      targetTab: 'overview',
    },
    {
      id: 'nav-bookings',
      category: 'Navigation',
      title: 'Repair Bookings',
      subtitle: 'Doorstep pickup requests, walk-in diagnostic appointments',
      icon: CalendarClock,
      targetTab: 'bookings',
    },
    {
      id: 'nav-leads',
      category: 'Navigation',
      title: 'Service Requests & Inquiries',
      subtitle: 'Customer inquiries, corporate AMC leads & contact requests',
      icon: PhoneCall,
      targetTab: 'leads',
    },
    {
      id: 'nav-jobs',
      category: 'Navigation',
      title: 'Bench Diagnostics & Repair Jobs',
      subtitle: 'Chip-level tracking tokens, technician notes & QC status',
      icon: Cpu,
      targetTab: 'jobs',
    },
    {
      id: 'nav-products',
      category: 'Navigation',
      title: 'Hardware Products & Inventory',
      subtitle: 'MacBooks, Dell Latitude, gaming rigs, NVMe & spares',
      icon: Package,
      targetTab: 'products',
    },
    {
      id: 'nav-services',
      category: 'Navigation',
      title: 'Service Categories',
      subtitle: 'Screen replacement, logic board BGA, battery & data recovery',
      icon: Layers,
      targetTab: 'services',
    },
    {
      id: 'nav-blog',
      category: 'Navigation',
      title: 'Technical Guides & Blog Posts',
      subtitle: 'Engineering diagnostic tutorials and Markdown content',
      icon: BookOpen,
      targetTab: 'blog',
    },
    {
      id: 'nav-testimonials',
      category: 'Navigation',
      title: 'Customer Testimonials & Reviews',
      subtitle: 'Verified corporate & consumer repair feedback',
      icon: MessageSquareQuote,
      targetTab: 'testimonials',
    },
    {
      id: 'nav-coverage',
      category: 'Navigation',
      title: 'Hub Coverage & Dispatch Fleet',
      subtitle: '14 Bengaluru pincode zones & mobile express vans',
      icon: MapPin,
      targetTab: 'coverage',
    },
    {
      id: 'nav-warranty',
      category: 'Navigation',
      title: 'Warranty & Maintenance Terms',
      subtitle: '6-month to 1-year replacement warranty policies',
      icon: ShieldCheck,
      targetTab: 'warranty',
    },
    {
      id: 'nav-reports',
      category: 'Navigation',
      title: 'Reports & Analytics',
      subtitle: 'Turnaround telemetry, device category breakdown',
      icon: BarChart3,
      targetTab: 'reports',
    },
    {
      id: 'nav-notifications',
      category: 'Navigation',
      title: 'Notifications & Dispatch Alerts',
      subtitle: 'Real-time booking and status update alerts',
      icon: Bell,
      targetTab: 'notifications',
    },
    {
      id: 'nav-settings',
      category: 'Navigation',
      title: 'Hub Settings & Contact Channels',
      subtitle: 'Store phone, WhatsApp line, address & banner announcement',
      icon: Sliders,
      targetTab: 'settings',
    },
    // Quick Actions
    {
      id: 'act-new-booking',
      category: 'Quick Actions',
      title: 'Filter New Pending Bookings',
      subtitle: 'Instantly view all unassigned customer repair bookings',
      icon: CalendarClock,
      targetTab: 'bookings',
      action: () => onAction?.('filter-new-bookings'),
    },
    {
      id: 'act-new-leads',
      category: 'Quick Actions',
      title: 'Filter Uncontacted Leads',
      subtitle: 'Review recently submitted corporate inquiries',
      icon: PhoneCall,
      targetTab: 'leads',
      action: () => onAction?.('filter-new-leads'),
    },
    {
      id: 'act-edit-settings',
      category: 'Quick Actions',
      title: 'Update Store Contact & Hours',
      subtitle: 'Change phone number, WhatsApp link, and store address',
      icon: Sliders,
      targetTab: 'settings',
    },
    // Hub Operations
    {
      id: 'hub-chandra',
      category: 'Hub Operations',
      title: 'Chandra Layout Super Hub (HQ)',
      subtitle: 'West Zone · Primary cleanroom diagnostics facility',
      icon: MapPin,
      targetTab: 'coverage',
    },
    {
      id: 'hub-indiranagar',
      category: 'Hub Operations',
      title: 'Indiranagar 100ft Rd Hub',
      subtitle: 'East Zone · Walk-in diagnostics and display swap express node',
      icon: MapPin,
      targetTab: 'coverage',
    },
    {
      id: 'hub-hsr',
      category: 'Hub Operations',
      title: 'HSR Sector 3 Dispatch Node',
      subtitle: 'South Zone · Doorstep technician dispatch fleet',
      icon: MapPin,
      targetTab: 'coverage',
    },
  ];

  // Filter items based on query
  const filteredItems = searchItems.filter((item) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Handle global shortcuts (Cmd+K / Ctrl+K and Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Parent trigger
        }
      }
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Handle arrow key navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelectItem(filteredItems[selectedIndex]);
      }
    }
  };

  const handleSelectItem = (item: SearchItem) => {
    if (item.action) {
      item.action();
    }
    if (item.targetTab) {
      onSelectTab(item.targetTab);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
          <Search className="size-5 text-[#0059bb] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command, module, or search term..."
            className="w-full bg-transparent text-sm sm:text-base text-[#0b1c30] placeholder-slate-400 focus:outline-none font-medium"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
            >
              <X className="size-4" />
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded bg-slate-100 text-slate-600 border border-slate-200">
                ESC
              </span>
            </div>
          )}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-white">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Search className="size-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-semibold text-slate-600">No results found for "{query}"</p>
              <p className="text-xs mt-1 text-slate-400">
                Try searching for "bookings", "products", "leads", "settings", or "diagnostics".
              </p>
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 text-[#0b1c30] border border-blue-200/80 shadow-xs'
                      : 'text-slate-700 hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`size-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#0059bb] text-white shadow-xs'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Icon className="size-4.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-[#0b1c30] truncate">
                          {item.title}
                        </span>
                        <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-slate-100 text-slate-600 border border-slate-200">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    {isSelected && (
                      <span className="flex items-center gap-1 text-[11px] text-[#0059bb] font-mono font-semibold">
                        <span>Select</span>
                        <CornerDownLeft className="size-3" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="p-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-mono text-[10px] shadow-2xs font-semibold">↑↓</span>
              <span>Navigate</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-mono text-[10px] shadow-2xs font-semibold">↵</span>
              <span>Open</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-mono text-[10px] shadow-2xs font-semibold">ESC</span>
              <span>Dismiss</span>
            </span>
          </div>
          <span className="hidden sm:inline font-mono text-slate-400 text-[10px]">IT Kingdom Command Hub</span>
        </div>
      </div>
    </div>
  );
};

export default DashboardSearchDialog;
