import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { PWAInstallButton } from './PWAInstallButton';
import { useSettings } from '../context/SettingsContext';
import { Button } from './ui/button';
import { Popover } from './ui/popover';
import { trackPhoneContactClick } from '../lib/analytics';
import { BrandLogo } from './common/BrandLogo';
import { ThemeToggle } from './common/ThemeToggle';
import { Icon } from './ui/Icon';
import { Icon3D } from './icons3d';
import { cn } from '../lib/utils';
import { APPROVED_SHOP_CATEGORIES, PRIMARY_SHOP_CATEGORIES } from '../lib/productUtils';
import { getGoogleMapsUrl } from '../lib/content';
import { ShoppingCart, Wrench, ShoppingBag, Building2, MapPin, Newspaper, Mail, Home } from 'lucide-react';
import { useCart } from '../context/CartContext';
interface NavbarProps {
  currentScreen: string;
  onNavigate: (screen: string, categoryFilter?: string) => void;
  onOpenBooking: () => void;
  onOpenTrackToken: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScreen,
  onNavigate,
  onOpenBooking,
  onOpenTrackToken,
}) => {
  const { settings } = useSettings();
  const { totalCount, openCart } = useCart();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const phone = settings.phone || '9620969619';
  const cleanPhone = phone.replace(/\s+/g, '');
  const whatsappNumber = (settings.whatsapp || settings.whatsappNumber || '919620969619').replace(/[^\d]/g, '');
  const rawServiceAreas = settings.serviceAreas || settings.announcement?.replace(/^Service Area:\s*/i, '') || '';
  const serviceAreasDisplay = rawServiceAreas.trim()
    ? rawServiceAreas.replace(/,\s*/g, ' · ').replace(/^Bengaluru\s*—?\s*/i, '')
    : 'Kengeri · Ullal · RR Nagar · Nagarbhavi · Vijayanagar · Kumbalgodu · Bidadi';

  const isLinkActive = (id: string): boolean => {
    const path = location.pathname;
    if (id === 'services') return path.startsWith('/services');
    if (id === 'shop') return path.startsWith('/shop') || path.startsWith('/accessories');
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
    { id: 'services', label: 'Services', icon: Wrench },
    { id: 'shop', label: 'Shop', icon: ShoppingBag },
    { id: 'corporate-b2b', label: 'Corporate B2B', icon: Building2 },
    { id: 'service-areas', label: 'Service Areas', icon: MapPin },
    { id: 'blog', label: 'Blog', icon: Newspaper },
    { id: 'contact', label: 'Contact', icon: Mail },
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50">
      {/* Unified Single Clean Top Bar — Service Areas, Contact & Tools */}
      <div className="w-full bg-[#0d1b2a] dark:bg-[#070b13] text-[#eaf1ff] px-3 sm:px-4 lg:px-8 border-b border-[#1e2f44] dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto min-h-[40px] h-10 sm:h-11 flex items-center justify-between gap-2.5 sm:gap-4 text-xs">
          {/* Left: Service Areas link */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              to="/service-areas"
              className="flex items-center gap-1.5 shrink-0 text-[#EAF1FF] hover:text-[#ff9871] transition-colors group cursor-pointer"
              title={`Service Areas: Bengaluru — ${serviceAreasDisplay}`}
            >
              <Icon name="location_on" className="text-[15px] text-[#ff9871] group-hover:scale-110 transition-transform shrink-0" />
              <span className="font-bold text-[#ffb499] shrink-0">Service Areas:</span>
              <span className="text-[#cde0f5] group-hover:text-white font-normal truncate max-w-[200px] sm:max-w-xs md:max-w-md lg:max-w-xl xl:max-w-none">
                Bengaluru — {serviceAreasDisplay}
              </span>
            </Link>

            {/* Subtle Divider (Desktop) */}
            <span className="hidden md:inline-block w-1 h-1 rounded-full bg-[#4B6382]" aria-hidden="true" />

            {/* Direct Phone Link (Desktop & Tablet) */}
            <a
              href={`tel:${cleanPhone}`}
              onClick={() => trackPhoneContactClick(phone, 'navbar_top_utility')}
              className="hidden md:flex items-center gap-1.5 shrink-0 text-[#EAF1FF] hover:text-[#ff9871] font-semibold transition-colors group cursor-pointer"
              title={`Call IT Kingdom Support: ${phone}`}
            >
              <Icon name="call" className="text-[14px] text-[#8BA8CC] group-hover:text-[#ff9871]" />
              <span className="font-bold tracking-wide">{phone}</span>
            </a>

            {/* Subtle Divider (Desktop) */}
            <span className="hidden lg:inline-block w-1 h-1 rounded-full bg-[#4B6382]" aria-hidden="true" />

            {/* WhatsApp Link */}
            <a
              href={`https://wa.me/${whatsappNumber}?text=Hello%20IT%20Kingdom%2C%20I%20have%20an%20enquiry%20regarding%20laptop%20repairs%20and%20hardware`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:flex items-center gap-1.5 shrink-0 text-emerald-300 hover:text-emerald-200 font-semibold transition-colors cursor-pointer group"
              title="Chat with IT Kingdom on WhatsApp"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Right Group: Customer-Support Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Quick Call for Mobile (< md) */}
            <a
              href={`tel:${cleanPhone}`}
              onClick={() => trackPhoneContactClick(phone, 'navbar_mobile_call')}
              className="md:hidden flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[#ffb499] text-[11px] font-bold transition-colors"
              title={`Call ${phone}`}
            >
              <Icon name="call" className="text-[12px]" />
              <span>Call</span>
            </a>

            {/* Outlined "Track Token" Button */}
            <button
              onClick={onOpenTrackToken}
              className="h-7 sm:h-7.5 px-2 sm:px-3 rounded-lg border border-[#4B6382] hover:border-[#7392B7] hover:bg-[#283C53] dark:hover:bg-slate-800 text-[#EAF1FF] hover:text-white text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8]"
              title="Track your repair status using Token ID"
            >
              <Icon name="manage_search" className="text-[15px] sm:text-[16px] text-[#A6C3E8]" />
              <span className="whitespace-nowrap">Track Token</span>
            </button>

            {/* Green "Install App" Button (Desktop / Tablet) */}
            <div className="hidden sm:block">
              <PWAInstallButton variant="utilityBar" />
            </div>

            {/* Theme Toggle */}
            <div className="pl-0.5 sm:pl-1">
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
        <div className="max-w-7xl mx-auto h-16 sm:h-20 flex items-center justify-between gap-2.5 sm:gap-4">
          {/* Brand Logo & Wordmark */}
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
                        'relative inline-flex items-center justify-center gap-1.5 min-h-[42px] h-[42px] px-2.5 xl:px-3.5 rounded-[11px] text-[13.5px] xl:text-[14px] font-medium leading-none select-none cursor-pointer group/navitem',
                        'transition-colors duration-[180ms] ease-out motion-reduce:transition-none',
                        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
                        isActive
                          ? 'bg-[#1A2B3C]/10 dark:bg-[#C49A4A]/15 text-[#1A2B3C] dark:text-[#C49A4A] font-semibold'
                          : 'bg-transparent text-[#3D4F5F] dark:text-slate-300 hover:bg-[#F7F5F2] dark:hover:bg-slate-800/60 hover:text-[#1A2B3C] dark:hover:text-white'
                      )}
                    >
                      <ShoppingBag className={cn('size-4 shrink-0 transition-transform duration-200 group-hover/navitem:scale-110', isActive ? 'text-[#C49A4A]' : 'text-[#0059bb] dark:text-blue-400 group-hover/navitem:text-[#004088] dark:group-hover/navitem:text-blue-300')} />
                      <span>Shop</span>
                      {isActive && (
                        <motion.span
                          layoutId="activeNavIndicator"
                          className="absolute bottom-1 left-2.5 right-2.5 xl:left-3.5 xl:right-3.5 h-[3px] bg-[#C49A4A] rounded-full pointer-events-none"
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
                          if (cat === 'IT Accessories') {
                            return (
                              <Link
                                key={cat}
                                to="/shop/it-accessories"
                                onClick={() => {
                                  setMobileMenuOpen(false);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-[#0059bb] dark:hover:text-blue-400 hover:bg-[#eff4ff] dark:hover:bg-slate-800/70 rounded-xl transition-colors cursor-pointer group/navacc"
                                role="menuitem"
                                title="Browse Computer Accessories & Hardware Spares"
                              >
                                <span className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-md bg-[#eff4ff] dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center text-[10px] font-mono font-bold">
                                    {idx + 1}
                                  </span>
                                  <span className="font-bold text-slate-900 dark:text-slate-100 group-hover/navacc:text-[#0059bb] dark:group-hover/navacc:text-blue-400">{cat}</span>
                                </span>
                                <span className="text-[9px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-900/60">
                                  Store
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

              const IconComponent = link.icon;
              return (
                <Link
                  key={link.id}
                  to={`/${link.id}`}
                  onClick={() => handleNavClick(link.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative inline-flex items-center justify-center gap-1.5 min-h-[42px] h-[42px] px-2.5 xl:px-3.5 rounded-[11px] text-[13.5px] xl:text-[14px] font-medium leading-none select-none cursor-pointer group/navitem',
                    'transition-colors duration-[180ms] ease-out motion-reduce:transition-none',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A4A] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
                    isActive
                      ? 'bg-[#1A2B3C]/10 dark:bg-[#C49A4A]/15 text-[#1A2B3C] dark:text-[#C49A4A] font-semibold'
                      : 'bg-transparent text-[#3D4F5F] dark:text-slate-300 hover:bg-[#F7F5F2] dark:hover:bg-slate-800/60 hover:text-[#1A2B3C] dark:hover:text-white'
                  )}
                >
                  <IconComponent className={cn('size-4 shrink-0 transition-transform duration-200 group-hover/navitem:scale-110', isActive ? 'text-[#C49A4A]' : 'text-[#0059bb] dark:text-blue-400 group-hover/navitem:text-[#004088] dark:group-hover/navitem:text-blue-300')} />
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute bottom-1 left-2.5 right-2.5 xl:left-3.5 xl:right-3.5 h-[3px] bg-[#C49A4A] rounded-full pointer-events-none"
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
            {/* Shopping Cart Button */}
            <button
              type="button"
              onClick={openCart}
              title="View Shopping Cart"
              aria-label={`Shopping cart with ${totalCount} items`}
              className="relative size-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors cursor-pointer active:scale-95"
            >
              <ShoppingCart className="size-4.5" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0059bb] text-white text-[10px] font-bold font-mono flex items-center justify-center shadow-xs">
                  {totalCount}
                </span>
              )}
            </button>

            {/* Theme Toggle Button (Desktop Navbar) */}
            <div className="hidden lg:block">
              <ThemeToggle variant="button" />
            </div>

            {/* Book a Repair Button */}
            <div className="hidden lg:block">
              <button
                onClick={onOpenBooking}
                className="px-4 py-2 rounded-xl text-xs md:text-sm font-bold bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Book a Repair
              </button>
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
            className="max-h-[calc(100vh-4.5rem)] overflow-y-auto overscroll-contain lg:hidden bg-white dark:bg-[#0b111e] border-b border-[#e5eeff] dark:border-slate-800 px-4 py-4 shadow-xl"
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
                  'text-left min-h-[44px] h-[44px] px-3.5 rounded-[11px] text-[14.5px] font-medium flex items-center justify-between transition-colors duration-[180ms]',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075CC8]',
                  location.pathname === '/' || currentScreen === 'home'
                    ? 'bg-[#EEF4FF] dark:bg-blue-950/50 text-[#075CC8] dark:text-blue-400 font-semibold'
                    : 'bg-transparent text-[#27364B] dark:text-slate-200 hover:bg-[#F5F8FC] dark:hover:bg-slate-800/60'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'size-8 rounded-lg flex items-center justify-center transition-colors shrink-0',
                    location.pathname === '/' || currentScreen === 'home'
                      ? 'bg-[#075CC8] text-white dark:bg-blue-500'
                      : 'bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-400'
                  )}>
                    <Home className="size-4" />
                  </div>
                  <span>Home</span>
                </div>
                {(location.pathname === '/' || currentScreen === 'home') && (
                  <span className="w-2 h-2 rounded-full bg-[#075CC8] dark:bg-blue-400" aria-hidden="true" />
                )}
              </Link>
              {navLinks.map((link) => {
                const isActive = isLinkActive(link.id);
                const IconComponent = link.icon;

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
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            'size-8 rounded-lg flex items-center justify-center transition-colors shrink-0',
                            isActive
                              ? 'bg-[#075CC8] text-white dark:bg-blue-500'
                              : 'bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-400'
                          )}>
                            <ShoppingBag className="size-4" />
                          </div>
                          <span>Shop</span>
                        </div>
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
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'size-8 rounded-lg flex items-center justify-center transition-colors shrink-0',
                        isActive
                          ? 'bg-[#075CC8] text-white dark:bg-blue-500'
                          : 'bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-400'
                      )}>
                        <IconComponent className="size-4" />
                      </div>
                      <span>{link.label}</span>
                    </div>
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
                  className="w-full mt-1 bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] py-2.5 rounded-lg font-bold text-xs shadow-sm cursor-pointer transition-colors"
                >
                  Book a Repair / Diagnostic Visit
                </button>


              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
