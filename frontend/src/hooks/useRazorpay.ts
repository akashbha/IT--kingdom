/**
 * useRazorpay — Custom hook for loading and invoking Razorpay Checkout.js
 *
 * Security rules enforced:
 * - Only the active public Key ID (from Google Apps Script payment configuration or fallback env)
 *   is used in the frontend.
 * - The secret key must NEVER appear or be transmitted to the frontend.
 * - Amount integrity: orders are created through trusted backend endpoints with Razorpay Orders API.
 * - Payment success is finalized only after server-side HMAC-SHA256 signature verification.
 * - No card data, CVV, or sensitive credentials are ever stored in frontend state.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchPublicPaymentConfig,
  type PublicPaymentConfig,
  createPaymentOrder,
  verifyPaymentOnBackend,
  type CreateOrderRequest,
  type VerifyPaymentRequest,
} from '../services/sheetService';

/** Razorpay options accepted by Checkout.js */
export interface RazorpayOptions {
  key: string;
  amount: number;            // in paise (1 INR = 100 paise)
  currency?: string;         // default: 'INR'
  name?: string;
  description?: string;
  order_id?: string;         // from backend Razorpay Orders API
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
      on: (event: string, handler: (data?: any) => void) => void;
    };
  }
}

type ScriptStatus = 'idle' | 'loading' | 'ready' | 'error';

const RAZORPAY_CHECKOUT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

/**
 * Fallback helper returning the Razorpay public Key ID from environment variables.
 * Never exposes a secret key.
 */
export function getRazorpayKeyId(): string {
  const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
  return typeof key === 'string' ? key.trim() : '';
}

/**
 * Loads the Razorpay Checkout.js script and manages dynamic backend gateway configuration.
 */
export function useRazorpay() {
  const [scriptStatus, setScriptStatus] = useState<ScriptStatus>('idle');
  const [paymentConfig, setPaymentConfig] = useState<PublicPaymentConfig | null>(null);
  const [isConfigLoading, setIsConfigLoading] = useState(true);
  const loadingRef = useRef(false);

  // Load gateway configuration from Google Apps Script
  const loadConfig = useCallback(async (forceRefresh = false) => {
    setIsConfigLoading(true);
    try {
      const cfg = await fetchPublicPaymentConfig(forceRefresh);
      setPaymentConfig(cfg);
      return cfg;
    } catch (e) {
      console.warn('Could not load payment configuration:', e);
      return null;
    } finally {
      setIsConfigLoading(false);
    }
  }, []);

  const loadScript = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (window.Razorpay) {
      setScriptStatus('ready');
      return;
    }
    if (loadingRef.current) return;
    loadingRef.current = true;
    setScriptStatus('loading');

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

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  // Preload checkout script if a key is configured
  useEffect(() => {
    const activeKey = paymentConfig?.keyId || getRazorpayKeyId();
    if (activeKey) {
      loadScript();
    }
  }, [paymentConfig, loadScript]);

  /**
   * Opens Razorpay Checkout with the given options.
   * Loads script dynamically if not yet ready.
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
            const rzp = new window.Razorpay({
              ...options,
              handler: (res) => {
                try {
                  options.handler(res);
                } catch (e) {
                  console.error('Error in payment handler:', e);
                }
                resolve(res);
              },
            });
            rzp.on('payment.failed', (response: any) => {
              const desc = response?.error?.description || 'PAYMENT_FAILED';
              reject(new Error(desc));
            });
            rzp.open();
          } catch (err: any) {
            reject(new Error(err?.message || 'Failed to open Razorpay checkout.'));
          }
        };

        if (window.Razorpay) {
          attemptOpen();
        } else {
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

  return {
    scriptStatus,
    loadScript,
    openCheckout,
    paymentConfig,
    isConfigLoading,
    refreshConfig: () => loadConfig(true),
    isGatewayEnabled: Boolean(paymentConfig?.enabled),
    activeKeyId: paymentConfig?.keyId || getRazorpayKeyId(),
    currency: paymentConfig?.currency || 'INR',
    env: paymentConfig?.env || 'test',
    createOrder: createPaymentOrder,
    verifyPayment: verifyPaymentOnBackend,
  };
}
