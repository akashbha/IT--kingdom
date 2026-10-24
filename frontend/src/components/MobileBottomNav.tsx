import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Wrench, ShoppingBag, Building2, MapPin, Newspaper, Mail } from 'lucide-react';
import { SPRING_PRESETS } from '../lib/motion';

interface MobileBottomNavProps {
  currentScreen: string;
  onNavigate: (screen: string) => void;
  onOpenTrackToken?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentScreen,
  onNavigate,
}) => {
  const shouldReduceMotion = useReducedMotion();

  interface MobileNavItem {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }

  const navItems: MobileNavItem[] = [
    { id: 'services', label: 'Services', icon: Wrench, onClick: () => onNavigate('services') },
    { id: 'shop', label: 'Shop', icon: ShoppingBag, onClick: () => onNavigate('shop') },
    { id: 'corporate-b2b', label: 'B2B', icon: Building2, onClick: () => onNavigate('corporate-b2b') },
    { id: 'service-areas', label: 'Areas', icon: MapPin, onClick: () => onNavigate('service-areas') },
    { id: 'blog', label: 'Blog', icon: Newspaper, onClick: () => onNavigate('blog') },
    { id: 'contact', label: 'Contact', icon: Mail, onClick: () => onNavigate('contact') },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0b111e]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_16px_rgba(0,0,0,0.4)] pb-[env(safe-area-inset-bottom,6px)]"
    >
      <div className="grid grid-cols-6 h-16 items-center px-1">
        {navItems.map((item) => {
          const isActive =
            currentScreen === item.id ||
            (item.id === 'services' && currentScreen.startsWith('services')) ||
            (item.id === 'shop' && (currentScreen.startsWith('shop') || currentScreen.startsWith('accessories'))) ||
            (item.id === 'corporate-b2b' && currentScreen.startsWith('corporate')) ||
            (item.id === 'service-areas' && currentScreen.startsWith('service-areas')) ||
            (item.id === 'blog' && currentScreen.startsWith('blog')) ||
            (item.id === 'contact' && currentScreen.startsWith('contact'));

          const IconComponent = item.icon;
          return (
            <motion.button
              key={item.id}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
              onClick={item.onClick}
              aria-label={item.label}
              className={`flex flex-col items-center justify-center h-full min-h-[48px] py-1 transition-colors cursor-pointer relative ${
                isActive
                  ? 'text-[#0059bb] dark:text-blue-400 font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-blue-300'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <IconComponent
                  className={`size-[22px] transition-transform ${
                    isActive
                      ? 'text-[#0059bb] dark:text-blue-400 scale-110 stroke-[2.2]'
                      : 'text-[#0059bb] dark:text-blue-400 stroke-[1.8]'
                  }`}
                />

                {/* Active indicator dot */}
                {isActive && (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : 'mobileBottomNavIndicator'}
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#0059bb] dark:bg-blue-400 rounded-full"
                    transition={SPRING_PRESETS.snappy}
                  />
                )}
              </div>
              <span
                className={`text-[10px] mt-1 tracking-tight leading-none ${
                  isActive
                    ? 'font-bold text-[#0059bb] dark:text-blue-400'
                    : 'font-medium text-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
