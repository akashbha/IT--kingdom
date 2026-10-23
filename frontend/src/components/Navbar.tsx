import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { PWAInstallButton } from './PWAInstallButton';
import { useSettings } from '../context/SettingsContext';
import { AnnouncementBanner } from './AnnouncementBanner';
import { Button } from './ui/button';
import { Popover } from './ui/popover';
import { trackPhoneContactClick } from '../lib/analytics';
import { BrandLogo } from './common/BrandLogo';
import { ThemeToggle } from './common/ThemeToggle';
import { Icon } from './ui/Icon';
import { Icon3D } from './icons3d';
import { cn } from '../lib/utils';
import { APPROVED_SHOP_CATEGORIES } from '../lib/productUtils';
import { getGoogleMapsUrl } from '../lib/content';

interface NavbarProps {
  currentScreen: string;
  onNavigate: (screen: string, categoryFilter?: string) => void;
  onOpenBooking: () => void;
  onOpenTrackToken: () => void;
  onOpenPayment?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScreen,
  onNavigate,
  onOpenBooking,
  onOpenTrackToken,
  onOpenPayment,
}) => {
  const { settings } = useSettings();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const isLinkActive = (id: string): boolean => {
    const path = location.pathname;
    if (id === 'services') return path.startsWith('/services');
    if (id === 'shop') return path.startsWith('/shop');
    if (id === 'corporate-b2b') return path.startsWith('/corporate-b2b');
    if (id === 'service-areas') return path.startsWith('/service-areas');
    if (id === 'blog') return path.startsWith('/blog');
    if (id === 'contact') return path.startsWith('/contact');
    return currentScreen === id;
  };

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'services', label: 'Services' },
    { id: 'shop', label: 'Shop' },
    { id: 'corporate-b2b', label: 'Corporate B2B' },
    { id: 'service-areas', label: 'Service Areas' },
    { id: 'blog', label: 'Blog' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50">
      {/* Top Announcement Banner (Dismissible, only renders when non-empty) */}
      <AnnouncementBanner />

      {/* Top Utility Bar — Service Coverage, Direct Phone & WhatsApp */}
      <div className="w-full bg-[#1B2A3D] dark:bg-[#070b13] text-[#eaf1ff] px-4 lg:px-8 border-b border-[#2C3E55]/60 dark:border-slate-800">
        <div className="max-w-7xl mx-auto min-h-[48px] h-12 sm:h-[50px] flex items-center justify-between gap-3 text-xs">
          {/* Left Group: Service Areas Coverage & HQ Address */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            {/* Clickable Service Area */}
            <Link
              to="/service-areas"
              className="flex items-center gap-1.5 shrink-0 text-[#EAF1FF] hover:text-[#ff9871] transition-colors group cursor-pointer"
              title="Coverage: Kengeri, Ullal, RR Nagar, Nagarbhavi, Vijayanagar, Gnana Bharathi, Kumbalgodu, Bidadi"
            >
              <Icon name="location_on" className="text-[15px] text-[#8BA8CC] group-hover:text-[#ff9871] group-hover:scale-110 transition-transform" />
              <span className="font-medium whitespace-nowrap">
                <span className="text-[#8BA8CC] hidden md:inline">Coverage: </span>Kengeri · Ullal · RR Nagar · Nagarbhavi · Bengaluru West
              </span>
            </Link>

            {/* Subtle Divider */}
            <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-[#4B6382]" aria-hidden="true" />

            {/* Clickable Phone Number */}
            <a
              href="tel:9620969619"
              onClick={() => trackPhoneContactClick('9620969619', 'navbar_top_utility')}
              className="flex items-center gap-1.5 shrink-0 text-[#EAF1FF] hover:text-[#ff9871] font-semibold transition-colors group cursor-pointer"
              title="Call IT Kingdom Support: 9620969619"
            >
              <Icon name="call" className="text-[14px] text-[#8BA8CC] group-hover:text-[#ff9871]" />
              <span className="font-bold tracking-wide">9620969619</span>
            </a>

            {/* Subtle Divider */}
            <span className="hidden md:inline-block w-1 h-1 rounded-full bg-[#4B6382]" aria-hidden="true" />

            {/* WhatsApp Contact Link (International format wa.me/919620969619) */}
            <a
              href="https://wa.me/919620969619?text=Hello%20IT%20Kingdom%2C%20I%20have%20an%20enquiry%20regarding%20laptop%20repairs%20and%20hardware"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 shrink-0 text-emerald-300 hover:text-emerald-200 font-semibold transition-colors cursor-pointer group"
              title="Chat with IT Kingdom on WhatsApp (+91 9620969619)"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Right Group: Customer-Support Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Outlined "Track Token" Button */}
            <button
              onClick={onOpenTrackToken}
              className="h-7.5 px-2.5 sm:px-3 rounded-lg border border-[#4B6382] hover:border-[#7392B7] hover:bg-[#283C53] dark:hover:bg-slate-800 text-[#EAF1FF] hover:text-white text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8]"
              title="Track your repair status using Token ID"
            >
              <Icon name="manage_search" className="text-[16px] text-[#A6C3E8]" />
              <span className="whitespace-nowrap">Track Token</span>
            </button>

            {/* Green "Install App" Button (Desktop / Tablet) */}
            <div className="hidden lg:block">
              <PWAInstallButton variant="utilityBar" />
            </div>

            {/* Theme Toggle (Utility Bar) */}
            <div className="hidden sm:block pl-1">
              <ThemeToggle variant="button" className="text-slate-300 hover:text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar with Cinematic Glass & Scroll Elevation */}
      <div
        className={`w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-white/90 dark:bg-[#0b111e]/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,89,187,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] border-b border-[#d8e2ff] dark:border-slate-800'
            : 'bg-white/85 dark:bg-[#0b111e]/85 backdrop-blur-lg shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.3)] border-b border-[#e5eeff]/90 dark:border-slate-800'
        } px-4 lg:px-8`}
      >
        <div className="max-w-7xl mx-auto h-20 flex items-center justify-between gap-4">
          {/* Brand Logo & Wordmark + Admin Quick Entry */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/"
              onClick={() => handleNavClick('home')}
              className="flex items-center text-left group cursor-pointer focus:outline-none transition-transform duration-200 hover:scale-[1.01]"
              aria-label="IT KINGDOM Home"
            >
              <BrandLogo
                variant="auto"
                size="header"
                animated={true}
                alt="IT KINGDOM"
              />
            </Link>

            {/* Admin Desk Entry Point near Logo */}
            <Link
              to="/admin"
              title="Administrator Console"
              aria-label="Administrator Console"
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#0059bb] dark:hover:text-blue-400 hover:bg-[#eff4ff] dark:hover:bg-slate-800/80 transition-colors cursor-pointer group"
            >
              <Icon name="admin_panel_settings" className="text-[18px] group-hover:scale-110 transition-transform" />
            </Link>
          </div>

          {/* Nav Links Desktop */}
          <nav className="hidden lg:flex items-center gap-1 sm:gap-1.5" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const isActive = isLinkActive(link.id);

              if (link.id === 'shop') {
                return (
                  <div key="shop" className="relative group">
                    <Link
                      to="/shop"
                      onClick={() => handleNavClick('shop')}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'relative inline-flex items-center justify-center gap-1 min-h-[44px] h-[44px] px-3.5 sm:px-4 rounded-[11px] text-[14.5px] font-medium leading-none select-none cursor-pointer',
                        'transition-colors duration-[180ms] ease-out motion-reduce:transition-none',
                        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
                        isActive
                          ? 'bg-[#EEF4FF] dark:bg-blue-950/50 text-[#075CC8] dark:text-blue-400 font-semibold'
                          : 'bg-transparent text-[#27364B] dark:text-slate-300 hover:bg-[#F5F8FC] dark:hover:bg-slate-800/60 hover:text-[#27364B] dark:hover:text-white'
                      )}
                    >
                      <span>Shop</span>
                      <Icon name="expand_more" className="text-[16px] text-slate-400 dark:text-slate-500 group-hover:text-[#075CC8] dark:group-hover:text-blue-400 transition-transform duration-200 group-hover:rotate-180" />
                      {isActive && (
                        <motion.span
                          layoutId="activeNavIndicator"
                          className="absolute bottom-1 left-3.5 right-3.5 h-[3px] bg-[#075CC8] dark:bg-blue-400 rounded-full pointer-events-none"
                          aria-hidden="true"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 500, damping: 38 }
                          }
                        />
                      )}
                    </Link>

                    {/* Shop Categories Dropdown */}
                    <div
                      className="absolute top-full left-0 pt-1.5 w-64 opacity-0 translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto focus-within:opacity-100 focus-within:translate-y-0 focus-within:pointer-events-auto transition-all duration-200 z-50 transform-gpu"
                      role="menu"
                      aria-label="Shop Categories"
                    >
                      <div className="bg-white/95 dark:bg-[#111a2c]/95 backdrop-blur-xl rounded-2xl shadow-xl border border-[#d8e2ff] dark:border-slate-800 p-2 space-y-1">
                        <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          Hardware Categories
                        </div>
                        {APPROVED_SHOP_CATEGORIES.map((cat, idx) => {
                          if (cat === 'Assembled Desktop') {
                            return (
                              <Link
                                key={cat}
                                to="/assembled-desktop-quote"
                                onClick={() => {
                                  setMobileMenuOpen(false);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-[#0059bb] dark:hover:text-blue-400 hover:bg-[#eff4ff] dark:hover:bg-slate-800/70 rounded-xl transition-colors cursor-pointer group/navquote"
                                role="menuitem"
                                title="Build Your Custom Desktop PC & Get Instant Quotation"
                              >
                                <span className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-md bg-[#fff7ed] dark:bg-orange-950/60 text-[#cd4811] dark:text-orange-400 flex items-center justify-center text-[10px] font-mono font-bold">
                                    {idx + 1}
                                  </span>
                                  <span className="font-bold text-slate-900 dark:text-slate-100 group-hover/navquote:text-[#0059bb] dark:group-hover/navquote:text-blue-400">Assembled Desktop</span>
                                </span>
                                <span className="text-[9px] font-bold text-[#cd4811] dark:text-orange-400 bg-orange-50 dark:bg-orange-950/50 px-1.5 py-0.5 rounded border border-orange-200 dark:border-orange-900/60">
                                  Quote
                                </span>
                              </Link>
                            );
                          }
                          if (cat === 'Refurbished') {
                            return (
                              <a
                                key={cat}
                                href="https://www.refurblaptops.in/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-[#0059bb] dark:hover:text-blue-400 hover:bg-[#eff4ff] dark:hover:bg-slate-800/70 rounded-xl transition-colors cursor-pointer group/navrefurb"
                                role="menuitem"
                                title="Open RefurbLaptops.in Online Inventory"
                              >
                                <span className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-md bg-[#eff4ff] dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center text-[10px] font-mono font-bold">
                                    {idx + 1}
                                  </span>
                                  <span>{cat}</span>
                                </span>
                                <Icon name="open_in_new" className="text-[13px] text-slate-400 group-hover/navrefurb:text-[#0059bb] dark:group-hover/navrefurb:text-blue-400" />
                              </a>
                            );
                          }
                          return (
                            <Link
                              key={cat}
                              to={`/shop?category=${encodeURIComponent(cat)}`}
                              onClick={() => {
                                onNavigate('shop', cat);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-[#0059bb] dark:hover:text-blue-400 hover:bg-[#eff4ff] dark:hover:bg-slate-800/70 rounded-xl transition-colors cursor-pointer"
                              role="menuitem"
                            >
                              <span className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-md bg-[#eff4ff] dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center text-[10px] font-mono font-bold">
                                  {idx + 1}
                                </span>
                                <span>{cat}</span>
                              </span>
                              <Icon name="arrow_forward" className="text-[13px] text-slate-300 dark:text-slate-600" />
                            </Link>
                          );
                        })}
                        <div className="pt-1.5 mt-1 border-t border-slate-100 dark:border-slate-800">
                          <Link
                            to="/shop"
                            onClick={() => {
                              onNavigate('shop', 'All');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="flex items-center justify-between px-3 py-1.5 text-[11px] font-bold text-[#0059bb] dark:text-blue-400 hover:bg-[#eff4ff] dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                          >
                            <span>Browse All Products</span>
                            <Icon name="arrow_forward" className="text-[13px]" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={link.id}
                  to={`/${link.id}`}
                  onClick={() => handleNavClick(link.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative inline-flex items-center justify-center min-h-[44px] h-[44px] px-3.5 sm:px-4 rounded-[11px] text-[14.5px] font-medium leading-none select-none cursor-pointer',
                    'transition-colors duration-[180ms] ease-out motion-reduce:transition-none',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
                    isActive
                      ? 'bg-[#EEF4FF] dark:bg-blue-950/50 text-[#075CC8] dark:text-blue-400 font-semibold'
                      : 'bg-transparent text-[#27364B] dark:text-slate-300 hover:bg-[#F5F8FC] dark:hover:bg-slate-800/60 hover:text-[#27364B] dark:hover:text-white'
                  )}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute bottom-1 left-3.5 right-3.5 h-[3px] bg-[#075CC8] dark:bg-blue-400 rounded-full pointer-events-none"
                      aria-hidden="true"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 500, damping: 38 }
                      }
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs & Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Theme Toggle Button (Desktop Navbar) */}
            <div className="hidden lg:block">
              <ThemeToggle variant="button" />
            </div>

            {/* Book a Repair Button */}
            <div className="hidden lg:block">
              <Button
                variant="orange"
                size="default"
                onClick={onOpenBooking}
                className="text-xs md:text-sm font-semibold shadow-md active:scale-95"
              >
                Book a Laptop Repair
              </Button>
            </div>

            {/* User Profile Icon */}
            <div className="relative">
              <button
onClick={() => {
                  setShowProfileModal((prev) => !prev);
                  setMobileMenuOpen(false);
                }}
                title="IT Kingdom Customer Portal"
                aria-label="Customer Portal Menu"
                aria-haspopup="menu"
                aria-expanded={showProfileModal}
                aria-controls="customer-portal-menu"
                className="w-9 h-9 rounded-full bg-[#075CC8] hover:bg-[#0549A5] active:scale-95 flex items-center justify-center text-white shrink-0 shadow-sm transition-all duration-180 cursor-pointer relative focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8] focus-visible:ring-offset-2 p-1.5"
              >
                <BrandLogo variant="dark" iconOnly size="icon" className="size-5" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" aria-hidden="true" />
              </button>

              {/* Origin UI Profile Popover */}
              <Popover
                isOpen={showProfileModal}
                onClose={() => setShowProfileModal(false)}
                align="right"
                id="customer-portal-menu"
                role="menu"
                ariaLabel="IT Kingdom Customer Portal"
                className="w-[min(320px,calc(100vw-1.5rem))] -right-11 sm:right-0 p-3 sm:p-3.5 bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-2xl"
              >
                {/* Portal Header */}
                <div className="flex items-center gap-3 pb-3 border-b border-[#EEF4FF] dark:border-slate-800">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF4FF] dark:bg-blue-950/40 border border-[#DCE8FC] dark:border-blue-900/60 flex items-center justify-center shrink-0 shadow-xs">
                    <BrandLogo
                      variant="auto"
                      iconOnly={true}
                      size="icon"
                      animated={false}
                      alt="IT KINGDOM"
                      className="w-6 h-6 text-[#075CC8]"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <h3 className="font-bold text-[14px] text-slate-900 dark:text-slate-100 tracking-[-0.01em] truncate">
                        IT Kingdom Portal
                      </h3>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Live Hub
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                      <Icon name="location_on" className="text-[13px] text-[#075CC8] dark:text-blue-400 shrink-0" />
                      <span className="truncate">Bengaluru Operations</span>
                    </div>
                  </div>
                </div>

                {/* Portal Menu Actions */}
                <div className="py-2 space-y-1" role="none">
                  {/* Track Any Token / Ticket */}
                  <button
                    role="menuitem"
                    tabIndex={0}
                    onClick={() => {
                      setShowProfileModal(false);
                      onOpenTrackToken();
                    }}
                    className="group w-full text-left p-2 rounded-xl flex items-center gap-3 transition-colors duration-180 hover:bg-[#F4F8FD] dark:hover:bg-slate-800/60 active:bg-[#EAF2FC] dark:active:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8] focus-visible:ring-offset-1 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] dark:bg-blue-950/40 flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#E0ECFD] dark:group-hover:bg-blue-900/40">
                      <Icon3D name="token" size={24} interactive={false} alt="Track Token" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#1C2A3A] dark:text-slate-200 group-hover:text-[#075CC8] dark:group-hover:text-blue-400 transition-colors leading-tight truncate">
                        Track Any Token / Ticket
                      </div>
                      <div className="text-[11.5px] text-[#607187] dark:text-slate-400 leading-snug mt-0.5 truncate">
                        Live repair status &amp; ticket updates
                      </div>
                    </div>
                    <Icon name="chevron_right" className="text-[16px] text-[#9AA8BC] group-hover:text-[#075CC8] dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-auto" />
                  </button>

                  {/* Book Diagnostic Repair */}
                  <button
                    role="menuitem"
                    tabIndex={0}
                    onClick={() => {
                      setShowProfileModal(false);
                      onOpenBooking();
                    }}
                    className="group w-full text-left p-2 rounded-xl flex items-center gap-3 transition-colors duration-180 hover:bg-[#F4F8FD] dark:hover:bg-slate-800/60 active:bg-[#EAF2FC] dark:active:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8] focus-visible:ring-offset-1 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] dark:bg-blue-950/40 flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#E0ECFD] dark:group-hover:bg-blue-900/40">
                      <Icon3D name="tools" size={24} interactive={false} alt="Book Diagnostic" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#1C2A3A] dark:text-slate-200 group-hover:text-[#075CC8] dark:group-hover:text-blue-400 transition-colors leading-tight truncate">
                        Book Diagnostic Repair
                      </div>
                      <div className="text-[11.5px] text-[#607187] dark:text-slate-400 leading-snug mt-0.5 truncate">
                        Schedule doorstep or centre diagnosis
                      </div>
                    </div>
                    <Icon name="chevron_right" className="text-[16px] text-[#9AA8BC] group-hover:text-[#075CC8] dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-auto" />
                  </button>

                  {/* GST Invoices & Service Slips */}
                  <button
                    role="menuitem"
                    tabIndex={0}
                    onClick={() => {
                      setShowProfileModal(false);
                      handleNavClick('corporate-b2b');
                    }}
                    className="group w-full text-left p-2 rounded-xl flex items-center gap-3 transition-colors duration-180 hover:bg-[#F4F8FD] dark:hover:bg-slate-800/60 active:bg-[#EAF2FC] dark:active:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8] focus-visible:ring-offset-1 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] dark:bg-blue-950/40 flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#E0ECFD] dark:group-hover:bg-blue-900/40">
                      <Icon3D name="receipt" size={24} interactive={false} alt="GST Invoices" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#1C2A3A] dark:text-slate-200 group-hover:text-[#075CC8] dark:group-hover:text-blue-400 transition-colors leading-tight truncate">
                        GST Invoices &amp; Service Slips
                      </div>
                      <div className="text-[11.5px] text-[#607187] dark:text-slate-400 leading-snug mt-0.5 truncate">
                        Commercial tax billing &amp; ITC records
                      </div>
                    </div>
                    <Icon name="chevron_right" className="text-[16px] text-[#9AA8BC] group-hover:text-[#075CC8] dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-auto" />
                  </button>

                  {/* Bengaluru Van Dispatch */}
                  <button
                    role="menuitem"
                    tabIndex={0}
                    onClick={() => {
                      setShowProfileModal(false);
                      handleNavClick('service-areas');
                    }}
                    className="group w-full text-left p-2 rounded-xl flex items-center gap-3 transition-colors duration-180 hover:bg-[#F4F8FD] dark:hover:bg-slate-800/60 active:bg-[#EAF2FC] dark:active:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8] focus-visible:ring-offset-1 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] dark:bg-blue-950/40 text-[#075CC8] dark:text-blue-400 flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#E0ECFD] dark:group-hover:bg-blue-900/40 group-hover:text-[#0549A5]">
                      <Icon name="two_wheeler" className="text-[19px]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#1C2A3A] dark:text-slate-200 group-hover:text-[#075CC8] dark:group-hover:text-blue-400 transition-colors leading-tight truncate">
                        Bengaluru Van Dispatch
                      </div>
                      <div className="text-[11.5px] text-[#607187] dark:text-slate-400 leading-snug mt-0.5 truncate">
                        Rapid doorstep coverage &amp; pickup zones
                      </div>
                    </div>
                    <Icon name="chevron_right" className="text-[16px] text-[#9AA8BC] group-hover:text-[#075CC8] dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-auto" />
                  </button>

                  {onOpenPayment && (
                    <button
                      onClick={() => {
                        setShowProfileModal(false);
                        onOpenPayment();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-950/40 text-[#cd4811] dark:text-orange-400 flex items-center gap-2 font-medium cursor-pointer transition-colors"
                    >
                      <Icon3D name="warranty" size={20} interactive={false} alt="Payment" />
                      <span>Pay Now via Razorpay</span>
                    </button>
                  )}
                </div>

                {/* Direct Desk Contact Footer */}
                {settings.phone && (
                  <div className="pt-2.5 mt-1 border-t border-[#EEF4FF] dark:border-slate-800 text-[11.5px] text-[#607187] dark:text-slate-400 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Icon3D name="phone" size={18} interactive={false} alt="Direct Desk" />
                      <span>Direct Desk:</span>
                    </span>
                    <a
                      href={`tel:${settings.phone}`}
                      onClick={() => trackPhoneContactClick(settings.phone, 'navbar_profile_menu')}
                      className="text-[#075CC8] dark:text-blue-400 font-bold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8] rounded px-1 transition-colors"
                    >
                      {settings.phone}
                    </a>
                  </div>
                )}
              </Popover>
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setShowProfileModal(false);
              }}
              className="lg:hidden p-2 rounded-lg text-slate-800 dark:text-slate-200 hover:bg-[#eff4ff] dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              <Icon name={mobileMenuOpen ? 'close' : 'menu'} className="text-[24px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden lg:hidden bg-white dark:bg-[#0b111e] border-b border-[#e5eeff] dark:border-slate-800 px-4 py-4 shadow-xl"
          >
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.04, delayChildren: 0.05 },
                },
              }}
              className="flex flex-col gap-2"
            >
              {/* Mobile Theme Switcher Strip */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Theme</span>
                <ThemeToggle variant="segmented" />
              </div>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTrackToken();
                }}
                className="w-full flex items-center gap-2 bg-[#eff4ff] dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-300 px-3 py-2 rounded-lg text-xs font-bold"
              >
                <Icon name="manage_search" className="text-[18px]" />
                <span>Track Repair Token Status</span>
              </button>

              <Link
                to="/"
                onClick={() => handleNavClick('home')}
                className={cn(
                  'text-left min-h-[44px] h-[44px] px-3.5 rounded-[11px] text-[14.5px] font-medium flex items-center transition-colors duration-[180ms]',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8]',
                  location.pathname === '/' || currentScreen === 'home'
                    ? 'bg-[#EEF4FF] dark:bg-blue-950/50 text-[#075CC8] dark:text-blue-400 font-semibold'
                    : 'bg-transparent text-[#27364B] dark:text-slate-200 hover:bg-[#F5F8FC] dark:hover:bg-slate-800/60'
                )}
              >
                Home
              </Link>
              {navLinks.map((link) => {
                const isActive = isLinkActive(link.id);

                if (link.id === 'shop') {
                  return (
                    <div key="shop" className="space-y-1">
                      <Link
                        to="/shop"
                        onClick={() => handleNavClick('shop')}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'text-left min-h-[44px] h-[44px] px-3.5 rounded-[11px] text-[14.5px] font-medium flex items-center justify-between transition-colors duration-[180ms]',
                          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8]',
                          isActive
                            ? 'bg-[#EEF4FF] dark:bg-blue-950/50 text-[#075CC8] dark:text-blue-400 font-semibold'
                            : 'bg-transparent text-[#27364B] dark:text-slate-200 hover:bg-[#F5F8FC] dark:hover:bg-slate-800/60'
                        )}
                      >
                        <span>Shop</span>
                        {isActive && (
                          <span className="w-2 h-2 rounded-full bg-[#075CC8] dark:bg-blue-400" aria-hidden="true" />
                        )}
                      </Link>
                      {/* Mobile Shop Category Sublinks */}
                      <div className="pl-3 pr-2 py-1 space-y-1 bg-[#f4f7fc] dark:bg-slate-900/60 rounded-xl border border-[#e5eeff] dark:border-slate-800">
                        {APPROVED_SHOP_CATEGORIES.map((cat, idx) => {
                          if (cat === 'Assembled Desktop') {
                            return (
                              <Link
                                key={cat}
                                to="/assembled-desktop-quote"
                                onClick={() => {
                                  setMobileMenuOpen(false);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-[#0059bb] dark:hover:text-blue-400 hover:bg-[#eff4ff] dark:hover:bg-slate-800/70 rounded-xl transition-colors cursor-pointer group/navquote"
                                role="menuitem"
                                title="Build Your Custom Desktop PC & Get Instant Quotation"
                              >
                                <span className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-md bg-[#fff7ed] dark:bg-orange-950/60 text-[#cd4811] dark:text-orange-400 flex items-center justify-center text-[10px] font-mono font-bold">
                                    {idx + 1}
                                  </span>
                                  <span className="font-bold text-slate-900 dark:text-slate-100 group-hover/navquote:text-[#0059bb] dark:group-hover/navquote:text-blue-400">Assembled Desktop</span>
                                </span>
                                <span className="text-[9px] font-bold text-[#cd4811] dark:text-orange-400 bg-orange-50 dark:bg-orange-950/50 px-1.5 py-0.5 rounded border border-orange-200 dark:border-orange-900/60">
                                  Quote
                                </span>
                              </Link>
                            );
                          }
                          if (cat === 'Refurbished') {
                            return (
                              <a
                                key={cat}
                                href="https://www.refurblaptops.in/"
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center justify-between py-2 px-2.5 text-xs text-[#414754] dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                              >
                                <span className="flex items-center gap-2">
                                  <span className="text-[10px] font-mono font-bold text-[#717786] dark:text-slate-400">{idx + 1}.</span>
                                  <span className="font-semibold">{cat}</span>
                                  <span className="text-[9px] font-bold text-[#0059bb] dark:text-blue-400 bg-[#eff4ff] dark:bg-blue-950/50 px-1.5 py-0.5 rounded">Store</span>
                                </span>
                                <Icon name="open_in_new" className="text-[14px] text-slate-400" />
                              </a>
                            );
                          }
                          return (
                            <Link
                              key={cat}
                              to={`/shop?category=${encodeURIComponent(cat)}`}
                              onClick={() => {
                                setMobileMenuOpen(false);
                                onNavigate('shop', cat);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="flex items-center justify-between py-2 px-2.5 text-xs text-[#414754] dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-2">
                                <span className="text-[10px] font-mono font-bold text-[#717786] dark:text-slate-400">{idx + 1}.</span>
                                <span className="font-semibold">{cat}</span>
                              </span>
                              <Icon name="chevron_right" className="text-[16px] text-slate-400" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.id}
                    to={`/${link.id}`}
                    onClick={() => handleNavClick(link.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'text-left min-h-[44px] h-[44px] px-3.5 rounded-[11px] text-[14.5px] font-medium flex items-center justify-between transition-colors duration-[180ms]',
                      'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8]',
                      isActive
                        ? 'bg-[#EEF4FF] dark:bg-blue-950/50 text-[#075CC8] dark:text-blue-400 font-semibold'
                        : 'bg-transparent text-[#27364B] dark:text-slate-200 hover:bg-[#F5F8FC] dark:hover:bg-slate-800/60'
                    )}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-[#075CC8] dark:bg-blue-400" aria-hidden="true" />
                    )}
                  </Link>
                );
              })}

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
                <PWAInstallButton />

                {(settings.phone || settings.whatsapp) && (
                  <div className={`grid ${settings.phone && settings.whatsapp ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}>
                    {settings.phone && (
                      <a
                        href={`tel:${settings.phone}`}
                        className="flex items-center justify-center gap-1.5 bg-[#eff4ff] dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-300 py-2 rounded-lg font-bold text-xs"
                      >
                        <Icon name="call" className="text-[16px]" />
                        <span>Call Hub</span>
                      </a>
                    )}
                    {settings.whatsapp && (
                      <a
                        href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=Hi%20IT%20Kingdom,%20I%20need%20repair%20diagnosis`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 bg-[#25D366] text-white py-2 rounded-lg font-bold text-xs"
                      >
                        <Icon name="chat" className="text-[16px]" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                )}

                <a
                  href={getGoogleMapsUrl(settings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 bg-[#eff4ff] dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-300 hover:bg-[#dce9ff] dark:hover:bg-blue-900/40 py-2 rounded-lg font-semibold text-xs border border-[#dce9ff] dark:border-blue-900/60 transition-colors"
                  title="Open IT Kingdom Location on Google Maps"
                >
                  <Icon name="location_on" className="text-[16px] text-[#0059bb] dark:text-blue-400" />
                  <span>View Location on Google Maps</span>
                </a>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenBooking();
                  }}
                  className="w-full mt-1 bg-[#cd4811] hover:bg-[#a73400] text-white py-2.5 rounded-lg font-semibold text-xs shadow-sm cursor-pointer"
                >
                  Book a Repair / Diagnostic Visit
                </button>

                {onOpenPayment && (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenPayment();
                    }}
                    className="w-full flex items-center justify-center gap-1.5 bg-[#213145] dark:bg-slate-800 hover:bg-[#1F3045] dark:hover:bg-slate-700 text-white py-2.5 rounded-lg font-semibold text-xs shadow-sm cursor-pointer"
                  >
                    <Icon name="payments" className="text-[16px]" />
                    <span>Pay Now · Secure Razorpay</span>
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
