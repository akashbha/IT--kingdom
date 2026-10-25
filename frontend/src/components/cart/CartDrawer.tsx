import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart,
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { Button } from '../ui/button';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    totalCount,
    subtotal,
    deliveryFee,
    totalAmount,
    freeShippingThreshold,
  } = useCart();

  const navigate = useNavigate();

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) {
        closeCart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, closeCart]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const amountNeededForFree = Math.max(0, freeShippingThreshold - subtotal);

  const handleCheckoutClick = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCart}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
          />

          {/* Slide-over Container */}
          <div className="fixed inset-y-0 right-0 flex max-w-full pl-0 sm:pl-10 pointer-events-none">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="w-screen max-w-md bg-white dark:bg-[#0c1626] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col pointer-events-auto"
            >
              {/* Header */}
              <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-[#111e33]/70">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center">
                    <ShoppingCart className="size-4.5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>Shopping Cart</span>
                      <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-[#0059bb] dark:text-blue-300">
                        {totalCount}
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Bengaluru Hub Express Dispatch
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeCart}
                  className="size-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Close cart drawer"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Free Delivery Progress Banner */}
              {items.length > 0 && (
                <div className="px-5 py-2.5 bg-blue-50/60 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/30 text-xs">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Truck className="size-3.5 text-[#0059bb] dark:text-blue-400" />
                      {amountNeededForFree > 0
                        ? `Add ₹${amountNeededForFree.toLocaleString('en-IN')} more for FREE delivery!`
                        : '🎉 Congratulations! You have unlocked FREE Express Delivery!'}
                    </span>
                    <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400">
                      {progressPercent}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#0059bb] to-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 divide-y divide-slate-100 dark:divide-slate-800/60">
                {items.length === 0 ? (
                  <div className="py-16 text-center">
                    <div className="size-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-400 dark:text-slate-500">
                      <ShoppingCart className="size-8" />
                    </div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 mb-1">
                      Your cart is empty
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto mb-6">
                      Explore our genuine hardware spares, NVMe SSDs, RAM upgrades, and IT accessories.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        closeCart();
                        navigate('/shop/it-accessories');
                      }}
                      className="text-xs font-semibold cursor-pointer"
                    >
                      Browse Hardware Spares
                    </Button>
                  </div>
                ) : (
                  items.map((item) => (
                    <div key={item.variantSku} className="pt-3 first:pt-0 flex gap-3.5 group">
                      {/* Product Thumbnail */}
                      <div className="size-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shrink-0 flex items-center justify-center">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <Sparkles className="size-6 text-slate-400" />
                        )}
                      </div>

                      {/* Info & Quantity */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                            {item.productName}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeItem(item.variantSku)}
                            className="text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 p-0.5 cursor-pointer transition-colors"
                            title="Remove item"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>

                        {item.variantName && item.variantName !== item.productName && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1 truncate">
                            {item.variantName}
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-2">
                          {/* Unit / Item Price */}
                          <div className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                            ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                            {item.quantity > 1 && (
                              <span className="text-[10px] text-slate-400 font-normal ml-1">
                                (₹{item.unitPrice.toLocaleString('en-IN')} each)
                              </span>
                            )}
                          </div>

                          {/* Stepper controls */}
                          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-800">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantSku, item.quantity - 1)}
                              className="size-6 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition-colors"
                            >
                              <Minus className="size-3" />
                            </button>
                            <span className="px-2 font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantSku, item.quantity + 1)}
                              className="size-6 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition-colors"
                            >
                              <Plus className="size-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer Summary & Checkout Button */}
              {items.length > 0 && (
                <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-[#111e33]/80 space-y-3">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Subtotal</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        ₹{subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <span>Delivery</span>
                        {deliveryFee === 0 && (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1 rounded">
                            FREE
                          </span>
                        )}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {deliveryFee === 0 ? '₹0' : `₹${deliveryFee}`}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-bold text-slate-900 dark:text-white">
                      <span>Total Amount</span>
                      <span className="font-mono text-base text-[#0059bb] dark:text-blue-400">
                        ₹{totalAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 dark:text-slate-400 justify-center">
                    <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Includes 18% GST invoice &amp; genuine warranty</span>
                  </div>

                  <Button
                    size="lg"
                    onClick={handleCheckoutClick}
                    rightIcon={<ArrowRight className="size-4" />}
                    className="w-full bg-[#0059bb] hover:bg-[#004799] text-white font-bold text-sm shadow-md hover:shadow-blue-500/20 active:scale-[0.99] cursor-pointer"
                  >
                    Proceed to Checkout
                  </Button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
