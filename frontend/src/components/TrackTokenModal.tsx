import React, { useState, useEffect } from 'react';
import { RepairBooking } from '../data/mockData';
import {
  isSheetConnected,
  trackRepair,
  TrackResult,
  STATUS_MAP,
  isValidIndianMobile,
  sanitizeIndianPhone,
  NOT_CONNECTED_MSG,
  getWhatsAppFallbackUrl,
} from '../services/sheetService';

interface TrackTokenModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTokenId?: string;
  bookings?: RepairBooking[];
  onOpenOwnerPortal: () => void;
}

export const TrackTokenModal: React.FC<TrackTokenModalProps> = ({
  isOpen,
  onClose,
  initialTokenId,
  onOpenOwnerPortal,
}) => {
  const [refNumber, setRefNumber] = useState(initialTokenId || '');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [trackResult, setTrackResult] = useState<TrackResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (initialTokenId) {
      setRefNumber(initialTokenId);
    }
  }, [initialTokenId, isOpen]);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setTrackResult(null);

    if (!isSheetConnected()) {
      setErrorMessage(NOT_CONNECTED_MSG);
      return;
    }

    const trimmedRef = refNumber.trim();
    if (!trimmedRef) {
      setErrorMessage('Please enter your repair reference number.');
      return;
    }

    if (!isValidIndianMobile(phone)) {
      setErrorMessage('Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.');
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    try {
      const cleanPhone = sanitizeIndianPhone(phone);
      const res = await trackRepair(trimmedRef, cleanPhone);
      setTrackResult(res);

      if (res.locked) {
        setErrorMessage('Too many attempts, please call us');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to track repair. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    { num: 0, label: 'Received', sub: 'Device Checked-In' },
    { num: 1, label: 'Diagnosed', sub: 'Bench Diagnostics' },
    { num: 2, label: 'Repair', sub: 'Component Work' },
    { num: 3, label: 'Handover', sub: 'Ready for Collection' },
  ];

  const currentStatusNum = typeof trackResult?.status === 'number' ? trackResult.status : -1;
  const currentStatusLabel = STATUS_MAP[currentStatusNum] || 'In Progress';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#e5eeff] w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#213145] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0059bb] flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-[22px]">manage_search</span>
            </div>
            <div>
              <h3 className="font-headline font-bold text-lg leading-tight">
                Live Repair Reference Status Tracker
              </h3>
              <p className="text-xs text-[#d8e2ff] mt-0.5">
                Precision Lab Diagnostics Feed · Require Reference &amp; Registered Phone
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenOwnerPortal();
              }}
              className="text-[11px] font-bold bg-[#ffdbd0]/20 hover:bg-[#ffdbd0]/30 text-[#ffdbd0] px-3 py-1.5 rounded-lg border border-[#ffdbd0]/30 transition-colors cursor-pointer"
            >
              Owner Portal →
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        {/* Search Bar for Reference & Phone */}
        <div className="p-5 bg-[#eff4ff] border-b border-[#dce9ff]">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-[#717786]">
                tag
              </span>
              <input
                type="text"
                required
                placeholder="Reference Number (e.g. BK-1810-0004)..."
                value={refNumber}
                onChange={(e) => setRefNumber(e.target.value.toUpperCase())}
                className="w-full bg-white border border-[#c4dcff] rounded-xl pl-9 pr-3 py-2 text-xs font-mono font-bold text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
              />
            </div>
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-[#717786]">
                call
              </span>
              <input
                type="tel"
                required
                placeholder="Registered 10-Digit Mobile..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white border border-[#c4dcff] rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="bg-[#0059bb] hover:bg-[#004493] disabled:bg-slate-400 text-white px-6 py-2 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5"
            >
              {isLoading ? (
                <>
                  <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                  <span>Tracking...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[16px]">search</span>
                  <span>Track Status</span>
                </>
              )}
            </button>
          </form>

          {errorMessage && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                <span className="material-symbols-outlined text-[18px] text-red-600">error</span>
                <span>{errorMessage}</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="tel:09535244594"
                  className="inline-flex items-center gap-1 text-[#0059bb] hover:underline font-bold"
                >
                  <span className="material-symbols-outlined text-[14px]">call</span>
                  <span>Call 095352 44594</span>
                </a>
                <span className="text-slate-300">|</span>
                <a
                  href={getWhatsAppFallbackUrl(
                    `Hi IT Kingdom, I am having trouble tracking reference number ${refNumber} (Phone: ${phone})`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#25D366] hover:underline font-bold"
                >
                  <span className="material-symbols-outlined text-[14px]">chat</span>
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {trackResult?.locked ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-[36px]">lock</span>
              </div>
              <h4 className="font-headline font-bold text-xl text-red-700">
                Too many attempts, please call us
              </h4>
              <p className="text-xs text-[#414754] max-w-md mx-auto leading-relaxed">
                Security threshold reached for this lookup. Please call our central Bengaluru helpdesk or speak directly with an engineer on WhatsApp.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <a
                  href="tel:09535244594"
                  className="bg-[#0059bb] text-white px-5 py-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">call</span>
                  <span>Call 095352 44594</span>
                </a>
                <a
                  href={getWhatsAppFallbackUrl(
                    `Hi IT Kingdom, my lookup is locked for reference number ${refNumber}. Please help.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] text-white px-5 py-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">chat</span>
                  <span>WhatsApp Support</span>
                </a>
              </div>
            </div>
          ) : trackResult?.found ? (
            <>
              {/* Primary Reference Banner */}
              <div className="bg-white rounded-xl p-5 border border-[#e5eeff] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-extrabold text-[#0059bb] bg-[#eff4ff] px-3 py-1 rounded-lg border border-[#c4dcff]">
                      Reference Number: {refNumber}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                      {currentStatusLabel}
                    </span>
                  </div>
                  {trackResult.service && (
                    <h4 className="font-headline font-bold text-lg text-[#0b1c30] mt-2">
                      Service: {trackResult.service}
                    </h4>
                  )}
                </div>

                {trackResult.updated && (
                  <div className="text-left md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                    <span className="text-[11px] text-[#414754] block">Last Status Update:</span>
                    <span className="text-xs font-semibold text-[#0b1c30]">{trackResult.updated}</span>
                  </div>
                )}
              </div>

              {/* 4-Step Visual Progress Stepper (0..3: Received, Diagnosed, Repair, Handover) */}
              <div className="bg-[#eff4ff] p-5 rounded-xl border border-[#dce9ff]">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                    Repair Progress Workflow
                  </span>
                  <span className="text-xs font-mono font-bold text-[#0059bb]">
                    Status: {currentStatusLabel} (Step {currentStatusNum + 1} of 4)
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 relative">
                  {steps.map((st) => {
                    const isDone = st.num <= currentStatusNum;
                    const isCurrent = st.num === currentStatusNum;

                    return (
                      <div key={st.num} className="flex flex-col items-center text-center">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs mb-1.5 transition-colors ${
                            isCurrent
                              ? 'bg-[#cd4811] text-white ring-4 ring-[#ffdbd0]'
                              : isDone
                              ? 'bg-[#0059bb] text-white'
                              : 'bg-white text-slate-400 border border-slate-300'
                          }`}
                        >
                          {isDone ? '✓' : st.num + 1}
                        </div>
                        <div
                          className={`text-[11px] font-bold ${
                            isCurrent ? 'text-[#cd4811]' : isDone ? 'text-[#0b1c30]' : 'text-slate-400'
                          }`}
                        >
                          {st.label}
                        </div>
                        <div className="text-[10px] text-slate-500 hidden sm:block">{st.sub}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status Note (Technician name, bench notes & estimated cost removed) */}
              {trackResult.note && (
                <div className="bg-white p-4 rounded-xl border border-[#e5eeff] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0059bb]">
                    <span className="material-symbols-outlined text-[18px]">info</span>
                    <span>Status Update Note</span>
                  </div>
                  <p className="text-xs text-[#0b1c30] leading-relaxed bg-[#eff4ff] p-3 rounded-lg border border-[#dce9ff]">
                    {trackResult.note}
                  </p>
                </div>
              )}

              {/* WhatsApp Action */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <a
                  href={getWhatsAppFallbackUrl(
                    `Hi IT Kingdom, I am checking on my repair reference number ${refNumber}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-5 py-2.5 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  <span>WhatsApp Helpdesk Regarding Reference</span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </>
          ) : hasSearched ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#eff4ff] text-[#0059bb] flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-[32px]">search_off</span>
              </div>
              <h4 className="font-headline font-bold text-lg text-[#0b1c30]">
                No Repair Found
              </h4>
              <p className="text-xs text-[#414754] max-w-sm mx-auto">
                No active repair job was found matching Reference Number <strong>{refNumber}</strong> and Phone <strong>{phone}</strong>. Please ensure both fields match your booking receipt.
              </p>
              <div className="pt-2 flex justify-center gap-2">
                <a
                  href={getWhatsAppFallbackUrl(
                    `Hi IT Kingdom, I cannot find my repair job with reference number ${refNumber} and phone ${phone}. Please verify.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-4 py-2 rounded-lg text-xs font-bold"
                >
                  <span className="material-symbols-outlined text-[16px]">chat</span>
                  <span>Ask Support on WhatsApp</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 space-y-2 text-[#414754]">
              <span className="material-symbols-outlined text-[36px] text-[#0059bb]">devices</span>
              <h4 className="font-headline font-bold text-base text-[#0b1c30]">
                Enter Your Reference &amp; Phone to Track
              </h4>
              <p className="text-xs max-w-sm mx-auto">
                Enter your reference number provided during booking along with the 10-digit phone number to track live status from our precision repair lab.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
