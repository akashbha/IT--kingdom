import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Package,
  Clock,
  MapPin,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { SEO } from '../components/SEO';
import { useSettings } from '../context/SettingsContext';

export const OrderConfirmationScreen: React.FC = () => {
  const { orderId: paramOrderId } = useParams<{ orderId?: string }>();
  const location = useLocation();
  const { settings } = useSettings();

  const [order, setOrder] = useState<any>(location.state?.order || null);
  const [loading, setLoading] = useState<boolean>(!location.state?.order);
  const [fetchError, setFetchError] = useState<string>('');

  const effectiveOrderId = paramOrderId || order?.orderId;

  useEffect(() => {
    if (effectiveOrderId && !order?.itemSummary) {
      setLoading(true);
      fetch(`/api/payments/order/${encodeURIComponent(effectiveOrderId)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.order) {
            setOrder(data.order);
          } else {
            setFetchError(data.message || 'Could not locate order details.');
          }
        })
        .catch((err) => {
          setFetchError(`Network error retrieving order: ${err.message}`);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [effectiveOrderId]);

  const whatsappPhone = (settings.whatsapp || '919620969619').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
    `Hello IT Kingdom, I have placed Order ${effectiveOrderId || ''} on your website. Please share the dispatch and delivery update.`
  )}`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#071324] text-slate-900 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <SEO
        title={`Order Confirmed ${effectiveOrderId ? `(${effectiveOrderId})` : ''} | IT Kingdom Bengaluru`}
        description="Your IT hardware accessories order has been placed and payment has been verified."
        canonicalPath={`/order-confirmation${effectiveOrderId ? `/${effectiveOrderId}` : ''}`}
        noIndex={true}
      />

      <div className="max-w-2xl mx-auto">
        {loading ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-xl">
            <div className="size-12 rounded-full border-3 border-blue-600 border-t-transparent animate-spin mx-auto mb-4" />
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">
              Reconciling Payment &amp; Order Status...
            </h2>
            <p className="text-xs text-slate-500 mt-1">Retrieving verified order details from server.</p>
          </div>
        ) : fetchError ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-12 text-center shadow-xl">
            <div className="size-14 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 text-amber-500 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="size-7" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              Order Reference Lookup
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-6">
              {fetchError}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.location.reload()}
                className="text-xs cursor-pointer"
              >
                Retry Lookup
              </Button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl text-xs font-semibold py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
              >
                <MessageCircle className="size-4" />
                <span>Contact Support on WhatsApp</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-10 shadow-2xl space-y-6">
            {/* Top Success Icon */}
            <div className="text-center">
              <div className="size-16 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-sm">
                <CheckCircle2 className="size-8" />
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] mb-3">
                <Sparkles className="size-3.5" />
                <span>Payment Verified · Razorpay Standard Checkout</span>
              </span>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
                Order Placed Successfully!
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Thank you for your purchase. We have received your order and payment confirmation. A confirmation email has been dispatched with your receipt.
              </p>
            </div>

            {/* Order Reference Card */}
            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Order ID
                </span>
                <span className="font-mono font-extrabold text-base text-[#0059bb] dark:text-blue-400">
                  {effectiveOrderId}
                </span>
              </div>

              {order?.razorpayPaymentId && (
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-slate-500 dark:text-slate-400">Razorpay Payment ID</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold">
                    {order.razorpayPaymentId}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-500 dark:text-slate-400">Status</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                  <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                  {order?.fulfillmentStatus || 'Processing / Ready for Delivery'}
                </span>
              </div>

              {order?.totalAmount && (
                <div className="flex items-center justify-between text-xs py-1 border-t border-slate-200 dark:border-slate-700 pt-2 font-bold">
                  <span className="text-slate-700 dark:text-slate-300">Total Paid (INR)</span>
                  <span className="font-mono text-sm text-slate-900 dark:text-white">
                    ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>

            {/* Item Details */}
            {order?.itemSummary && (
              <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                  <Package className="size-4 text-blue-500" />
                  <span>Items Ordered:</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300 pl-6 leading-relaxed">
                  {order.itemSummary}
                </p>
              </div>
            )}

            {/* Delivery Address */}
            {order?.address && (
              <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                  <MapPin className="size-4 text-rose-500" />
                  <span>Delivery Address:</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300 pl-6 leading-relaxed">
                  {order.address}
                </p>
              </div>
            )}

            {/* Dispatch Timeline Note */}
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 text-xs text-slate-600 dark:text-slate-400">
              <Clock className="size-5 text-[#0059bb] dark:text-blue-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 dark:text-slate-100 block mb-0.5">
                  Bengaluru Express Delivery SLA
                </strong>
                <span>
                  Orders in Kengeri, RR Nagar, Nagarbhavi, Ullal, and Bengaluru West are dispatched on the same business day with genuine manufacturer warranty.
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl text-xs font-bold py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md active:scale-95 cursor-pointer text-center"
              >
                <MessageCircle className="size-4" />
                <span>WhatsApp Order Updates</span>
              </a>

              <Link
                to="/shop/it-accessories"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl text-xs font-bold py-3 px-4 bg-[#0059bb] hover:bg-[#004799] text-white transition-all shadow-md active:scale-95 cursor-pointer text-center"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
