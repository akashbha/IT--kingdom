import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { X, CheckCircle2, MessageCircle, Send, Loader2, Package } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { getWhatsAppFallbackUrl, isValidIndianMobile, sanitizeIndianPhone } from '../../services/sheetService';

export interface ProductQuoteTarget {
  id?: string;
  name: string;
  brand?: string;
  category?: string;
  specs?: string;
  image?: string;
  price?: number;
}

interface ProductQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductQuoteTarget | null;
}

export const ProductQuoteModal: React.FC<ProductQuoteModalProps> = ({
  isOpen,
  onClose,
  product,
}) => {
  const { settings } = useSettings();
  const shouldReduceMotion = useReducedMotion();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successLeadId, setSuccessLeadId] = useState<string | null>(null);

  if (!isOpen || !product) return null;

  const handlePhoneChange = (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 10);
    setPhone(cleaned);
    if (error) setError(null);
  };

  const handleClose = () => {
    setError(null);
    setSuccessLeadId(null);
    onClose();
  };

  const whatsAppQuoteUrl = getWhatsAppFallbackUrl(
    settings.whatsapp,
    `Hello IT Kingdom, I would like to request a quote for:\nProduct: ${product.name}\n${product.id ? `ID/SKU: ${product.id}\n` : ''}Quantity: ${quantity || 1}\n${notes ? `Notes: ${notes}` : ''}`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    const sanitizedPhone = sanitizeIndianPhone(phone);
    if (!isValidIndianMobile(sanitizedPhone)) {
      setError('Please enter a valid 10-digit Indian phone number.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        phone: sanitizedPhone,
        email: email.trim() || undefined,
        company: company.trim() || undefined,
        productId: product.id || product.name,
        requirementType: 'Hardware Quote Enquiry',
        service: 'Hardware Enquiry / Shop',
        quantity: quantity || '1',
        message: `Hardware Enquiry: ${product.name} (SKU/ID: ${product.id || 'N/A'})${product.brand ? ' [' + product.brand + ']' : ''}${notes ? ' | Notes: ' + notes : ''}`,
        source: 'shop_enquiry',
      };

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit enquiry. Please try again.');
      }

      setSuccessLeadId(data.leadId || data.data?.leadId || 'ENQ-CONFIRMED');
    } catch (err: any) {
      console.error('Quote enquiry error:', err);
      setError(err?.message || 'Something went wrong. Please reach out via WhatsApp or call us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
        onClick={handleClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quote-modal-title"
      >
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 16 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative w-full max-w-lg bg-[#F7F5F2] dark:bg-[#111a2c] text-[#11181E] dark:text-[#F7F5F2] rounded-2xl shadow-2xl border border-[#E5E1DA] dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-[#E5E1DA] dark:border-slate-800 flex items-center justify-between bg-white/70 dark:bg-slate-900/40">
            <div>
              <h3 id="quote-modal-title" className="font-serif font-bold text-lg text-[#1A2B3C] dark:text-white">
                Request Hardware Quote
              </h3>
              <p className="text-xs text-[#6B7A88]">
                B2B &amp; Retail Pricing · Prompt Bengaluru Dispatch · GST Invoicing
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close quote modal"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-5">
            {/* Product Summary Card */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#1A2B3C]/40 border border-[#E5E1DA] dark:border-slate-800 flex items-center gap-3.5">
              {product.image ? (
                <div className="w-14 h-14 rounded-lg bg-[#F7F5F2] dark:bg-slate-800/80 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-14 h-14 rounded-lg bg-[#F7F5F2] dark:bg-slate-800/80 flex items-center justify-center shrink-0 text-[#C49A4A]">
                  <Package className="size-6" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {product.brand && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#1A2B3C]/5 dark:bg-white/10 text-[#1A2B3C] dark:text-[#F7F5F2]">
                      {product.brand}
                    </span>
                  )}
                  {product.id && (
                    <span className="text-[10px] font-mono text-[#6B7A88]">
                      ID: {product.id}
                    </span>
                  )}
                </div>
                <h4 className="font-sans font-bold text-xs sm:text-sm text-[#11181E] dark:text-white truncate mt-1">
                  {product.name}
                </h4>
                {product.specs && (
                  <p className="text-[11px] text-[#6B7A88] truncate mt-0.5">
                    {product.specs}
                  </p>
                )}
              </div>
            </div>

            {successLeadId ? (
              /* Success Confirmation */
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="size-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif font-bold text-lg text-[#11181E] dark:text-white">
                    Hardware Enquiry Received
                  </h4>
                  <p className="text-xs text-[#6B7A88] max-w-sm mx-auto">
                    Thank you, <span className="font-semibold text-[#11181E] dark:text-white">{name}</span>! Our hardware team has received your quote request.
                  </p>
                  <p className="text-xs font-mono font-bold text-[#C49A4A] pt-1">
                    Reference ID: {successLeadId}
                  </p>
                </div>
                <p className="text-[11px] text-[#6B7A88]">
                  We will share confirmed quotation, GST invoicing details, and stock availability within 30 minutes.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                  <a
                    href={whatsAppQuoteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer w-full sm:w-auto justify-center"
                  >
                    <MessageCircle className="size-4 text-emerald-600" />
                    <span>Chat on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-5 py-2.5 rounded-xl bg-[#1A2B3C] text-white text-xs font-bold hover:bg-[#0D1620] transition-colors cursor-pointer w-full sm:w-auto"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              /* Enquiry Form */
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-400">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#11181E] dark:text-white mb-1">
                      Full Name <span className="text-[#C49A4A]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rajesh Kumar"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E1DA] dark:border-slate-800 text-xs text-[#11181E] dark:text-white placeholder-[#6B7A88] focus:outline-none focus:border-[#C49A4A] focus:ring-1 focus:ring-[#C49A4A] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#11181E] dark:text-white mb-1">
                      Phone Number (10 digits) <span className="text-[#C49A4A]">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E1DA] dark:border-slate-800 text-xs font-mono text-[#11181E] dark:text-white placeholder-[#6B7A88] focus:outline-none focus:border-[#C49A4A] focus:ring-1 focus:ring-[#C49A4A] transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#11181E] dark:text-white mb-1">
                      Work Email <span className="text-[#6B7A88] font-normal">(Optional for quote PDF)</span>
                    </label>
                    <input
                      type="email"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E1DA] dark:border-slate-800 text-xs text-[#11181E] dark:text-white placeholder-[#6B7A88] focus:outline-none focus:border-[#C49A4A] focus:ring-1 focus:ring-[#C49A4A] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#11181E] dark:text-white mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E1DA] dark:border-slate-800 text-xs font-mono text-[#11181E] dark:text-white focus:outline-none focus:border-[#C49A4A] focus:ring-1 focus:ring-[#C49A4A] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#11181E] dark:text-white mb-1">
                    Company / Organisation <span className="text-[#6B7A88] font-normal">(Optional for B2B invoice)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Acme Tech Solutions"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E1DA] dark:border-slate-800 text-xs text-[#11181E] dark:text-white placeholder-[#6B7A88] focus:outline-none focus:border-[#C49A4A] focus:ring-1 focus:ring-[#C49A4A] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#11181E] dark:text-white mb-1">
                    Notes / Requirements <span className="text-[#6B7A88] font-normal">(Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Need GST invoice, delivery required to Electronic City tomorrow…"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E1DA] dark:border-slate-800 text-xs text-[#11181E] dark:text-white placeholder-[#6B7A88] focus:outline-none focus:border-[#C49A4A] focus:ring-1 focus:ring-[#C49A4A] transition-all resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="pt-2 space-y-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-98 disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>Submitting Enquiry…</span>
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        <span>Request Official Quote</span>
                      </>
                    )}
                  </button>

                  <a
                    href={whatsAppQuoteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <MessageCircle className="size-4 text-emerald-600" />
                    <span>Request Quote via WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
