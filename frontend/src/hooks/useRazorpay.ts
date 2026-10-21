/**
 * useRazorpay — Custom hook for loading and invoking Razorpay Checkout.js
 *
 * Security rules enforced:
 * - Only the public Key ID (VITE_RAZORPAY_KEY_ID) is used in the frontend.
 * - The secret key must never appear here.
 * - Amount integrity: the amount should be server-originated in a real flow.
 *   Since IT Kingdom has no backend order-creation endpoint, the customer-entered
 *   amount is used directly and displayed clearly to the customer before payment.
 * - No card data, CVV, or sensitive credentials are stored in state.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

/** Razorpay options accepted by Checkout.js */
export interface RazorpayOptions {
  key: string;
  amount: number;            // in paise (1 INR = 100 paise)
  currency?: string;         // default: 'INR'
  name?: string;
  description?: string;
  order_id?: string;         // from server (not available in current integration)
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: { color?: string };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: {
    ondismiss?: () => void;
    escape?: boolean;
    confirm_close?: boolean;
  };
}

export interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, handler: () => void) => void;
    };
  }
}

type ScriptStatus = 'idle' | 'loading' | 'ready' | 'error';

const RAZORPAY_CHECKOUT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

/**
 * Returns the Razorpay public Key ID from environment variables.
 * Never exposes a secret key.
 */
export function getRazorpayKeyId(): string {
  const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
  return typeof key === 'string' ? key.trim() : '';
}

/**
 * Loads the Razorpay Checkout.js script on demand.
 * Returns script readiness state and an open() function.
 */
export function useRazorpay() {
  const [scriptStatus, setScriptStatus] = useState<ScriptStatus>('idle');
  const loadingRef = useRef(false);

  const loadScript = useCallback(() => {
    // Already loaded or loading
    if (window.Razorpay) {
      setScriptStatus('ready');
      return;
    }
    if (loadingRef.current) return;
    loadingRef.current = true;
    setScriptStatus('loading');

    // Check if script tag already exists
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_CHECKOUT_URL}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => setScriptStatus('ready'));
      existing.addEventListener('error', () => setScriptStatus('error'));
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_CHECKOUT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptStatus('ready');
    script.onerror = () => setScriptStatus('error');
    document.head.appendChild(script);
  }, []);

  // Preload when hook mounts if key is configured
  useEffect(() => {
    if (getRazorpayKeyId()) {
      loadScript();
    }
  }, [loadScript]);

  /**
   * Opens Razorpay Checkout with the given options.
   * Calls loadScript first if not already loaded.
   */
  const openCheckout = useCallback(
    (options: RazorpayOptions): Promise<RazorpaySuccessResponse> => {
      return new Promise((resolve, reject) => {
        const attemptOpen = () => {
          if (!window.Razorpay) {
            reject(new Error('Razorpay checkout could not be loaded. Please check your connection.'));
            return;
          }
          try {
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', () => {
              reject(new Error('PAYMENT_FAILED'));
            });
            rzp.open();
          } catch (err: any) {
            reject(new Error(err?.message || 'Failed to open Razorpay checkout.'));
          }
        };

        if (window.Razorpay) {
          attemptOpen();
        } else {
          // Script not loaded yet — load then retry
          loadScript();
          const poll = setInterval(() => {
            if (window.Razorpay) {
              clearInterval(poll);
              attemptOpen();
            }
          }, 100);
          setTimeout(() => {
            clearInterval(poll);
            if (!window.Razorpay) {
              reject(new Error('Razorpay checkout script did not load in time. Please try again.'));
            }
          }, 10000);
        }
      });
    },
    [loadScript]
  );

  return { scriptStatus, loadScript, openCheckout };
}
