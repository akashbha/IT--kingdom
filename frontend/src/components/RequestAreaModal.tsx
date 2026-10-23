import React, { useState, useEffect, useId } from 'react';
import { Dialog, DialogHeader } from './ui/dialog';
import {
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Phone,
  User,
  Wrench,
  Navigation,
  FileText,
  Mail,
  Home,
  MessageSquare,
} from 'lucide-react';
import { fetchServices, resolveWhatsAppNumber } from '../lib/content';
import { useSettings } from '../context/SettingsContext';
import {
  isValidIndianMobile,
  submitServiceAreaRequest,
  getFriendlyErrorMessage,
  type ServiceAreaRequestPayload,
} from '../services/sheetService';

interface RequestAreaModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultArea?: string;
}

const FALLBACK_SERVICES = [
  'Laptop Repair',
  'Desktop Repair',
  'Hardware Upgrade',
  'Screen Replacement',
  'Battery Issue',
  'Liquid Damage',
  'Overheating',
  'Networking',
  'Other',
];

const SERVICE_MODES: Array<{
  id: ServiceAreaRequestPayload['mode'];
  label: string;
  hint: string;
}> = [
  {
    id: 'doorstep',
    label: 'Doorstep Visit',
    hint: 'Technician dispatches to your residential or office location',
  },
  {
    id: 'centre',
    label: 'Service Centre Visit',
    hint: 'Drop off and walk-in assessment at our Kengeri desk',
  },
  {
    id: 'online',
    label: 'Remote / Online Support',
    hint: 'Guided software, driver, and remote diagnosis',
  },
  {
    id: 'unsure',
    label: 'Unsure / Need Advice',
    hint: 'Our team will review your symptoms and suggest the ideal mode',
  },
];

export const RequestAreaModal: React.FC<RequestAreaModalProps> = ({
  isOpen,
  onClose,
  defaultArea = '',
}) => {
  const { settings } = useSettings();
  const whatsappNumber = resolveWhatsAppNumber(settings);
  const formId = useId();

  // Form fields
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [area, setArea] = useState(defaultArea);
  const [pincode, setPincode] = useState('');
  const [selectedService, setSelectedService] = useState(FALLBACK_SERVICES[0]);
  const [serviceMode, setServiceMode] = useState<ServiceAreaRequestPayload['mode']>('doorstep');
  const [address, setAddress] = useState('');
  const [details, setDetails] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  // Service options from live catalog
  const [serviceCatalog, setServiceCatalog] = useState<string[]>(FALLBACK_SERVICES);

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedData, setSubmittedData] = useState<{
    area: string;
    pincode: string;
    phone: string;
  } | null>(null);

  // Load published services dynamically
  useEffect(() => {
    let active = true;
    fetchServices()
      .then((items) => {
        if (!active || !items || items.length === 0) return;
        const names = items
          .map((s) => s.name.trim())
          .filter(Boolean)
          .filter((name) => !/cctv/i.test(name)); // Exclude CCTV per client instruction

        if (names.length > 0) {
          const combined = Array.from(new Set([...names, 'Other']));
          setServiceCatalog(combined);
          if (!selectedService || !combined.includes(selectedService)) {
            setSelectedService(combined[0]);
          }
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Update defaultArea if prop changes
  useEffect(() => {
    if (defaultArea) {
      setArea(defaultArea);
    }
  }, [defaultArea]);

  const handleResetAndClose = () => {
    if (isSubmitting) return;
    setIsSuccess(false);
    setErrorMessage('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSuccess) return;

    setErrorMessage('');

    // Honeypot check
    if (websiteHoneypot) {
      setIsSuccess(true);
      return;
    }

    // Validation
    const cleanName = fullName.trim();
    if (!cleanName || cleanName.length < 2) {
      setErrorMessage('Please enter your full name (minimum 2 characters).');
      return;
    }

    const cleanPhone = phoneNumber.trim();
    if (!isValidIndianMobile(cleanPhone)) {
      setErrorMessage('Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).');
      return;
    }

    const cleanArea = area.trim();
    if (!cleanArea || cleanArea.length < 2) {
      setErrorMessage('Please enter your area or locality in Bengaluru.');
      return;
    }

    const cleanPin = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setErrorMessage('Please enter a valid 6-digit Indian PIN code (e.g. 560060).');
      return;
    }

    if (!selectedService) {
      setErrorMessage('Please select the service required.');
      return;
    }

    // Optional email validation
    const cleanEmail = emailAddress.trim();
    if (cleanEmail && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address or leave it blank.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await submitServiceAreaRequest({
        name: cleanName,
        phone: cleanPhone,
        area: cleanArea,
        pincode: cleanPin,
        service: selectedService,
        mode: serviceMode,
        address: address.trim(),
        details: details.trim(),
        email: cleanEmail,
        website: '',
      });

      if (res && res.ok) {
        setSubmittedData({
          area: cleanArea,
          pincode: cleanPin,
          phone: cleanPhone,
        });
        setIsSuccess(true);
      } else {
        const friendly = getFriendlyErrorMessage(res?.error);
        setErrorMessage(friendly);
      }
    } catch (err: any) {
      setErrorMessage(getFriendlyErrorMessage(err?.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={handleResetAndClose} maxWidth="xl">
      <DialogHeader
        theme="navy"
        title={isSuccess ? 'Area Request Received' : 'Request Service in My Area'}
        subtitle={
          isSuccess
            ? 'IT Kingdom · Bengaluru Coverage Desk'
            : 'Check service coverage and doorstep dispatch for your locality'
        }
        icon={<MapPin className="size-5" />}
        onClose={handleResetAndClose}
      />

      <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
        {isSuccess ? (
          <div className="space-y-6 py-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-center">
              <CheckCircle2 className="size-8" />
            </div>

            <div className="text-center space-y-3 max-w-lg mx-auto">
              <h3 className="font-headline font-bold text-xl text-slate-900 dark:text-slate-100">
                Request Successfully Logged
              </h3>
              {/* Exact required confirmation message from specification */}
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 rounded-xl font-medium">
                Thank you! Your request has been received. Our team will check service availability
                for your location and contact you. This request does not guarantee service
                availability or confirm a booking.
              </p>
            </div>

            {submittedData && (
              <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs space-y-2 max-w-lg mx-auto">
                <div className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px] border-b border-slate-200 dark:border-slate-800 pb-1 mb-2">
                  Request Summary
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Locality / Area:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{submittedData.area}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>PIN Code:</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {submittedData.pincode}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Contact Number:</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {submittedData.phone}
                  </span>
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center max-w-lg mx-auto">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
              {whatsappNumber && (
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    `Hello IT Kingdom, I submitted a service area request for ${submittedData?.area || 'my area'} (PIN: ${submittedData?.pincode || ''}). Could you check technician availability?`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
                >
                  <MessageSquare className="size-4" />
                  <span>Message on WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Context Note */}
            <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 rounded-xl p-3.5 text-xs text-[#0059bb] dark:text-blue-400 flex items-start gap-2.5">
              <Navigation className="size-4 text-[#0059bb] dark:text-blue-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Tell us your location and the service you need. Our team will verify technical
                feasibility, technician route coverage, and contact you with pickup or diagnostic
                options.
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div
                role="alert"
                className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl p-3 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2"
              >
                <AlertCircle className="size-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">{errorMessage}</span>
              </div>
            )}

            {/* Hidden Honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor={`${formId}-website`}>Leave this field empty</label>
              <input
                id={`${formId}-website`}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteHoneypot}
                onChange={(e) => setWebsiteHoneypot(e.target.value)}
              />
            </div>

            {/* Contact Details Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={`${formId}-name`}
                  className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1"
                >
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input
                    id={`${formId}-name`}
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="Enter your name"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${formId}-phone`}
                  className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1"
                >
                  Phone / WhatsApp <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input
                    id={`${formId}-phone`}
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>
            </div>

            {/* Location Row: Area & PIN Code */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={`${formId}-area`}
                  className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1"
                >
                  Area / Locality <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input
                    id={`${formId}-area`}
                    type="text"
                    required
                    value={area}
                    onChange={(e) => {
                      setArea(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="e.g. Vijayanagar, Banashankari, Whitefield"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${formId}-pincode`}
                  className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1"
                >
                  6-Digit Indian PIN Code <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input
                    id={`${formId}-pincode`}
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setPincode(v);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="e.g. 560040"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>
            </div>

            {/* Service Required */}
            <div>
              <label
                htmlFor={`${formId}-service`}
                className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1"
              >
                Service Required <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Wrench className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                <select
                  id={`${formId}-service`}
                  value={selectedService}
                  onChange={(e) => {
                    setSelectedService(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  required
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb] cursor-pointer"
                >
                  {serviceCatalog.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Preferred Service Mode */}
            <div>
              <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-2">
                Preferred Service Mode <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SERVICE_MODES.map((mode) => {
                  const isSelected = serviceMode === mode.id;
                  return (
                    <label
                      key={mode.id}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#0059bb] dark:border-blue-500 bg-[#eff4ff] dark:bg-blue-950/60 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{mode.label}</span>
                        <input
                          type="radio"
                          name="serviceMode"
                          value={mode.id}
                          checked={isSelected}
                          onChange={() => setServiceMode(mode.id)}
                          className="text-[#0059bb] focus:ring-[#0059bb]"
                        />
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-normal">{mode.hint}</p>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Optional Full Address */}
            <div>
              <label
                htmlFor={`${formId}-address`}
                className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1"
              >
                Full Address <span className="text-slate-400 font-normal lowercase">(optional)</span>
              </label>
              <div className="relative">
                <Home className="absolute left-3 top-3 size-4 text-slate-400" />
                <textarea
                  id={`${formId}-address`}
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Apartment / building name, street name, landmark"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>
            </div>

            {/* Optional Email & Additional Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={`${formId}-email`}
                  className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1"
                >
                  Email Address <span className="text-slate-400 font-normal lowercase">(optional)</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input
                    id={`${formId}-email`}
                    type="email"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="For confirmation copy"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${formId}-details`}
                  className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1"
                >
                  Additional Details <span className="text-slate-400 font-normal lowercase">(optional)</span>
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input
                    id={`${formId}-details`}
                    type="text"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Device model, problem symptoms, or notes"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 text-center sm:text-left">
                Submission sends your request to our coverage dispatch desk.
              </span>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-[#ea580c] hover:bg-[#d44d08] text-white text-xs font-bold transition-all shadow-xs hover:shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>Checking Availability...</span>
                    </>
                  ) : (
                    <span>Submit Area Request</span>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </Dialog>
  );
};

export default RequestAreaModal;
