import React, { useState, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';

const DISMISSED_STORAGE_KEY = 'itk_dismissed_announcement_text';

export const AnnouncementBanner: React.FC = () => {
  const { settings } = useSettings();
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (!settings.announcement) return;
    try {
      const dismissedText = sessionStorage.getItem(DISMISSED_STORAGE_KEY);
      if (dismissedText === settings.announcement) {
        setIsDismissed(true);
      } else {
        setIsDismissed(false);
      }
    } catch {
      // Ignore storage errors
    }
  }, [settings.announcement]);

  if (!settings.announcement || isDismissed) {
    return null;
  }

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      sessionStorage.setItem(DISMISSED_STORAGE_KEY, settings.announcement);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <aside aria-label="Announcement" className="w-full bg-gradient-to-r from-amber-600 via-orange-600 to-amber-600 text-white text-xs font-semibold py-2 px-4 shadow-md flex items-center justify-between gap-3 relative z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center flex-1 pr-2">
        <span className="material-symbols-outlined text-[17px] text-amber-200 shrink-0">campaign</span>
        <span className="leading-snug">{settings.announcement}</span>
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        className="w-6 h-6 rounded-full hover:bg-black/20 flex items-center justify-center text-white/90 hover:text-white transition-colors shrink-0 cursor-pointer"
        title="Dismiss announcement"
        aria-label="Dismiss announcement"
      >
        <span className="material-symbols-outlined text-[16px]">close</span>
      </button>
    </aside>
  );
};
