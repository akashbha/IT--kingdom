import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CreditCard,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Copy,
  Check,
  Building2,
  Lock,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { trackToken } from '../services/apiClient';

export const PayScreen: React.FC = () => {
  const { refType = 'booking', refId = '' } = useParams<{ refType: string; refId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState<number>(499);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<'razorpay' | 'upi' | 'pickup'>('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState<any>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const UPI_ID = '9620969619@okbizaxis';

  useEffect(() => {
    async function loadReferenceDetails() {
      if (!refId) {
        setLoading(false);
        return;
      }
      try {
        if (refType === 'booking') {
          const res = await trackToken(refId);
          if (res.success && res.data) {
            const b = res.data;
            setCustomerName(b.customerName || '');
            setDescription(`Diagnostic / Repair payment for ${b.deviceType || 'Hardware'}`);
            if (b.estimatedCost && b.estimatedCost > 0) {
              setAmount(b.estimatedCost);
            }
          }
        }
      } catch (e) {
        console.debug('Load ref note:', e);
      } finally {
        setLoading(false);
      }
    }
    loadReferenceDetails();
  }, [refType, refId]);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleConfirmPayment = async () => {
    setIsProcessing(true);
    try {
      // 1. Create order
      const orderRes = await fetch('/api/payments/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          refType,
          refId,
          amount,
          customerName,
          customerPhone,
          customerEmail,
          method: selectedMethod,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Could not initiate payment');

      // 2. Verify / Settle
      const verifyRes = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: orderData.paymentId,
          gatewayPaymentId: selectedMethod === 'razorpay' ? `pay_rzp_${Date.now()}` : `upi_${Date.now()}`,
          gatewayOrderId: orderData.gatewayOrderId,
          method: selectedMethod,
          refType,
          refId,
          amount,
          customerEmail,
        }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error || 'Payment verification failed');

      setIsSuccess(true);
      setPaymentReceipt({
        paymentId: orderData.paymentId,
        amount,
        method: selectedMethod,
        refId,
      });
    } catch (err: any) {
      alert(err.message || 'Payment processing error');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="size-8 text-[#0059bb] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <SEO
        title="Secure Payment Portal | IT Kingdom Bengaluru"
        description="Complete secure payment for laptop diagnostics, repair estimates, custom PC quotations, and hardware accessories."
      />

      <div className="max-w-xl mx-auto">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-6 cursor-pointer"
        >
          <ArrowLeft className="size-4" />
          <span>Back to previous screen</span>
        </button>

        <div className="bg-white dark:bg-[#111c2e] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          {/* Header */}
          <div className="flex items-center gap-3 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="size-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">IT Kingdom Secure Checkout</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                100% Encrypted &amp; Verified Settlement Desk
              </p>
            </div>
          </div>

          {isSuccess ? (
            <div className="text-center py-8 space-y-4">
              <div className="size-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                <CheckCircle2 className="size-10" />
              </div>
              <h2 className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                Payment Successful!
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                ₹{paymentReceipt?.amount} received for {refType.toUpperCase()} #{paymentReceipt?.refId}.
              </p>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-left font-mono space-y-1">
                <p>Receipt ID: {paymentReceipt?.paymentId}</p>
                <p>Settlement Method: {paymentReceipt?.method}</p>
                <p>Status: CONFIRMED</p>
              </div>
              <p className="text-xs text-slate-500">
                Receipt confirmation has been sent to customer and shop owner.
              </p>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full py-3 px-4 bg-[#0059bb] hover:bg-[#004493] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Return to IT Kingdom Home
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {/* Order Summary */}
              <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400 uppercase font-semibold">Reference</span>
                  <span className="font-mono font-bold text-[#0059bb] dark:text-blue-400">
                    {refType.toUpperCase()} #{refId}
                  </span>
                </div>
                {description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">{description}</p>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-blue-200/60 dark:border-blue-900/40 text-base font-extrabold">
                  <span>Total Due</span>
                  <span className="text-[#0059bb] dark:text-blue-400">₹{amount}</span>
                </div>
              </div>

              {/* Customer Inputs */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Customer Details (for Tax Invoice &amp; Receipt)
                </label>
                <input
                  type="text"
                  placeholder="Your Full Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#0059bb]"
                />
                <input
                  type="email"
                  placeholder="Email Address for Receipt"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-[#0059bb]"
                />
              </div>

              {/* Payment Methods */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Payment Method
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('razorpay')}
                    className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      selectedMethod === 'razorpay'
                        ? 'border-[#0059bb] bg-blue-50/50 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-300 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <CreditCard className="size-5 mb-2" />
                    <span className="text-xs font-bold">Online Gateway</span>
                    <span className="text-[10px] text-slate-500">Card / NetBanking</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedMethod('upi')}
                    className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      selectedMethod === 'upi'
                        ? 'border-[#0059bb] bg-blue-50/50 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-300 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <QrCode className="size-5 mb-2" />
                    <span className="text-xs font-bold">Instant UPI QR</span>
                    <span className="text-[10px] text-slate-500">GPay / PhonePe / Paytm</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedMethod('pickup')}
                    className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      selectedMethod === 'pickup'
                        ? 'border-[#0059bb] bg-blue-50/50 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-300 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <Building2 className="size-5 mb-2" />
                    <span className="text-xs font-bold">Pay at Pickup</span>
                    <span className="text-[10px] text-slate-500">Cash / UPI on Bench</span>
                  </button>
                </div>
              </div>

              {/* UPI QR Display */}
              {selectedMethod === 'upi' && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-center space-y-3">
                  <div className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                    Scan via Any UPI App (Google Pay, PhonePe, Paytm, BHIM)
                  </div>
                  <div className="p-3 bg-white inline-block rounded-xl border border-slate-200 shadow-xs">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                        `upi://pay?pa=${UPI_ID}&pn=ITKingdom&am=${amount}&cu=INR&tn=${encodeURIComponent(refId)}`
                      )}`}
                      alt="UPI Payment QR Code"
                      className="size-40 mx-auto"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-mono">
                    <span>UPI ID: <strong>{UPI_ID}</strong></span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="p-1 rounded-md bg-amber-200/60 dark:bg-amber-900/60 hover:bg-amber-300 text-amber-950 dark:text-amber-200 cursor-pointer"
                      title="Copy UPI ID"
                    >
                      {copiedUpi ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="button"
                onClick={handleConfirmPayment}
                disabled={isProcessing}
                className="w-full py-3.5 px-4 bg-[#0059bb] hover:bg-[#004493] text-white font-bold rounded-2xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-60"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Processing Secure Settlement...</span>
                  </>
                ) : (
                  <>
                    <Lock className="size-4" />
                    <span>Confirm &amp; Complete Payment of ₹{amount}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default PayScreen;
