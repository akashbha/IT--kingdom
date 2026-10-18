import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: any[];
  }
}

export interface AdSenseUnitProps {
  /**
   * AdSense ad slot ID provided by Google AdSense dashboard (e.g., "1234567890")
   */
  slot?: string;
  /**
   * Ad format: 'auto' | 'rectangle' | 'horizontal' | 'fluid'
   */
  format?: 'auto' | 'rectangle' | 'horizontal' | 'fluid';
  /**
   * Layout key for in-feed / in-article ads
   */
  layoutKey?: string;
  /**
   * Layout for in-article ads (e.g. 'in-article')
   */
  layout?: string;
  /**
   * Optional custom styling class names
   */
  className?: string;
  /**
   * Whether to show placeholder in development or when not approved
   */
  showPlaceholder?: boolean;
}

export const AdSenseUnit: React.FC<AdSenseUnitProps> = ({
  slot,
  format = 'auto',
  layoutKey,
  layout,
  className = '',
  showPlaceholder = true,
}) => {
  const adRef = useRef<HTMLDivElement>(null);
  const adsenseClientId = import.meta.env.VITE_ADSENSE_CLIENT_ID;
  const isAdsenseActive = Boolean(adsenseClientId && slot);

  useEffect(() => {
    if (isAdsenseActive) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.warn('AdSense push failed or script not loaded yet:', e);
      }
    }
  }, [isAdsenseActive, slot]);

  // If active with real credentials, render the official Google AdSense ins tag
  if (isAdsenseActive) {
    return (
      <div
        className={`my-8 py-3 text-center border-y border-[#e5eeff] bg-[#fafbff] ${className}`}
        aria-label="Advertisement"
      >
        <div className="text-[10px] uppercase font-bold tracking-widest text-[#717786] mb-2">
          Advertisement
        </div>
        <div className="flex justify-center overflow-hidden min-h-[90px]">
          <ins
            className="adsbygoogle"
            style={{ display: 'block', textAlign: 'center' }}
            data-ad-client={adsenseClientId}
            data-ad-slot={slot}
            data-ad-format={format}
            data-full-width-responsive="true"
            data-ad-layout={layout}
            data-ad-layout-key={layoutKey}
          />
        </div>
      </div>
    );
  }

  // Pre-approval / Placeholder Mode: Clearly labeled and policy compliant
  if (!showPlaceholder) {
    return null;
  }

  const heightClass = format === 'rectangle' ? 'min-h-[250px]' : 'min-h-[100px]';

  return (
    <aside
      className={`my-8 p-4 rounded-2xl border border-dashed border-[#c4dcff] bg-[#f0f4fa]/70 text-center transition-all ${className}`}
      aria-label="Advertisement Slot"
    >
      <div className="text-[10px] uppercase font-bold tracking-widest text-[#717786] mb-1.5 flex items-center justify-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[#0059bb]/50"></span>
        <span>Advertisement Placement</span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#0059bb]/50"></span>
      </div>
      <div
        className={`flex flex-col items-center justify-center ${heightClass} py-3 px-4 text-xs text-[#52637a] bg-white/70 rounded-xl border border-[#e5eeff] shadow-2xs`}
      >
        <span className="font-semibold text-[#0b1c30] mb-1">
          Google AdSense Unit ({format.toUpperCase()})
        </span>
        <p className="max-w-md text-[11px] leading-relaxed text-[#717786]">
          This designated advertising location adheres to Google AdSense publisher policies with clear editorial separation, responsive sizing, and zero deceptive buttons.
        </p>
        <span className="mt-2 text-[10px] font-mono text-[#0059bb] bg-[#eff4ff] px-2 py-0.5 rounded border border-[#dce9ff]">
          Awaiting Production AdSense ID &amp; Approval
        </span>
      </div>
    </aside>
  );
};
