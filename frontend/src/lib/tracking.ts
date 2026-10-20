/**
 * IT Kingdom Central Tracking & Measurement Engine
 * Single tracking module for all events: lead_submit, booking_submit, whatsapp_click, call_click, shop_click.
 * Pushes to window.dataLayer and respects CookieConsent preferences.
 * GTM is injected only if VITE_GTM_ID is set.
 */

declare global {
  interface Window {
    dataLayer?: any[];
  }
}

export type TrackingLocation =
  | 'header'
  | 'topbar'
  | 'fab'
  | 'mobile_bar'
  | 'footer'
  | 'contact'
  | 'service'
  | 'booking'
  | 'shop'
  | string;

export function hasAnalyticsConsent(): boolean {
  try {
    const consent = localStorage.getItem('itk_cookie_consent');
    if (consent === 'essential_only') {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

/**
 * Pushes custom events to window.dataLayer if consent is granted.
 */
export function trackEvent(name: string, params: Record<string, any> = {}) {
  try {
    if (typeof window !== 'undefined') {
      window.dataLayer = window.dataLayer || [];
      if (hasAnalyticsConsent()) {
        window.dataLayer.push({
          event: name,
          timestamp: new Date().toISOString(),
          ...params,
        });
      }
      window.dispatchEvent(new CustomEvent('itk:analytics', { detail: { event: name, ...params } }));
    }
  } catch (err) {
    console.debug('[Tracking] Failed to push to dataLayer:', name, err);
  }
}

/**
 * Tracks phone call clicks across the app.
 */
export function trackCallClick(location: TrackingLocation = 'general') {
  trackEvent('call_click', {
    location,
    page: typeof window !== 'undefined' ? window.location.pathname : '',
  });
}

/**
 * Tracks WhatsApp chat clicks across the app.
 */
export function trackWhatsAppClick(location: TrackingLocation = 'general', contextNote?: string) {
  trackEvent('whatsapp_click', {
    location,
    context: contextNote,
    page: typeof window !== 'undefined' ? window.location.pathname : '',
  });
}

/**
 * Tracks shop / external refurbished laptop store clicks.
 */
export function trackShopClick(productName: string, category: string = '', targetUrl: string = '') {
  trackEvent('shop_click', {
    product_name: productName,
    category,
    target_url: targetUrl,
    page: typeof window !== 'undefined' ? window.location.pathname : '',
  });
}

/**
 * Tracks lead submissions.
 */
export function trackLeadSubmit(params: Record<string, any> = {}) {
  trackEvent('lead_submit', params);
}

/**
 * Tracks booking submissions.
 */
export function trackBookingSubmit(params: Record<string, any> = {}) {
  trackEvent('booking_submit', params);
}

// Aliases for seamless component compatibility
export const trackPhoneContactClick = trackCallClick;
export const trackEmailContactClick = (location: TrackingLocation) => trackEvent('contact_click', { channel: 'email', location });
export const trackServiceEnquirySubmit = (details: Record<string, any>) => trackBookingSubmit(details);
export const trackCorporateLeadSubmit = (details: Record<string, any>) => trackLeadSubmit({ type: 'corporate_b2b', ...details });
export const trackQuoteRequestSubmit = (details: Record<string, any>) => trackLeadSubmit({ type: 'quote_request', ...details });
export const trackProductInteraction = (action: string, productTitle: string, meta?: any) => trackEvent('product_interaction', { action, product: productTitle, ...meta });
export const trackServiceInteraction = (action: string, serviceTitle: string) => trackEvent('service_interaction', { action, service: serviceTitle });
export const trackServiceAreaCheck = (pincodeOrArea: string, found: boolean) => trackEvent('service_area_check', { query: pincodeOrArea, found });
export const trackArticleConversionClick = (action: string, articleTitle: string) => trackEvent('article_click', { action, article: articleTitle });

/**
 * Injects Google Tag Manager container dynamically ONLY if VITE_GTM_ID is set.
 */
export function initializeGTM() {
  if (typeof window === 'undefined') return;
  const gtmId = ((import.meta.env.VITE_GTM_ID as string) || '').trim();
  if (!gtmId) return;

  if (document.getElementById('gtm-script')) return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    'gtm.start': new Date().getTime(),
    event: 'gtm.js',
  });

  const script = document.createElement('script');
  script.id = 'gtm-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
  document.head.appendChild(script);

  const noscript = document.createElement('noscript');
  noscript.id = 'gtm-noscript';
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`;
  iframe.height = '0';
  iframe.width = '0';
  iframe.style.display = 'none';
  iframe.style.visibility = 'hidden';
  noscript.appendChild(iframe);
  document.body.insertBefore(noscript, document.body.firstChild);
}
