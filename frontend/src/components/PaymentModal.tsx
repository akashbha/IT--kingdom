/**
 * PaymentModal — Razorpay Payment Gateway Interface
 *
 * Security guarantees:
 * - Only active public Key ID from Google Apps Script server properties is used.
 * - Secret keys NEVER touch the client bundle, localStorage, or network payload.
 * - Amount integrity: Payment orders are created server-side via trusted Apps Script endpoint.
 * - Trusted Verification: Signatures (HMAC-SHA256) are verified on the backend before success is reported.
 * - No card data, CVV, or sensitive info stored in state.
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Shield,
  CreditCard,
  Lock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  IndianRupee,
  RefreshCw,
  Copy,
  Check,
  Building,
} from 'lucide-react';
import { Dialog, DialogHeader } from './ui/dialog';
import { Button } from './ui/button';
import { Icon } from './ui/Icon';
import { Icon3D } from './icons3d';
import { useRazorpay } from '../hooks/useRazorpay';
import { useSettings } from '../context/SettingsContext';
import { FADE_UP_VARIANTS, STAGGER_CONTAINER, SPRING_PRESETS } from '../lib/motion';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type PaymentState =
  | 'idle'
  | 'creating_order'
  | 'checkout_open'
  | 'verifying'
  | 'success'
  | 'failed'
  | 'cancelled'
  | 'error';

interface PaymentResult {
  paymentId?: string;
  orderId?: string;
  paymentRef?: string;
  refNumber?: string;
  amount?: number;
  currency?: string;
  status?: string;
  env?: string;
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
  /** Optional: pre-fill amount */
  prefillAmount?: number;
  /** Optional: reference number (booking ref or job ref) */
  refNumber?: string;
  /** Optional: lock amount input */
  lockAmount?: boolean;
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

const SecurityIllustration: React.FC<{ state: PaymentState }> = ({ state }) => {
  const shouldReduceMotion = useReducedMotion();

  const iconMap: Record<PaymentState, React.ReactNode> = {
    idle: <Icon3D name="security" size={36} glow={false} alt="Secure Payment" />,
    creating_order: <Loader2 className="w-8 h-8 text-white animate-spin" />,
    checkout_open: <CreditCard className="w-8 h-8 text-white animate-pulse" />,
    verifying: <Loader2 className="w-8 h-8 text-white animate-spin" />,
    success: <Icon3D name="verified" size={36} glow={false} alt="Payment Success" />,
    failed: <XCircle className="w-8 h-8 text-white" />,
    cancelled: <AlertCircle className="w-8 h-8 text-white" />,
    error: <AlertCircle className="w-8 h-8 text-white" />,
  };

  const bgMap: Record<PaymentState, string> = {
    idle: 'from-[#213145] to-[#0059bb]',
    creating_order: 'from-[#0059bb] to-[#004493]',
    checkout_open: 'from-[#0059bb] to-[#00387a]',
    verifying: 'from-[#d97706] to-[#b45309]',
    success: 'from-[#16a34a] to-[#15803d]',
    failed: 'from-[#dc2626] to-[#b91c1c]',
    cancelled: 'from-[#ea580c] to-[#c2410c]',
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

const TrustRow: React.FC<{ icon: React.ReactNode; label: string }> = ({ icon, label }) => (
  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
    <span className="text-[#0059bb] dark:text-blue-400 shrink-0">{icon}</span>
    <span>{label}</span>
  </div>
);

// ---------------------------------------------------------------------------
// Main Modal Component
// ---------------------------------------------------------------------------

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  prefillDescription = '',
  prefillName = '',
  prefillPhone = '',
  prefillEmail = '',
  prefillAmount,
  refNumber = '',
  lockAmount = false,
}) => {
  const { settings } = useSettings();
  const {
    openCheckout,
    activeKeyId,
    isGatewayEnabled,
    env,
    currency,
    createOrder,
    verifyPayment,
  } = useRazorpay();
  const shouldReduceMotion = useReducedMotion();

  // Form state
  const [amountStr, setAmountStr] = useState(prefillAmount ? String(prefillAmount) : '');
  const [description, setDescription] = useState(prefillDescription);
  const [customerName, setCustomerName] = useState(prefillName);
  const [customerPhone, setCustomerPhone] = useState(prefillPhone);
  const [customerEmail, setCustomerEmail] = useState(prefillEmail);
  const [associatedRef, setAssociatedRef] = useState(refNumber);

  // Payment state machine
  const [paymentState, setPaymentState] = useState<PaymentState>('idle');
  const [paymentResult, setPaymentResult] = useState<PaymentResult>({});
  const [errorMessage, setErrorMessage] = useState('');
  const [amountError, setAmountError] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  const isProcessing = useRef(false);

  const isConfigured = Boolean(activeKeyId && isGatewayEnabled);

  // Sync props when opened
  useEffect(() => {
    if (isOpen) {
      setDescription(prefillDescription);
      setCustomerName(prefillName);
      setCustomerPhone(prefillPhone);
      setCustomerEmail(prefillEmail);
      setAssociatedRef(refNumber);
      if (prefillAmount) {
        setAmountStr(String(prefillAmount));
      }
      setPaymentState('idle');
      setErrorMessage('');
      setAmountError('');
      setPaymentResult({});
      isProcessing.current = false;
    }
  }, [isOpen, prefillDescription, prefillName, prefillPhone, prefillEmail, prefillAmount, refNumber]);

  // Reset state on close
  const handleClose = useCallback(() => {
    if (
      paymentState === 'creating_order' ||
      paymentState === 'checkout_open' ||
      paymentState === 'verifying'
    ) {
      return; // Prevent accidental close while transaction in-flight
    }
    setPaymentState('idle');
    setErrorMessage('');
    setAmountError('');
    setPaymentResult({});
    isProcessing.current = false;
    onClose();
  }, [paymentState, onClose]);

  // Validate and parse amount
  const parsedAmount = parseFloat(amountStr.replace(/,/g, ''));
  const isValidAmount =
    !isNaN(parsedAmount) && parsedAmount >= MIN_AMOUNT && parsedAmount <= MAX_AMOUNT;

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

  const handleCopyReceipt = (text: string) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing.current) return;
    if (!validateAmount()) return;
    if (!isConfigured) {
      setPaymentState('error');
      setErrorMessage('Online payment gateway is temporarily disabled or not configured. Please contact support.');
      return;
    }

    isProcessing.current = true;
    setPaymentState('creating_order');
    setErrorMessage('');

    try {
      // 1. Create trusted order on server-side Apps Script backend
      const orderRes = await createOrder({
        amount: parsedAmount,
        currency: currency || 'INR',
        refNumber: associatedRef.trim() || undefined,
        customerName: customerName.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
        customerEmail: customerEmail.trim() || undefined,
      });

      if (!orderRes.ok || !orderRes.orderId) {
        throw new Error(orderRes.message || orderRes.error || 'Failed to create payment order.');
      }

      setPaymentState('checkout_open');

      // 2. Open Razorpay Checkout modal
      await openCheckout({
        key: orderRes.keyId || activeKeyId,
        amount: orderRes.amount || Math.round(parsedAmount * 100),
        currency: orderRes.currency || currency || 'INR',
        order_id: orderRes.orderId,
        name: 'IT Kingdom Bengaluru',
        description: description.trim() || 'IT Kingdom Service / Hardware Payment',
        prefill: {
          name: customerName.trim() || undefined,
          contact: customerPhone.trim() || undefined,
          email: customerEmail.trim() || undefined,
        },
        notes: {
          ref: associatedRef.trim() || '',
          service: description.trim() || 'IT Kingdom Payment',
        },
        theme: {
          color: '#0059bb',
        },
        handler: async (checkoutRes) => {
          // 3. Customer completed Checkout — NOW verify signature server-side
          setPaymentState('verifying');
          try {
            const verifyRes = await verifyPayment({
              razorpay_payment_id: checkoutRes.razorpay_payment_id,
              razorpay_order_id: checkoutRes.razorpay_order_id || orderRes.orderId,
              razorpay_signature: checkoutRes.razorpay_signature || '',
              amount: parsedAmount,
              refNumber: associatedRef.trim() || undefined,
              customerName: customerName.trim() || undefined,
              customerPhone: customerPhone.trim() || undefined,
              customerEmail: customerEmail.trim() || undefined,
              notes: description.trim() || undefined,
            });

            if (verifyRes.ok && verifyRes.verified) {
              setPaymentResult({
                paymentId: verifyRes.paymentId || checkoutRes.razorpay_payment_id,
                orderId: verifyRes.orderId || orderRes.orderId,
                paymentRef: verifyRes.paymentRef,
                refNumber: verifyRes.refNumber || associatedRef,
                amount: parsedAmount,
                currency: verifyRes.currency || currency,
                status: verifyRes.status || 'captured',
                env: verifyRes.env || env,
              });
              setPaymentState('success');
            } else {
              setPaymentState('failed');
              setErrorMessage(
                verifyRes.message ||
                  'Payment signature verification failed. Please contact IT Kingdom helpdesk if amount was deducted.'
              );
            }
          } catch (verErr: any) {
            setPaymentState('error');
            setErrorMessage(
              verErr?.message ||
                'Network error during payment verification. Please contact support with your Payment ID.'
            );
          } finally {
            isProcessing.current = false;
          }
        },
        modal: {
          ondismiss: () => {
            if (paymentState !== 'success' && paymentState !== 'verifying') {
              setPaymentState('cancelled');
            }
            isProcessing.current = false;
          },
          escape: true,
          confirm_close: true,
        },
      });
    } catch (err: any) {
      isProcessing.current = false;
      const msg = err?.message || '';
      if (msg === 'PAYMENT_FAILED') {
        setPaymentState('failed');
        setErrorMessage('The transaction was declined by your bank or card issuer. Please try another payment mode.');
      } else if (msg.toLowerCase().includes('dismiss') || msg.toLowerCase().includes('closed')) {
        setPaymentState('cancelled');
      } else {
        setPaymentState('error');
        setErrorMessage(msg || 'An unexpected error occurred while initiating payment.');
      }
    }
  };

  const handleRetry = () => {
    setPaymentState('idle');
    setErrorMessage('');
    isProcessing.current = false;
  };

  const isBusy = ['creating_order', 'checkout_open', 'verifying'].includes(paymentState);
  const isPayable = paymentState === 'idle' && isValidAmount && isConfigured;

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} maxWidth="lg">
      <DialogHeader
        theme="navy"
        title="Secure Payment"
        subtitle={`IT Kingdom · Powered by Razorpay${env === 'test' ? ' [Test Sandbox]' : ''}`}
        icon={<CreditCard className="w-5 h-5" />}
        onClose={isBusy ? undefined : handleClose}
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
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <h2 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">
                      Complete Your Payment
                    </h2>
                    {env === 'test' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                        Test Mode
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                    Enter the amount for your IT Kingdom service, diagnostic fee, or repair invoice.
                  </p>
                </>
              )}
              {paymentState === 'creating_order' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">
                    Generating Secure Order…
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Connecting to server-side order registry…
                  </p>
                </>
              )}
              {paymentState === 'checkout_open' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-[#0059bb] dark:text-blue-400">
                    Razorpay Checkout Active
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Complete your transaction in the Razorpay window.
                  </p>
                </>
              )}
              {paymentState === 'verifying' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-amber-600 dark:text-amber-400">
                    Verifying Payment Signature…
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Validating cryptographic HMAC signature on backend. Please do not refresh.
                  </p>
                </>
              )}
              {paymentState === 'success' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-emerald-600 dark:text-emerald-400">
                    Payment Verified Successfully!
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-xs mx-auto">
                    Your payment was verified on the backend and recorded in Google Sheets.
                  </p>
                </>
              )}
              {paymentState === 'failed' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-rose-600 dark:text-rose-400">
                    Payment Failed
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-xs mx-auto">
                    {errorMessage || 'The payment could not be processed. Please try again.'}
                  </p>
                </>
              )}
              {paymentState === 'cancelled' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-orange-600 dark:text-orange-400">
                    Payment Cancelled
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-xs mx-auto">
                    You closed the payment window. Your order has not been charged.
                  </p>
                </>
              )}
              {paymentState === 'error' && (
                <>
                  <h2 className="font-headline font-bold text-lg text-rose-600 dark:text-rose-400">
                    Transaction Error
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-xs mx-auto">
                    {errorMessage || 'Something went wrong. Please check your connection and try again.'}
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Gateway not enabled warning */}
        {!isConfigured && paymentState === 'idle' && (
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <div>
              <span className="font-bold">Online Gateway Inactive:</span> Razorpay is currently disabled
              or credentials have not been configured by the administrator in Hub Settings.
            </div>
          </div>
        )}

        {/* Payment Form (Shown when idle) */}
        {paymentState === 'idle' && (
          <form onSubmit={handlePayNow} className="space-y-4" noValidate>
            {/* Amount Summary Card */}
            <div className="bg-gradient-to-br from-[#1F3045] to-[#213145] rounded-2xl p-5 text-white shadow-lg shadow-[#1F3045]/20 relative overflow-hidden">
              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[#c1c6d7] text-xs font-semibold uppercase tracking-wider">
                    Amount Payable
                  </span>
                  <span className="flex items-center gap-1 bg-white/10 text-white text-[10px] font-bold px-2 py-1 rounded-full">
                    <Lock className="w-3 h-3" />
                    256-Bit SSL Secured
                  </span>
                </div>

                <div className="flex items-end gap-1">
                  <IndianRupee className="w-6 h-6 text-[#ffdbd0] mb-1 shrink-0" />
                  <span className="text-4xl font-headline font-bold tracking-tight">
                    {isValidAmount ? parsedAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '—'}
                  </span>
                  <span className="text-xs text-[#8fa3c0] mb-1.5 font-mono">{currency || 'INR'}</span>
                </div>

                {description && (
                  <p className="text-[#c1c6d7] text-xs truncate">
                    {description}
                  </p>
                )}

                {associatedRef && (
                  <p className="text-[11px] text-[#ffdbd0] font-mono">
                    Ref / Token: {associatedRef}
                  </p>
                )}

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-[#8fa3c0]">
                  <span>IT Kingdom Bengaluru</span>
                  <span>Razorpay PCI-DSS Level 1</span>
                </div>
              </div>
            </div>

            {/* Amount input */}
            <div>
              <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1.5">
                Amount (INR) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-bold text-sm select-none">
                  ₹
                </span>
                <input
                  type="number"
                  min={MIN_AMOUNT}
                  max={MAX_AMOUNT}
                  step="0.01"
                  required
                  readOnly={lockAmount}
                  placeholder="e.g. 249"
                  value={amountStr}
                  onChange={(e) => {
                    setAmountStr(e.target.value);
                    if (amountError) setAmountError('');
                  }}
                  onBlur={validateAmount}
                  className={`w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-8 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-bold focus:outline-none focus:ring-2 focus:ring-[#0059bb] ${
                    lockAmount ? 'opacity-80 cursor-not-allowed' : ''
                  }`}
                />
              </div>
              {amountError && (
                <p className="text-rose-600 dark:text-rose-400 text-[11px] font-medium mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {amountError}
                </p>
              )}
            </div>

            {/* Reference Number input */}
            <div>
              <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1.5">
                Booking Reference or Job Token (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. BK-2210-0012 or ITK-BLR-84920"
                value={associatedRef}
                onChange={(e) => setAssociatedRef(e.target.value)}
                maxLength={40}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1.5">
                Service / Hardware Description
              </label>
              <input
                type="text"
                placeholder="e.g. Chip-level diagnostic fee / motherboard repair"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={100}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
              />
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  placeholder="Full name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1.5">
                  Phone
                </label>
                <input
                  type="tel"
                  placeholder="10-digit mobile"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Receipt email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>
            </div>

            {/* Pay Button */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="orange"
                size="default"
                disabled={!isPayable || isBusy}
                isLoading={isBusy}
                className="w-full py-3.5 text-base font-bold shadow-md cursor-pointer disabled:opacity-50"
              >
                <CreditCard className="w-5 h-5 mr-1" />
                <span>
                  {isValidAmount ? `Pay ${formatINR(parsedAmount)}` : 'Pay Now'} via Razorpay
                </span>
              </Button>
              <p className="text-center text-[10px] text-slate-500 dark:text-slate-400 mt-2">
                Order will be generated server-side and opened in Razorpay's PCI-DSS compliant gateway.
              </p>
            </div>
          </form>
        )}

        {/* SUCCESS STATE */}
        {paymentState === 'success' && (
          <div className="space-y-4">
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-emerald-800 dark:text-emerald-300 font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Verified Payment Receipt
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                  Backend Verified
                </span>
              </div>

              <div className="space-y-2 border-t border-emerald-200/60 dark:border-emerald-800/60 pt-3 text-xs">
                {paymentResult.paymentRef && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-slate-400">IT Kingdom Receipt:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      {paymentResult.paymentRef}
                    </span>
                  </div>
                )}
                {paymentResult.paymentId && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-slate-400">Razorpay Payment ID:</span>
                    <button
                      type="button"
                      onClick={() => handleCopyReceipt(paymentResult.paymentId || '')}
                      className="font-mono text-[11px] font-bold text-[#0059bb] dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                      title="Click to copy Payment ID"
                    >
                      <span>{paymentResult.paymentId}</span>
                      {copiedId ? (
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-400" />
                      )}
                    </button>
                  </div>
                )}
                {paymentResult.refNumber && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-slate-400">Associated Reference:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      {paymentResult.refNumber}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 dark:text-slate-400">Amount Paid:</span>
                  <span className="font-headline font-extrabold text-base text-emerald-700 dark:text-emerald-400">
                    {formatINR(paymentResult.amount || parsedAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* WhatsApp confirmation */}
            {settings.whatsapp && (
              <a
                href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                  `Hi IT Kingdom, I have completed a verified payment:\nReceipt: ${paymentResult.paymentRef || 'N/A'}\nPayment ID: ${paymentResult.paymentId || 'N/A'}\nAmount: ₹${paymentResult.amount || parsedAmount}\nRef: ${paymentResult.refNumber || associatedRef || 'N/A'}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white py-2.5 rounded-xl text-xs font-bold shadow-sm transition-colors"
              >
                <Icon name="chat" className="text-[18px]" />
                <span>Notify IT Kingdom Helpdesk via WhatsApp</span>
              </a>
            )}

            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={handleClose}
              className="w-full"
            >
              Done
            </Button>
          </div>
        )}

        {/* FAILED / CANCELLED / ERROR STATE */}
        {['failed', 'cancelled', 'error'].includes(paymentState) && (
          <div className="space-y-4">
            {errorMessage && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2">
                <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                type="button"
                variant="primary"
                onClick={handleRetry}
                className="flex-1"
              >
                <RefreshCw className="w-4 h-4 mr-1.5" />
                Try Again
              </Button>

              {settings.whatsapp && (
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Hi IT Kingdom, my payment ${paymentState}: ${errorMessage || 'Unknown error'}. Please assist.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white py-2 px-4 rounded-xl text-xs font-bold shadow-sm transition-colors"
                >
                  <Icon name="chat" className="text-[18px]" />
                  <span>WhatsApp Desk</span>
                </a>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
              >
                Close
              </Button>
            </div>
          </div>
        )}

        {/* TRUST FOOTER */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            Security Guarantees
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <TrustRow icon={<Shield className="w-3.5 h-3.5" />} label="Razorpay PCI-DSS Level 1 Compliant" />
            <TrustRow icon={<Lock className="w-3.5 h-3.5" />} label="Server HMAC-SHA256 Signature Verification" />
            <TrustRow icon={<CreditCard className="w-3.5 h-3.5" />} label="UPI · Net Banking · Cards · Wallets" />
            <TrustRow icon={<CheckCircle2 className="w-3.5 h-3.5" />} label="Zero sensitive card data stored by IT Kingdom" />
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default PaymentModal;
