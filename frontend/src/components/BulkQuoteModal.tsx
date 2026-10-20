import { Icon } from './ui/Icon';
import React, { useState, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import {
  isSheetConnected,
  submitLead,
  isValidIndianMobile,
  sanitizeIndianPhone,
  getFriendlyErrorMessage,
  getWhatsAppFallbackUrl,
  NOT_CONNECTED_MSG,
} from '../services/sheetService';
import { trackWhatsAppClick } from '../lib/tracking';

interface BulkQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialWhat?: string;
  initialQty?: string;
}

export const BulkQuoteModal: React.FC<BulkQuoteModalProps> = ({
  isOpen,
  onClose,
  initialWhat = '',
  initialQty = '',
}) => {
  const { settings } = useSettings();

  const [company, setCompany] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [what, setWhat] = useState('');
  const [qty, setQty] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [quoteRef, setQuoteRef] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Prefill when opened
  useEffect(() => {
    if (isOpen) {
      if (initialWhat) setWhat(initialWhat);
      if (initialQty) setQty(initialQty);
      setIsSuccess(false);
      setErrorMessage('');
      setQuoteRef('');
    }
  }, [isOpen, initialWhat, initialQty]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Honeypot trap: bots fill hidden fields
    if (website.trim() !== '') {
      return;
    }

    if (!isSheetConnected()) {
      setErrorMessage(NOT_CONNECTED_MSG);
      return;
    }

    if (!name.trim()) {
      setErrorMessage('Please provide your name.');
      return;
    }

    if (!isValidIndianMobile(phone)) {
      setErrorMessage('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    if (!what.trim()) {
      setErrorMessage('Please describe what hardware, accessories, or services you need.');
      return;
    }

    setIsSubmitting(true);

    try {
      const cleanWhat = what.trim();
      const cleanQty = qty.trim();
      const message = cleanQty ? `${cleanWhat} | Qty: ${cleanQty}` : cleanWhat;

      const res = await submitLead({
        kind: 'lead',
        source: 'quote',
        name: name.trim(),
        phone: sanitizeIndianPhone(phone),
        email: email.trim(),
        company: company.trim(),
        message,
        page: window.location.pathname,
        website: '',
      });

      if (res.ok) {
        setIsSuccess(true);
        setQuoteRef(res.ref || '');
      } else {
        setErrorMessage(getFriendlyErrorMessage(res.error));
      }
    } catch (err: any) {
      setErrorMessage(getFriendlyErrorMessage(err?.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setErrorMessage('');
    onClose();
  };

  const fallbackWhatsAppUrl = getWhatsAppFallbackUrl(
    settings.whatsapp,
    `Hello IT Kingdom, I would like to request a quote for: "${what || 'IT Hardware & Accessories'}". Name: ${name}, Phone: ${phone}.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
    >
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-[#d8e2ff] flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#0b1c30] text-white p-5 flex items-center justify-between border-b border-[#213145]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-[#a8c7fa] flex items-center justify-center">
              <Icon name="request_quote" className="text-[20px]" />
            </div>
            <div>
              <h3 className="font-headline font-bold text-base text-white">Request a Bulk Quote</h3>
              <p className="text-xs text-slate-300">Custom volume pricing & procurement for businesses</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer p-1 rounded-lg hover:bg-white/10"
            aria-label="Close quote modal"
          >
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {isSuccess ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <Icon name="check_circle" className="text-[32px]" />
              </div>
              <h4 className="font-headline font-bold text-xl text-[#0b1c30]">
                Thanks, we'll call you shortly.
              </h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                Your quote request has been routed to our Bengaluru procurement desk. Our team will verify availability and reach out with a detailed estimate.
              </p>
              {quoteRef && (
                <div className="inline-block bg-slate-100 px-4 py-1.5 rounded-full text-xs font-mono font-semibold text-slate-700 border border-slate-200">
                  Reference: {quoteRef}
                </div>
              )}
              <div className="pt-4 flex justify-center">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="bg-[#0059bb] hover:bg-[#004799] text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot field (hidden from real users) */}
              <div style={{ display: 'none' }} aria-hidden="true">
                <label htmlFor="quote-website">Website</label>
                <input
                  type="text"
                  id="quote-website"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {errorMessage && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-800 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[16px] text-rose-600 shrink-0 mt-0.5">
                      error
                    </span>
                    <span>{errorMessage}</span>
                  </div>
                  {settings.whatsapp && (
                    <a
                      href={fallbackWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackWhatsAppClick('shop')}
                      className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 font-semibold underline text-[11px]"
                    >
                      <Icon name="chat" className="text-[14px]" />
                      <span>Send inquiry via WhatsApp instead</span>
                    </a>
                  )}
                </div>
              )}

              {/* What You Need (Textarea) */}
              <div>
                <label htmlFor="quote-what" className="block text-xs font-semibold text-[#0b1c30] mb-1">
                  What you need <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="quote-what"
                  required
                  rows={3}
                  value={what}
                  onChange={(e) => setWhat(e.target.value)}
                  placeholder="e.g. 10x 24-inch IPS monitors, Cat6 network switch, or customized office workstation bundle..."
                  className="w-full bg-[#f8f9ff] border border-[#d8e2ff] rounded-xl px-3.5 py-2.5 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>

              {/* Grid 1: Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="quote-name" className="block text-xs font-semibold text-[#0b1c30] mb-1">
                    Your Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full bg-[#f8f9ff] border border-[#d8e2ff] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>

                <div>
                  <label htmlFor="quote-phone" className="block text-xs font-semibold text-[#0b1c30] mb-1">
                    Mobile Phone <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile (e.g. 9876543210)"
                    className="w-full bg-[#f8f9ff] border border-[#d8e2ff] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              {/* Grid 2: Company & Quantity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="quote-company" className="block text-xs font-semibold text-[#0b1c30] mb-1">
                    Company / Organization <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="quote-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Acme Tech Labs"
                    className="w-full bg-[#f8f9ff] border border-[#d8e2ff] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>

                <div>
                  <label htmlFor="quote-qty" className="block text-xs font-semibold text-[#0b1c30] mb-1">
                    Estimated Quantity <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="quote-qty"
                    type="text"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    placeholder="e.g. 5 units or 20 seats"
                    className="w-full bg-[#f8f9ff] border border-[#d8e2ff] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                  />
                </div>
              </div>

              {/* Email (Optional) */}
              <div>
                <label htmlFor="quote-email" className="block text-xs font-semibold text-[#0b1c30] mb-1">
                  Email Address <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  id="quote-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. procurement@company.com"
                  className="w-full bg-[#f8f9ff] border border-[#d8e2ff] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-2 text-xs text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#0059bb] hover:bg-[#004799] disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Request</span>
                      <Icon name="send" className="text-[15px]" />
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
