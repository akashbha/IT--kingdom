import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  CreditCard,
  Lock,
  Truck,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/button';
import { SEO } from '../components/SEO';
import { loadRazorpayScript } from '../lib/razorpay';

export const CheckoutScreen: React.FC = () => {
  const {
    items,
    subtotal,
    deliveryFee,
    totalAmount,
    clearCart,
  } = useCart();

  const navigate = useNavigate();

  // Customer Delivery State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    pincode: '560060',
    city: 'Bengaluru',
    state: 'Karnataka',
    notes: '',
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [paymentError, setPaymentError] = useState<string>('');

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = 'Please provide your full name.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errors.email = 'Please provide a valid email address.';
    }

    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      errors.phone = 'Please provide a valid 10-digit Indian mobile number.';
    }

    if (!formData.address.trim() || formData.address.trim().length < 5) {
      errors.address = 'Please enter a complete street / building delivery address.';
    }

    const cleanPincode = formData.pincode.replace(/\D/g, '');
    if (cleanPincode.length !== 6) {
      errors.pincode = 'Please enter a valid 6-digit Indian PIN code.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');

    if (items.length === 0) {
      setPaymentError('Your cart is empty. Please add items before proceeding.');
      return;
    }

    if (!validate()) {
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Ensure Razorpay Standard Checkout SDK is loaded
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded || !(window as any).Razorpay) {
        setPaymentError('Unable to load Razorpay payment gateway. Please check your internet connection.');
        setIsProcessing(false);
        return;
      }

      // 2. Call backend to recalculate authoritative price and create Razorpay test order
      const orderPayload = {
        items: items.map((it) => ({
          productId: it.productId,
          variantSku: it.variantSku,
          quantity: it.quantity,
          selectedOptions: it.selectedOptions,
        })),
        customer: {
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          pincode: formData.pincode.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
        },
        notes: formData.notes.trim(),
      };

      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const orderData = await res.json();
      if (!res.ok || !orderData.success) {
        setPaymentError(orderData.message || 'Failed to initialize payment order. Please try again.');
        setIsProcessing(false);
        return;
      }

      // 3. Launch Razorpay Standard Checkout in TEST MODE
      const rzpOptions = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'IT Kingdom Bengaluru',
        description: `Order ${orderData.orderId}`,
        image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=128&auto=format&fit=crop&q=80',
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        notes: {
          orderId: orderData.orderId,
          hub: 'Bengaluru West Hub',
        },
        theme: {
          color: '#0059bb',
        },
        handler: async (response: any) => {
          setIsVerifying(true);
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: orderData.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              // Clear cart ONLY after verified payment is recorded
              clearCart();
              navigate(`/order-confirmation/${orderData.orderId}`, {
                state: { order: verifyData },
              });
            } else {
              setPaymentError(
                verifyData.message || 'Payment verification could not be completed. Please contact shop support.'
              );
            }
          } catch (err: any) {
            setPaymentError(`Network verification error: ${err.message}. We are reconciling your transaction.`);
          } finally {
            setIsVerifying(false);
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            setPaymentError('Payment was not completed. Your cart has been saved so you can try again.');
          },
        },
      };

      const razorpayInstance = new (window as any).Razorpay(rzpOptions);
      razorpayInstance.on('payment.failed', (failResp: any) => {
        setIsProcessing(false);
        const desc = failResp.error?.description || 'Payment transaction failed or was declined.';
        setPaymentError(`Payment failed: ${desc}`);
      });

      razorpayInstance.open();
    } catch (err: any) {
      console.error('[Checkout Error]', err);
      setPaymentError(err.message || 'An unexpected error occurred during checkout.');
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#071324] text-slate-900 dark:text-slate-100 py-16 px-4">
        <SEO
          title="Checkout | IT Kingdom Bengaluru"
          description="Complete your IT hardware accessories and computer parts purchase securely with Razorpay Standard Checkout."
          canonicalPath="/checkout"
          noIndex={true}
        />
        <div className="max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-12 text-center shadow-xl">
          <div className="size-16 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 flex items-center justify-center mx-auto mb-4 text-[#0059bb] dark:text-blue-400">
            <ShoppingBag className="size-8" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Your Cart is Empty
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mb-6">
            There are no hardware items in your cart. Add NVMe SSDs, RAM upgrades, or IT accessories before proceeding to checkout.
          </p>
          <Button
            onClick={() => navigate('/shop/it-accessories')}
            className="w-full bg-[#0059bb] hover:bg-[#004799] text-white font-bold text-xs cursor-pointer"
          >
            Explore Hardware Accessories
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#071324] text-slate-900 dark:text-slate-100 pb-16">
      <SEO
        title="Secure Checkout | IT Kingdom Bengaluru"
        description="Complete your order securely using Razorpay Standard Checkout with official GST tax invoice and manufacturer warranty."
        canonicalPath="/checkout"
        noIndex={true}
      />

      {/* Top Banner */}
      <div className="bg-[#112137] text-white py-6 border-b border-[#2C3E55]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Link
              to="/shop/it-accessories"
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Store</span>
            </Link>
            <span className="text-slate-500">|</span>
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                256-Bit SSL Encrypted Checkout
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-[11px] font-mono font-bold self-start sm:self-auto">
            <Sparkles className="size-3 text-amber-400" />
            <span>Razorpay TEST Mode</span>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
          Express Checkout &amp; Delivery
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-8">
          Order genuine IT hardware accessories dispatched directly from our Bengaluru West Hub with official GST tax invoice.
        </p>

        {paymentError && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2.5">
            <AlertCircle className="size-5 shrink-0" />
            <div className="flex-1 font-medium">{paymentError}</div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Delivery Details Form */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="size-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                1
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Delivery Address &amp; Contact Details
              </h2>
            </div>

            <form onSubmit={handlePayNow} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-full-name" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="checkout-full-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0059bb]"
                  />
                  {validationErrors.name && (
                    <p className="text-rose-500 text-[10px] mt-1">{validationErrors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-email" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    Email Address (for GST invoice) *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="ramesh@example.com"
                    className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0059bb]"
                  />
                  {validationErrors.email && (
                    <p className="text-rose-500 text-[10px] mt-1">{validationErrors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  10-Digit Mobile Number (for dispatch SMS/Call) *
                </label>
                <div className="flex gap-2">
                  <span className="inline-flex items-center px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono text-xs border border-slate-200 dark:border-slate-700 select-none">
                    +91
                  </span>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    maxLength={10}
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="9845012345"
                    className="flex-1 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0059bb]"
                  />
                </div>
                {validationErrors.phone && (
                  <p className="text-rose-500 text-[10px] mt-1">{validationErrors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Complete Street Address (Flat / House No., Building, Street) *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. #42, 2nd Floor, Hoysala Circle, Kengeri Satellite Town"
                  className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0059bb]"
                />
                {validationErrors.address && (
                  <p className="text-rose-500 text-[10px] mt-1">{validationErrors.address}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="checkout-pincode" className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    PIN Code *
                  </label>
                  <input
                    id="checkout-pincode"
                    type="text"
                    required
                    maxLength={6}
                    value={formData.pincode}
                    onChange={(e) =>
                      setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="560060"
                    className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0059bb]"
                  />
                  {validationErrors.pincode && (
                    <p className="text-rose-500 text-[10px] mt-1">{validationErrors.pincode}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-city" className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0059bb]"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-state" className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    State
                  </label>
                  <input
                    id="checkout-state"
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0059bb]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="checkout-notes" className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Optional Delivery / Landmark Instructions
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Near Metro Pillar 140 / Leave with security if unavailable"
                  className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0059bb]"
                />
              </div>

              {/* Action Submit */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isProcessing || isVerifying}
                  leftIcon={<CreditCard className="size-4" />}
                  className="w-full bg-[#0059bb] hover:bg-[#004799] text-white font-bold text-sm py-3.5 shadow-lg hover:shadow-blue-500/25 active:scale-[0.99] cursor-pointer"
                >
                  {isVerifying
                    ? 'Verifying Payment Cryptography...'
                    : isProcessing
                    ? 'Opening Razorpay Gateway...'
                    : `Pay ₹${totalAmount.toLocaleString('en-IN')} with Razorpay`}
                </Button>
                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-3">
                  <Lock className="size-3.5 text-emerald-500" />
                  <span>Supports UPI, Google Pay, PhonePe, Cards, NetBanking</span>
                </div>
              </div>
            </form>
          </div>

          {/* Right Column: Order Summary & Reassurance */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Order Summary ({items.length} items)
                </h3>
                <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">
                  Express Delivery
                </span>
              </div>

              {/* Items Summary */}
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((it) => (
                  <div key={it.variantSku} className="flex gap-3 text-xs">
                    <div className="size-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                      {it.productImage ? (
                        <img src={it.productImage} alt={it.productName} className="w-full h-full object-cover" />
                      ) : (
                        <Sparkles className="size-5 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                        {it.productName}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Qty: {it.quantity} · {it.warranty || '1-Year Warranty'}
                      </p>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-200">
                        ₹{(it.unitPrice * it.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Calculations */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Items Subtotal</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Truck className="size-3.5 text-blue-500" />
                    <span>Express Dispatch</span>
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">FREE</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between text-base font-extrabold text-slate-900 dark:text-white">
                  <span>Grand Total</span>
                  <span className="font-mono text-lg text-[#0059bb] dark:text-blue-400">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-3xl p-5 space-y-3 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4.5 text-emerald-500 shrink-0" />
                <span><strong>100% Genuine Parts:</strong> Directly sourced from certified distributors.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="size-4.5 text-blue-500 shrink-0" />
                <span><strong>Official GST Invoicing:</strong> Eligible for 18% GST input tax credit.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="size-4.5 text-amber-500 shrink-0" />
                <span><strong>Same-Day Bengaluru Dispatch:</strong> Rapid local delivery for West Bengaluru.</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
