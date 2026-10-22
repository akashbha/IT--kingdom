/**
 * PaymentModal — Premium Razorpay Payment Gateway Interface
 *
 * Design system:
 *   Deep navy:        #1F3045 / #213145
 *   Light background: #F5F7FF / #eff4ff
 *   Orange accent:    #D94B22 / #cd4811
 *   White:            #FFFFFF
 *
 * Security guarantees:
 * - Only public Key ID (VITE_RAZORPAY_KEY_ID) used — never the secret key.
 * - Amount is explicitly confirmed by customer before payment opens.
 * - No card data, CVV, or sensitive info stored in state.
 * - Success is reported ONLY when Razorpay's onSuccess callback fires with
 *   a payment_id. Signature verification is a backend concern.
 *
 * Backend limitation note:
 * - IT Kingdom currently has no server-side Razorpay order-creation endpoint.
 * - This modal uses client-entered amount with Razorpay Checkout.js directly.
 * - For production, add a Google Apps Script endpoint to create orders server-side
 *   and verify the signature before marking any booking as paid.
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Shield, CreditCard, Lock, CheckCircle2, XCircle, AlertCircle, Loader2, IndianRupee, RefreshCw } from 'lucide-react';
import { Dialog, DialogHeader } from './ui/dialog';
import { Button } from './ui/button';
import { Icon } from './ui/Icon';
import { Icon3D } from './icons3d';
import { useRazorpay, getRazorpayKeyId } from '../hooks/useRazorpay';
import { useSettings } from '../context/SettingsContext';
import { FADE_UP_VARIANTS, STAGGER_CONTAINER, SPRING_PRESETS } from '../lib/motion';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type PaymentState = 'idle' | 'loading' | 'success' | 'failed' | 'cancelled' | 'pending' | 'error';

interface PaymentResult {
  paymentId?: string;
  orderId?: string;
  amount?: number;
}

export interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Optional: pre-fill the description (e.g. service name from booking) */
  prefillDescription?: string;
  /** Optional: pre-fill the customer name */
  prefillName?: string;
  /** Optional: pre-fill the customer phone */
  prefillPhone?: string;
  /** Optional: pre-fill the customer email */
  prefillEmail?: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MIN_AMOUNT = 1;
const MAX_AMOUNT = 500000; // ₹5,00,000

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/** Animated shield / security illustration */
const SecurityIllustration: React.FC<{ state: PaymentState }> = ({ state }) => {
  const shouldReduceMotion = useReducedMotion();

  const iconMap: Record<PaymentState, React.ReactNode> = {
    idle: <Icon3D name="security" size={36} glow={false} alt="Secure Payment" />,
    loading: <Loader2 className="w-8 h-8 text-white animate-spin" />,
    success: <Icon3D name="verified" size={36} glow={false} alt="Payment Success" />,
    failed: <XCircle className="w-8 h-8 text-white" />,
    cancelled: <AlertCircle className="w-8 h-8 text-white" />,
    pending: <Loader2 className="w-8 h-8 text-white animate-spin" />,
    error: <AlertCircle className="w-8 h-8 text-white" />,
  };

  const bgMap: Record<PaymentState, string> = {
    idle: 'from-[#213145] to-[#0059bb]',
    loading: 'from-[#0059bb] to-[#004493]',
    success: 'from-[#16a34a] to-[#15803d]',
    failed: 'from-[#dc2626] to-[#b91c1c]',
    cancelled: 'from-[#ea580c] to-[#c2410c]',
    pending: 'from-[#d97706] to-[#b45309]',
    error: 'from-[#dc2626] to-[#b91c1c]',
  };

  return (
    <motion.div
      key={state}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
      transition={SPRING_PRESETS.snappy}
      className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${bgMap[state]} flex items-center justify-center shadow-lg shadow-[#0059bb]/25 mx-auto`}
    >
      {iconMap[state]}
    </motion.div>
  );
};

/** Animated dotted security trust row */
const TrustRow: React.FC<{ icon: React.ReactNode; label: string; delay?: number }> = ({ icon, label, delay = 0 }) => (
  <motion.div
    variants={FADE_UP_VARIANTS}
    transition={{ delay }}
    className="flex items-center gap-2 text-xs text-[#414754]"
  >
    <span className="text-[#0059bb] shrink-0">{icon}</span>
    <span>{label}</span>
  </motion.div>
);

// ---------------------------------------------------------------------------
// Main Modal
// ---------------------------------------------------------------------------

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  prefillDescription = '',
  prefillName = '',
  prefillPhone = '',
  prefillEmail = '',
}) => {
  const { settings } = useSettings();
  const { openCheckout } = useRazorpay();
  const shouldReduceMotion = useReducedMotion();

  // Form state
  const [amountStr, setAmountStr] = useState('');
  const [description, setDescription] = useState(prefillDescription);
  const [customerName, setCustomerName] = useState(prefillName);
  const [customerPhone, setCustomerPhone] = useState(prefillPhone);
  const [customerEmail, setCustomerEmail] = useState(prefillEmail);

  // Payment state machine
  const [paymentState, setPaymentState] = useState<PaymentState>('idle');
  const [paymentResult, setPaymentResult] = useState<PaymentResult>({});
  const [errorMessage, setErrorMessage] = useState('');
  const [amountError, setAmountError] = useState('');

  // Prevent duplicate submissions
  const isProcessing = useRef(false);

  const razorpayKeyId = getRazorpayKeyId();
  const isConfigured = Boolean(razorpayKeyId);

  // Sync prefill props when modal opens
  useEffect(() => {
    if (isOpen) {
      setDescription(prefillDescription);
      setCustomerName(prefillName);
      setCustomerPhone(prefillPhone);
      setCustomerEmail(prefillEmail);
      setPaymentState('idle');
      setErrorMessage('');
      setAmountError('');
      setPaymentResult({});
    }
  }, [isOpen, prefillDescription, prefillName, prefillPhone, prefillEmail]);

  // Reset state on close
  const handleClose = useCallback(() => {
    if (paymentState === 'loading' || paymentState === 'pending') return; // prevent close during payment
    setPaymentState('idle');
    setAmountStr('');
    setDescription(prefillDescription);
    setCustomerName(prefillName);
    setCustomerPhone(prefillPhone);
    setCustomerEmail(prefillEmail);
    setErrorMessage('');
    setAmountError('');
    setPaymentResult({});
    isProcessing.current = false;
    onClose();
  }, [paymentState, onClose, prefillDescription, prefillName, prefillPhone, prefillEmail]);

  // Validate and parse amount
  const parsedAmount = parseFloat(amountStr.replace(/,/g, ''));
  const isValidAmount = !isNaN(parsedAmount) && parsedAmount >= MIN_AMOUNT && parsedAmount <= MAX_AMOUNT;

  const validateAmount = () => {
    const val = parseFloat(amountStr.replace(/,/g, ''));
    if (!amountStr || isNaN(val)) {
      setAmountError('Please enter a valid payment amount.');
      return false;
    }
    if (val < MIN_AMOUNT) {
      setAmountError(`Minimum payment amount is ${formatINR(MIN_AMOUNT)}.`);
      return false;
    }
    if (val > MAX_AMOUNT) {
      setAmountError(`Maximum payment amount per transaction is ${formatINR(MAX_AMOUNT)}.`);
      return false;
    }
    setAmountError('');
    return true;
  };

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing.current) return;
    if (!validateAmount()) return;
    if (!isConfigured) {
      setPaymentState('error');
      setErrorMessage('Payment gateway is not configured. Please contact IT Kingdom support.');
      return;
    }

    isProcessing.current = true;
    setPaymentState('loading');
    setErrorMessage('');

    const amountInPaise = Math.round(parsedAmount * 100);

    try {
      const response = await openCheckout({
        key: razorpayKeyId,
        amount: amountInPaise,
        currency: 'INR',
        name: 'IT Kingdom',
        description: description.trim() || 'IT Service / Product Payment',
        prefill: {
          name: customerName.trim() || undefined,
          contact: customerPhone.trim() || undefined,
          email: customerEmail.trim() || undefined,
        },
        notes: {
          service: description.trim() || 'IT Kingdom Payment',
          source: 'IT Kingdom Web Portal',
        },
        theme: {
          color: '#0059bb',
        },
        handler: (res) => {
          // Payment captured successfully by Razorpay
          // NOTE: In production, the razorpay_signature should be verified
          // server-side before marking the order as paid.
          setPaymentResult({
            paymentId: res.razorpay_payment_id,
            orderId: res.razorpay_order_id,
            amount: parsedAmount,
          });
          setPaymentState('success');
          isProcessing.current = false;
        },
        modal: {
          ondismiss: () => {
            // Customer closed checkout without completing payment
            if (paymentState !== 'success') {
              setPaymentState('cancelled');
            }
            isProcessing.current = false;
          },
          escape: true,
          confirm_close: true,
        },
      });

      // handler above sets state; this is a fallback
      if (response?.razorpay_payment_id) {
        setPaymentResult({
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          amount: parsedAmount,
        });
        setPaymentState('success');
      }
    } catch (err: any) {
      isProcessing.current = false;
      const msg = err?.message || '';
      if (msg === 'PAYMENT_FAILED') {
        setPaymentState('failed');
        setErrorMessage('Payment was declined. Please try a different payment method or contact your bank.');
      } else if (msg.toLowerCase().includes('dismiss') || msg.toLowerCase().includes('closed')) {
        setPaymentState('cancelled');
      } else {
        setPaymentState('error');
        setErrorMessage(msg || 'An unexpected error occurred. Please try again.');
      }
    }
  };

  const handleRetry = () => {
    setPaymentState('idle');
    setErrorMessage('');
    isProcessing.current = false;
  };

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  const isTerminalState = ['success', 'failed', 'cancelled', 'error'].includes(paymentState);
  const isPayable = paymentState === 'idle' && isValidAmount && isConfigured;

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} maxWidth="lg">
      <DialogHeader
        theme="navy"
        title="Secure Payment"
        subtitle="IT Kingdom · Powered by Razorpay"
        icon={<CreditCard className="w-5 h-5" />}
        onClose={paymentState === 'loading' || paymentState === 'pending' ? undefined : handleClose}
      />

      <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
        {/* Security illustration + state heading */}
        <div className="text-center space-y-3">
          <AnimatePresence mode="wait">
            <SecurityIllustration state={paymentState} key={paymentState} />
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={paymentState + '-text'}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {paymentState === 'idle' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-[#0b1c30]">
                    Complete Your Payment
                  </h2>
                  <p className="text-xs text-[#414754] mt-1 max-w-sm mx-auto">
                    Enter the amount for your IT Kingdom service or product and pay securely via Razorpay.
                  </p>
                </>
              )}
              {paymentState === 'loading' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-[#0b1c30]">
                    Opening Secure Checkout…
                  </h2>
                  <p className="text-xs text-[#414754] mt-1">
                    Please wait while Razorpay checkout loads.
                  </p>
                </>
              )}
              {paymentState === 'success' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-emerald-700">
                    Payment Received!
                  </h2>
                  <p className="text-xs text-[#414754] mt-1 max-w-xs mx-auto">
                    Your payment was captured by Razorpay. Our team will confirm and update your service record shortly.
                  </p>
                </>
              )}
              {paymentState === 'failed' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-rose-700">
                    Payment Failed
                  </h2>
                  <p className="text-xs text-[#414754] mt-1 max-w-xs mx-auto">
                    {errorMessage || 'The payment could not be processed. Please try again.'}
                  </p>
                </>
              )}
              {paymentState === 'cancelled' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-orange-700">
                    Payment Cancelled
                  </h2>
                  <p className="text-xs text-[#414754] mt-1 max-w-xs mx-auto">
                    You closed the payment window. Your order has not been charged. You can try again whenever you're ready.
                  </p>
                </>
              )}
              {paymentState === 'error' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-rose-700">
                    Payment Error
                  </h2>
                  <p className="text-xs text-[#414754] mt-1 max-w-xs mx-auto">
                    {errorMessage || 'Something went wrong. Please check your connection and try again.'}
                  </p>
                </>
              )}
              {paymentState === 'pending' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-amber-700">
                    Payment Pending
                  </h2>
                  <p className="text-xs text-[#414754] mt-1 max-w-xs mx-auto">
                    Your payment is being processed. Please do not close this window.
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Gateway not configured warning */}
        {!isConfigured && paymentState === 'idle' && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <span className="font-bold">Payment gateway not configured.</span> The{' '}
              <code className="bg-amber-100 px-1 rounded text-[11px]">VITE_RAZORPAY_KEY_ID</code> environment
              variable is missing. Add your Razorpay public Key ID to enable payments.
            </div>
          </motion.div>
        )}

        {/* Payment form — shown only in idle state */}
        <AnimatePresence>
          {paymentState === 'idle' && (
            <motion.form
              key="payment-form"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              onSubmit={handlePayNow}
              className="space-y-4"
              noValidate
            >
              {/* Payment Summary Card */}
              <div className="bg-gradient-to-br from-[#1F3045] to-[#213145] rounded-2xl p-5 text-white shadow-lg shadow-[#1F3045]/20 relative overflow-hidden">
                {/* Subtle background texture */}
                <div className="absolute inset-0 opacity-[0.04]"
                  style={{
                    backgroundImage: 'radial-gradient(circle at 20% 80%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 20%, #fff 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                  }}
                />
                <div className="relative z-10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[#c1c6d7] text-xs font-semibold uppercase tracking-wider">
                      Amount Payable
                    </span>
                    <span className="flex items-center gap-1 bg-white/10 text-white text-[10px] font-bold px-2 py-1 rounded-full">
                      <Lock className="w-3 h-3" />
                      SSL Secured
                    </span>
                  </div>

                  {/* Large amount display */}
                  <div className="flex items-end gap-1">
                    <IndianRupee className="w-6 h-6 text-[#ffdbd0] mb-1 shrink-0" />
                    <span className="text-4xl font-headline font-bold tracking-tight">
                      {isValidAmount ? parsedAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '—'}
                    </span>
                  </div>

                  {description && (
                    <p className="text-[#c1c6d7] text-xs truncate">
                      {description}
                    </p>
                  )}

                  <div className="pt-1 border-t border-white/10 flex items-center justify-between text-[10px] text-[#8fa3c0]">
                    <span>IT Kingdom · Bengaluru</span>
                    <span>Razorpay · PCI DSS Compliant</span>
                  </div>
                </div>
              </div>

              {/* Amount input */}
              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                  Amount (INR) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#414754] font-bold text-sm select-none">
                    ₹
                  </span>
                  <input
                    type="number"
                    min={MIN_AMOUNT}
                    max={MAX_AMOUNT}
                    step="0.01"
                    required
                    placeholder="e.g. 999"
                    value={amountStr}
                    onChange={(e) => {
                      setAmountStr(e.target.value);
                      if (amountError) setAmountError('');
                    }}
                    onBlur={validateAmount}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg pl-8 pr-4 py-2.5 text-sm text-[#0b1c30] font-bold focus:outline-none focus:ring-2 focus:ring-[#0059bb] focus:border-transparent transition-shadow"
                    aria-label="Payment amount in Indian Rupees"
                    aria-describedby={amountError ? 'amount-error' : undefined}
                  />
                </div>
                <AnimatePresence>
                  {amountError && (
                    <motion.p
                      id="amount-error"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-rose-600 text-[11px] font-medium mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {amountError}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                  Payment Reference / Service Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Laptop Repair — Token ITK-2024-001"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={100}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb] focus:border-transparent transition-shadow"
                />
              </div>

              {/* Customer details (optional) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Your Name (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Full name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb] focus:border-transparent"
                  />
                </div>
              </div>

              {/* Pay Now CTA */}
              <div className="pt-1">
                <motion.button
                  type="submit"
                  disabled={!isConfigured || !isValidAmount}
                  whileHover={shouldReduceMotion || !isPayable ? undefined : { scale: 1.01, y: -1 }}
                  whileTap={shouldReduceMotion || !isPayable ? undefined : { scale: 0.98 }}
                  transition={SPRING_PRESETS.snappy}
                  className={`
                    w-full flex items-center justify-center gap-2.5
                    py-3.5 px-6 rounded-xl text-base font-bold tracking-tight text-white
                    transition-all duration-200 shadow-md cursor-pointer
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#cd4811]
                    disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:transform-none
                    ${isPayable
                      ? 'bg-gradient-to-r from-[#cd4811] to-[#a73400] hover:from-[#a73400] hover:to-[#cd4811] shadow-[#cd4811]/30 hover:shadow-lg hover:shadow-[#cd4811]/40'
                      : 'bg-slate-400'
                    }
                  `}
                  aria-label={isValidAmount ? `Pay ${formatINR(parsedAmount)} via Razorpay` : 'Pay Now via Razorpay'}
                >
                  <CreditCard className="w-5 h-5 shrink-0" />
                  <span>
                    {isValidAmount ? `Pay ${formatINR(parsedAmount)}` : 'Pay Now'} via Razorpay
                  </span>
                </motion.button>
                <p className="text-center text-[10px] text-[#717786] mt-2">
                  You will be redirected to Razorpay's secure checkout to complete your payment.
                </p>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* SUCCESS STATE */}
        <AnimatePresence>
          {paymentState === 'success' && (
            <motion.div
              key="success"
              variants={STAGGER_CONTAINER(0.07, 0.05)}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
              {/* Receipt card */}
              <motion.div
                variants={FADE_UP_VARIANTS}
                className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-emerald-700 font-semibold uppercase tracking-wider">Payment Receipt</span>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">Captured</span>
                </div>
                {paymentResult.paymentId && (
                  <div className="flex justify-between text-xs border-t border-emerald-100 pt-2">
                    <span className="text-slate-500">Payment ID</span>
                    <span className="font-mono font-bold text-[#0b1c30] text-[11px] truncate max-w-[180px]">
                      {paymentResult.paymentId}
                    </span>
                  </div>
                )}
                {paymentResult.amount && (
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Amount Paid</span>
                    <span className="font-bold text-emerald-700 text-sm">
                      {formatINR(paymentResult.amount)}
                    </span>
                  </div>
                )}
                {description && (
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Reference</span>
                    <span className="font-semibold text-[#0b1c30] truncate max-w-[180px]">{description}</span>
                  </div>
                )}
              </motion.div>

              {/* Pending verification note */}
              <motion.div
                variants={FADE_UP_VARIANTS}
                className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  <span className="font-bold">Pending server confirmation.</span> Your payment was captured
                  by Razorpay. IT Kingdom will verify and update your service booking. Please share your
                  Payment ID with us via WhatsApp for immediate confirmation.
                </span>
              </motion.div>

              {/* WhatsApp confirmation */}
              {settings.whatsapp && (
                <motion.a
                  variants={FADE_UP_VARIANTS}
                  href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Hi IT Kingdom, I completed a payment.\nPayment ID: ${paymentResult.paymentId || 'N/A'}\nAmount: ₹${paymentResult.amount || ''}\nReference: ${description || 'IT Kingdom Service'}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white py-2.5 rounded-xl text-xs font-bold shadow-sm transition-colors"
                >
                  <Icon name="chat" className="text-[18px]" />
                  <span>Confirm via WhatsApp ({settings.whatsapp})</span>
                </motion.a>
              )}

              <motion.div variants={FADE_UP_VARIANTS}>
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  onClick={handleClose}
                  className="w-full"
                >
                  Done
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* FAILED / CANCELLED / ERROR STATE */}
        <AnimatePresence>
          {(paymentState === 'failed' || paymentState === 'cancelled' || paymentState === 'error') && (
            <motion.div
              key="terminal-failure"
              variants={STAGGER_CONTAINER(0.07, 0.05)}
              initial="hidden"
              animate="visible"
              className="space-y-3"
            >
              {(paymentState === 'failed' || paymentState === 'error') && errorMessage && (
                <motion.div
                  variants={FADE_UP_VARIANTS}
                  className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2"
                >
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{errorMessage}</span>
                </motion.div>
              )}

              <motion.div variants={FADE_UP_VARIANTS} className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#0059bb] hover:bg-[#004493] text-white py-2.5 px-4 rounded-xl text-sm font-bold shadow-sm transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Try Again</span>
                </button>

                {settings.whatsapp && (
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hi IT Kingdom, I'm having trouble with a payment (${paymentState}). Please assist me.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white py-2.5 px-4 rounded-xl text-xs font-bold shadow-sm transition-colors"
                  >
                    <Icon name="chat" className="text-[18px]" />
                    <span>WhatsApp Support</span>
                  </a>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  onClick={handleClose}
                >
                  Close
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LOADING STATE */}
        <AnimatePresence>
          {paymentState === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 py-4"
            >
              <div className="flex items-center gap-2 text-xs text-[#414754]">
                <Loader2 className="w-4 h-4 animate-spin text-[#0059bb]" />
                <span>Loading Razorpay secure checkout…</span>
              </div>
              <p className="text-[10px] text-[#717786] text-center max-w-xs">
                A secure payment window will open. Do not refresh this page.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TRUST FOOTER — always visible in idle state */}
        <AnimatePresence>
          {paymentState === 'idle' && (
            <motion.div
              key="trust-footer"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="border-t border-[#e5eeff] pt-4 space-y-2"
            >
              <p className="text-[10px] text-[#717786] font-semibold uppercase tracking-wider">
                Security & Trust
              </p>
              <motion.div
                variants={STAGGER_CONTAINER(0.05)}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 sm:grid-cols-2 gap-2"
              >
                <TrustRow icon={<Shield className="w-3.5 h-3.5" />} label="Razorpay PCI DSS Level 1 Certified" />
                <TrustRow icon={<Lock className="w-3.5 h-3.5" />} label="256-bit SSL encryption in transit" />
                <TrustRow icon={<CreditCard className="w-3.5 h-3.5" />} label="UPI · Cards · Net Banking · Wallets" />
                <TrustRow icon={<CheckCircle2 className="w-3.5 h-3.5" />} label="No card data stored by IT Kingdom" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Dialog>
  );
};

export default PaymentModal;
