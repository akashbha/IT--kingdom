import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  Cpu,
  Wrench,
  Receipt,
  FileText,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { trackRepair, TrackResult } from '../services/sheetService';
import { useSettings } from '../context/SettingsContext';
import { resolveWhatsAppNumber } from '../lib/content';

interface TrackScreenProps {
  onOpenBooking?: () => void;
}

export const TrackScreen: React.FC<TrackScreenProps> = ({ onOpenBooking }) => {
  const { settings } = useSettings();
  const whatsappNumber = resolveWhatsAppNumber(settings);
  const { tokenId: urlTokenId } = useParams<{ tokenId?: string }>();
  const navigate = useNavigate();

  const [inputToken, setInputToken] = useState<string>(urlTokenId || '');
  const [activeToken, setActiveToken] = useState<string>(urlTokenId || '');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorStatus, setErrorStatus] = useState<'none' | 'not_found' | 'server_error'>('none');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [trackData, setTrackData] = useState<TrackResult | null>(null);
  const [lastPolledAt, setLastPolledAt] = useState<Date | null>(null);

  // Execute track lookup
  const performLookup = useCallback(async (tokenToQuery: string, isSilent = false) => {
    const cleanToken = (tokenToQuery || '').trim().toUpperCase();
    if (!cleanToken) {
      setErrorStatus('none');
      setTrackData(null);
      return;
    }

    if (!isSilent) {
      setIsLoading(true);
      setErrorStatus('none');
      setErrorMessage('');
    }

    try {
      const res = await trackRepair(cleanToken);

      if (res.found && res.tokenId) {
        setTrackData(res);
        setErrorStatus('none');
        setLastPolledAt(new Date());
      } else if (res.notFound || res.error === 'No such token') {
        setTrackData(null);
        setErrorStatus('not_found');
        setErrorMessage(`No service record found matching reference #${cleanToken}. Please verify the token format on your estimate receipt.`);
      } else {
        setTrackData(null);
        setErrorStatus('server_error');
        setErrorMessage(res.error || 'Unable to retrieve status from diagnostic server. Please try again.');
      }
    } catch (err: any) {
      setTrackData(null);
      setErrorStatus('server_error');
      setErrorMessage(err?.message || 'Network communication error.');
    } finally {
      if (!isSilent) setIsLoading(false);
    }
  }, []);

  // Update on route parameter change
  useEffect(() => {
    if (urlTokenId) {
      const upper = urlTokenId.trim().toUpperCase();
      setInputToken(upper);
      setActiveToken(upper);
      performLookup(upper);
    }
  }, [urlTokenId, performLookup]);

  // Polling fallback: on tracker page only, refetch every 30s while document is visible
  useEffect(() => {
    if (!activeToken) return;

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        performLookup(activeToken, true);
      }
    }, 30000);

    return () => clearInterval(intervalId);
  }, [activeToken, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputToken.trim().toUpperCase();
    if (clean) {
      setActiveToken(clean);
      navigate(`/track/${encodeURIComponent(clean)}`, { replace: true });
      performLookup(clean);
    }
  };

  const formatTimestamp = (ts?: string | Date) => {
    if (!ts) return '';
    try {
      const d = new Date(ts);
      return d.toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return String(ts);
    }
  };

  const getStatusBadgeClass = (status?: string) => {
    const s = (status || '').toLowerCase();
    if (s.includes('complete') || s.includes('delivered') || s.includes('repaired')) {
      return 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800';
    }
    if (s.includes('inspection') || s.includes('progress') || s.includes('diagnos')) {
      return 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800';
    }
    if (s.includes('estimate') || s.includes('ready')) {
      return 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800';
    }
    if (s.includes('cancel')) {
      return 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800';
    }
    return 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070d18] text-slate-900 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <SEO
        title="Live Repair Reference Status Tracker — IT Kingdom Bengaluru"
        description="Query real-time chip-level diagnostic status, component replacement milestones, and handover readiness for your repair token."
      />

      <div className="max-w-4xl mx-auto">
        {/* Title & Introduction */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs font-semibold text-[#0059bb] dark:text-blue-400 mb-3">
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>REAL-TIME HARDWARE REPAIR TELEMETRY</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Live Repair Reference Tracker
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Enter your unique service reference number to view chip-level bench diagnostics, component procurement stages, and delivery timelines.
          </p>
        </div>

        {/* Search Bar Widget */}
        <div className="bg-white dark:bg-[#0f172a] rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 dark:border-slate-800 mb-8">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={inputToken}
                onChange={(e) => setInputToken(e.target.value.toUpperCase())}
                placeholder="Enter Token (e.g. ITK-202610-7503)"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-mono font-semibold placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb] transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !inputToken.trim()}
              className="px-6 py-3 bg-[#0059bb] hover:bg-[#004799] disabled:opacity-50 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Querying...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Track Status</span>
                </>
              )}
            </button>
          </form>

          {/* Sample Token Shortcut */}
          <div className="mt-3.5 flex items-center flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Quick test benchmark:</span>
            <button
              type="button"
              onClick={() => {
                setInputToken('ITK-202610-7503');
                setActiveToken('ITK-202610-7503');
                navigate('/track/ITK-202610-7503', { replace: true });
                performLookup('ITK-202610-7503');
              }}
              className="font-mono font-bold text-[#0059bb] dark:text-blue-400 hover:underline bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900 cursor-pointer"
            >
              ITK-202610-7503
            </button>
          </div>
        </div>

        {/* State 1: Loading Skeleton */}
        {isLoading && (
          <div className="bg-white dark:bg-[#0f172a] rounded-2xl p-8 border border-slate-200 dark:border-slate-800 text-center animate-pulse">
            <div className="w-10 h-10 border-4 border-blue-600/30 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
              Querying Bench Diagnostic Records...
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Synchronizing with IT Kingdom Bengaluru live repair server
            </p>
          </div>
        )}

        {/* State 2: 404 Token Not Found */}
        {!isLoading && errorStatus === 'not_found' && (
          <div className="bg-white dark:bg-[#0f172a] rounded-2xl p-8 border border-amber-200 dark:border-amber-900/60 shadow-sm text-center">
            <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800 flex items-center justify-center mx-auto text-amber-600 dark:text-amber-400 mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              No such token
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
              {errorMessage || `We could not find token #${activeToken} in our active database.`}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setInputToken('ITK-202610-7503');
                  setActiveToken('ITK-202610-7503');
                  performLookup('ITK-202610-7503');
                }}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-semibold transition-colors"
              >
                Load Sample Token (ITK-202610-7503)
              </button>
              {onOpenBooking && (
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="px-4 py-2 bg-[#0059bb] hover:bg-[#004799] text-white rounded-lg text-xs font-semibold transition-colors"
                >
                  Book New Repair
                </button>
              )}
            </div>
          </div>
        )}

        {/* State 3: Server Error */}
        {!isLoading && errorStatus === 'server_error' && (
          <div className="bg-white dark:bg-[#0f172a] rounded-2xl p-8 border border-rose-200 dark:border-rose-900/60 shadow-sm text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-800 flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400 mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Server Communication Error
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={() => performLookup(activeToken)}
              className="mt-6 px-4 py-2 bg-[#0059bb] hover:bg-[#004799] text-white rounded-lg text-xs font-semibold inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Query</span>
            </button>
          </div>
        )}

        {/* State 4: Success - Live Repair Ticket Found */}
        {!isLoading && errorStatus === 'none' && trackData && (
          <div className="bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            {/* Header with status chip & Token */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/40">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Service Ticket Identifier
                </span>
                <div className="flex items-center gap-3 mt-1">
                  <h2 className="text-2xl font-black font-mono text-[#0059bb] dark:text-blue-400">
                    {trackData.tokenId}
                  </h2>
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClass(
                      trackData.statusLabel || String(trackData.status)
                    )}`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    {trackData.statusLabel || trackData.status}
                  </span>
                </div>
              </div>

              {lastPolledAt && (
                <div className="text-xs text-slate-500 dark:text-slate-400 sm:text-right">
                  <span>Auto-sync active (30s)</span>
                  <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    Last refreshed: {lastPolledAt.toLocaleTimeString()}
                  </div>
                </div>
              )}
            </div>

            {/* Spec & Cost Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6 border-b border-slate-100 dark:border-slate-800">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  <Cpu className="w-4 h-4 text-[#0059bb]" />
                  <span>Device &amp; Model</span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white truncate">
                  {trackData.deviceType} {trackData.brandModel ? `(${trackData.brandModel})` : ''}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  <Wrench className="w-4 h-4 text-[#0059bb]" />
                  <span>Service Mode</span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white truncate">
                  {trackData.serviceType || 'Workshop Bench'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  <Receipt className="w-4 h-4 text-[#0059bb]" />
                  <span>Quotation Status</span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white">
                  Quoted upon inspection
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  <Clock className="w-4 h-4 text-[#0059bb]" />
                  <span>Last Updated</span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white truncate">
                  {formatTimestamp(trackData.updatedAt || trackData.updated)}
                </div>
              </div>
            </div>

            {/* Technician Bench Notes */}
            {trackData.technicianNotes && (
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-blue-50/40 dark:bg-blue-950/20">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0059bb] dark:text-blue-400 mb-2">
                  <FileText className="w-4 h-4" />
                  <span>Technician Bench Observations</span>
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                  {trackData.technicianNotes}
                </p>
              </div>
            )}

            {/* 5-Stage Vertical Timeline (Received → Diagnosed → In Repair → Testing → Completed) */}
            <div className="p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 mb-6">
                Repair Progress Timeline
              </h3>

              {(() => {
                const STAGES = [
                  { key: 'Received', label: 'Received', desc: 'Device accepted and logged into workbench intake queue.' },
                  { key: 'Diagnosed', label: 'Diagnosed', desc: 'Chip-level multi-rail diagnostics and scope inspection completed.' },
                  { key: 'In Repair', label: 'In Repair', desc: 'Hardware rework, BGA soldering, or OEM part replacement in progress.' },
                  { key: 'Testing', label: 'Testing', desc: 'Burn-in thermal stress tests, memory checks, and battery diagnostics.' },
                  { key: 'Completed', label: 'Completed', desc: 'Service fully verified and ready for customer handover / dispatch.' },
                ];

                const currentStatus = (trackData.status || '').toLowerCase();
                let currentIdx = 0;
                if (currentStatus.includes('diagnos') || currentStatus.includes('inspect')) currentIdx = 1;
                else if (currentStatus.includes('repair') || currentStatus.includes('bench') || currentStatus.includes('part')) currentIdx = 2;
                else if (currentStatus.includes('test')) currentIdx = 3;
                else if (currentStatus.includes('complete') || currentStatus.includes('deliver') || currentStatus.includes('ready')) currentIdx = 4;

                return (
                  <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-3 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                    {STAGES.map((stage, idx) => {
                      const isDone = idx < currentIdx;
                      const isCurrent = idx === currentIdx;
                      const isUpcoming = idx > currentIdx;

                      return (
                        <div key={stage.key} className="relative">
                          {/* Dot / Check Indicator */}
                          <div
                            className={`absolute -left-8 top-1 size-6 rounded-full flex items-center justify-center border-2 transition-all ${
                              isDone
                                ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                                : isCurrent
                                ? 'bg-[#0059bb] border-white dark:border-[#0f172a] text-white ring-4 ring-blue-100 dark:ring-blue-900/50'
                                : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="size-3.5" />
                            ) : (
                              <span className="text-[10px] font-bold">{idx + 1}</span>
                            )}
                          </div>

                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <span
                                className={`font-bold text-sm ${
                                  isCurrent
                                    ? 'text-[#0059bb] dark:text-blue-400'
                                    : isDone
                                    ? 'text-slate-900 dark:text-white'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              >
                                {stage.label}
                              </span>
                              {isCurrent && (
                                <span className="text-[10px] uppercase font-black tracking-wider bg-blue-100 dark:bg-blue-950/80 text-[#0059bb] dark:text-blue-300 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800 animate-pulse">
                                  Current Stage
                                </span>
                              )}
                              {isDone && (
                                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                                  Verified
                                </span>
                              )}
                            </div>
                            <p
                              className={`text-xs mt-1 leading-relaxed ${
                                isUpcoming ? 'text-slate-400 dark:text-slate-500' : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {stage.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Assistance Footer */}
            {whatsappNumber && (
              <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
                <span>Need help or parts consultation? WhatsApp us at +{whatsappNumber}</span>
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi IT Kingdom, regarding repair token ${trackData.tokenId}:`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0059bb] dark:text-blue-400 font-bold hover:underline inline-flex items-center gap-1 min-h-[44px]"
                >
                  <span>Chat with Bench Technician</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default TrackScreen;
