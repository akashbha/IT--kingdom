import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SPRING_PRESETS } from '../lib/motion';
import { Icon } from './ui/Icon';

interface MobileBottomNavProps {
  currentScreen: string;
  onNavigate: (screen: string) => void;
  onOpenTrackToken: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentScreen,
  onNavigate,
  onOpenTrackToken,
}) => {
  const shouldReduceMotion = useReducedMotion();

  interface MobileNavItem {
    id: string;
    label: string;
    icon: string;
    onClick: () => void;
    badge?: number;
  }

  const navItems: MobileNavItem[] = [
    { id: 'home', label: 'Home', icon: 'home', onClick: () => onNavigate('home') },
    { id: 'services', label: 'Services', icon: 'build', onClick: () => onNavigate('services') },
    { id: 'shop', label: 'Shop', icon: 'storefront', onClick: () => onNavigate('shop') },
    { id: 'track', label: 'Track', icon: 'manage_search', onClick: onOpenTrackToken },
    { id: 'contact', label: 'Contact', icon: 'support_agent', onClick: () => onNavigate('contact') },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0b111e]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_16px_rgba(0,0,0,0.4)] pb-[env(safe-area-inset-bottom,6px)]">
      <div className="grid grid-cols-5 h-16 items-center px-1">
        {navItems.map((item) => {
          const isActive = currentScreen === item.id;
          return (
            <motion.button
              key={item.id}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
              onClick={item.onClick}
              className={`flex flex-col items-center justify-center h-full transition-colors cursor-pointer relative ${
                isActive ? 'text-[#0059bb] dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <div className="relative">
                <Icon name={item.icon} className={`text-[22px] ${isActive ? 'font-black' : ''}`} />

                {/* Active indicator dot */}
                {isActive && (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : 'mobileBottomNavIndicator'}
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#0059bb] dark:bg-blue-400 rounded-full"
                    transition={SPRING_PRESETS.snappy}
                  />
                )}

                {/* Badge if present */}
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-2 bg-[#cd4811] text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center shadow-xs"
                  >
                    {item.badge}
                  </motion.span>
                )}
              </div>
              <span className={`text-[10px] mt-0.5 ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default MobileBottomNav;
