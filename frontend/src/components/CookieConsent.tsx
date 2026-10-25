import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Cookie, X } from 'lucide-react';

export const CookieConsent: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem('itk_cookie_consent');
      if (!consent) {
        // Small delay so it doesn't jarringly block initial render
        const timer = setTimeout(() => setIsVisible(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const handleAcceptAll = () => {
    try {
      localStorage.setItem('itk_cookie_consent', 'accepted');
    } catch {}
    setIsVisible(false);
  };

  const handleAcceptEssential = () => {
    try {
      localStorage.setItem('itk_cookie_consent', 'essential_only');
    } catch {}
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside
      role="region"
      aria-label="Cookie and Privacy Consent"
      className="fixed bottom-20 mb-2 left-3 right-3 sm:left-4 sm:right-4 md:bottom-6 md:left-auto md:right-6 md:max-w-md z-50 bg-white/95 dark:bg-[#111a2c]/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 transition-all animate-in fade-in slide-in-from-bottom-5 duration-300"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
          <Cookie className="size-5" />
        </div>
        <div className="space-y-2 flex-1">
          <div className="flex items-center justify-between">
            <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100">
              Privacy &amp; Cookie Preferences
            </h4>
            <button
              onClick={handleAcceptEssential}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md cursor-pointer transition-colors"
              aria-label="Close cookie consent notice"
            >
              <X className="size-4" />
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            We use essential cookies to maintain session states and anonymous measurement data to improve our hardware diagnostic guides. Third-party advertising partners like Google may also set cookies to serve relevant technical ads. Read our{' '}
            <Link
              to="/privacy-policy"
              className="text-[#0059bb] dark:text-blue-400 underline hover:text-[#004797] dark:hover:text-blue-300 font-semibold"
            >
              Privacy Policy
            </Link>.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleAcceptAll}
              className="flex-1 bg-[#0059bb] hover:bg-[#004797] text-white text-xs font-bold py-2 px-3 rounded-xl transition-colors cursor-pointer shadow-xs"
            >
              Accept All
            </button>
            <button
              onClick={handleAcceptEssential}
              className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold py-2 px-3 rounded-xl transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
