import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { PWAInstallButton } from './PWAInstallButton';
import { useSettings } from '../context/SettingsContext';
import { AnnouncementBanner } from './AnnouncementBanner';
import { Button } from './ui/button';
import { Popover } from './ui/popover';
import { trackPhoneContactClick } from '../lib/analytics';


interface NavbarProps {
  currentScreen: string;
  onNavigate: (screen: string) => void;
  onOpenBooking: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenTrackToken: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScreen,
  onNavigate,
  onOpenBooking,
  cartCount,
  onOpenCart,
  onOpenTrackToken,
}) => {
  const { settings } = useSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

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

      {/* Top Bar matching design */}
      <div className="w-full bg-[#213145] text-[#eaf1ff] px-4 lg:px-8 border-b border-[#314865]/40">
        <div className="max-w-7xl mx-auto h-10 flex items-center justify-between text-xs font-normal">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#ffdbd0]">location_on</span>
              <span className="truncate max-w-[200px] sm:max-w-none">
                {settings.address || 'Bengaluru (Chandra Layout, Indiranagar, Koramangala)'}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#d8e2ff]">schedule</span>
              <span>{settings.hours || 'Same-Day On-Site Support • 10:00 AM - 9:30 PM'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {/* PWA App Install Button */}
            <PWAInstallButton compact={true} />

            {/* Direct Token Track Shortcut */}
            <button
              onClick={onOpenTrackToken}
              className="flex items-center gap-1 text-[#ffdbd0] hover:text-white transition-colors text-xs font-semibold cursor-pointer"
              title="Track your repair status using Token ID"
            >
              <span className="material-symbols-outlined text-[15px]">manage_search</span>
              <span className="hidden sm:inline">Track Token</span>
            </button>

            <a
              className="hidden lg:flex items-center gap-1 text-[#ffdbd0] font-semibold hover:underline"
              href={`tel:${settings.phone || '09535244594'}`}
              onClick={() => trackPhoneContactClick(settings.phone || '095352 44594', 'navbar_top_bar')}
            >
              <span className="material-symbols-outlined text-[16px]">call</span>
              <span>{settings.phone || '095352 44594'}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar matching design with scroll elevation */}
      <div
        className={`w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.08)] border-b border-[#d8e2ff]'
            : 'bg-white/95 backdrop-blur-md shadow-[0_1px_8px_rgba(0,0,0,0.06)] border-b border-[#e5eeff]'
        } px-4 lg:px-8`}
      >
        <div className="max-w-7xl mx-auto h-20 flex items-center justify-between gap-4">
          {/* Brand Logo & Wordmark */}
          <div className="flex items-center gap-4">
            <Link
              to="/"
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-2 text-left group cursor-pointer focus:outline-none"
            >
              <img
                alt="IT Kingdom Brand Logo"
                className="h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
                src="https://lh3.googleusercontent.com/aida/AEtjO1UjpGAsViyrTqU88847oIQDNB5WheqokPfGgspJ6fib-L2ErT2Ee9xg3SQCo7SmrRFhWQCHUzAkqnB-IHmZo1wbJ5fI9d2bptlQq43GX8xDRQtWHZBf0FitXp91ovEE8Kgu-Pya57MeIztKFg5EFvLRZQfrVARrzAQQ1kN-s8kRZIgmp7QqHN9raKFBM9d8AvHVGtHNT5SL_HYC7rZQ7Cj8XUu9jYfdws54MtRipA0_8aUYlavZCzj-U2BG"
              />
              <div className="flex flex-col">
                <span className="font-headline font-semibold text-[20px] tracking-tight text-[#0b1c30] uppercase leading-none">
                  IT Kingdom
                </span>
                <span className="text-[10px] font-bold text-[#414754] tracking-wider uppercase mt-0.5">
                  Hardware &amp; Service Hub
                </span>
              </div>
            </Link>
          </div>

          {/* Nav Links Desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = currentScreen === link.id;
              return (
                <Link
                  key={link.id}
                  to={`/${link.id}`}
                  onClick={() => handleNavClick(link.id)}
                  className={`relative text-sm px-3.5 py-2 rounded-lg transition-colors font-medium cursor-pointer ${
                    isActive
                      ? 'text-[#0059bb] font-bold bg-[#eff4ff]'
                      : 'text-[#414754] hover:text-[#0b1c30] hover:bg-[#eff4ff]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-1 left-3 right-3 h-0.5 bg-[#0059bb] rounded-full"
                      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs & Profile */}
          <div className="flex items-center gap-3">
            {/* Cart / Hardware Quote trigger */}
            <button
              onClick={onOpenCart}
              title="View Hardware Quote Cart"
              className="relative p-2 rounded-lg text-[#414754] hover:text-[#0059bb] hover:bg-[#eff4ff] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', damping: 15, stiffness: 400 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-[#cd4811] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Book a Repair Button */}
            <Button
              variant="orange"
              size="default"
              onClick={onOpenBooking}
              className="hidden sm:inline-flex text-xs md:text-sm font-semibold shadow-md active:scale-95"
            >
              Book a Repair / Free Diagnosis
            </Button>

            {/* User Profile Icon */}
            <div className="relative">
              <button
                onClick={() => setShowProfileModal(!showProfileModal)}
                title="Customer &amp; Owner Portal Menu"
                className="w-9 h-9 rounded-full bg-[#0059bb] hover:bg-[#004493] flex items-center justify-center text-white shrink-0 shadow-sm transition-colors cursor-pointer relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] focus-visible:ring-offset-2"
              >
                <span className="material-symbols-outlined text-[18px]">person</span>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></span>
              </button>

              {/* Origin UI Profile Popover */}
              <Popover
                isOpen={showProfileModal}
                onClose={() => setShowProfileModal(false)}
                align="right"
                className="w-72 p-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#e5eeff]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-[#d8e2ff] text-[#001a41] flex items-center justify-center font-bold text-sm">
                      ITK
                    </div>
                    <div>
                      <div className="font-bold text-sm text-[#0b1c30]">IT Kingdom Portal</div>
                      <div className="text-[11px] text-[#414754]">Bengaluru Operations</div>
                    </div>
                  </div>
                </div>

                <div className="py-2.5 space-y-1 text-xs text-[#414754]">
                  <button
                    onClick={() => {
                      setShowProfileModal(false);
                      onOpenTrackToken();
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#eff4ff] hover:text-[#0059bb] flex items-center gap-2 font-medium cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">manage_search</span>
                    <span>Track Any Token / Ticket</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileModal(false);
                      onOpenBooking();
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#eff4ff] hover:text-[#0059bb] flex items-center gap-2 font-medium cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">build</span>
                    <span>Book Diagnostic Repair</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileModal(false);
                      handleNavClick('corporate-b2b');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#eff4ff] hover:text-[#0059bb] flex items-center gap-2 font-medium cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                    <span>GST Invoices &amp; AMC Slips</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileModal(false);
                      handleNavClick('service-areas');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#eff4ff] hover:text-[#0059bb] flex items-center gap-2 font-medium cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">two_wheeler</span>
                    <span>Bengaluru Van Dispatch</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-[#e5eeff] text-[11px] text-[#717786] flex justify-between items-center">
                  <span>Direct Desk:</span>
                  <a href="tel:09535244594" className="text-[#0059bb] font-bold hover:underline">
                    095352 44594
                  </a>
                </div>
              </Popover>
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-[#0b1c30] hover:bg-[#eff4ff]"
              aria-label="Toggle Navigation Menu"
            >
              <span className="material-symbols-outlined text-[24px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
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
            className="overflow-hidden lg:hidden bg-white border-b border-[#e5eeff] px-4 py-4 shadow-xl"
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
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTrackToken();
                }}
                className="w-full flex items-center gap-2 bg-[#eff4ff] text-[#0059bb] px-3 py-2 rounded-lg text-xs font-bold"
              >
                <span className="material-symbols-outlined text-[18px]">manage_search</span>
                <span>Track Repair Token Status</span>
              </button>

              <Link
                to="/"
                onClick={() => handleNavClick('home')}
                className={`text-left px-3 py-2 rounded-lg text-xs font-medium ${
                  currentScreen === 'home' ? 'bg-[#eff4ff] text-[#0059bb] font-bold' : 'text-[#414754]'
                }`}
              >
                Home
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.id}
                  to={`/${link.id}`}
                  onClick={() => handleNavClick(link.id)}
                  className={`text-left px-3 py-2 rounded-lg text-xs font-medium ${
                    currentScreen === link.id ? 'bg-[#eff4ff] text-[#0059bb] font-bold' : 'text-[#414754]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                <PWAInstallButton />

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="tel:09535244594"
                    className="flex items-center justify-center gap-1.5 bg-[#eff4ff] text-[#0059bb] py-2 rounded-lg font-bold text-xs"
                  >
                    <span className="material-symbols-outlined text-[16px]">call</span>
                    <span>Call Hub</span>
                  </a>
                  <a
                    href="https://wa.me/919535244594?text=Hi%20IT%20Kingdom,%20I%20need%20repair%20diagnosis"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 bg-[#25D366] text-white py-2 rounded-lg font-bold text-xs"
                  >
                    <span className="material-symbols-outlined text-[16px]">chat</span>
                    <span>WhatsApp</span>
                  </a>
                </div>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenBooking();
                  }}
                  className="w-full mt-1 bg-[#cd4811] hover:bg-[#a73400] text-white py-2.5 rounded-lg font-semibold text-xs shadow-sm cursor-pointer"
                >
                  Book a Repair / Free Diagnosis
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
