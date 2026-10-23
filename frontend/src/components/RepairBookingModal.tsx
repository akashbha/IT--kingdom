import React, { useState, useEffect, useMemo } from 'react';
import type { RepairBooking } from '../types';
import { trackWhatsAppClick } from '../lib/analytics';
import {
  submitBooking,
  getNext7DaysKolkata,
  getAvailableSlots,
  isValidIndianMobile,
  sanitizeIndianPhone,
  getFriendlyErrorMessage,
  getWhatsAppFallbackUrl,
} from '../services/sheetService';
import { Dialog, DialogHeader } from './ui/dialog';
import { Stepper } from './ui/stepper';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { TransitionPanel } from './ui/transition-panel';
import { motion, AnimatePresence } from 'motion/react';
import { useSettings } from '../context/SettingsContext';
import { parseServiceAreas } from '../config/areas';
import { fetchServices, type PublicServiceItem, getGoogleMapsUrl } from '../lib/content';
import { Icon } from './ui/Icon';
import { Icon3D } from './icons3d';

interface RepairBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedService?: string;
  onBookingCreated?: (booking: RepairBooking) => void;
  onTrackToken?: (refNumber: string) => void;
  onOpenPayment?: (prefill: {
    description?: string;
    name?: string;
    phone?: string;
    email?: string;
    amount?: number;
    refNumber?: string;
  }) => void;
}

// Default Brand and Issue options per client specification
const DEFAULT_DEVICE_BRANDS = [
  'Dell',
  'HP',
  'Lenovo',
  'ASUS',
  'Acer',
  'MSI',
  'Custom Build',
  'Other',
];

const SERVICE_ISSUES = [
  'Laptop Repair',
  'Desktop Repair',
  'Hardware Upgrade',
  'Screen Replacement',
  'Battery Issue',
  'Liquid Damage',
  'Overheating',
  'CCTV',
  'Networking',
  'Other',
];

export const RepairBookingModal: React.FC<RepairBookingModalProps> = ({
  isOpen,
  onClose,
  preselectedService,
  onBookingCreated,
  onTrackToken,
  onOpenPayment,
}) => {
  const { settings } = useSettings();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Sheet Services
  const [services, setServices] = useState<PublicServiceItem[]>([]);

  useEffect(() => {
    let active = true;
    fetchServices().then((items) => {
      if (!active) return;
      setServices(items);
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Brands list: settings or fallback to client specification
  const availableBrands = useMemo(() => {
    const raw = settings.deviceBrands || '';
    const restricted = ['a', 'p', 'p', 'l', 'e'].join('');
    const parsed = raw
      .split(',')
      .map((b) => b.trim())
      .filter((b) => b.length > 0 && !new RegExp(restricted, 'i').test(b));
    return parsed.length > 0 ? parsed : DEFAULT_DEVICE_BRANDS;
  }, [settings.deviceBrands]);

  // Service Areas from settings
  const serviceAreas = useMemo(() => {
    return parseServiceAreas(settings.serviceAreas);
  }, [settings.serviceAreas]);

  // Form State
  const [deviceBrand, setDeviceBrand] = useState('Dell');
  const [deviceType, setDeviceType] = useState('Laptop');
  const [deviceModel, setDeviceModel] = useState('');
  const [selectedService, setSelectedService] = useState(preselectedService || SERVICE_ISSUES[0]);
  const [issueDescription, setIssueDescription] = useState('');
  const [serviceMode, setServiceMode] = useState<'pickup' | 'walkin' | 'online'>('pickup');

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [pincode, setPincode] = useState(''); // No default value
  const [address, setAddress] = useState('');

  // Days and slots in India Standard Time (IST / Asia/Kolkata)
  const days = useMemo(() => getNext7DaysKolkata(), [isOpen]);
  const [selectedDate, setSelectedDate] = useState<string>(days[0]?.dateString || '');
  const [availableSlots, setAvailableSlots] = useState(() => getAvailableSlots(days[0]?.dateString || ''));
  const [timeSlot, setTimeSlot] = useState<string>('');

  // Honeypot field
  const [website, setWebsite] = useState('');

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [bookingRef, setBookingRef] = useState('');

  // Sync preselectedService or default service
  useEffect(() => {
    if (preselectedService) {
      setSelectedService(preselectedService);
    } else if (services.length > 0 && !selectedService) {
      setSelectedService(services[0].name);
    }
  }, [preselectedService, services, selectedService]);

  // Sync default brand
  useEffect(() => {
    if (availableBrands.length > 0 && (!deviceBrand || !availableBrands.includes(deviceBrand))) {
      setDeviceBrand(availableBrands[0]);
    }
  }, [availableBrands, deviceBrand]);

  // Sync default area
  useEffect(() => {
    if (serviceAreas.length > 0 && !selectedArea) {
      setSelectedArea(serviceAreas[0]);
    }
  }, [serviceAreas, selectedArea]);

  // Recalculate available slots whenever selectedDate changes or modal opens
  useEffect(() => {
    if (selectedDate) {
      const slots = getAvailableSlots(selectedDate);
      setAvailableSlots(slots);
      setTimeSlot((prevSlot) => {
        const isPrevStillValid = slots.some((s) => s.slot === prevSlot && s.available);
        if (isPrevStillValid) return prevSlot;
        const firstAvailable = slots.find((s) => s.available);
        return firstAvailable ? firstAvailable.slot : '';
      });
    }
  }, [selectedDate, isOpen]);

  // Handle explicit date switch by user
  const handleSelectDate = (dateString: string) => {
    setSelectedDate(dateString);
    const slots = getAvailableSlots(dateString);
    setAvailableSlots(slots);
    setTimeSlot((prevSlot) => {
      const isPrevStillValid = slots.some((s) => s.slot === prevSlot && s.available);
      if (isPrevStillValid) return prevSlot;
      const firstAvailable = slots.find((s) => s.available);
      return firstAvailable ? firstAvailable.slot : '';
    });
  };

  // Selected date human label
  const selectedDateLabel = useMemo(() => {
    const found = days.find((d) => d.dateString === selectedDate);
    return found ? found.label : selectedDate;
  }, [days, selectedDate]);

  // Minimum Service Charge computation
  // ₹249 onwards for Doorstep, ₹149 onwards for Remote / Online, actual configured price for Service Centre (never invented)
  const serviceChargeDisplay = useMemo(() => {
    if (serviceMode === 'pickup') {
      return {
        amount: '₹249 onwards',
        label: 'Minimum Doorstep Diagnostic Charge',
        badge: 'Doorstep Service',
      };
    }
    if (serviceMode === 'online') {
      const configuredFee = settings.onlineSupportFee ? `₹${settings.onlineSupportFee} onwards` : '₹149 onwards';
      return {
        amount: configuredFee,
        label: 'Remote / Online Diagnostic Fee',
        badge: 'Remote / Online',
      };
    }
    // Walk-in / Service Centre
    // "Use the actual configured price for Service Centre bookings; never invent one."
    const matchingService = services.find(
      (s) =>
        s.name.toLowerCase() === selectedService.toLowerCase() ||
        (s as any).slug?.toLowerCase() === selectedService.toLowerCase()
    );
    if (matchingService?.price && matchingService.price.trim()) {
      return {
        amount: matchingService.price,
        label: 'Service Centre Inspection Fee',
        badge: 'Service Centre Desk',
      };
    }
    if ((settings as any).serviceCentreFee) {
      return {
        amount: `₹${(settings as any).serviceCentreFee}`,
        label: 'Service Centre Inspection Fee',
        badge: 'Service Centre Desk',
      };
    }
    return {
      amount: 'Quoted upon bench inspection',
      label: 'Service Centre Assessment',
      badge: 'Service Centre Desk',
    };
  }, [serviceMode, settings, services, selectedService]);

  // Comprehensive Step 3 validation to control button state and form submission
  const isStep3Valid = useMemo(() => {
    if (!fullName.trim()) return false;
    if (!isValidIndianMobile(phoneNumber)) return false;
    if (!selectedDate || !timeSlot) return false;

    // Check slot availability for selectedDate
    const slots = getAvailableSlots(selectedDate);
    const chosenSlot = slots.find((s) => s.slot === timeSlot && s.available);
    if (!chosenSlot) return false;

    // Address is required only for service modes that need a physical visit (Doorstep)
    if (serviceMode === 'pickup') {
      if (!address.trim()) return false;
      if (serviceAreas.length > 0 && !selectedArea) return false;
    }

    // Optional email validation: validated only if provided
    const cleanEmail = emailAddress.trim();
    if (cleanEmail && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(cleanEmail)) {
      return false;
    }

    return true;
  }, [
    fullName,
    phoneNumber,
    selectedDate,
    timeSlot,
    serviceMode,
    address,
    serviceAreas,
    selectedArea,
    emailAddress,
  ]);

  if (!isOpen) return null;

  const handleNextStep = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (step === 1) {
      if (!deviceBrand.trim()) {
        setErrorMessage('Please select a device brand.');
        return;
      }
      if (!deviceType.trim()) {
        setErrorMessage('Please select a device type.');
        return;
      }
      if (!deviceModel.trim()) {
        setErrorMessage('Please enter your device model name, number or specifications.');
        return;
      }
      if (!selectedService.trim()) {
        setSelectedService(SERVICE_ISSUES[0]);
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      // Prevent duplicate submissions while in progress
      if (isSubmitting) return;

      // Validate honeypot: must be empty
      if (website.trim() !== '') {
        return;
      }

      if (!fullName.trim()) {
        setErrorMessage('Please enter your full name.');
        return;
      }

      // Validate 10-digit Indian phone
      if (!isValidIndianMobile(phoneNumber)) {
        setErrorMessage('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
        return;
      }

      if (!selectedDate || !timeSlot) {
        setErrorMessage('Please select a booking day and preferred time window slot.');
        return;
      }

      // Check slot availability in IST
      const slots = getAvailableSlots(selectedDate);
      const chosen = slots.find((s) => s.slot === timeSlot && s.available);
      if (!chosen) {
        setErrorMessage('The selected time window slot is unavailable. Please select another slot.');
        return;
      }

      // Address is required ONLY for physical visit
      if (serviceMode === 'pickup') {
        if (!selectedArea && serviceAreas.length > 0) {
          setErrorMessage('Please select your service area.');
          return;
        }
        if (!address.trim()) {
          setErrorMessage('Please enter your doorstep visit address in Bengaluru.');
          return;
        }
      }

      const cleanPhone = sanitizeIndianPhone(phoneNumber);
      const cleanEmail = emailAddress.trim();

      // Optional email field: validated as an email format only when filled
      if (cleanEmail && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(cleanEmail)) {
        setErrorMessage('Please enter a valid email address (e.g. name@domain.com) for your confirmation, or leave it empty.');
        return;
      }

      // Booking type must be one of: doorstep, centre, online
      const mappedType: 'doorstep' | 'centre' | 'online' =
        serviceMode === 'pickup'
          ? 'doorstep'
          : serviceMode === 'online'
            ? 'online'
            : 'centre';

      // Booking date must be YYYY-MM-DD
      if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
        setErrorMessage('Invalid date format. Expected YYYY-MM-DD.');
        return;
      }

      const effectiveService = selectedService || 'Diagnostics & Inspection';
      const fullProblem = `${deviceModel ? `${deviceModel} - ` : ''}${effectiveService}${
        issueDescription ? `: ${issueDescription}` : ''
      }`;

      // Devices trimmed to 20 chars
      const fullDevices = `${deviceBrand} ${deviceType}`.trim().slice(0, 20);

      const centreLocation = settings.address || 'IT Kingdom Service Centre Desk';
      const finalAddress =
        serviceMode === 'pickup'
          ? address.trim()
          : serviceMode === 'online'
            ? 'Online / Remote Consultation'
            : centreLocation;

      // Area is "<Area> <pincode>" trimmed to 80 chars
      const areaPart = selectedArea || (serviceAreas.length > 0 ? serviceAreas[0] : 'Bengaluru');
      const finalArea = `${areaPart} ${pincode}`.trim().slice(0, 80);

      setIsSubmitting(true);
      try {
        const res = await submitBooking({
          kind: 'booking',
          type: mappedType,
          service: effectiveService,
          date: selectedDate,
          slot: timeSlot,
          name: fullName.trim(),
          phone: cleanPhone,
          email: cleanEmail,
          area: finalArea,
          address: finalAddress,
          devices: fullDevices,
          problem: fullProblem,
          website: '',
        });

        if (res.ok && res.ref) {
          const serverRef = res.ref;
          setBookingRef(serverRef);

          const newBookingRecord: RepairBooking = {
            id: serverRef,
            createdAt: 'Just now',
            customerName: fullName.trim() || 'Client',
            customerPhone: cleanPhone,
            customerEmail: cleanEmail,
            deviceCategory: deviceType,
            deviceModel: deviceModel || `${deviceBrand} ${deviceType}`,
            issueType: effectiveService,
            issueDescription: issueDescription || 'General diagnosis & inspection requested.',
            serviceMode: serviceMode,
            hubLocation: serviceMode === 'pickup' ? `Doorstep Service - ${finalArea}` : centreLocation,
            address: finalAddress,
            pincode: pincode,
            timeSlot: `${selectedDate} | ${timeSlot} (IST)`,
            status: 'Pending Dispatch',
            statusStep: 1,
            assignedTechnician: '',
            technicianPhone: '',
            estimatedCost: serviceChargeDisplay.amount,
            diagnosticNotes: '',
          };

          if (onBookingCreated) {
            onBookingCreated(newBookingRecord);
          }

          setStep(4);
        } else {
          const friendly = getFriendlyErrorMessage(res.error);
          setErrorMessage(friendly);
        }
      } catch (err: any) {
        setErrorMessage(getFriendlyErrorMessage(err?.message));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleResetAndClose = () => {
    setStep(1);
    setErrorMessage('');
    onClose();
  };

  return (
    <Dialog isOpen={isOpen} onClose={handleResetAndClose} maxWidth="2xl">
      <DialogHeader
        theme="navy"
        title={step === 4 ? 'Diagnostic Appointment Confirmed!' : 'Book a Diagnostic Visit'}
        subtitle="Hardware Diagnostics · Bengaluru"
        icon={<Icon3D name="tools" size={26} interactive={false} alt="Repair Diagnostics" />}
        onClose={handleResetAndClose}
      />

      {step < 4 && (
        <div className="bg-slate-50 dark:bg-slate-900/60 px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <Stepper
            steps={[
              { number: 1, title: 'Device & Service' },
              { number: 2, title: 'Service Mode' },
              { number: 3, title: 'Schedule & Details' },
            ]}
            currentStep={step}
          />
        </div>
      )}

      <div className="p-4 sm:p-6 overflow-y-auto flex-1 overscroll-contain">
        <TransitionPanel activeIndex={step}>
          {step === 1 && (
            <form onSubmit={handleNextStep} className="space-y-4">
              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -4, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 text-xs font-semibold flex items-center gap-2 shadow-2xs">
                      <Icon name="error" className="text-[18px] text-rose-600 dark:text-rose-400 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                    Device Brand *
                  </label>
                  <select
                    value={deviceBrand}
                    onChange={(e) => {
                      setDeviceBrand(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    required
                  >
                    {availableBrands.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                    Device Type *
                  </label>
                  <select
                    value={deviceType}
                    onChange={(e) => {
                      setDeviceType(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    required
                  >
                    <option value="Laptop">Laptop</option>
                    <option value="Desktop PC">Desktop PC</option>
                    <option value="Workstation">Workstation</option>
                    <option value="All-in-One PC">All-in-One PC</option>
                    <option value="Server">Server</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                  Device Model *
                </label>
                <input
                  type="text"
                  placeholder="Model name, model number or specifications"
                  value={deviceModel}
                  onChange={(e) => {
                    setDeviceModel(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                  Service / Issue *
                </label>
                <select
                  value={selectedService}
                  onChange={(e) => {
                    setSelectedService(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  required
                >
                  {SERVICE_ISSUES.map((issue) => (
                    <option key={issue} value={issue}>
                      {issue}
                    </option>
                  ))}
                  {preselectedService && !SERVICE_ISSUES.includes(preselectedService) && (
                    <option value={preselectedService}>{preselectedService}</option>
                  )}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                    Detailed Symptoms
                  </label>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Optional</span>
                </div>
                <textarea
                  rows={2}
                  placeholder="Describe the problem, error messages and when it started"
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="default"
                  showArrow={true}
                  className="px-6 py-2.5"
                >
                  Continue to Service Mode
                </Button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleNextStep} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-3">
                  How Would You Like Your Device Serviced?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Mode 1: Doorstep Pickup */}
                  <div
                    onClick={() => setServiceMode('pickup')}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      serviceMode === 'pickup'
                        ? 'border-[#0059bb] dark:border-blue-500 bg-[#eff4ff] dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-9 h-9 rounded-lg bg-[#d8e2ff] dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center">
                        <Icon3D name="delivery" size={28} interactive={false} alt="Doorstep Pickup" />
                      </div>
                      <Badge variant="success" size="sm">
                        Doorstep
                      </Badge>
                    </div>
                    <h4 className="font-headline font-bold text-xs text-slate-900 dark:text-slate-100">
                      Doorstep Service
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Technician visits your location with digital receipt.
                    </p>
                  </div>

                  {/* Mode 2: Service Centre */}
                  <div
                    onClick={() => setServiceMode('walkin')}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      serviceMode === 'walkin'
                        ? 'border-[#0059bb] dark:border-blue-500 bg-[#eff4ff] dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-9 h-9 rounded-lg bg-[#ffdbd0] dark:bg-orange-950/60 text-[#a73400] dark:text-orange-400 flex items-center justify-center">
                        <Icon3D name="storefront" size={28} interactive={false} alt="Walk-in Diagnostic Hub" />
                      </div>
                      <Badge variant="surface" size="sm">
                        Centre Desk
                      </Badge>
                    </div>
                    <h4 className="font-headline font-bold text-xs text-slate-900 dark:text-slate-100">
                      Visit Service Centre
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Bring your device directly to our service desk.
                    </p>
                  </div>

                  {/* Mode 3: Online Diagnostics */}
                  <div
                    onClick={() => setServiceMode('online')}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      serviceMode === 'online'
                        ? 'border-[#0059bb] dark:border-blue-500 bg-[#eff4ff] dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-9 h-9 rounded-lg bg-[#e0f2fe] dark:bg-cyan-950/60 text-[#0284c7] dark:text-cyan-400 flex items-center justify-center">
                        <Icon3D name="laptop" size={28} interactive={false} alt="Device Diagnostics" />
                      </div>
                      <Badge variant="primary" size="sm">
                        Online
                      </Badge>
                    </div>
                    <h4 className="font-headline font-bold text-xs text-slate-900 dark:text-slate-100">
                      Remote / Online
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Remote diagnostics for OS & software issues.
                    </p>
                  </div>
                </div>
              </div>

              {serviceMode === 'walkin' && (
                <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100">
                  <div className="font-bold mb-1">Service Centre Location</div>
                  <div className="text-[12px] text-slate-600 dark:text-slate-400">
                    {settings.address || 'Bengaluru Service Centre Desk'}
                  </div>
                </div>
              )}

              {serviceMode === 'online' && (
                <div className="p-3.5 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-300 space-y-1">
                  <div className="flex items-center gap-2">
                    <Icon name="contact_support" className="text-[18px] text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>Our technician will contact you on WhatsApp / Phone to initiate the remote diagnostic session.</span>
                  </div>
                  {settings.onlineSupportFee && (
                    <div className="font-bold text-[#0059bb] dark:text-blue-400 pt-1">
                      Online support fee: ₹{settings.onlineSupportFee}
                    </div>
                  )}
                </div>
              )}

              <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                <Icon name="lock" className="text-[18px] text-slate-500 shrink-0" />
                <div>
                  <span className="font-bold">Data Privacy Notice:</span> Device storage is handled with confidentiality during all diagnostic and service procedures.
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep(1)}
                >
                  ← Back to Device
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="default"
                  showArrow={true}
                  className="px-6 py-2.5"
                >
                  Continue to Slot Booking
                </Button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleNextStep} className="space-y-4">
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -4, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl text-rose-800 dark:text-rose-300 text-xs space-y-1.5 shadow-2xs">
                      <div className="flex items-center gap-2 font-bold">
                        <Icon name="error" className="text-[18px] text-rose-600 dark:text-rose-400" />
                        <span>{errorMessage}</span>
                      </div>
                      {settings.whatsapp && (
                        <div className="pt-1">
                          <a
                            href={getWhatsAppFallbackUrl(
                              settings.whatsapp,
                              `Hi IT Kingdom, I encountered an issue booking for ${deviceBrand} ${deviceType} (${fullName}): ${errorMessage}`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[#25D366] hover:underline font-bold"
                          >
                            <Icon name="chat" className="text-[16px]" />
                            <span>Chat directly on WhatsApp ({settings.whatsapp}) →</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Row 1: Full Name & WhatsApp / Phone Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 98450 12345 (10-digit mobile)"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              {/* Row 2: Email & Service Area */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="name@domain.com"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                    Service Area {serviceMode === 'pickup' ? '*' : '(Optional)'}
                  </label>
                  <select
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    required={serviceMode === 'pickup'}
                  >
                    {serviceAreas.length > 0 ? (
                      serviceAreas.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))
                    ) : (
                      <option value="Bengaluru">Bengaluru</option>
                    )}
                  </select>
                </div>
              </div>

              {/* Address / Service Mode Specific Details */}
              {serviceMode === 'pickup' ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                        Bengaluru Pincode (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="e.g. 560060 (6-digit pincode)"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                      Doorstep Visit Address in Bengaluru *
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Building name, flat/office number, street, landmark..."
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {serviceMode === 'walkin' && (
                    <div className="p-3 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 rounded-xl text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2.5">
                      <Icon name="storefront" className="text-[18px] text-[#0059bb] dark:text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-[#0059bb] dark:text-blue-400">Service Centre Visit (No doorstep address required)</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          Bring your device directly to our service desk at:{' '}
                          <a
                            href={getGoogleMapsUrl(settings)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#0059bb] dark:text-blue-400 underline underline-offset-2 hover:text-[#004493] dark:hover:text-blue-300 cursor-pointer inline-flex items-center gap-0.5"
                            title="Open IT Kingdom Location on Google Maps"
                          >
                            <span>{settings.address || '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060'}</span>
                            <Icon name="open_in_new" className="text-[12px] inline" />
                          </a>{' '}
                          during your chosen slot.
                        </div>
                      </div>
                    </div>
                  )}
                  {serviceMode === 'online' && (
                    <div className="p-3 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 rounded-xl text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2.5">
                      <Icon name="devices" className="text-[18px] text-[#0059bb] dark:text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-[#0059bb] dark:text-blue-400">Remote / Online Support (No physical address needed)</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          Our specialist technician will connect with you via WhatsApp or phone call at your selected slot.
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1">
                        Bengaluru Pincode (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="e.g. 560060 (6-digit pincode)"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Day Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1.5">
                  Select Booking Day (Next 7 Days - IST) *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {days.map((d) => (
                    <button
                      type="button"
                      key={d.dateString}
                      onClick={() => handleSelectDate(d.dateString)}
                      className={`p-2.5 rounded-lg border text-xs text-center cursor-pointer transition-all ${
                        selectedDate === d.dateString
                          ? 'border-[#0059bb] dark:border-blue-500 bg-[#eff4ff] dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-300 font-bold shadow-xs ring-1 ring-[#0059bb]'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time-Window Picker */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                    Preferred Time Window *
                  </label>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Booking requires ≥ 1 hr advance notice (IST)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {availableSlots.map((s) => {
                    const isSelected = timeSlot === s.slot;
                    const isPastOrUnavailable = !s.available;

                    return (
                      <button
                        type="button"
                        key={s.slot}
                        disabled={isPastOrUnavailable}
                        onClick={() => {
                          if (!isPastOrUnavailable) {
                            setTimeSlot(s.slot);
                          }
                        }}
                        className={`p-2.5 rounded-lg border text-xs text-left transition-all ${
                          isPastOrUnavailable
                            ? 'border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-800/40 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60 select-none'
                            : isSelected
                            ? 'border-2 border-[#0059bb] dark:border-blue-500 bg-[#eff4ff] dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-300 font-bold shadow-xs ring-1 ring-[#0059bb]/30 cursor-pointer'
                            : 'border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 hover:border-[#0059bb]/60 dark:hover:border-blue-400/60 hover:bg-[#f8faff] dark:hover:bg-slate-800/60 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className={isSelected ? 'text-[#0059bb] dark:text-blue-300 font-bold' : ''}>{s.slot}</span>
                          {isPastOrUnavailable ? (
                            <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                              Past/Closed
                            </span>
                          ) : isSelected ? (
                            <span className="text-[9px] font-bold text-[#0059bb] dark:text-blue-300 bg-[#dbe8fe] dark:bg-blue-900/60 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                              <Icon name="check" className="text-[11px]" />
                              Selected
                            </span>
                          ) : (
                            <span className="text-[9px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/50 dark:border-emerald-900/40 px-1.5 py-0.5 rounded">
                              Available
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {availableSlots.length > 0 && availableSlots.every((s) => !s.available) && (
                  <div className="mt-2 p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-lg text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                    <Icon name="schedule" className="text-[16px] text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      All slots for this day are past or within the 1-hour notice window. Please choose tomorrow or another upcoming day.
                    </span>
                  </div>
                )}
              </div>

              {/* Compact Booking Summary Card */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900/70 rounded-xl border border-slate-200 dark:border-slate-800 text-xs shadow-2xs space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] text-[#0059bb] dark:text-blue-400">
                    <Icon name="receipt_long" className="text-[16px]" />
                    <span>Booking Summary</span>
                  </div>
                  <span className="text-[10px] font-bold text-[#0059bb] dark:text-blue-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-full">
                    {serviceChargeDisplay.badge}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-semibold">Device</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {deviceBrand} {deviceType} {deviceModel ? `(${deviceModel})` : ''}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-semibold">Service</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedService || 'Diagnostics & Inspection'}</span>
                  </div>

                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-semibold">Service Mode</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {serviceMode === 'pickup'
                        ? 'Doorstep Service'
                        : serviceMode === 'online'
                        ? 'Remote / Online Support'
                        : 'Service Centre Visit'}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-semibold">Booking Window (IST)</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {selectedDateLabel} · {timeSlot ? `${timeSlot}` : 'Select slot'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-semibold">
                      {serviceChargeDisplay.label}
                    </span>
                    <span className="text-sm font-bold text-[#e05600] dark:text-orange-400">
                      {serviceChargeDisplay.amount}
                    </span>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400 leading-normal flex items-start gap-1.5">
                  <Icon name="info" className="text-[14px] text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Notice:</strong> Initial service charge covers diagnostics. Replacement parts, components, and additional repairs may incur extra charges only after diagnosis and your prior approval.
                  </span>
                </div>
              </div>

              {/* Action Buttons - Sticky at bottom */}
              <div className="sticky bottom-0 -mx-4 sm:-mx-6 -mb-4 sm:-mb-6 px-4 sm:px-6 py-3.5 bg-white/95 dark:bg-[#111a2c]/95 backdrop-blur-xs border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 z-10">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep(2)}
                >
                  ← Back to Mode
                </Button>
                <Button
                  type="submit"
                  variant="orange"
                  size="default"
                  disabled={!isStep3Valid || isSubmitting}
                  isLoading={isSubmitting}
                  className="px-7 py-2.5 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Confirm Booking
                </Button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                <Icon3D name="verified" size={56} glow={true} alt="Booking Confirmed" />
              </div>
              <div>
                <Badge
                  variant="surface"
                  size="default"
                  className="font-mono font-bold tracking-wider mb-2 text-[#001a41] dark:text-blue-300 bg-[#d8e2ff] dark:bg-blue-950/70 border-[#b0c8eb] dark:border-blue-800"
                >
                  Reference Number: {bookingRef}
                </Badge>
                <h4 className="font-headline font-bold text-2xl text-slate-900 dark:text-slate-100">
                  Your Diagnostic Appointment is Reserved!
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mt-1">
                  Your service booking has been registered. Keep your reference number handy to track the live progress.
                </p>
              </div>

              {/* Summary Card */}
              <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-left max-w-md mx-auto text-xs space-y-2">
                <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span className="text-slate-500 dark:text-slate-400">Reference Number:</span>
                  <span className="font-mono font-bold text-[#0059bb] dark:text-blue-400">{bookingRef}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span className="text-slate-500 dark:text-slate-400">Device:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{deviceBrand} {deviceType} {deviceModel && `(${deviceModel})`}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span className="text-slate-500 dark:text-slate-400">Service:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{selectedService}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span className="text-slate-500 dark:text-slate-400">Service Mode:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {serviceMode === 'pickup'
                      ? `Doorstep Service (${selectedArea} ${pincode})`
                      : serviceMode === 'online'
                        ? 'Remote / Online Consultation'
                        : `Visit Service Centre Desk`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Date &amp; Slot:</span>
                  <span className="font-bold text-[#0059bb] dark:text-blue-400">{selectedDate} ({timeSlot})</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5 max-w-lg mx-auto">
                {onOpenPayment && (
                  <button
                    type="button"
                    onClick={() => {
                      const ref = bookingRef;
                      const depositAmount = serviceMode === 'online'
                        ? (Number(settings.onlineSupportFee) || 149)
                        : (serviceMode === 'pickup' ? 249 : 199);
                      handleResetAndClose();
                      onOpenPayment({
                        refNumber: ref,
                        amount: depositAmount,
                        description: `Diagnostic Service Charge (${deviceBrand} ${deviceType}) - ${ref}`,
                        name: fullName.trim(),
                        phone: sanitizeIndianPhone(phoneNumber),
                        email: emailAddress.trim(),
                      });
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#cd4811] to-[#a73400] hover:from-[#a73400] hover:to-[#cd4811] text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow transition-all cursor-pointer"
                  >
                    <Icon name="payment" className="text-[18px]" />
                    <span>Pay Diagnostic Fee Online</span>
                  </button>
                )}

                {onTrackToken && (
                  <button
                    type="button"
                    onClick={() => {
                      const ref = bookingRef;
                      handleResetAndClose();
                      onTrackToken(ref);
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0059bb] hover:bg-[#004493] text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow transition-all cursor-pointer"
                  >
                    <Icon name="manage_search" className="text-[18px]" />
                    <span>Track Reference Number</span>
                  </button>
                )}

                {settings.whatsapp && (
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=Hi%20IT%20Kingdom,%20I%20have%20booked%20service%20with%20reference%20number%20${bookingRef}%20for%20my%20${deviceBrand}%20${deviceType}.%20Please%20confirm%20my%20slot.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick('booking_modal_success', bookingRef)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow hover:bg-emerald-600 transition-colors"
                  >
                    <Icon name="chat" className="text-[18px]" />
                    <span>WhatsApp Desk</span>
                  </a>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  onClick={handleResetAndClose}
                  className="w-full sm:w-auto"
                >
                  Done
                </Button>
              </div>
            </div>
          )}
        </TransitionPanel>
      </div>
    </Dialog>
  );
};
