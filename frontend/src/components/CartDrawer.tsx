import React, { useState } from 'react';
import { ProductItem } from '../data/mockData';
import {
  isSheetConnected,
  submitLead,
  isValidIndianMobile,
  sanitizeIndianPhone,
  getFriendlyErrorMessage,
  getWhatsAppFallbackUrl,
  NOT_CONNECTED_MSG,
} from '../services/sheetService';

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

  if (!isOpen) return null;

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const gstAmount = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gstAmount;

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (website.trim() !== '') {
      return;
    }

    if (!isSheetConnected()) {
      setErrorMessage(NOT_CONNECTED_MSG);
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

      const res = await submitLead({
        kind: 'lead',
        source: 'product',
        name: customerName.trim(),
        phone: cleanPhone,
        email: customerEmail.trim(),
        company: companyName.trim(),
        message,
        page: 'shop-cart',
        website: '',
      });

      if (res.ok) {
        setOrderRef(res.ref || `REF-${Math.floor(1000 + Math.random() * 9000)}`);
        setSubmitted(true);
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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between border-l border-[#e5eeff]">
        {/* Drawer Header */}
        <div className="bg-[#213145] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[22px] text-[#ffdbd0]">shopping_bag</span>
            <div>
              <h3 className="font-headline font-bold text-base">Hardware Quote &amp; Procurement Cart</h3>
              <p className="text-[11px] text-[#d8e2ff]">Official GST Invoicing &amp; Bengaluru Dispatch</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 flex-1 overflow-y-auto">
          {submitted ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-[32px]">check_circle</span>
              </div>
              <h4 className="font-headline font-bold text-lg text-[#0b1c30]">
                Corporate Quote Generated!
              </h4>
              <p className="text-xs text-[#414754] leading-relaxed">
                Reference Number: <span className="font-mono font-bold text-[#0059bb]">{orderRef}</span>
              </p>
              <p className="text-xs text-[#414754]">
                Our B2B hardware distribution team will reach out with availability, formal proforma tax invoice, and dispatch schedule.
              </p>
              <div className="pt-4 flex flex-col gap-2">
                <a
                  href={`https://wa.me/919620969619?text=Hi%20IT%20Kingdom,%20I%20have%20hardware%20quote%20request%20with%20reference%20number%20${orderRef}%20for%20total%20₹${grandTotal.toLocaleString('en-IN')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] text-white py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  <span>Confirm on WhatsApp (919620969619)</span>
                </a>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    onClearCart();
                    onClose();
                  }}
                  className="py-2.5 rounded-lg text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Back to Catalog
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#eff4ff] text-[#0059bb] flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-[32px]">inventory_2</span>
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

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs space-y-1.5">
                  <div className="flex items-center gap-2 font-bold">
                    <span className="material-symbols-outlined text-[16px] text-red-600">error</span>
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
                      <span className="material-symbols-outlined text-[14px]">chat</span>
                      <span>Order directly via WhatsApp (919620969619) →</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
                <span className="font-bold text-[#0b1c30]">{items.length} Product(s) Selected</span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-red-600 hover:underline text-[11px] cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-3">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="p-3 bg-[#eff4ff] rounded-xl border border-[#dce9ff] flex items-start justify-between gap-3"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 text-[10px] text-[#0059bb] font-bold">
                        <span>{product.category}</span>
                        <span>·</span>
                        <span className="text-emerald-700">{product.condition}</span>
                      </div>
                      <h5 className="font-headline font-bold text-xs text-[#0b1c30] mt-0.5 line-clamp-2">
                        {product.name}
                      </h5>
                      <div className="text-xs font-bold text-[#0059bb] mt-1">
                        ₹{(product.price * quantity).toLocaleString('en-IN')}
                        <span className="text-[10px] text-slate-500 font-normal"> (₹{product.price.toLocaleString('en-IN')} ea)</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        className="text-slate-400 hover:text-red-500 cursor-pointer"
                        title="Remove"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                      <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          className="w-5 h-5 flex items-center justify-center text-xs font-bold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-mono font-bold w-4 text-center">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          className="w-5 h-5 flex items-center justify-center text-xs font-bold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Customer Contact Details */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 mt-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b1c30]">
                  <span className="material-symbols-outlined text-[18px] text-[#0059bb]">person</span>
                  <span>Contact &amp; Delivery Details *</span>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Your Full Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded px-2.5 py-1.5 text-xs"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number * (10-digit mobile)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded px-2.5 py-1.5 text-xs"
                />
                <input
                  type="email"
                  placeholder="Email Address (For Proforma PDF)"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded px-2.5 py-1.5 text-xs"
                />
              </div>

              {/* GSTIN Invoicing Option */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 mt-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b1c30]">
                  <span className="material-symbols-outlined text-[18px] text-[#0059bb]">receipt_long</span>
                  <span>GST Tax Credit Details (Optional)</span>
                </div>
                <input
                  type="text"
                  placeholder="Company / Business Name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="GSTIN (e.g. 29ABCDE1234F1Z5)"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className="w-full bg-[#eff4ff] border border-slate-200 rounded px-2.5 py-1.5 text-xs font-mono"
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
                <span className="font-mono font-semibold">+₹{gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#0b1c30] pt-2 border-t border-slate-300">
                <span>Total Payable:</span>
                <span className="text-[#0059bb] font-mono">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              form="cart-form"
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#cd4811] hover:bg-[#a73400] disabled:bg-slate-400 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold text-xs tracking-wide uppercase shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                  <span>Submitting Lead...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">description</span>
                  <span>Generate Official GST Quote / Procure</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
