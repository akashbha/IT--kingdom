import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already running inside installed standalone app (on laptop or mobile), hide prompt
  if (isInstalled) {
    return null;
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
        <span className="material-symbols-outlined text-[16px]">download_for_offline</span>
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
          className={`flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white/90 hover:bg-white text-[#0b1c30] font-bold transition-all cursor-pointer ${
            compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
          }`}
          title="Install on iPhone / iPad"
        >
          <span className="material-symbols-outlined text-[16px] text-[#0059bb]">install_mobile</span>
          <span>Install iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 text-left space-y-4">
              <div className="flex items-center justify-between pb-2 border-b">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#0059bb] text-white flex items-center justify-center font-bold text-xs">
                    ITK
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-sm text-[#0b1c30]">Install on iPhone / iPad</h3>
                    <p className="text-[11px] text-slate-500">Run IT Kingdom full-screen without Safari browser bar</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <div className="space-y-3 text-xs text-[#414754]">
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#eff4ff]">
                  <span className="w-6 h-6 rounded-full bg-[#0059bb] text-white flex items-center justify-center font-bold text-xs shrink-0">1</span>
                  <p>Tap the <strong>Share</strong> button <span className="material-symbols-outlined text-[14px] align-middle">ios_share</span> in your Safari bottom bar.</p>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#eff4ff]">
                  <span className="w-6 h-6 rounded-full bg-[#0059bb] text-white flex items-center justify-center font-bold text-xs shrink-0">2</span>
                  <p>Scroll down in the action sheet and select <strong>&quot;Add to Home Screen&quot;</strong> <span className="material-symbols-outlined text-[14px] align-middle">add_box</span>.</p>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#eff4ff]">
                  <span className="w-6 h-6 rounded-full bg-[#0059bb] text-white flex items-center justify-center font-bold text-xs shrink-0">3</span>
                  <p>Tap <strong>Add</strong> in top-right corner. IT Kingdom will now launch directly like a native iOS application!</p>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-[#0059bb] text-white py-2 text-xs font-bold shadow hover:bg-[#004493]"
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
          'To install IT Kingdom on your Laptop or Mobile:\n\n• On Chrome/Edge (Laptop/Android): Click the "Install" icon in your address bar (or Menu ➔ Install IT Kingdom).\n• On iPhone/Safari: Tap Share ➔ Add to Home Screen.\n\nThe app runs offline with instant launch speed!'
        );
      }}
      className={`flex items-center gap-1.5 rounded-lg border border-[#c4dcff] bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0059bb] font-bold transition-all cursor-pointer ${
        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
      }`}
      title="Install IT Kingdom App"
    >
      <span className="material-symbols-outlined text-[16px]">devices</span>
      <span className="hidden sm:inline">Get App</span>
      <span className="sm:hidden">App</span>
    </button>
  );
};
