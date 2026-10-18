/**
 * IT Kingdom Analytics & Measurement Engine
 * Privacy-respecting, consent-aware event tracking for conversion rate optimization.
 * Compatible with Google Analytics 4 (GA4), Google Tag Manager (GTM), and custom web listeners.
 * 
 * NOTE: Strict Privacy Compliance:
 * - NEVER tracks PII (Personally Identifiable Information): No names, passwords, full phone numbers, or addresses.
 * - Respects Cookie Consent preferences (localStorage 'itk_cookie_consent').
 */

declare global {
  interface Window {
    dataLayer?: any[];
  }
}

export type EventCategory =
  | 'repair_service'
  | 'hardware_quote'
  | 'corporate_b2b'
  | 'cctv_networking'
  | 'contact_inquiry'
  | 'blog_education'
  | 'navigation';

export interface AnalyticsEvent {
  event: string;
  category: EventCategory;
  action: string;
  label?: string;
  value?: number;
  metadata?: Record<string, string | number | boolean | undefined>;
  timestamp: string;
}

/**
 * Checks if measurement cookies / analytics have been consented to.
 * Essential cookies only = analytics disabled.
 */
export function hasAnalyticsConsent(): boolean {
  try {
    const consent = localStorage.getItem('itk_cookie_consent');
    // If user explicitly chose essential_only, do not track external analytics
    if (consent === 'essential_only') {
      return false;
    }
    // Default to true for anonymous operational events if not rejected
    return true;
  } catch {
    return true;
  }
}

/**
 * Core event dispatcher. Dispatches to window.dataLayer and window.dispatchEvent for custom observers.
 */
export function trackEvent(
  event: string,
  category: EventCategory,
  action: string,
  label?: string,
  value?: number,
  metadata?: Record<string, string | number | boolean | undefined>
) {
  try {
    const payload: AnalyticsEvent = {
      event,
      category,
      action,
      label,
      value,
      metadata: metadata ? sanitizeMetadata(metadata) : undefined,
      timestamp: new Date().toISOString(),
    };

    // Dispatch custom DOM event for testing or client-side monitoring
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('itk:analytics', { detail: payload }));

      // Dispatch to GTM / GA4 dataLayer if consent granted
      if (hasAnalyticsConsent()) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push(payload);
      }
    }
  } catch (err) {
    console.debug('[Analytics] Failed to track event:', err);
  }
}

/**
 * Strips any accidental PII before logging.
 */
function sanitizeMetadata(
  meta: Record<string, string | number | boolean | undefined>
): Record<string, string | number | boolean | undefined> {
  const sanitized: Record<string, string | number | boolean | undefined> = {};
  const blockedKeys = ['phone', 'mobile', 'email', 'name', 'address', 'password', 'card'];

  for (const [key, val] of Object.entries(meta)) {
    const lowerKey = key.toLowerCase();
    const isSensitive = blockedKeys.some((b) => lowerKey.includes(b));
    if (!isSensitive) {
      sanitized[key] = val;
    } else if (typeof val === 'string') {
      // Obfuscate if necessary (e.g. phone -> last 4 digits)
      sanitized[key] = '***REDACTED***';
    }
  }
  return sanitized;
}

// ----------------------------------------------------------------------------
// Dedicated Conversion Trackers
// ----------------------------------------------------------------------------

/**
 * 1. Service / Repair Enquiry Submission
 */
export function trackServiceEnquirySubmit(details: {
  service: string;
  type: 'doorstep' | 'centre' | 'online';
  date?: string;
  slot?: string;
  ref?: string;
}) {
  trackEvent('service_enquiry_submit', 'repair_service', 'submit', details.service, undefined, {
    service_name: details.service,
    service_mode: details.type,
    time_slot: details.slot,
    ref_id: details.ref,
  });
}

/**
 * 2. Hardware / Product Quotation Request Submission
 */
export function trackQuoteRequestSubmit(details: {
  itemCount: number;
  totalAmount: number;
  source: 'cart' | 'product_modal' | 'quick_quote';
  ref?: string;
  productNames?: string[];
}) {
  trackEvent('quote_request_submit', 'hardware_quote', 'submit', details.source, details.totalAmount, {
    item_count: details.itemCount,
    source: details.source,
    ref_id: details.ref,
    products: details.productNames?.join(', '),
  });
}

/**
 * 3. Corporate AMC / B2B Lead Submission
 */
export function trackCorporateLeadSubmit(details: {
  planTier?: string;
  fleetSize?: number;
  estimatedMonthly?: number;
  ref?: string;
}) {
  trackEvent('corporate_lead_submit', 'corporate_b2b', 'submit', details.planTier || 'Custom RFP', details.estimatedMonthly, {
    fleet_size: details.fleetSize,
    ref_id: details.ref,
  });
}

/**
 * 4. Contact Clicks: Phone Call
 */
export function trackPhoneContactClick(phoneNumber: string, locationPlacement: string) {
  trackEvent('contact_click', 'contact_inquiry', 'phone_call', locationPlacement, undefined, {
    placement: locationPlacement,
    channel: 'phone',
  });
}

/**
 * 5. Contact Clicks: Email
 */
export function trackEmailContactClick(locationPlacement: string) {
  trackEvent('contact_click', 'contact_inquiry', 'email_click', locationPlacement, undefined, {
    placement: locationPlacement,
    channel: 'email',
  });
}

/**
 * 6. Contact Clicks: WhatsApp Chat
 */
export function trackWhatsAppClick(locationPlacement: string, contextNote?: string) {
  trackEvent('whatsapp_click', 'contact_inquiry', 'chat_start', locationPlacement, undefined, {
    placement: locationPlacement,
    context: contextNote,
    channel: 'whatsapp',
  });
}

/**
 * 7. Product Interactions (View / Add to Quote)
 */
export function trackProductInteraction(
  action: 'view' | 'add_to_quote' | 'enquire',
  productName: string,
  price?: number,
  category?: string
) {
  trackEvent('product_interaction', 'hardware_quote', action, productName, price, {
    product_name: productName,
    category,
  });
}

/**
 * 8. Service Interactions (View / Book Click)
 */
export function trackServiceInteraction(
  action: 'view' | 'book_click' | 'spec_view',
  serviceName: string,
  category?: string
) {
  trackEvent('service_interaction', 'repair_service', action, serviceName, undefined, {
    service_name: serviceName,
    category,
  });
}

/**
 * 9. Organic Article to Service/Product Conversion Click
 */
export function trackArticleConversionClick(
  articleSlug: string,
  targetType: 'service' | 'hardware' | 'consultation',
  targetName: string
) {
  trackEvent('article_conversion_click', 'blog_education', 'convert', articleSlug, undefined, {
    article_slug: articleSlug,
    target_type: targetType,
    target_name: targetName,
  });
}

/**
 * 10. Service Area / Pincode Dispatch Check
 */
export function trackServiceAreaCheck(query: string, found: boolean, hub?: string) {
  trackEvent('service_area_check', 'repair_service', found ? 'hub_match' : 'general_dispatch', query, undefined, {
    query,
    hub,
    found,
  });
}
