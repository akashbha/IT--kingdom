import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

export interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  categorySlug: string;
  categoryName: string;
  variantSku: string;
  variantName: string;
  selectedOptions: Record<string, string>;
  specsSnippet?: string;
  unitPrice: number;
  mrp: number;
  quantity: number;
  maxStock: number;
  warranty?: string;
}

interface CartContextType {
  items: CartItem[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => { success: boolean; message: string };
  removeItem: (variantSku: string) => void;
  updateQuantity: (variantSku: string, quantity: number) => void;
  clearCart: () => void;
  totalCount: number;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  gstAmount: number;
  freeShippingThreshold: number;
  lastAddedItem: CartItem | null;
}

const CART_STORAGE_KEY = 'itk_accessories_cart_v1';
const FREE_SHIPPING_THRESHOLD = 999;
const STANDARD_SHIPPING_FEE = 99;

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read cart from localStorage:', e);
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState<CartItem | null>(null);

  // Sync with localStorage
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      }
    } catch (e) {
      console.warn('Could not save cart to localStorage:', e);
    }
  }, [items]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const toggleCart = useCallback(() => setIsCartOpen((prev) => !prev), []);

  const addItem = useCallback(
    (item: Omit<CartItem, 'quantity'>, quantityToAdd = 1) => {
      let message = 'Item added to cart';
      let success = true;

      setItems((prevItems) => {
        const existingIdx = prevItems.findIndex((it) => it.variantSku === item.variantSku);

        if (existingIdx >= 0) {
          const existing = prevItems[existingIdx];
          const newQty = existing.quantity + quantityToAdd;
          const cappedQty = Math.min(newQty, item.maxStock || 99);

          if (cappedQty === existing.quantity) {
            message = `Maximum available stock (${item.maxStock}) already in cart.`;
            success = false;
            return prevItems;
          }

          const updated = [...prevItems];
          updated[existingIdx] = {
            ...existing,
            quantity: cappedQty,
          };
          setLastAddedItem(updated[existingIdx]);
          message = `Updated quantity for ${item.productName} (${cappedQty} in cart)`;
          return updated;
        } else {
          const validQty = Math.min(Math.max(1, quantityToAdd), item.maxStock || 99);
          const newItem: CartItem = {
            ...item,
            quantity: validQty,
          };
          setLastAddedItem(newItem);
          message = `Added ${item.productName} to your cart`;
          return [...prevItems, newItem];
        }
      });

      return { success, message };
    },
    []
  );

  const removeItem = useCallback((variantSku: string) => {
    setItems((prev) => prev.filter((it) => it.variantSku !== variantSku));
  }, []);

  const updateQuantity = useCallback((variantSku: string, newQty: number) => {
    if (newQty <= 0) {
      setItems((prev) => prev.filter((it) => it.variantSku !== variantSku));
      return;
    }

    setItems((prev) =>
      prev.map((it) => {
        if (it.variantSku === variantSku) {
          const capped = Math.min(newQty, it.maxStock || 99);
          return { ...it, quantity: capped };
        }
        return it;
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(CART_STORAGE_KEY);
      }
    } catch {}
  }, []);

  const totalCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }, [items]);

  const deliveryFee = useMemo(() => {
    if (subtotal <= 0) return 0;
    return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  }, [subtotal]);

  const totalAmount = useMemo(() => {
    if (subtotal <= 0) return 0;
    return subtotal + deliveryFee;
  }, [subtotal, deliveryFee]);

  // Indian GST Calculation: 18% inclusive GST = subtotal - (subtotal / 1.18)
  const gstAmount = useMemo(() => {
    if (subtotal <= 0) return 0;
    return Math.round((subtotal * 18) / 118);
  }, [subtotal]);

  const value = useMemo(
    () => ({
      items,
      isCartOpen,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalCount,
      subtotal,
      deliveryFee,
      totalAmount,
      gstAmount,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      lastAddedItem,
    }),
    [
      items,
      isCartOpen,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalCount,
      subtotal,
      deliveryFee,
      totalAmount,
      gstAmount,
      lastAddedItem,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
