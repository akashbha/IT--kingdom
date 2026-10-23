import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSettings } from '../context/SettingsContext';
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
import { Dialog, DialogHeader } from './ui/dialog';
import { Icon3D } from './icons3d';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Stepper } from './ui/stepper';
import { Search, Phone, Tag, MessageCircle, AlertCircle, CheckCircle2, Lock, Info, CreditCard } from 'lucide-react';

interface TrackTokenModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTokenId?: string;
  onOpenPayment?: (prefill: {
    description?: string;
    phone?: string;
    refNumber?: string;
  }) => void;
}

export const TrackTokenModal: React.FC<TrackTokenModalProps> = ({
  isOpen,
  onClose,
  initialTokenId,
  onOpenPayment,
}) => {
  const { settings } = useSettings();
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

  // Listen for broadcasted updates
  useEffect(() => {
    if (!isOpen) return;

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('itk:booking-updated');
      bc.onmessage = (event) => {
        const activeRef = refNumber.trim().toUpperCase();
        if (event.data?.token && activeRef && event.data.token.toUpperCase() === activeRef) {
          trackRepair(activeRef, phone.trim()).then((res) => {
            if (res.found) setTrackResult(res);
          });
        }
      };
    } catch {}

    const handleCustom = (e: any) => {
      const activeRef = refNumber.trim().toUpperCase();
      if (e.detail?.token && activeRef && e.detail.token.toUpperCase() === activeRef) {
        trackRepair(activeRef, phone.trim()).then((res) => {
          if (res.found) setTrackResult(res);
        });
      }
    };

    window.addEventListener('itk-booking-updated', handleCustom);

    return () => {
      if (bc) bc.close();
      window.removeEventListener('itk-booking-updated', handleCustom);
    };
  }, [isOpen, refNumber, phone]);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setTrackResult(null);

    const trimmedRef = refNumber.trim().toUpperCase();
    if (!trimmedRef) {
      setErrorMessage('Please enter your repair reference number.');
      return;
    }

    if (phone.trim() && !isValidIndianMobile(phone)) {
      setErrorMessage('Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.');
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    try {
      const cleanPhone = phone.trim() ? sanitizeIndianPhone(phone) : '';
      const res = await trackRepair(trimmedRef, cleanPhone);
      setTrackResult(res);

      if (res.locked) {
        setErrorMessage('Too many attempts, please call us');
      } else if (res.notFound || res.error === 'No such token') {
        setErrorMessage(`No service record found matching token #${trimmedRef}. Please verify the token format.`);
      } else if (res.error) {
        setErrorMessage(res.error);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to track repair. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const isOrder = Boolean(
    trackResult?.isOrder ||
    refNumber.toUpperCase().startsWith('ORD-') ||
    refNumber.toUpperCase().startsWith('PAY-') ||
    (trackResult?.service && trackResult.service.toLowerCase().startsWith('shop order'))
  );

  const repairSteps = [
    { number: 1, title: 'Started', subtitle: 'Device Intake & Service Underway' },
    { number: 2, title: 'Completed', subtitle: 'Service Finished · Ready for Collection / Handover' },
  ];

  const orderSteps = [
    { number: 1, title: 'Order Received', subtitle: 'Order Logged & Confirmed' },
    { number: 2, title: 'Processing / Ready for Delivery', subtitle: 'Packed & Dispatched' },
    { number: 3, title: 'Delivered', subtitle: 'Order Delivered to Customer' },
  ];

  const steps = isOrder ? orderSteps : repairSteps;

  const currentStatusNum = typeof trackResult?.status === 'number' ? trackResult.status : -1;

  let currentStep = 1;
  let currentStatusLabel = 'Started';

  if (isOrder) {
    if (
      currentStatusNum >= 2 ||
      trackResult?.statusLabel === 'Delivered' ||
      (trackResult?.note && trackResult.note.toLowerCase().includes('delivered'))
    ) {
      currentStatusLabel = 'Delivered';
      currentStep = 3;
    } else if (
      currentStatusNum === 1 ||
      trackResult?.statusLabel === 'Processing / Ready for Delivery' ||
      (trackResult?.note &&
        (trackResult.note.toLowerCase().includes('processing') ||
          trackResult.note.toLowerCase().includes('ready')))
    ) {
      currentStatusLabel = 'Processing / Ready for Delivery';
      currentStep = 2;
    } else {
      currentStatusLabel = 'Order Received';
      currentStep = 1;
    }
  } else {
    const isCompleted =
      currentStatusNum >= 3 ||
      trackResult?.simpleStatus === 'Completed' ||
      trackResult?.statusLabel === 'Completed' ||
      (trackResult?.note &&
        (trackResult.note.toLowerCase().includes('completed') ||
          trackResult.note.toLowerCase().includes('collection')));

    if (isCompleted) {
      currentStatusLabel = 'Completed';
      currentStep = 2;
    } else {
      currentStatusLabel = 'Started';
      currentStep = 1;
    }
  }

  const formatTimestamp = (raw?: string) => {
    if (!raw) return '';
    if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
      try {
        const d = new Date(raw);
        if (!isNaN(d.getTime())) {
          return new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }).format(d);
        }
      } catch {}
    }
    return raw;
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} maxWidth="3xl">
      <DialogHeader
        icon={<Icon3D name="token" size={26} interactive={false} alt="Track Reference" />}
        title="Live Repair Reference Status Tracker"
        subtitle="Repair Diagnostics Feed · Requires Reference & Registered Phone"
        onClose={onClose}
      />

      {/* Search Bar for Reference & Phone */}
      <div className="p-5 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              type="text"
              required
              placeholder="Reference # (e.g. BK-1810-0004)"
              value={refNumber}
              onChange={(e) => setRefNumber(e.target.value.toUpperCase())}
              leftIcon={<Tag className="size-4 text-slate-400 dark:text-slate-500" />}
              className="font-mono font-bold"
            />
          </div>
          <div className="flex-1">
            <Input
              type="tel"
              placeholder="Registered Mobile (Optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              leftIcon={<Phone className="size-4 text-slate-400 dark:text-slate-500" />}
              className="font-mono"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            leftIcon={<Search className="size-4" />}
            className="whitespace-nowrap px-6"
          >
            Track Status
          </Button>
        </form>

        {errorMessage && (
          <div className="mt-3 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl text-rose-800 dark:text-rose-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="size-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <div className="flex items-center gap-2">
              {settings.phone && (
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-1 text-[#0059bb] dark:text-blue-400 hover:underline font-bold"
                >
                  <Phone className="size-3.5" />
                  <span>Call {settings.phone}</span>
                </a>
              )}
              {settings.phone && settings.whatsapp && <span className="text-slate-300 dark:text-slate-700">|</span>}
              {settings.whatsapp && (
                <a
                  href={getWhatsAppFallbackUrl(
                    settings.whatsapp,
                    `Hi IT Kingdom, I am having trouble tracking reference number ${refNumber} (Phone: ${phone})`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#25D366] hover:underline font-bold"
                >
                  <MessageCircle className="size-3.5" />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Content Body */}
      <div className="p-6 overflow-y-auto flex-1 space-y-6 max-h-[60vh]">
        <AnimatePresence mode="wait">
          {trackResult?.locked ? (
            <motion.div
              key="locked"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center py-8 space-y-4"
            >
              <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
                <Lock className="size-8 text-rose-600 dark:text-rose-400" />
              </div>
              <h4 className="font-headline font-bold text-xl text-rose-700 dark:text-rose-400">
                Too many attempts, please call us
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                Security threshold reached for this lookup. Please call our central Bengaluru helpdesk or speak directly with an engineer on WhatsApp.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                {settings.phone && (
                  <a
                    href={`tel:${settings.phone}`}
                    className="bg-[#0059bb] hover:bg-[#004493] text-white px-5 py-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-2 transition-colors shadow-xs"
                  >
                    <Phone className="size-4" />
                    <span>Call {settings.phone}</span>
                  </a>
                )}
                {settings.whatsapp && (
                  <a
                    href={getWhatsAppFallbackUrl(
                      settings.whatsapp,
                      `Hi IT Kingdom, my lookup is locked for reference number ${refNumber}. Please help.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#25D366] hover:bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-2 transition-colors shadow-xs"
                  >
                    <MessageCircle className="size-4" />
                    <span>WhatsApp Support</span>
                  </a>
                )}
              </div>
            </motion.div>
          ) : trackResult?.found ? (
            <motion.div
              key="found"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Primary Reference Banner */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="surface" size="default" className="font-mono font-bold text-sm">
                    Ref: {refNumber}
                  </Badge>
                  <Badge
                    variant={
                      currentStatusLabel === 'Completed' || currentStatusLabel === 'Delivered'
                        ? 'success'
                        : 'primary'
                    }
                    size="default"
                    className="font-bold"
                  >
                    {currentStatusLabel}
                  </Badge>
                </div>
                {trackResult.service && (
                  <h4 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100 mt-2">
                    Service: {trackResult.service}
                  </h4>
                )}
              </div>

              {trackResult.updated && (
                <div className="text-left md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Last Status Update:</span>
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{formatTimestamp(trackResult.updated)}</span>
                </div>
              )}
            </div>

            {/* Stepper Progress */}
            <div className="bg-slate-50 dark:bg-slate-900/60 p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  {isOrder ? 'Order Status Workflow' : 'Repair Status'}
                </span>
                <Badge variant="primary" size="sm">
                  Stage {currentStep} of {steps.length}
                </Badge>
              </div>

              <Stepper steps={steps} currentStep={currentStep} />
            </div>

            {/* Status Note */}
            {trackResult.note && (
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0059bb] dark:text-blue-400">
                  <Info className="size-4" />
                  <span>Status Update Note</span>
                </div>
                <p className="text-xs text-slate-900 dark:text-slate-100 leading-relaxed bg-slate-50 dark:bg-slate-950/60 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  {trackResult.note}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              {onOpenPayment && (
                <button
                  type="button"
                  onClick={() => {
                    const token = refNumber;
                    const contact = phone;
                    onClose();
                    onOpenPayment({
                      refNumber: token,
                      phone: sanitizeIndianPhone(contact),
                      description: `Repair Service Payment - ${token}`,
                    });
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#cd4811] to-[#a73400] hover:from-[#a73400] hover:to-[#cd4811] text-white px-5 py-2.5 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  <CreditCard className="size-4" />
                  <span>Pay Online for Repair Ref</span>
                </button>
              )}

              <a
                href={getWhatsAppFallbackUrl(
                  settings.whatsapp || '',
                  `Hi IT Kingdom, I am checking on my repair reference number ${refNumber}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-5 py-2.5 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs"
              >
                <MessageCircle className="size-4" />
                <span>WhatsApp Helpdesk Regarding Reference</span>
              </a>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                className="w-full sm:w-auto"
              >
                Close
              </Button>
            </div>
          </motion.div>
          ) : trackResult?.error ? (
            <motion.div
              key="server-error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center py-12 space-y-3"
            >
              <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                <AlertCircle className="size-8 text-amber-600 dark:text-amber-400" />
              </div>
              <h4 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">
                Tracking Service Temporarily Unavailable
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                We could not connect to the repair status database. Please check your connection or speak directly with our engineers on WhatsApp.
              </p>
              <div className="pt-2 flex justify-center gap-2">
                <a
                  href={getWhatsAppFallbackUrl(
                    settings.whatsapp || '',
                    `Hi IT Kingdom, I encountered an issue connecting to tracking for reference ${refNumber}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs"
                >
                  <MessageCircle className="size-4" />
                  <span>Contact Helpdesk on WhatsApp</span>
                </a>
              </div>
            </motion.div>
          ) : hasSearched ? (
            <motion.div
              key="not-found"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center py-12 space-y-3"
            >
              <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center mx-auto">
                <Search className="size-8 text-[#0059bb] dark:text-blue-400" />
              </div>
              <h4 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">
                No Repair Found
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                No active repair job was found matching Reference Number <strong>{refNumber}</strong> and Phone <strong>{phone}</strong>. Please ensure both fields match your booking receipt.
              </p>
              <div className="pt-2 flex justify-center gap-2">
                <a
                  href={getWhatsAppFallbackUrl(
                    settings.whatsapp || '',
                    `Hi IT Kingdom, I cannot find my repair job with reference number ${refNumber} and phone ${phone}. Please verify.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs"
                >
                  <MessageCircle className="size-4" />
                  <span>Ask Support on WhatsApp</span>
                </a>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="prompt"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-10 space-y-2 text-slate-600 dark:text-slate-400"
            >
              <div className="flex justify-center mb-2"><Icon3D name="token" size={56} glow={true} alt="Track Reference" /></div>
              <h4 className="font-headline font-bold text-base text-slate-900 dark:text-slate-100">
                Enter Your Reference &amp; Phone to Track
              </h4>
              <p className="text-xs max-w-sm mx-auto">
                Enter your reference number provided during booking along with the 10-digit phone number to track live repair status.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Dialog>
  );
};
