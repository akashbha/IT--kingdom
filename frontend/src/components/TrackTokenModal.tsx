import React, { useState } from 'react';
import { RepairBooking } from '../data/mockData';

interface TrackTokenModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTokenId?: string;
  bookings: RepairBooking[];
  onOpenOwnerPortal: () => void;
}

export const TrackTokenModal: React.FC<TrackTokenModalProps> = ({
  isOpen,
  onClose,
  initialTokenId,
  bookings,
  onOpenOwnerPortal,
}) => {
  const [searchToken, setSearchToken] = useState(initialTokenId || '');
  const [searchedId, setSearchedId] = useState(initialTokenId || (bookings[0]?.id ?? ''));

  if (!isOpen) return null;

  const currentBooking = bookings.find(
    (b) => b.id.toLowerCase() === searchedId.toLowerCase().trim()
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchToken.trim()) {
      setSearchedId(searchToken.trim());
    }
  };

  const steps = [
    { num: 1, label: 'Ticket Logged', sub: 'Dispatch Queued' },
    { num: 2, label: 'Lab Check-in', sub: 'Bench Inspection' },
    { num: 3, label: 'BGA Rework', sub: 'Component Repair' },
    { num: 4, label: 'QC & Burn-In', sub: 'Stress Testing' },
    { num: 5, label: 'Ready', sub: 'Doorstep Drop' },
  ];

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
                Live Repair Token &amp; Job Status Tracker
              </h3>
              <p className="text-xs text-[#d8e2ff] mt-0.5">
                ISO 9001:2015 Bench Diagnostic Feed · Bengaluru Lab Network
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
              Open Owner Admin Desk →
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        {/* Search Bar for Token */}
        <div className="p-5 bg-[#eff4ff] border-b border-[#dce9ff]">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-[#717786]">
                confirmation_number
              </span>
              <input
                type="text"
                placeholder="Enter Token / Ticket Reference (e.g. ITK-BLR-84920)..."
                value={searchToken}
                onChange={(e) => setSearchToken(e.target.value.toUpperCase())}
                className="w-full bg-white border border-[#c4dcff] rounded-xl pl-9 pr-3 py-2 text-xs font-mono font-bold text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
              />
            </div>
            <button
              type="submit"
              className="bg-[#0059bb] hover:bg-[#004493] text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              Track Token
            </button>
          </form>

          {/* Quick Token Pills from Recent Bookings */}
          <div className="flex items-center gap-2 mt-3 overflow-x-auto text-[11px]">
            <span className="text-[#414754] font-semibold whitespace-nowrap">Recent Active Tokens:</span>
            {bookings.slice(0, 4).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setSearchToken(b.id);
                  setSearchedId(b.id);
                }}
                className={`font-mono px-2 py-0.5 rounded border transition-colors whitespace-nowrap cursor-pointer ${
                  searchedId === b.id
                    ? 'bg-[#0059bb] text-white border-[#0059bb]'
                    : 'bg-white text-[#0059bb] border-[#c4dcff] hover:bg-slate-50'
                }`}
              >
                {b.id}
              </button>
            ))}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {currentBooking ? (
            <>
              {/* Token & Primary Info Banner */}
              <div className="bg-white rounded-xl p-5 border border-[#e5eeff] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-extrabold text-[#0059bb] bg-[#eff4ff] px-3 py-1 rounded-lg border border-[#c4dcff]">
                      Token: {currentBooking.id}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                      {currentBooking.status}
                    </span>
                  </div>
                  <h4 className="font-headline font-bold text-lg text-[#0b1c30] mt-2">
                    {currentBooking.deviceCategory}: {currentBooking.deviceModel || 'Client Hardware'}
                  </h4>
                  <div className="text-xs text-[#414754] mt-0.5">
                    Fault Logged: <strong className="text-[#a73400]">{currentBooking.issueType}</strong>
                  </div>
                </div>

                <div className="text-left md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 space-y-1">
                  <div className="text-[11px] text-[#414754]">
                    Booked by: <strong>{currentBooking.customerName}</strong>
                  </div>
                  <div className="text-[11px] text-[#414754]">
                    Phone: <strong>{currentBooking.customerPhone}</strong>
                  </div>
                  <div className="text-[11px] text-[#0059bb] font-semibold">
                    {currentBooking.serviceMode === 'pickup'
                      ? `Doorstep Pickup at ${currentBooking.pincode}`
                      : `Walk-in Lab at ${currentBooking.hubLocation}`}
                  </div>
                </div>
              </div>

              {/* 5-Step Visual Progress Stepper */}
              <div className="bg-[#eff4ff] p-5 rounded-xl border border-[#dce9ff]">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                    Diagnostic &amp; Repair Workflow Timeline
                  </span>
                  <span className="text-xs font-mono font-bold text-[#0059bb]">
                    Stage {currentBooking.statusStep} of 5
                  </span>
                </div>

                {/* Stepper bar */}
                <div className="grid grid-cols-5 gap-2 relative">
                  {steps.map((st) => {
                    const isDone = st.num <= currentBooking.statusStep;
                    const isCurrent = st.num === currentBooking.statusStep;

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
                          {isDone ? '✓' : st.num}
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

              {/* Engineering Bench Notes & Technician Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Tech & Hub Card */}
                <div className="bg-white p-4 rounded-xl border border-[#e5eeff] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0059bb]">
                    <span className="material-symbols-outlined text-[18px]">engineering</span>
                    <span>Assigned Hardware Engineer</span>
                  </div>
                  <div className="font-headline font-bold text-sm text-[#0b1c30]">
                    {currentBooking.assignedTechnician || 'Senior Cleanroom Tech On Duty'}
                  </div>
                  <div className="text-xs text-[#414754]">
                    Direct Desk: {currentBooking.technicianPhone || '095352 44594'}
                  </div>
                  <div className="text-xs text-[#414754]">
                    Servicing Lab: <strong>{currentBooking.hubLocation}</strong>
                  </div>
                  <div className="text-xs text-[#414754]">
                    Slot Scheduled: <strong>{currentBooking.timeSlot}</strong>
                  </div>
                </div>

                {/* Bench Diagnosis Notes */}
                <div className="bg-white p-4 rounded-xl border border-[#e5eeff] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#cd4811]">
                    <span className="material-symbols-outlined text-[18px]">biotech</span>
                    <span>Live Lab Diagnostic Notes</span>
                  </div>
                  <p className="text-xs text-[#0b1c30] leading-relaxed bg-[#eff4ff] p-2.5 rounded-lg border border-[#dce9ff]">
                    {currentBooking.diagnosticNotes ||
                      'Visual inspection complete. Optical microscope diagnostics underway on BGA reworked logic board.'}
                  </p>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500">Estimated Cost:</span>
                    <span className="font-headline font-bold text-[#0059bb]">
                      {currentBooking.estimatedCost || 'Complimentary Free Diagnostic'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <a
                  href={`https://wa.me/919535244594?text=Hi%20IT%20Kingdom,%20I%20am%20checking%20status%20for%20Token%20${currentBooking.id}%20(${currentBooking.customerName})`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-5 py-2.5 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  <span>WhatsApp Technician Regarding Token</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOwnerPortal();
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#213145] text-white px-5 py-2.5 rounded-lg text-xs font-bold hover:bg-[#0b1c30] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">shield_person</span>
                  <span>Manage in Owner Admin Desk</span>
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#eff4ff] text-[#0059bb] flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-[32px]">search_off</span>
              </div>
              <h4 className="font-headline font-bold text-lg text-[#0b1c30]">
                No Ticket Found for &quot;{searchedId}&quot;
              </h4>
              <p className="text-xs text-[#414754] max-w-sm mx-auto">
                Please verify your 5-digit token reference number, or check the active token list in the Owner Portal.
              </p>
              <button
                onClick={() => {
                  onClose();
                  onOpenOwnerPortal();
                }}
                className="bg-[#0059bb] text-white px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
              >
                Go to Owner Admin Portal
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
