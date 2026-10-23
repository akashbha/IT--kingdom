import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Icon } from './ui/Icon';

interface PWAInstallButtonProps {
  compact?: boolean;
  variant?: 'default' | 'utilityBar';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  variant = 'default',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already running inside installed standalone app (on laptop or mobile), hide prompt
  if (isInstalled) {
    return null;
  }

  // Option B Top Utility Bar Variant (Consistent Green Install App Button)
  if (variant === 'utilityBar') {
    const handleUtilityInstall = () => {
      if (isInstallable) {
        install();
      } else if (isIOS) {
        setShowIOSGuide(true);
      } else {
        alert(
          'To install IT Kingdom on your Laptop or Mobile:\n\n• On Chrome/Edge (Laptop/Android): Click the "Install" icon in your address bar (or Menu ➔ Install IT Kingdom).\n• On iOS Safari: Tap Share ➔ Add to Home Screen.\n\nThe app runs offline with instant launch speed!'
        );
      }
    };

    return (
      <>
        <button
          onClick={handleUtilityInstall}
          className={`h-7.5 px-2.5 sm:px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-medium text-xs flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-1 focus-visible:ring-offset-[#1B2A3D] ${className}`}
          title="Install IT Kingdom as native app on your Laptop or Mobile"
        >
          <Icon name="download_for_offline" className="text-[15px]" />
          <span>Install App</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-left space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                    ITK
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100">Install on iOS</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Run IT Kingdom full-screen without Safari browser bar</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <Icon name="close" className="text-[18px]" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">1</span>
                  <p>Tap the <strong className="text-slate-900 dark:text-white">Share</strong> button <Icon name="ios_share" className="text-[14px] align-middle inline-block" /> in your Safari bottom bar.</p>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">2</span>
                  <p>Scroll down in the action sheet and select <strong className="text-slate-900 dark:text-white">&quot;Add to Home Screen&quot;</strong> <Icon name="add_box" className="text-[14px] align-middle inline-block" />.</p>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">3</span>
                  <p>Tap <strong className="text-slate-900 dark:text-white">Add</strong> in top-right corner. IT Kingdom will now launch directly like a native iOS application!</p>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-blue-600 text-white py-2 text-xs font-bold shadow hover:bg-blue-700 cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Desktop / Android flow when browser provides prompt
  if (isInstallable) {
    return (
      <button
        onClick={install}
        className={`flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow-sm cursor-pointer ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-2 text-xs'
        }`}
        title="Install IT Kingdom as native app on your Laptop or Mobile"
      >
        <Icon name="download_for_offline" className="text-[16px]" />
        <span>Install App</span>
      </button>
    );
  }

  // iOS Safari flow (WebKit manual flow)
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className={`flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold transition-all cursor-pointer ${
            compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
          }`}
          title="Install on iOS"
        >
          <Icon name="install_mobile" className="text-[16px] text-blue-600 dark:text-blue-400" />
          <span>Install iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-left space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                    ITK
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100">Install on iOS</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Run IT Kingdom full-screen without Safari browser bar</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <Icon name="close" className="text-[18px]" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">1</span>
                  <p>Tap the <strong className="text-slate-900 dark:text-white">Share</strong> button <Icon name="ios_share" className="text-[14px] align-middle inline-block" /> in your Safari bottom bar.</p>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">2</span>
                  <p>Scroll down in the action sheet and select <strong className="text-slate-900 dark:text-white">&quot;Add to Home Screen&quot;</strong> <Icon name="add_box" className="text-[14px] align-middle inline-block" />.</p>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">3</span>
                  <p>Tap <strong className="text-slate-900 dark:text-white">Add</strong> in top-right corner. IT Kingdom will now launch directly like a native iOS application!</p>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-blue-600 text-white py-2 text-xs font-bold shadow hover:bg-blue-700 cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Universal button for desktop/laptop or browsers where beforeinstallprompt hasn't fired yet
  return (
    <button
      onClick={() => {
        alert(
          'To install IT Kingdom on your Laptop or Mobile:\n\n• On Chrome/Edge (Laptop/Android): Click the "Install" icon in your address bar (or Menu ➔ Install IT Kingdom).\n• On iOS Safari: Tap Share ➔ Add to Home Screen.\n\nThe app runs offline with instant launch speed!'
        );
      }}
      className={`flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-bold transition-all cursor-pointer ${
        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
      }`}
      title="Install IT Kingdom App"
    >
      <Icon name="devices" className="text-[16px]" />
      <span className="hidden sm:inline">Get App</span>
      <span className="sm:hidden">App</span>
    </button>
  );
};
