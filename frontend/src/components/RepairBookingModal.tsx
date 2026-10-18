import React, { useState } from 'react';
import { RepairBooking } from '../data/mockData';

interface RepairBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedService?: string;
  onBookingCreated?: (booking: RepairBooking) => void;
  onOpenOwnerPortal?: () => void;
  onTrackToken?: (tokenId: string) => void;
}

export const RepairBookingModal: React.FC<RepairBookingModalProps> = ({
  isOpen,
  onClose,
  preselectedService,
  onBookingCreated,
  onOpenOwnerPortal,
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
  const [timeSlot, setTimeSlot] = useState('10:00 AM - 1:00 PM (Morning Slot)');
  const [bookingRef, setBookingRef] = useState('');

  if (!isOpen) return null;

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      const generated = `ITK-BLR-${Math.floor(10000 + Math.random() * 90000)}`;
      setBookingRef(generated);

      const newBookingRecord: RepairBooking = {
        id: generated,
        createdAt: 'Just now',
        customerName: fullName || 'Walk-in Client',
        customerPhone: phoneNumber || '095352 44594',
        customerEmail: emailAddress,
        deviceCategory: deviceType,
        deviceModel: deviceModel || `${deviceType} Unit`,
        issueType: issueType,
        issueDescription: issueDescription || 'General diagnosis & inspection requested.',
        serviceMode: serviceMode,
        hubLocation: serviceMode === 'pickup' ? `Doorstep Dispatch - PIN ${pincode}` : hubChoice,
        address: address,
        pincode: pincode,
        timeSlot: timeSlot,
        status: 'Pending Dispatch',
        statusStep: 1,
        assignedTechnician: 'Karthik Rao (Senior Display Tech)',
        technicianPhone: '095352 44594 - Ext 12',
        estimatedCost: 'Free Bench Diagnostic',
        diagnosticNotes: 'Ticket registered into IT Kingdom central intake queue. Dispatched technician on standby.',
      };

      if (onBookingCreated) {
        onBookingCreated(newBookingRecord);
      }

      setStep(4);
    }
  };

  const handleResetAndClose = () => {
    setStep(1);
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
                      className={`p-2.5 sm:p-3 rounded-xl border text-xs font-semibold text-left transition-all ${
                        deviceType === cat
                          ? 'border-[#0059bb] bg-[#eff4ff] text-[#0059bb] shadow-sm ring-1 ring-[#0059bb]'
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
                  Device Model / Specifications (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dell XPS 15, MacBook Pro M2, iPhone 15 Pro, Samsung Galaxy S24"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                  Primary Issue / Service Required
                </label>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                >
                  <option value="Screen Cracked / Flickering">Screen Display / Touch Glass Cracked / Flickering</option>
                  <option value="Battery Degrading / Swollen">Battery Draining Fast / Swollen Battery / Not Charging</option>
                  <option value="Charging Port / Power IC Fault">Charging Port Loose / Power IC / Dead Unit</option>
                  <option value="Motherboard Short / Liquid Spill">Motherboard Chip-Level Short / Liquid Water Damage</option>
                  <option value="Overheating / Thermal Throttling">Aggressive Overheating / Fan Noise / Thermal Rework</option>
                  <option value="Keyboard / Trackpad Failure">Keyboard Keys Sticky / Trackpad Unresponsive</option>
                  <option value="Data Recovery Needed">Data Recovery from Dead Laptop / SSD / Phone</option>
                  <option value="CCTV Installation / Maintenance">CCTV Site Survey or Camera Maintenance</option>
                  <option value="Network / Cabling Setup">Enterprise Cat6 Cabling &amp; Wi-Fi Optimization</option>
                  <option value="Corporate AMC Evaluation">Corporate AMC / Multi-Device Fleet Inquiry</option>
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
                  className="bg-[#0059bb] hover:bg-[#004493] text-white px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-all"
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
                        className={`p-3 text-left rounded-lg border text-xs ${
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

              {/* Zero-Data Loss Guarantee Notice */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                <span className="material-symbols-outlined text-[18px] text-amber-700 shrink-0">lock</span>
                <div>
                  <span className="font-bold">Zero-Data Loss Protocol Guaranteed:</span> Your internal SSD / storage is either air-gapped or untouched during screen, power, and motherboard repairs.
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  ← Back to Device
                </button>
                <button
                  type="submit"
                  className="bg-[#0059bb] hover:bg-[#004493] text-white px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-all"
                >
                  <span>Continue to Slot Booking</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleNextStep} className="space-y-4">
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
                    placeholder="e.g. 98450 12345"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Email Address (For Digital Invoice)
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

              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                  Preferred Pickup / Diagnostic Time Slot
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    '10:00 AM - 1:00 PM (Morning Slot)',
                    '2:00 PM - 5:00 PM (Afternoon Slot)',
                    '5:00 PM - 8:30 PM (Evening Express)',
                  ].map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => setTimeSlot(slot)}
                      className={`p-2.5 rounded-lg border text-xs text-left ${
                        timeSlot === slot
                          ? 'border-[#0059bb] bg-[#eff4ff] text-[#0059bb] font-bold'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  ← Back to Mode
                </button>
                <button
                  type="submit"
                  className="bg-[#cd4811] hover:bg-[#a73400] text-white px-7 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <span>Confirm Free Diagnosis</span>
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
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
                  Ticket #{bookingRef}
                </span>
                <h4 className="font-headline font-bold text-2xl text-[#0b1c30]">
                  Your Diagnostic Slot is Reserved!
                </h4>
                <p className="text-sm text-[#414754] max-w-md mx-auto mt-1">
                  Our dispatch coordinator is assigning a certified technician. You will receive an SMS and WhatsApp confirmation with technician GPS details shortly.
                </p>
              </div>

              {/* Summary Card */}
              <div className="bg-[#eff4ff] border border-[#dce9ff] rounded-xl p-4 text-left max-w-md mx-auto text-xs space-y-2">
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
                  <span className="text-slate-500">Slot Scheduled:</span>
                  <span className="font-bold text-[#0059bb]">{timeSlot}</span>
                </div>
              </div>

              {/* Owner & Tracking Guidance Notice */}
              <div className="bg-[#eff4ff] border border-[#c4dcff] rounded-xl p-3.5 max-w-md mx-auto text-left flex items-start gap-2.5 text-xs text-[#001c37]">
                <span className="material-symbols-outlined text-[20px] text-[#0059bb] shrink-0 mt-0.5">
                  shield_person
                </span>
                <div>
                  <strong className="block text-[#0b1c30]">Where to watch this token as Owner?</strong>
                  <span>
                    This booking has been added to your live intake queue. Click <strong>&quot;Watch in Owner Desk&quot;</strong> below or click the <strong>&quot;Owner Portal&quot;</strong> button in the top navigation bar at any time.
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5 max-w-lg mx-auto">
                {onOpenOwnerPortal && (
                  <button
                    type="button"
                    onClick={() => {
                      handleResetAndClose();
                      onOpenOwnerPortal();
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#213145] hover:bg-[#0b1c30] text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#ffdbd0]">
                      admin_panel_settings
                    </span>
                    <span>Watch in Owner Desk</span>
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
                    <span className="material-symbols-outlined text-[18px]">manage_search</span>
                    <span>Track Live Token</span>
                  </button>
                )}

                <a
                  href={`https://wa.me/919535244594?text=Hi%20IT%20Kingdom,%20I%20just%20booked%20ticket%20${bookingRef}%20for%20my%20${deviceType}.%20Please%20confirm%20my%20slot.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow hover:bg-emerald-600 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  <span>WhatsApp</span>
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
