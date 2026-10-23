import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { SiteSettings } from '../lib/content';
import { EMPTY_SETTINGS } from '../lib/content';

interface SettingsContextType {
  settings: SiteSettings;
  revision: number;
  updatedAt: string | null;
  refreshSettings: () => Promise<void>;
  updateSettingsOptimistic: (patch: Partial<SiteSettings>) => void;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: EMPTY_SETTINGS,
  revision: 1,
  updatedAt: null,
  refreshSettings: async () => {},
  updateSettingsOptimistic: () => {},
});

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(EMPTY_SETTINGS);
  const [revision, setRevision] = useState<number>(1);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch(`/api/settings?_t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.settings) {
          setSettings((prev) => ({
            ...prev,
            ...data.settings,
          }));
          if (data.revision) setRevision(data.revision);
          if (data.updatedAt) setUpdatedAt(data.updatedAt);
        }
      }
    } catch (e) {
      console.warn('[SettingsContext] Failed to fetch /api/settings:', e);
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    await loadSettings();
    // Notify other components & tabs
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('itk:settings-updated'));
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: 'SETTINGS_UPDATED', timestamp: Date.now() });
      }
    }
  }, [loadSettings]);

  const updateSettingsOptimistic = useCallback((patch: Partial<SiteSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  useEffect(() => {
    // Initial fetch
    loadSettings();

    // 1. Setup BroadcastChannel for cross-tab live sync
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const channel = new BroadcastChannel('itk-sync');
      broadcastChannelRef.current = channel;
      channel.onmessage = (event) => {
        if (event.data?.type === 'SETTINGS_UPDATED') {
          console.info('[SettingsContext] Received cross-tab SETTINGS_UPDATED, refreshing...');
          loadSettings();
        }
      };
    }

    // 2. Window CustomEvent listener
    const handleLocalUpdate = () => {
      loadSettings();
    };
    window.addEventListener('itk:settings-updated', handleLocalUpdate);
    window.addEventListener('itk-content-updated', handleLocalUpdate);

    // 3. Window focus listener (refetch when user switches back to tab)
    const handleFocus = () => {
      loadSettings();
    };
    window.addEventListener('focus', handleFocus);

    // 4. Visibilitychange listener (refetch when browser tab becomes visible)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadSettings();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('itk:settings-updated', handleLocalUpdate);
      window.removeEventListener('itk-content-updated', handleLocalUpdate);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.close();
      }
    };
  }, [loadSettings]);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        revision,
        updatedAt,
        refreshSettings,
        updateSettingsOptimistic,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
export default SettingsContext;
