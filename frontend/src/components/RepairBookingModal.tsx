import React, { useState, useEffect } from 'react';
import type { RepairBooking } from '../types';
import { trackWhatsAppClick } from '../lib/analytics';
import {
  isSheetConnected,
  submitBooking,
  getNext7DaysKolkata,
  getAvailableSlots,
  isValidIndianMobile,
  sanitizeIndianPhone,
  getFriendlyErrorMessage,
  getWhatsAppFallbackUrl,
  NOT_CONNECTED_MSG,
} from '../services/sheetService';
import { Dialog, DialogHeader } from './ui/dialog';
import { Stepper } from './ui/stepper';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { TransitionPanel } from './ui/transition-panel';
import { motion, AnimatePresence } from 'motion/react';
import { useSettings } from '../context/SettingsContext';

interface RepairBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedService?: string;
  onBookingCreated?: (booking: RepairBooking) => void;
  onTrackToken?: (refNumber: string) => void;
}

export const RepairBookingModal: React.FC<RepairBookingModalProps> = ({
  isOpen,
  onClose,
  preselectedService,
  onBookingCreated,
  onTrackToken,
}) => {
  const { settings } = useSettings();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [deviceType, setDeviceType] = useState('Apple MacBook');
  const [deviceModel, setDeviceModel] = useState('');
  const [issueType, setIssueType] = useState(preselectedService || 'Screen Cracked / Flickering');
  const [issueDescription, setIssueDescription] = useState('');
  const [serviceMode, setServiceMode] = useState<'pickup' | 'walkin' | 'online'>('pickup');
  const [hubChoice, setHubChoice] = useState('Indiranagar 100ft Rd Hub');

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('560038');

  // Days and slots in Asia/Kolkata timezone
  const days = getNext7DaysKolkata();
  const [selectedDate, setSelectedDate] = useState<string>(days[0]?.dateString || '');
  const [availableSlots, setAvailableSlots] = useState(() => getAvailableSlots(days[0]?.dateString || ''));
  const [timeSlot, setTimeSlot] = useState<string>('');

  // Honeypot field
  const [website, setWebsite] = useState('');

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [bookingRef, setBookingRef] = useState('');

  // Update slots when selectedDate changes or modal opens
  useEffect(() => {
    if (selectedDate) {
      const slots = getAvailableSlots(selectedDate);
      setAvailableSlots(slots);
      const firstAvailable = slots.find((s) => s.available);
      if (firstAvailable) {
        setTimeSlot(firstAvailable.slot);
      } else {
        setTimeSlot('');
      }
    }
  }, [selectedDate, isOpen]);

  if (!isOpen) return null;

  const handleNextStep = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      // Validate honeypot: must be empty
      if (website.trim() !== '') {
        return;
      }

      // Validate 10-digit Indian phone
      if (!isValidIndianMobile(phoneNumber)) {
        setErrorMessage('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
        return;
      }

      if (!timeSlot) {
        setErrorMessage('Please select an available time window slot.');
        return;
      }

      const cleanPhone = sanitizeIndianPhone(phoneNumber);
      const cleanEmail = emailAddress.trim();

      // Optional email field: validated as an email format only when filled
      if (cleanEmail && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(cleanEmail)) {
        setErrorMessage('Please enter a valid email address (e.g. name@example.com) for your confirmation, or leave it empty.');
        return;
      }

      // Booking type must be one of: doorstep, centre, online
      const mappedType: 'doorstep' | 'centre' | 'online' =
        serviceMode === 'pickup'
          ? 'doorstep'
          : serviceMode === 'online'
            ? 'online'
            : 'centre';

      if (!['doorstep', 'centre', 'online'].includes(mappedType)) {
        setErrorMessage('Invalid booking type. Must be doorstep, centre, or online.');
        return;
      }

      // Booking date must be YYYY-MM-DD
      if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
        setErrorMessage('Invalid date format. Expected YYYY-MM-DD.');
        return;
      }

      const fullProblem = `${deviceModel ? `${deviceModel} - ` : ''}${issueType}${
        issueDescription ? `: ${issueDescription}` : ''
      }`;
      const fullDevices = deviceModel ? `${deviceType} (${deviceModel})` : deviceType;
      const finalAddress =
        serviceMode === 'pickup'
          ? address
          : serviceMode === 'online'
            ? 'Online / Remote Consultation'
            : hubChoice;
      const finalArea = pincode || 'Bengaluru';

      setIsSubmitting(true);
      try {
        const res = await submitBooking({
          kind: 'booking',
          type: mappedType,
          service: deviceType,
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
            customerName: fullName.trim() || 'Walk-in Client',
            customerPhone: cleanPhone,
            customerEmail: cleanEmail,
            deviceCategory: deviceType,
            deviceModel: deviceModel || `${deviceType} Unit`,
            issueType: issueType,
            issueDescription: issueDescription || 'General diagnosis & inspection requested.',
            serviceMode: serviceMode,
            hubLocation: serviceMode === 'pickup' ? `Doorstep Dispatch - PIN ${pincode}` : hubChoice,
            address: finalAddress,
            pincode: pincode,
            timeSlot: `${selectedDate} | ${timeSlot}`,
            status: 'Pending Dispatch',
            statusStep: 1,
            assignedTechnician: '',
            technicianPhone: '',
            estimatedCost: '',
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
      {/* Origin UI Dialog Header */}
      <DialogHeader
        theme="navy"
        title={step === 4 ? 'Diagnostic Booking Confirmed!' : 'Book a Repair / Free Diagnosis'}
        subtitle="Hardware Diagnostics · Bengaluru Doorstep Dispatch"
        icon={<span className="material-symbols-outlined text-[22px]">build</span>}
        onClose={handleResetAndClose}
      />

      {/* Origin UI Stepper for Steps 1-3 */}
      {step < 4 && (
        <div className="bg-[#eff4ff] px-6 py-3.5 border-b border-[#e5eeff]">
          <Stepper
            steps={[
              { number: 1, title: 'Device & Issue' },
              { number: 2, title: 'Service Mode' },
              { number: 3, title: 'Schedule & Address' },
            ]}
            currentStep={step}
          />
        </div>
      )}

      {/* Content Body */}
      <div className="p-6 overflow-y-auto flex-1">
        <TransitionPanel activeIndex={step}>
          {step === 1 && (
            <form onSubmit={handleNextStep} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-2">
                  Select Device Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    'Windows Laptop',
                    'Apple MacBook',
                    'Mobile / Smartphone (iPhone/Android)',
                    'Tablet / iPad',
                    'Gaming PC / Desktop',
                    'CCTV & Networking',
                  ].map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setDeviceType(cat)}
                      className={`p-3 text-left rounded-xl border text-xs transition-all cursor-pointer ${
                        deviceType === cat
                          ? 'border-[#0059bb] bg-[#eff4ff] text-[#0059bb] font-bold shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                  Device Model / Specifications
                </label>
                <input
                  type="text"
                  placeholder="e.g. MacBook Pro M1 14-inch, Dell XPS 15 9520, iPhone 14 Pro..."
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                  Primary Issue / Symptom
                </label>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                >
                  <option value="Screen Cracked / Flickering">Screen Cracked / Display Lines / Blank Screen</option>
                  <option value="Liquid Damage / Corrosion">Liquid Spill (Coffee/Water) Cleanroom Ultrasonic Treatment</option>
                  <option value="No Power / Dead Board">No Power / Logic Board Power Rail Short Circuit</option>
                  <option value="Battery Drainage / Swelling">Battery Draining Rapidly / Swollen Battery Replacement</option>
                  <option value="Keyboard / Trackpad Failure">Keyboard Keys Unresponsive / Sticky Trackpad</option>
                  <option value="Overheating / Fan Noise">Severe Overheating / Thermal Paste Replacement / Fan Noise</option>
                  <option value="OS Boot Loop / Blue Screen">OS Boot Loop / Corrupt SSD / Data Recovery Needed</option>
                  <option value="Port & Charging Issues">USB-C / MagSafe / DC Charging Jack Not Detecting</option>
                  <option value="Other Diagnostics">Other Hardware / Chip-Level Fault</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                  Detailed Symptoms
                </label>
                <textarea
                  rows={2}
                  placeholder="Describe what occurred (e.g. spilled tea, black screen after Windows update, dropped while traveling)..."
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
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
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-3">
                  How Would You Like Your Device Serviced?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Mode 1: Doorstep Pickup */}
                  <div
                    onClick={() => setServiceMode('pickup')}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      serviceMode === 'pickup'
                        ? 'border-[#0059bb] bg-[#eff4ff]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-9 h-9 rounded-lg bg-[#d8e2ff] text-[#0059bb] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[22px]">two_wheeler</span>
                      </div>
                      <Badge variant="success" size="sm">
                        Doorstep
                      </Badge>
                    </div>
                    <h4 className="font-headline font-bold text-xs text-[#0b1c30]">
                      Doorstep Pickup
                    </h4>
                    <p className="text-[11px] text-[#414754] mt-1 leading-relaxed">
                      Technician collects device with digital receipt.
                    </p>
                  </div>

                  {/* Mode 2: Service Centre */}
                  <div
                    onClick={() => setServiceMode('walkin')}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      serviceMode === 'walkin'
                        ? 'border-[#0059bb] bg-[#eff4ff]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-9 h-9 rounded-lg bg-[#ffdbd0] text-[#a73400] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[22px]">storefront</span>
                      </div>
                      <Badge variant="surface" size="sm">
                        Centre Desk
                      </Badge>
                    </div>
                    <h4 className="font-headline font-bold text-xs text-[#0b1c30]">
                      Visit Service Centre
                    </h4>
                    <p className="text-[11px] text-[#414754] mt-1 leading-relaxed">
                      Bring your device directly to our service desk.
                    </p>
                  </div>

                  {/* Mode 3: Online Diagnostics */}
                  <div
                    onClick={() => setServiceMode('online')}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      serviceMode === 'online'
                        ? 'border-[#0059bb] bg-[#eff4ff]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-9 h-9 rounded-lg bg-[#e0f2fe] text-[#0284c7] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[22px]">devices</span>
                      </div>
                      <Badge variant="primary" size="sm">
                        Online
                      </Badge>
                    </div>
                    <h4 className="font-headline font-bold text-xs text-[#0b1c30]">
                      Remote / Online
                    </h4>
                    <p className="text-[11px] text-[#414754] mt-1 leading-relaxed">
                      Remote diagnostics for OS & software issues.
                    </p>
                  </div>
                </div>
              </div>

              {serviceMode === 'walkin' && (
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                    Select Your Preferred Hub
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { name: 'Indiranagar 100ft Rd Hub', loc: 'Near CMH Road Metro, East Bengaluru' },
                      { name: 'Chandra Layout Super Hub (HQ)', loc: 'Near Metro & Outer Ring Rd, West Bengaluru' },
                    ].map((hub) => (
                      <button
                        type="button"
                        key={hub.name}
                        onClick={() => setHubChoice(hub.name)}
                        className={`p-3 text-left rounded-lg border text-xs cursor-pointer ${
                          hubChoice === hub.name
                            ? 'border-[#0059bb] bg-[#eff4ff] text-[#0059bb] font-semibold'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        <div className="font-bold">{hub.name}</div>
                        <div className="text-[11px] text-[#414754]">{hub.loc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Zero-Data Loss Notice */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                <span className="material-symbols-outlined text-[18px] text-amber-700 shrink-0">lock</span>
                <div>
                  <span className="font-bold">Zero-Data Loss Protocol Guaranteed:</span> Your internal SSD / storage is untouched during screen, power, and motherboard diagnostics.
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
              {/* Hidden honeypot field named "website" */}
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
                    <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs space-y-1.5 shadow-2xs">
                      <div className="flex items-center gap-2 font-bold">
                        <span className="material-symbols-outlined text-[18px] text-rose-600">error</span>
                        <span>{errorMessage}</span>
                      </div>
                      {settings.whatsapp && (
                        <div className="pt-1">
                          <a
                            href={getWhatsAppFallbackUrl(
                              settings.whatsapp,
                              `Hi IT Kingdom, I encountered an issue booking for ${deviceType} (${fullName}): ${errorMessage}`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[#25D366] hover:underline font-bold"
                          >
                            <span className="material-symbols-outlined text-[16px]">chat</span>
                            <span>Chat directly on WhatsApp ({settings.whatsapp}) →</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 98450 12345 (10-digit mobile)"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Email, for your confirmation
                  </label>
                  <input
                    type="email"
                    placeholder="name@example.com (optional)"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Bengaluru Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="e.g. 560038"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              {serviceMode === 'pickup' && (
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Doorstep Address in Bengaluru *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Building name, flat/office number, street, landmark..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              )}

              {serviceMode === 'online' && (
                <div className="p-3 bg-[#eff4ff] rounded-xl border border-blue-200 text-xs text-blue-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-blue-600">contact_support</span>
                  <span>Our technician will contact you on WhatsApp / Phone to initiate the remote diagnostic session.</span>
                </div>
              )}

              {/* Day Picker (Next 7 days in Asia/Kolkata) */}
              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                  Select Booking Day (Next 7 Days - Asia/Kolkata) *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {days.map((d) => (
                    <button
                      type="button"
                      key={d.dateString}
                      onClick={() => setSelectedDate(d.dateString)}
                      className={`p-2 rounded-lg border text-xs text-center cursor-pointer transition-colors ${
                        selectedDate === d.dateString
                          ? 'border-[#0059bb] bg-[#eff4ff] text-[#0059bb] font-bold shadow-sm'
                          : 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time-Window Picker */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                    Preferred Time Window *
                  </label>
                  <span className="text-[10px] text-slate-500">
                    Booking requires ≥ 1 hr notice (Kolkata Time)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {availableSlots.map((s) => (
                    <button
                      type="button"
                      key={s.slot}
                      disabled={!s.available}
                      onClick={() => setTimeSlot(s.slot)}
                      className={`p-2.5 rounded-lg border text-xs text-left transition-all ${
                        !s.available
                          ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-60'
                          : timeSlot === s.slot
                          ? 'border-[#0059bb] bg-[#eff4ff] text-[#0059bb] font-bold shadow-sm cursor-pointer'
                          : 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{s.slot}</span>
                        {!s.available && (
                          <span className="text-[9px] font-bold text-slate-400">Past/Closed</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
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
                  isLoading={isSubmitting}
                  className="px-7 py-2.5 shadow-md"
                >
                  Confirm Free Diagnosis
                </Button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <span className="material-symbols-outlined text-[36px]">verified</span>
              </div>
              <div>
                <Badge
                  variant="surface"
                  size="default"
                  className="font-mono font-bold tracking-wider mb-2 text-[#001a41] bg-[#d8e2ff] border-[#b0c8eb]"
                >
                  Reference Number: {bookingRef}
                </Badge>
                <h4 className="font-headline font-bold text-2xl text-[#0b1c30]">
                  Your Diagnostic Slot is Reserved!
                </h4>
                <p className="text-sm text-[#414754] max-w-md mx-auto mt-1">
                  Your repair booking has been registered. Keep your reference number handy to track the live progress.
                </p>
              </div>

              {/* Summary Card */}
              <div className="bg-[#eff4ff] border border-[#dce9ff] rounded-xl p-4 text-left max-w-md mx-auto text-xs space-y-2">
                <div className="flex justify-between border-b border-[#dce9ff] pb-2">
                  <span className="text-slate-500">Reference Number:</span>
                  <span className="font-mono font-bold text-[#0059bb]">{bookingRef}</span>
                </div>
                <div className="flex justify-between border-b border-[#dce9ff] pb-2">
                  <span className="text-slate-500">Device:</span>
                  <span className="font-bold text-[#0b1c30]">{deviceType} {deviceModel && `(${deviceModel})`}</span>
                </div>
                <div className="flex justify-between border-b border-[#dce9ff] pb-2">
                  <span className="text-slate-500">Issue:</span>
                  <span className="font-bold text-[#0b1c30]">{issueType}</span>
                </div>
                <div className="flex justify-between border-b border-[#dce9ff] pb-2">
                  <span className="text-slate-500">Service:</span>
                  <span className="font-bold text-[#0b1c30]">
                    {serviceMode === 'pickup'
                      ? `Doorstep Pickup at ${pincode}`
                      : serviceMode === 'online'
                        ? 'Remote / Online Diagnostics'
                        : `Walk-In at ${hubChoice}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date &amp; Slot:</span>
                  <span className="font-bold text-[#0059bb]">{selectedDate} ({timeSlot})</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5 max-w-lg mx-auto">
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
                    <span className="material-symbols-outlined text-[18px]">manage_search</span>
                    <span>Track Reference Number</span>
                  </button>
                )}

                {settings.whatsapp && (
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=Hi%20IT%20Kingdom,%20I%20have%20booked%20service%20with%20reference%20number%20${bookingRef}%20for%20my%20${deviceType}.%20Please%20confirm%20my%20slot.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick('booking_modal_success', bookingRef)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow hover:bg-emerald-600 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">chat</span>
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
