import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  X,
  Check,
  ShieldCheck,
  Truck,
  AlertCircle,
  Plus,
  Minus,
  Send,
  MessageCircle,
  Info,
  Layers,
  Sparkles,
  ShoppingCart,
} from 'lucide-react';
import { AccessoryProduct, AccessoryVariant, formatINR } from '../../data/accessoriesData';
import { useSettings } from '../../context/SettingsContext';
import { useCart } from '../../context/CartContext';
import { getWhatsAppFallbackUrl } from '../../services/sheetService';
import { ProductQuoteModal } from '../shop/ProductQuoteModal';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Icon3D } from '../icons3d';

interface ProductOptionsModalProps {
  product: AccessoryProduct | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductOptionsModal: React.FC<ProductOptionsModalProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  const { settings } = useSettings();
  const { addItem, openCart } = useCart();
  const shouldReduceMotion = useReducedMotion();

  // Selected option choices: { [groupId]: value }
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState<number>(1);
  const [imgError, setImgError] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);

  // Initialize defaults whenever product opens
  useEffect(() => {
    if (product && product.optionGroups && product.optionGroups.length > 0) {
      const initial: Record<string, string> = {};

      // If product has variants, pick first available variant's options
      const firstAvailable = product.variants.find((v) => v.inStock && v.stock > 0) || product.variants[0];
      if (firstAvailable) {
        Object.assign(initial, firstAvailable.options);
      } else {
        product.optionGroups.forEach((grp) => {
          if (grp.values.length > 0) {
            initial[grp.id] = grp.values[0].value;
          }
        });
      }

      setSelectedChoices(initial);
      setQuantity(1);
      setImgError(false);
    }
  }, [product]);

  // Find variant matching current selected choices
  const activeVariant: AccessoryVariant | undefined = useMemo(() => {
    if (!product || !product.variants || product.variants.length === 0) return undefined;

    return product.variants.find((variant) => {
      return Object.entries(selectedChoices).every(([groupId, val]) => {
        return !variant.options[groupId] || variant.options[groupId] === val;
      });
    });
  }, [product, selectedChoices]);

  // Calculate price and stock
  const isSaleActive = Boolean(
    (activeVariant?.isSaleActive && activeVariant?.salePrice && activeVariant.salePrice < activeVariant.price) ||
    (!activeVariant && product?.isSaleActive && product?.salePrice && product.salePrice < product.basePrice)
  );
  const regularPrice = activeVariant ? activeVariant.price : product?.basePrice || 0;
  const currentPrice = isSaleActive
    ? (activeVariant?.salePrice || product?.salePrice || regularPrice)
    : regularPrice;
  const currentMrp = activeVariant ? activeVariant.mrp : product?.baseMrp || 0;
  const currentStock = activeVariant ? activeVariant.stock : product?.totalStock || 0;
  const isCurrentlyInStock = Boolean(activeVariant ? activeVariant.inStock && activeVariant.stock > 0 : product?.inStock);
  const savingsAmount = Math.max(0, (isSaleActive ? regularPrice : currentMrp) - currentPrice);
  const savingsPercent = regularPrice > 0 ? Math.round(((regularPrice - currentPrice) / regularPrice) * 100) : 0;
  const saleBadge = activeVariant?.saleBadge || product?.saleBadge || (savingsPercent > 0 ? `${savingsPercent}% OFF` : 'ON SALE');

  // Handle option selection
  const handleSelectOption = (groupId: string, val: string) => {
    setSelectedChoices((prev) => ({
      ...prev,
      [groupId]: val,
    }));
  };

  const handleAddToCart = () => {
    if (!product) return;
    addItem(
      {
        productId: product.id,
        productName: product.name,
        productImage: product.image,
        categorySlug: product.categorySlug,
        categoryName: product.categoryName,
        variantSku: activeVariant?.sku || product.id,
        variantName: activeVariant?.name || product.name,
        selectedOptions: selectedChoices,
        specsSnippet: (product.specs || []).slice(0, 2).join(' • '),
        unitPrice: currentPrice,
        mrp: currentMrp,
        maxStock: currentStock || 10,
        warranty: product.warranty,
      },
      quantity
    );
    openCart();
    onClose();
  };

  // Check if a specific value is compatible/available
  const isOptionAvailable = (groupId: string, val: string): boolean => {
    if (!product || !product.variants) return true;

    // Check if there's any variant with this option value that exists
    const candidateChoices = { ...selectedChoices, [groupId]: val };
    const matchingVariant = product.variants.find((v) => {
      return Object.entries(candidateChoices).every(([gId, targetVal]) => {
        // If it's the group we are checking, match exact
        if (gId === groupId) return v.options[gId] === val;
        // For other groups, check if compatible
        return !v.options[gId] || v.options[gId] === targetVal;
      });
    });

    return Boolean(matchingVariant);
  };

  const selectedOptionsSummary = useMemo(() => {
    return Object.entries(selectedChoices)
      .map(([groupId, val]) => {
        const groupName = product?.optionGroups?.find((g) => g.id === groupId)?.name || groupId;
        return `${groupName}: ${val}`;
      })
      .join(', ');
  }, [selectedChoices, product]);

  const quoteTarget = useMemo(() => {
    if (!product) return null;
    return {
      id: activeVariant?.sku || product.id,
      name: `${product.name}${activeVariant?.name ? ` (${activeVariant.name})` : ''}`,
      brand: product.brand,
      category: product.categoryName,
      specs: activeVariant?.specsSnippet || (selectedOptionsSummary ? `Selected: ${selectedOptionsSummary}` : (product.specs ? product.specs[0] : '')),
      image: product.image,
      price: currentPrice,
    };
  }, [product, activeVariant, selectedOptionsSummary, currentPrice]);

  const whatsAppQuoteUrl = useMemo(() => {
    if (!product) return '#';
    const msg = `Hello IT Kingdom, I would like to request a quote for:\n${product.name}\n${activeVariant?.sku ? `SKU: ${activeVariant.sku}\n` : ''}${selectedOptionsSummary ? `Selected Options: ${selectedOptionsSummary}\n` : ''}Quantity: ${quantity}\nPlease share official pricing and delivery timeline.`;
    return getWhatsAppFallbackUrl(settings.whatsapp, msg);
  }, [product, activeVariant, selectedOptionsSummary, quantity, settings.whatsapp]);

  if (!isOpen || !product) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-slate-950/70 backdrop-blur-md">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-2xl bg-white dark:bg-[#0c1424] rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col my-auto max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
            <div className="flex items-center gap-2">
              <Badge variant="outline" size="sm" className="font-mono text-[11px]">
                {product.categoryName}
              </Badge>
              <span className="text-xs text-slate-500 font-medium">· {product.brand}</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
              aria-label="Close product options"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Modal Content Scroll Area */}
          <div className="p-4 sm:p-6 overflow-y-auto space-y-5 sm:space-y-6">
            {/* Top Product Hero */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              {/* Product Visual */}
              <div className="sm:col-span-5 h-44 sm:h-52 bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-900 dark:to-slate-800/40 rounded-2xl flex items-center justify-center p-4 relative border border-slate-200/60 dark:border-slate-800">
                {product.image && !imgError ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    onError={() => setImgError(true)}
                    className="max-h-full max-w-full object-contain drop-shadow-md hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <Icon3D name={product.fallbackIcon || 'inventory_2'} size={72} className="drop-shadow-sm" />
                )}

                {isSaleActive && (
                  <span className="absolute top-3 left-3 text-[10px] font-extrabold px-2.5 py-1 rounded-md bg-rose-600 text-white shadow-md uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {saleBadge}
                  </span>
                )}
              </div>

              {/* Product Information */}
              <div className="sm:col-span-7 space-y-2">
                <h2 id="product-modal-title" className="text-lg sm:text-xl font-bold font-headline text-slate-900 dark:text-slate-100 leading-snug">
                  {product.name}
                </h2>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {product.description}
                </p>

                {/* Price Display */}
                <div className="pt-2">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className={`text-2xl sm:text-3xl font-extrabold font-headline ${isSaleActive ? 'text-rose-600 dark:text-rose-400' : 'text-[#0059bb] dark:text-blue-400'}`}>
                      {formatINR(currentPrice)}
                    </span>
                    {isSaleActive && regularPrice > currentPrice && (
                      <>
                        <span className="text-sm line-through text-slate-400 font-medium">
                          {formatINR(regularPrice)}
                        </span>
                        <span className="text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 px-2 py-0.5 rounded-full">
                          Save {formatINR(regularPrice - currentPrice)} ({savingsPercent}% OFF)
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Includes 18% GST invoice · Free Delivery above ₹999
                  </span>
                </div>

                {/* SKU & Stock Tag */}
                <div className="flex items-center gap-2 pt-1">
                  <Badge
                    variant={isCurrentlyInStock ? 'success' : 'destructive'}
                    size="sm"
                    className="text-[11px]"
                  >
                    {isCurrentlyInStock ? 'In Stock' : 'Out of Stock'}
                  </Badge>
                  {activeVariant?.sku && (
                    <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                      SKU: {activeVariant.sku}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Dynamic Variant Option Selectors */}
            {product.optionGroups && product.optionGroups.length > 0 && (
              <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                {product.optionGroups.map((group) => {
                  const currentValue = selectedChoices[group.id];

                  return (
                    <div key={group.id} className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {group.name}
                        </span>
                        <span className="text-slate-500 font-medium">
                          Selected:{' '}
                          <span className="text-[#0059bb] dark:text-blue-400 font-semibold">
                            {group.values.find((v) => v.value === currentValue)?.label || currentValue}
                          </span>
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {group.values.map((val) => {
                          const isSelected = currentValue === val.value;
                          const isAvailable = isOptionAvailable(group.id, val.value);

                          return (
                            <button
                              key={val.value}
                              type="button"
                              onClick={() => handleSelectOption(group.id, val.value)}
                              disabled={!isAvailable}
                              className={`px-3 py-2.5 rounded-xl text-xs font-medium text-left border transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                                isSelected
                                  ? 'border-[#0059bb] bg-blue-50/70 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-400 ring-2 ring-blue-500/20 font-bold shadow-xs'
                                  : isAvailable
                                  ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-700'
                                  : 'border-slate-100 dark:border-slate-800/40 bg-slate-100/50 dark:bg-slate-900/20 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60 line-through'
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <span className="truncate">{val.label}</span>
                                {isSelected && <Check className="size-3.5 shrink-0 text-[#0059bb] dark:text-blue-400 ml-1" />}
                              </div>
                              {!isAvailable && (
                                <span className="text-[10px] text-rose-500 not-italic">Incompatible</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Hardware Compatibility Warning Box */}
            {product.compatibilityNotes && product.compatibilityNotes.length > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                <Info className="size-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-semibold block">Hardware Compatibility Guideline:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-700 dark:text-amber-400/90">
                    {product.compatibilityNotes.map((note, idx) => (
                      <li key={idx}>{note}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Specifications Details */}
            {product.specs && product.specs.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Verified Technical Specs:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {product.specs.map((spec, i) => (
                    <div key={i} className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-[11px]">
                      <span className="size-1.5 rounded-full bg-blue-500 shrink-0" />
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Warranty & Assurance */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-[#0059bb] dark:text-blue-400 shrink-0" />
                <span className="font-medium">{product.warranty}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <Truck className="size-4 text-emerald-600 shrink-0" />
                <span>Express Bengaluru Dispatch</span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 sm:p-6 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Quantity Stepper */}
            <div className="flex items-center justify-between w-full sm:w-auto gap-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Quantity:</span>
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 overflow-hidden shadow-2xs">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1 || !isCurrentlyInStock}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 transition-colors cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="w-10 text-center font-bold text-xs text-slate-900 dark:text-slate-100">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(currentStock || 99, q + 1))}
                  disabled={quantity >= currentStock || !isCurrentlyInStock}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 transition-colors cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Action Buttons: Add to Cart + Request Quote + WhatsApp */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
              <Button
                variant="primary"
                size="default"
                disabled={!isCurrentlyInStock}
                onClick={handleAddToCart}
                leftIcon={<ShoppingCart className="size-4" />}
                className="w-full sm:w-auto py-2.5 px-6 rounded-xl text-xs font-bold bg-[#cd4811] hover:bg-[#b03d0d] text-white shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
              >
                Add to Cart
              </Button>

              <Button
                variant="outline"
                size="default"
                onClick={() => setIsQuoteModalOpen(true)}
                leftIcon={<Send className="size-4" />}
                className="w-full sm:w-auto py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Request Quote
              </Button>

              <a
                href={whatsAppQuoteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
              >
                <MessageCircle className="size-4 text-emerald-600" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Product Quote Modal */}
      <ProductQuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        product={quoteTarget}
      />
    </AnimatePresence>
  );
};
