import React, { useState } from 'react';
import { SEO } from '../components/SEO';
import {
  isSheetConnected,
  submitLead,
  isValidIndianMobile,
  sanitizeIndianPhone,
  getFriendlyErrorMessage,
  getWhatsAppFallbackUrl,
  NOT_CONNECTED_MSG,
} from '../services/sheetService';

interface CorporateScreenProps {
  onOpenBooking: () => void;
}

export const CorporateScreen: React.FC<CorporateScreenProps> = ({ onOpenBooking }) => {
  const [laptopsCount, setLaptopsCount] = useState<number>(30);
  const [serversCount, setServersCount] = useState<number>(2);
  const [cctvCount, setCctvCount] = useState<number>(12);
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [officeLocation, setOfficeLocation] = useState('');
  const [requirements, setRequirements] = useState('');
  const [website, setWebsite] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rfpSubmitted, setRfpSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [leadRef, setLeadRef] = useState('');

  // AMC monthly estimate calculation
  const monthlyCost = laptopsCount * 499 + serversCount * 2500 + cctvCount * 180;
  const freeLoaners = Math.max(1, Math.floor(laptopsCount / 15));

  const handleRfpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (website.trim() !== '') {
      return;
    }

    if (!isSheetConnected()) {
      setErrorMessage(NOT_CONNECTED_MSG);
      return;
    }

    if (!isValidIndianMobile(contactPhone)) {
      setErrorMessage('Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.');
      return;
    }

    const cleanPhone = sanitizeIndianPhone(contactPhone);
    setIsSubmitting(true);

    try {
      const scopeSummary = `Office: ${officeLocation || 'Bengaluru'}. Scope: ${
        requirements || 'Corporate AMC / Procurement RFP'
      }. Fleet: ${laptopsCount} Laptops/Workstations, ${serversCount} Servers, ${cctvCount} CCTV channels. Est Monthly: ₹${monthlyCost.toLocaleString(
        'en-IN'
      )}.`;

      const res = await submitLead({
        kind: 'lead',
        source: 'business',
        name: contactPerson.trim(),
        phone: cleanPhone,
        email: contactEmail.trim(),
        company: companyName.trim(),
        message: scopeSummary,
        page: 'corporate-b2b',
        website: '',
      });

      if (res.ok) {
        setLeadRef(res.ref || '');
        setRfpSubmitted(true);
      } else {
        setErrorMessage(getFriendlyErrorMessage(res.error));
      }
    } catch (err: any) {
      setErrorMessage(getFriendlyErrorMessage(err?.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Corporate IT AMC & Hardware SLAs in Bengaluru | IT Kingdom"
        description="Eliminate workforce downtime with guaranteed 2-hour on-site technician dispatch, instant hot-swap laptop loaners, scheduled preventive thermal cleanings, and 100% GST tax invoices."
        canonicalPath="/corporate-b2b"
      />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
            ENTERPRISE IT INFRASTRUCTURE &amp; FLEET MANAGEMENT
          </span>
          <h1 className="font-headline font-extrabold text-3xl md:text-4xl text-[#0b1c30] tracking-tight">
            Corporate IT AMC &amp; Hardware SLAs in Bengaluru
          </h1>
          <p className="text-base text-[#414754] mt-2 leading-relaxed">
            Eliminate workforce downtime with guaranteed 2-hour on-site technician dispatch, instant hot-swap laptop loaners, scheduled preventive thermal cleanings, and 100% GST tax invoices.
          </p>
        </div>

        {/* 3 Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tier 1 */}
          <div className="bg-white rounded-xl p-6 border border-[#e5eeff] shadow-sm flex flex-col justify-between hover:shadow-lg transition-shadow">
            <div>
              <div className="text-[10px] font-bold text-[#0059bb] uppercase tracking-wider mb-1">
                For Fast-Growing Teams
              </div>
              <h3 className="font-headline font-bold text-xl text-[#0b1c30] mb-2">Startup Fleet AMC</h3>
              <div className="text-2xl font-headline font-extrabold text-[#0059bb] mb-4">
                ₹499 <span className="text-xs text-[#414754] font-normal">/ Seat / Month</span>
              </div>
              <p className="text-xs text-[#414754] mb-4 leading-relaxed">
                Ideal for 10-25 laptops. Covers routine OS troubleshooting, hardware upgrades, and rapid on-site dispatch.
              </p>
              <ul className="space-y-2 text-xs text-[#0b1c30] mb-6 border-t border-[#eff4ff] pt-4">
                <li className="flex items-center gap-2">✓ <strong>4-Hour On-Site SLA</strong></li>
                <li className="flex items-center gap-2">✓ 1 Standby Backup Laptop Loaner</li>
                <li className="flex items-center gap-2">✓ Bi-Annual Thermal Overhaul &amp; Dusting</li>
                <li className="flex items-center gap-2">✓ Unlimited Remote Desk Support</li>
              </ul>
            </div>
            <button
              onClick={onOpenBooking}
              className="w-full bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0059bb] py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              Select Startup Plan
            </button>
          </div>

          {/* Tier 2: Popular */}
          <div className="bg-white rounded-xl p-6 border-2 border-[#0059bb] shadow-xl flex flex-col justify-between relative">
            <span className="absolute -top-3 right-6 bg-[#cd4811] text-white text-[10px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider">
              Most Selected in Bengaluru
            </span>
            <div>
              <div className="text-[10px] font-bold text-[#0059bb] uppercase tracking-wider mb-1">
                For Established Operations
              </div>
              <h3 className="font-headline font-bold text-xl text-[#0b1c30] mb-2">Growth SME Suite</h3>
              <div className="text-2xl font-headline font-extrabold text-[#0059bb] mb-4">
                ₹699 <span className="text-xs text-[#414754] font-normal">/ Seat / Month</span>
              </div>
              <p className="text-xs text-[#414754] mb-4 leading-relaxed">
                Ideal for 25-75 users. Complete coverage for MacBooks, Windows fleets, firewalls, and office CCTV.
              </p>
              <ul className="space-y-2 text-xs text-[#0b1c30] mb-6 border-t border-[#eff4ff] pt-4">
                <li className="flex items-center gap-2">✓ <strong>2-Hour Guaranteed Response SLA</strong></li>
                <li className="flex items-center gap-2">✓ Up to 3 Free Standby Loaner Laptops</li>
                <li className="flex items-center gap-2">✓ Quarterly Preventive Servicing</li>
                <li className="flex items-center gap-2">✓ CCTV &amp; Ubiquiti Wi-Fi Mesh Audits</li>
                <li className="flex items-center gap-2">✓ Priority Logic Board BGA Repair Lab Access</li>
              </ul>
            </div>
            <button
              onClick={onOpenBooking}
              className="w-full bg-[#0059bb] hover:bg-[#004493] text-white py-2.5 rounded-lg text-xs font-bold shadow transition-colors cursor-pointer"
            >
              Select Growth Plan
            </button>
          </div>

          {/* Tier 3 */}
          <div className="bg-white rounded-xl p-6 border border-[#e5eeff] shadow-sm flex flex-col justify-between hover:shadow-lg transition-shadow">
            <div>
              <div className="text-[10px] font-bold text-[#0059bb] uppercase tracking-wider mb-1">
                Multi-Floor / Warehouse
              </div>
              <h3 className="font-headline font-bold text-xl text-[#0b1c30] mb-2">Enterprise Campus</h3>
              <div className="text-2xl font-headline font-extrabold text-[#0059bb] mb-4">
                ₹999 <span className="text-xs text-[#414754] font-normal">/ Seat / Month</span>
              </div>
              <p className="text-xs text-[#414754] mb-4 leading-relaxed">
                For 75+ seats with dedicated on-premise technician options, server rack maintenance, and data sovereignty.
              </p>
              <ul className="space-y-2 text-xs text-[#0b1c30] mb-6 border-t border-[#eff4ff] pt-4">
                <li className="flex items-center gap-2">✓ <strong>1-Hour Critical Emergency SLA</strong></li>
                <li className="flex items-center gap-2">✓ Dedicated Resident Engineer Available</li>
                <li className="flex items-center gap-2">✓ Server, SAN, NAS &amp; Cloud Snapshot Backup</li>
                <li className="flex items-center gap-2">✓ Unlimited Loaner Machines On-Site</li>
              </ul>
            </div>
            <button
              onClick={onOpenBooking}
              className="w-full bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0059bb] py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              Contact Enterprise Desk
            </button>
          </div>
        </div>

        {/* Interactive AMC Retainer Calculator */}
        <div className="bg-[#213145] text-white rounded-2xl p-6 md:p-8 shadow-xl border border-[#314865]">
          <div className="max-w-2xl mb-6">
            <span className="text-[#ffdbd0] text-[10px] font-bold tracking-widest uppercase block mb-1">
              CUSTOM QUOTE ESTIMATOR
            </span>
            <h2 className="font-headline font-bold text-2xl text-white">
              Interactive Corporate AMC Budget Calculator
            </h2>
            <p className="text-xs text-[#c1c6d7] mt-1">
              Adjust your hardware inventory count below to view projected monthly investment and standby loaner quota.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Sliders */}
            <div className="lg:col-span-7 space-y-6">
              {/* Laptops Slider */}
              <div>
                <div className="flex justify-between text-xs mb-1 font-semibold">
                  <span>Laptops &amp; Workstations:</span>
                  <span className="font-mono text-[#ffdbd0]">{laptopsCount} Units</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="150"
                  step="5"
                  value={laptopsCount}
                  onChange={(e) => setLaptopsCount(Number(e.target.value))}
                  className="w-full accent-[#cd4811] cursor-pointer"
                />
              </div>

              {/* Servers Slider */}
              <div>
                <div className="flex justify-between text-xs mb-1 font-semibold">
                  <span>Physical Servers / NAS Storage:</span>
                  <span className="font-mono text-[#ffdbd0]">{serversCount} Units</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={serversCount}
                  onChange={(e) => setServersCount(Number(e.target.value))}
                  className="w-full accent-[#cd4811] cursor-pointer"
                />
              </div>

              {/* CCTV Cameras */}
              <div>
                <div className="flex justify-between text-xs mb-1 font-semibold">
                  <span>CCTV IP Cameras &amp; NVRs:</span>
                  <span className="font-mono text-[#ffdbd0]">{cctvCount} Channels</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="48"
                  step="4"
                  value={cctvCount}
                  onChange={(e) => setCctvCount(Number(e.target.value))}
                  className="w-full accent-[#cd4811] cursor-pointer"
                />
              </div>
            </div>

            {/* Results Card */}
            <div className="lg:col-span-5 bg-white text-[#0b1c30] p-6 rounded-xl shadow-lg border border-slate-200 space-y-4">
              <div className="text-xs text-[#414754] uppercase font-bold tracking-wider">
                Projected Monthly Retainer
              </div>
              <div className="text-3xl font-headline font-extrabold text-[#0059bb]">
                ₹{monthlyCost.toLocaleString('en-IN')}{' '}
                <span className="text-xs text-[#414754] font-normal">/ month + GST</span>
              </div>

              <div className="space-y-1.5 text-xs text-[#414754] border-t border-b border-slate-200 py-3">
                <div className="flex justify-between">
                  <span>Guaranteed On-Site SLA:</span>
                  <strong className="text-emerald-700">2 Hours Across Bengaluru</strong>
                </div>
                <div className="flex justify-between">
                  <span>Complimentary Standby Loaners:</span>
                  <strong className="text-[#0059bb] font-mono">{freeLoaners} Active Laptops</strong>
                </div>
                <div className="flex justify-between">
                  <span>Quarterly Preventative Audits:</span>
                  <strong>Included (Dust &amp; Thermals)</strong>
                </div>
              </div>

              <button
                onClick={onOpenBooking}
                className="w-full bg-[#cd4811] hover:bg-[#a73400] text-white py-2.5 rounded-lg text-xs font-bold shadow cursor-pointer transition-colors"
              >
                Request Formal Corporate Proposal
              </button>
            </div>
          </div>
        </div>

        {/* Corporate RFP Form */}
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-[#e5eeff] shadow-sm max-w-3xl mx-auto">
          <div className="text-center mb-6">
            <h3 className="font-headline font-bold text-xl text-[#0b1c30]">
              Submit Corporate Procurement or AMC RFP
            </h3>
            <p className="text-xs text-[#414754] mt-1">
              Speak directly with an enterprise accounts engineer within 30 minutes.
            </p>
          </div>

          {rfpSubmitted ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2 text-emerald-900">
              <span className="material-symbols-outlined text-[32px] text-emerald-600">check_circle</span>
              <div className="font-bold text-sm">RFP Proposal Inquiry Received!</div>
              {leadRef && (
                <div className="text-xs font-mono font-bold text-emerald-800">
                  Reference Number: {leadRef}
                </div>
              )}
              <p className="text-xs">
                Our Bengaluru Enterprise Accounts Director will connect with {contactPerson} at {contactPhone} shortly with customized quotation and GST schedule.
              </p>
            </div>
          ) : (
            <form onSubmit={handleRfpSubmit} className="space-y-4">
              {/* Honeypot field */}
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
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs space-y-1.5">
                  <div className="flex items-center gap-2 font-bold">
                    <span className="material-symbols-outlined text-[16px] text-red-600">error</span>
                    <span>{errorMessage}</span>
                  </div>
                  <div>
                    <a
                      href={getWhatsAppFallbackUrl(
                        `Hi IT Kingdom, I had an issue submitting B2B RFP for ${companyName} (${contactPerson}): ${errorMessage}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#25D366] hover:underline font-bold"
                    >
                      <span className="material-symbols-outlined text-[14px]">chat</span>
                      <span>Reach B2B Accounts Desk on WhatsApp (919620969619) →</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Company / Organization Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Technologies Pvt Ltd"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Contact Person Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Anand Sharma (VP IT / Ops)"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 98450 12345 (10-digit mobile)"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Official Work Email
                  </label>
                  <input
                    type="email"
                    placeholder="anand@acmetech.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                    Office Location in Bengaluru
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Indiranagar, HSR, Whitefield..."
                    value={officeLocation}
                    onChange={(e) => setOfficeLocation(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                  Scope of Requirements / Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Mention number of devices, existing pain points, need for laptop rentals, CCTV camera expansion..."
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#0059bb] hover:bg-[#004493] disabled:bg-slate-400 disabled:cursor-not-allowed text-white px-8 py-2.5 rounded-lg text-xs font-bold shadow transition-all cursor-pointer flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                      <span>Submitting RFP...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Corporate RFP Request</span>
                      <span className="material-symbols-outlined text-[16px]">send</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
