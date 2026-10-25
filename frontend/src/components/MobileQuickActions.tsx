import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useSettings } from '../context/SettingsContext';
import { SPRING_PRESETS } from '../lib/motion';
import { Icon } from './ui/Icon';

interface MobileQuickActionsProps {
  onOpenBooking: () => void;
  onOpenTrackToken: () => void;
}

export const MobileQuickActions: React.FC<MobileQuickActionsProps> = ({
  onOpenBooking,
}) => {
  const isOnline = useOnlineStatus();
  const { settings } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const cleanWhatsApp = (settings.whatsappNumber || settings.whatsapp || '').replace(/\D/g, '');
  const displayPhone = settings.phone || '';

  return (
    <>
      {/* Offline Mode Banner */}
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-4 right-4 z-50 flex items-center justify-between gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-xl"
          >
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
              <span>Offline Mode Active — Viewing cached data</span>
            </div>
            <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded font-mono">PWA Offline</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button (FAB) for fast WhatsApp & Direct Calls */}
      <div className="fixed bottom-20 lg:bottom-6 right-4 z-40 flex flex-col items-end gap-2.5">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={{
                hidden: { opacity: 0, y: 10 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { staggerChildren: 0.05, delayChildren: 0.02 },
                },
                exit: {
                  opacity: 0,
                  y: 10,
                  transition: { duration: 0.15 },
                },
              }}
              className="flex flex-col items-end gap-2"
            >
              {/* WhatsApp */}
              {cleanWhatsApp && (
                <motion.a
                  variants={{
                    hidden: { opacity: 0, scale: 0.8, x: 10 },
                    visible: { opacity: 1, scale: 1, x: 0 },
                    exit: { opacity: 0, scale: 0.8, x: 10 },
                  }}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                  href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                    'Hi IT Kingdom, I need express laptop/mobile repair or hardware quote'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-[#C49A4A] hover:bg-[#b0883d] text-[#11181E] px-3.5 py-2 rounded-full shadow-lg text-xs font-bold transition-colors"
                >
                  <span>WhatsApp</span>
                  <Icon name="chat" className="text-[18px]" />
                </motion.a>
              )}

              {/* Direct Phone Call */}
              {displayPhone && (
                <motion.a
                  variants={{
                    hidden: { opacity: 0, scale: 0.8, x: 10 },
                    visible: { opacity: 1, scale: 1, x: 0 },
                    exit: { opacity: 0, scale: 0.8, x: 10 },
                  }}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                  href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 bg-[#1A2B3C] hover:bg-[#243a50] text-white px-3.5 py-2 rounded-full shadow-lg text-xs font-bold transition-colors"
                >
                  <span>Call Now</span>
                  <Icon name="call" className="text-[18px]" />
                </motion.a>
              )}

              {/* Book Repair Shortcut */}
              <motion.button
                variants={{
                  hidden: { opacity: 0, scale: 0.8, x: 10 },
                  visible: { opacity: 1, scale: 1, x: 0 },
                  exit: { opacity: 0, scale: 0.8, x: 10 },
                }}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                onClick={() => {
                  setIsOpen(false);
                  onOpenBooking();
                }}
                className="flex items-center gap-2 bg-[#1A2B3C] border border-[#C49A4A]/50 hover:bg-[#243a50] text-[#C49A4A] px-3.5 py-2 rounded-full shadow-lg text-xs font-bold transition-colors cursor-pointer"
              >
                <span>Book a Repair</span>
                <Icon name="build" className="text-[18px]" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          animate={shouldReduceMotion ? undefined : { rotate: isOpen ? 45 : 0 }}
          transition={SPRING_PRESETS.snappy}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
          className={`w-12 h-12 rounded-full shadow-2xl flex items-center justify-center text-white transition-colors cursor-pointer ${
            isOpen ? 'bg-[#1A2B3C]' : 'bg-[#1A2B3C] border-2 border-[#C49A4A]'
          }`}
          title="Quick Contact & Support"
        >
          <Icon name={isOpen ? 'close' : 'forum'} className={`text-[24px] ${isOpen ? 'text-white' : 'text-[#C49A4A]'}`} />
        </motion.button>
      </div>
    </>
  );
};

export default MobileQuickActions;
