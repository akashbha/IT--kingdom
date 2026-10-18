import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchSettings, SiteSettings, FALLBACK_SETTINGS } from '../lib/content';

interface SettingsContextType {
  settings: SiteSettings;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: FALLBACK_SETTINGS,
  refreshSettings: async () => {},
});

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);

  const loadSettings = async () => {
    try {
      const data = await fetchSettings();
      if (data) {
        setSettings(data);
      }
    } catch (e) {
      console.warn('Could not load site settings:', e);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings: loadSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
