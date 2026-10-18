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
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-2xl border border-[#dce9ff] text-[#0b1c30] transition-all animate-in fade-in slide-in-from-bottom-5 duration-300"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#eff4ff] text-[#0059bb] flex items-center justify-center shrink-0 mt-0.5">
          <Cookie className="size-5" />
        </div>
        <div className="space-y-2 flex-1">
          <div className="flex items-center justify-between">
            <h4 className="font-headline font-bold text-sm text-[#0b1c30]">
              Privacy &amp; Cookie Preferences
            </h4>
            <button
              onClick={handleAcceptEssential}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-md cursor-pointer transition-colors"
              aria-label="Close cookie consent notice"
            >
              <X className="size-4" />
            </button>
          </div>
          <p className="text-xs text-[#414754] leading-relaxed">
            We use essential cookies to maintain session states and anonymous measurement data to improve our hardware diagnostic guides. Third-party advertising partners like Google may also set cookies to serve relevant technical ads. Read our{' '}
            <Link
              to="/privacy-policy"
              className="text-[#0059bb] underline hover:text-[#004797] font-semibold"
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
              className="flex-1 bg-[#eff4ff] hover:bg-[#e0ecff] text-[#0059bb] text-xs font-semibold py-2 px-3 rounded-xl transition-colors cursor-pointer border border-[#dce9ff]"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
