import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { SettingsProvider } from './context/SettingsContext';
import { initializeGTM } from './lib/tracking';
import App from './App';
import './index.css';

// Initialize GTM if VITE_GTM_ID is configured
initializeGTM();

createRoot(document.getElementById('root')!).render(
  <HelmetProvider>
    <BrowserRouter>
      <SettingsProvider>
        <App />
      </SettingsProvider>
    </BrowserRouter>
  </HelmetProvider>
);
