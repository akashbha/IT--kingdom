import React, { useState, useEffect } from 'react';
import { RepairBooking } from '../data/mockData';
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
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [deviceType, setDeviceType] = useState('Apple MacBook');
  const [deviceModel, setDeviceModel] = useState('');
  const [issueType, setIssueType] = useState(preselectedService || 'Screen Cracked / Flickering');
  const [issueDescription, setIssueDescription] = useState('');
  const [serviceMode, setServiceMode] = useState<'pickup' | 'walkin'>('pickup');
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

      // Check sheet backend connectivity
      if (!isSheetConnected()) {
        setErrorMessage(NOT_CONNECTED_MSG);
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

      // Loose email validation (phone remains required contact)
      if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setErrorMessage('Please enter a valid email address (e.g. name@company.com) or leave it empty.');
        return;
      }

      const mappedType = serviceMode === 'pickup' ? 'doorstep' : 'centre';
      const fullProblem = `${deviceModel ? `${deviceModel} - ` : ''}${issueType}${
        issueDescription ? `: ${issueDescription}` : ''
      }`;
      const fullDevices = deviceModel ? `${deviceType} (${deviceModel})` : deviceType;
      const finalAddress = serviceMode === 'pickup' ? address : hubChoice;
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
          email: cleanEmail || undefined,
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
            customerEmail: emailAddress,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#e5eeff] w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#213145] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#cd4811] flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-[22px]">build</span>
            </div>
            <div>
              <h3 className="font-headline font-bold text-lg leading-tight">
                {step === 4 ? 'Diagnostic Booking Confirmed!' : 'Book a Repair / Free Diagnosis'}
              </h3>
              <p className="text-xs text-[#d8e2ff] mt-0.5">
                ISO 9001:2015 Precision Lab · Bengaluru Doorstep Dispatch
              </p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Step Indicator (Steps 1-3) */}
        {step < 4 && (
          <div className="bg-[#eff4ff] px-6 py-3 border-b border-[#e5eeff] flex items-center justify-between text-xs font-semibold text-[#414754]">
            <div className={`flex items-center gap-1.5 ${step >= 1 ? 'text-[#0059bb]' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 1 ? 'bg-[#0059bb] text-white' : 'bg-slate-200'}`}>1</span>
              <span>Device &amp; Issue</span>
            </div>
            <span className="text-slate-300">→</span>
            <div className={`flex items-center gap-1.5 ${step >= 2 ? 'text-[#0059bb]' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 2 ? 'bg-[#0059bb] text-white' : 'bg-slate-200'}`}>2</span>
              <span>Service Mode</span>
            </div>
            <span className="text-slate-300">→</span>
            <div className={`flex items-center gap-1.5 ${step >= 3 ? 'text-[#0059bb]' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 3 ? 'bg-[#0059bb] text-white' : 'bg-slate-200'}`}>3</span>
              <span>Schedule &amp; Address</span>
            </div>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1">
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
                <button
                  type="submit"
                  className="bg-[#0059bb] hover:bg-[#004493] text-white px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <span>Continue to Service Mode</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleNextStep} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-3">
                  How Would You Like Your Device Serviced?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Mode 1: Doorstep Pickup */}
                  <div
                    onClick={() => setServiceMode('pickup')}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      serviceMode === 'pickup'
                        ? 'border-[#0059bb] bg-[#eff4ff]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-10 h-10 rounded-lg bg-[#d8e2ff] text-[#0059bb] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[24px]">two_wheeler</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        FREE Doorstep Pickup
                      </span>
                    </div>
                    <h4 className="font-headline font-bold text-sm text-[#0b1c30]">
                      Bengaluru Doorstep Express Pickup
                    </h4>
                    <p className="text-xs text-[#414754] mt-1 leading-relaxed">
                      Our certified mobile van tech collects your device with instant digital chain-of-custody receipt. Safe insured transit to lab.
                    </p>
                  </div>

                  {/* Mode 2: Walk-In */}
                  <div
                    onClick={() => setServiceMode('walkin')}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      serviceMode === 'walkin'
                        ? 'border-[#0059bb] bg-[#eff4ff]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-10 h-10 rounded-lg bg-[#ffdbd0] text-[#a73400] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[24px]">storefront</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                        Walk-In Express Lab
                      </span>
                    </div>
                    <h4 className="font-headline font-bold text-sm text-[#0b1c30]">
                      Visit Hardware Hub Directly
                    </h4>
                    <p className="text-xs text-[#414754] mt-1 leading-relaxed">
                      Bring device directly to our high-precision BGA cleanroom rework facility for immediate bench inspection while you wait.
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
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  ← Back to Device
                </button>
                <button
                  type="submit"
                  className="bg-[#0059bb] hover:bg-[#004493] text-white px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <span>Continue to Slot Booking</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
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

              {errorMessage && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs space-y-1.5">
                  <div className="flex items-center gap-2 font-bold">
                    <span className="material-symbols-outlined text-[18px] text-red-600">error</span>
                    <span>{errorMessage}</span>
                  </div>
                  <div className="pt-1">
                    <a
                      href={getWhatsAppFallbackUrl(
                        `Hi IT Kingdom, I encountered an issue booking for ${deviceType} (${fullName}): ${errorMessage}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#25D366] hover:underline font-bold"
                    >
                      <span className="material-symbols-outlined text-[16px]">chat</span>
                      <span>Chat directly on WhatsApp (919620969619) →</span>
                    </a>
                  </div>
                </div>
              )}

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
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    placeholder="name@company.com"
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
                    Same-day requires ≥ 1 hr notice (Kolkata Time)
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
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  ← Back to Mode
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#cd4811] hover:bg-[#a73400] disabled:bg-slate-400 disabled:cursor-not-allowed text-white px-7 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                      <span>Booking Slot...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm Free Diagnosis</span>
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <span className="material-symbols-outlined text-[36px]">verified</span>
              </div>
              <div>
                <span className="inline-block px-3 py-1 bg-[#d8e2ff] text-[#001a41] rounded-full text-xs font-mono font-bold tracking-wider mb-2">
                  Reference Number: {bookingRef}
                </span>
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
                    {serviceMode === 'pickup' ? `Doorstep Pickup at ${pincode}` : `Walk-In at ${hubChoice}`}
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

                <a
                  href={`https://wa.me/919620969619?text=Hi%20IT%20Kingdom,%20I%20have%20booked%20service%20with%20reference%20number%20${bookingRef}%20for%20my%20${deviceType}.%20Please%20confirm%20my%20slot.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow hover:bg-emerald-600 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  <span>WhatsApp Desk</span>
                </a>

                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
