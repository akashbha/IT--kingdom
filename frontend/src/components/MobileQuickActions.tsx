import React, { useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useSettings } from '../context/SettingsContext';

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

  const cleanWhatsApp = settings.whatsapp || '919620969619';
  const displayPhone = settings.phone || '095352 44594';

  return (
    <>
      {/* Offline Mode Banner */}
      {!isOnline && (
        <div className="fixed top-20 left-4 right-4 z-50 flex items-center justify-between gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-xl animate-bounce">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
            <span>Offline Mode Active — Viewing cached data</span>
          </div>
          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded font-mono">PWA Offline</span>
        </div>
      )}

      {/* Floating Action Button (FAB) for fast WhatsApp & Direct Calls */}
      <div className="fixed bottom-20 md:bottom-6 right-4 z-40 flex flex-col items-end gap-2.5">
        {isOpen && (
          <div className="flex flex-col items-end gap-2 animate-fade-in">
            {/* WhatsApp */}
            <a
              href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                'Hi IT Kingdom, I need express laptop/mobile repair or hardware quote'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-3.5 py-2 rounded-full shadow-lg text-xs font-bold transition-transform hover:scale-105"
            >
              <span>WhatsApp Chat</span>
              <span className="material-symbols-outlined text-[18px]">chat</span>
            </a>

            {/* Direct Phone Call */}
            <a
              href={`tel:${displayPhone.replace(/\s+/g, '')}`}
              className="flex items-center gap-2 bg-[#0059bb] hover:bg-[#004493] text-white px-3.5 py-2 rounded-full shadow-lg text-xs font-bold transition-transform hover:scale-105"
            >
              <span>Call {displayPhone}</span>
              <span className="material-symbols-outlined text-[18px]">call</span>
            </a>

            {/* Book Repair Shortcut */}
            <button
              onClick={() => {
                setIsOpen(false);
                onOpenBooking();
              }}
              className="flex items-center gap-2 bg-[#cd4811] hover:bg-[#a73400] text-white px-3.5 py-2 rounded-full shadow-lg text-xs font-bold transition-transform hover:scale-105 cursor-pointer"
            >
              <span>Book Diagnostic</span>
              <span className="material-symbols-outlined text-[18px]">build</span>
            </button>
          </div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-12 h-12 rounded-full shadow-2xl flex items-center justify-center text-white transition-all transform cursor-pointer ${
            isOpen ? 'bg-[#0b1c30] rotate-45' : 'bg-[#25D366] hover:scale-105'
          }`}
          title="Quick Contact & Support"
        >
          <span className="material-symbols-outlined text-[26px]">
            {isOpen ? 'close' : 'forum'}
          </span>
        </button>
      </div>
    </>
  );
};
