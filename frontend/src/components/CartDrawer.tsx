import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ProductItem } from '../data/mockData';
import { api } from '../services/api';
import { trackWhatsAppClick } from '../lib/analytics';
import {
  isSheetConnected,
  submitLead,
  isValidIndianMobile,
  sanitizeIndianPhone,
  getFriendlyErrorMessage,
  getWhatsAppFallbackUrl,
  NOT_CONNECTED_MSG,
} from '../services/sheetService';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import {
  ShoppingBag,
  CheckCircle2,
  MessageCircle,
  Trash2,
  Plus,
  Minus,
  User,
  Receipt,
  AlertCircle,
  X,
  Package,
} from 'lucide-react';

export interface CartItem {
  product: ProductItem;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstin, setGstin] = useState('');
  const [website, setWebsite] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const shouldReduceMotion = useReducedMotion();

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const gstAmount = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gstAmount;

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (website.trim() !== '') {
      return;
    }

    if (!isValidIndianMobile(customerPhone)) {
      setErrorMessage('Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.');
      return;
    }

    const cleanPhone = sanitizeIndianPhone(customerPhone);
    setIsSubmitting(true);

    try {
      const itemSummary = items
        .map((i) => `${i.product.name} (Qty: ${i.quantity}, Price: ₹${i.product.price})`)
        .join('; ');
      const message = `Hardware Procurement Quote Request: ${itemSummary}. Total Payable: ₹${grandTotal.toLocaleString(
        'en-IN'
      )} (Base: ₹${subtotal.toLocaleString('en-IN')}, GST: ₹${gstAmount.toLocaleString('en-IN')}). GSTIN: ${
        gstin || 'N/A'
      }`;

      // Persist to backend REST database with stock decrement
      const orderRes = await api.submitOrder({
        customerName: customerName.trim(),
        customerPhone: cleanPhone,
        customerEmail: customerEmail.trim(),
        address: `${companyName ? `${companyName} (GSTIN: ${gstin || 'N/A'}), ` : ''}Bengaluru`,
        items: items.map((i) => ({
          product: i.product,
          productId: i.product.id,
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity,
        })),
        subtotal,
        gstAmount,
        totalAmount: grandTotal,
        notes: `Cart Order: ${items.map((i) => `${i.product.name} (x${i.quantity})`).join(', ')}. GSTIN: ${gstin || 'N/A'}`,
      });

      const confirmedRef = orderRes.orderId || `ITK-ORD-${Math.floor(10000 + Math.random() * 90000)}`;

      // Non-blocking mirror to lead pipeline
      submitLead({
        kind: 'lead',
        source: 'product',
        name: customerName.trim(),
        phone: cleanPhone,
        email: customerEmail.trim(),
        company: companyName.trim(),
        message: `${message} [Order: ${confirmedRef}]`,
        page: 'shop-cart',
        website: '',
      }).catch((e) => console.debug('Lead mirror note:', e));

      setOrderRef(confirmedRef);
      setSubmitted(true);
    } catch (err: any) {
      setErrorMessage(getFriendlyErrorMessage(err?.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={
              shouldReduceMotion
                ? { duration: 0.15 }
                : { type: 'spring', damping: 28, stiffness: 260 }
            }
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between border-l border-[#e5eeff]"
          >
        {/* Drawer Header */}
        <div className="bg-[#213145] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-[#ffdbd0]">
              <ShoppingBag className="size-5" />
            </div>
            <div>
              <h3 className="font-headline font-bold text-base leading-tight">Hardware Quote Cart</h3>
              <p className="text-[11px] text-[#d8e2ff]">Official GST Invoicing &amp; Bengaluru Dispatch</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {submitted ? (
            <div className="text-center py-8 space-y-4">
              <CheckCircle2 className="size-14 text-emerald-600 mx-auto" />
              <h4 className="font-headline font-bold text-lg text-[#0b1c30]">
                Corporate Quote Generated!
              </h4>
              <p className="text-xs text-[#414754]">
                Reference: <Badge variant="surface" size="default" className="font-mono font-bold text-[#0059bb]">{orderRef}</Badge>
              </p>
              <p className="text-xs text-[#414754] max-w-xs mx-auto">
                Our B2B hardware distribution team will reach out with availability, formal proforma tax invoice, and dispatch schedule.
              </p>
              <div className="pt-4 flex flex-col gap-2">
                <a
                  href={`https://wa.me/919620969619?text=Hi%20IT%20Kingdom,%20I%20have%20hardware%20quote%20request%20with%20reference%20number%20${orderRef}%20for%20total%20₹${grandTotal.toLocaleString('en-IN')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('cart_drawer_confirm', orderRef)}
                  className="bg-[#25D366] hover:bg-emerald-600 text-white py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <MessageCircle className="size-4" />
                  <span>Confirm on WhatsApp (919620969619)</span>
                </a>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSubmitted(false);
                    onClearCart();
                    onClose();
                  }}
                >
                  Back to Catalog
                </Button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#eff4ff] text-[#0059bb] flex items-center justify-center mx-auto">
                <Package className="size-8 text-[#0059bb]" />
              </div>
              <h4 className="font-headline font-semibold text-base text-[#0b1c30]">Your Cart is Empty</h4>
              <p className="text-xs text-[#414754] max-w-xs mx-auto">
                Browse our commercial laptops, CCTV systems, enterprise networking switches, and component spares to generate instant quotations.
              </p>
            </div>
          ) : (
            <form id="cart-form" onSubmit={handleOrderSubmit} className="space-y-4">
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

              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -4, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs space-y-1.5 shadow-2xs">
                      <div className="flex items-center gap-2 font-bold">
                        <AlertCircle className="size-4 text-rose-600 shrink-0" />
                        <span>{errorMessage}</span>
                      </div>
                      <div>
                        <a
                          href={getWhatsAppFallbackUrl(
                            `Hi IT Kingdom, error placing cart quote (${customerName}, ${customerPhone}): ${errorMessage}`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#25D366] hover:underline font-bold"
                        >
                          <MessageCircle className="size-3.5" />
                          <span>Order directly via WhatsApp (919620969619) →</span>
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
                <Badge variant="surface" size="sm">
                  {items.length} Product(s) Selected
                </Badge>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-red-600 hover:underline text-[11px] cursor-pointer font-medium"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-3">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="p-3 bg-[#eff4ff] rounded-xl border border-[#dce9ff] flex items-start justify-between gap-3 shadow-2xs"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <Badge variant="primary" size="sm" className="py-0 px-1.5 text-[9px]">
                          {product.category}
                        </Badge>
                        <span className="text-emerald-700 font-bold">{product.condition}</span>
                      </div>
                      <h5 className="font-headline font-bold text-xs text-[#0b1c30] mt-1 line-clamp-2">
                        {product.name}
                      </h5>
                      <div className="text-xs font-bold text-[#0059bb] mt-1 font-mono">
                        ₹{(product.price * quantity).toLocaleString('en-IN')}
                        <span className="text-[10px] text-slate-500 font-normal"> (₹{product.price.toLocaleString('en-IN')} ea)</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        className="text-slate-400 hover:text-red-500 cursor-pointer p-0.5"
                        title="Remove"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                      <div className="flex items-center gap-1 bg-white border border-[#c1c6d7] rounded-lg p-0.5 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          className="w-5 h-5 flex items-center justify-center text-xs font-bold text-slate-600 hover:bg-[#eff4ff] rounded cursor-pointer"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="text-xs font-mono font-bold w-4 text-center">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          className="w-5 h-5 flex items-center justify-center text-xs font-bold text-slate-600 hover:bg-[#eff4ff] rounded cursor-pointer"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Customer Contact Details */}
              <div className="p-3 bg-white rounded-xl border border-[#e5eeff] space-y-2.5 mt-4 shadow-2xs">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b1c30]">
                  <User className="size-4 text-[#0059bb]" />
                  <span>Contact &amp; Delivery Details *</span>
                </div>
                <Input
                  type="text"
                  required
                  placeholder="Your Full Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
                <Input
                  type="tel"
                  required
                  placeholder="Phone Number * (10-digit mobile)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
                <Input
                  type="email"
                  placeholder="Email Address (For Proforma PDF)"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </div>

              {/* GSTIN Invoicing Option */}
              <div className="p-3 bg-white rounded-xl border border-[#e5eeff] space-y-2.5 mt-2 shadow-2xs">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b1c30]">
                  <Receipt className="size-4 text-[#0059bb]" />
                  <span>GST Tax Credit Details (Optional)</span>
                </div>
                <Input
                  type="text"
                  placeholder="Company / Business Name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
                <Input
                  type="text"
                  placeholder="GSTIN (e.g. 29ABCDE1234F1Z5)"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className="font-mono"
                />
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer with Calculation */}
        {!submitted && items.length > 0 && (
          <div className="p-5 bg-[#eff4ff] border-t border-[#dce9ff] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (Base Price):</span>
                <span className="font-mono font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (18% Input Credit Eligible):</span>
                <span className="font-mono font-semibold text-emerald-700">+₹{gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#0b1c30] pt-2 border-t border-[#c1c6d7]">
                <span>Total Payable:</span>
                <span className="text-[#0059bb] font-mono text-base">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <Button
              form="cart-form"
              type="submit"
              variant="orange"
              size="lg"
              isLoading={isSubmitting}
              className="w-full"
            >
              Generate Official GST Quote / Procure
            </Button>
          </div>
        )}
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
};
