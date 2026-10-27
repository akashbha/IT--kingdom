/**
 * Google Apps Script Sheet Integration Service
 * Connects frontend directly to Google Apps Script backend using text/plain POST to avoid CORS preflight.
 */

declare global {
  interface Window {
    dataLayer?: any[];
    google?: any;
  }
}

export const NOT_CONNECTED_MSG = 'Submissions are not connected yet';
export const SUPPORT_WHATSAPP_PHONE = import.meta.env.DEV ? '919620969619' : '';

import type {
  DesktopQuotePayload,
  AdminDesktopQuote,
  GoogleReviewItem,
  PublicReviewItem,
  GoogleSyncSettings,
} from '../types';

export { DesktopQuotePayload, AdminDesktopQuote };

export interface AdminLogItem {
  row?: number;
  time: string;
  admin: string;
  action: string;
  detail: string;
}

export const SHEET_ERROR_MESSAGES: Record<string, string> = {
  bad_phone: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
  bad_name: 'Please provide your full name.',
  bad_type: 'Invalid service type selected. Please choose a valid service mode.',
  bad_date: 'Please select a valid future date and time slot.',
  captcha: 'Security verification failed. Please try again.',
  rate_limited: 'Too many requests. Please wait a few moments before trying again or message us on WhatsApp.',
  bad_request: 'Invalid request data. Please check your inputs and try again.',
};

/**
 * Read backend URL from import.meta.env.VITE_SHEET_URL. Never hardcoded.
 */
export function getSheetUrl(): string {
  const url = import.meta.env.VITE_SHEET_URL;
  return typeof url === 'string' ? url.trim() : '';
}

export function isSheetConnected(): boolean {
  return Boolean(getSheetUrl());
}

/**
 * Returns a user-friendly error message for the given error code.
 */
export function getFriendlyErrorMessage(errCode?: string): string {
  if (!errCode) {
    return 'Submission failed. Please try again or reach out on WhatsApp.';
  }
  if (errCode === 'NOT_CONNECTED') {
    return NOT_CONNECTED_MSG;
  }
  return (
    SHEET_ERROR_MESSAGES[errCode] ||
    `Submission error (${errCode}). Please try again or reach out on WhatsApp.`
  );
}

/**
 * Sanitizes an Indian phone number by stripping spaces, dashes, brackets,
 * leading +91, 91, or 0.
 */
export function sanitizeIndianPhone(raw: string): string {
  let cleaned = (raw || '').replace(/[\s\-\(\)\.]/g, '');
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith('91') && cleaned.length > 10) {
    cleaned = cleaned.slice(2);
  }
  if (cleaned.startsWith('0') && cleaned.length > 10) {
    cleaned = cleaned.slice(1);
  }
  return cleaned;
}

/**
 * Validates that phone is a 10-digit Indian mobile number starting 6 to 9.
 */
export function isValidIndianMobile(raw: string): boolean {
  const cleaned = sanitizeIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(cleaned);
}

/**
 * Builds prefilled WhatsApp fallback URL.
 * Supports either (text: string) or (phone: string, text: string).
 */
export function getWhatsAppFallbackUrl(param1: string, param2?: string): string {
  if (param2 !== undefined) {
    const phone = param1 || SUPPORT_WHATSAPP_PHONE;
    if (!phone) return '#';
    return `https://wa.me/${phone}?text=${encodeURIComponent(param2)}`;
  }
  if (!SUPPORT_WHATSAPP_PHONE) return '#';
  return `https://wa.me/${SUPPORT_WHATSAPP_PHONE}?text=${encodeURIComponent(param1)}`;
}

import { trackEvent } from '../lib/tracking';

/**
 * Fire dataLayer events: lead_submit, booking_submit.
 */
export function fireDataLayer(event: 'lead_submit' | 'booking_submit', data: Record<string, any> = {}) {
  trackEvent(event, {
    timestamp: new Date().toISOString(),
    ...data,
  });
}

// ----------------------------------------------------
// Asia/Kolkata Timezone & Slot Picker Utilities
// ----------------------------------------------------

export interface DayOption {
  dateString: string; // YYYY-MM-DD
  label: string;
  isToday: boolean;
}

export interface SlotOption {
  slot: string;
  startMinutes: number;
  available: boolean;
}

export const TIME_WINDOWS: { slot: string; startMinutes: number }[] = [
  { slot: '10:00 AM - 12:00 PM', startMinutes: 10 * 60 },
  { slot: '12:00 PM - 2:00 PM', startMinutes: 12 * 60 },
  { slot: '2:00 PM - 4:00 PM', startMinutes: 14 * 60 },
  { slot: '4:00 PM - 6:00 PM', startMinutes: 16 * 60 },
  { slot: '6:00 PM - 8:00 PM', startMinutes: 18 * 60 },
  { slot: '8:00 PM - 9:30 PM', startMinutes: 20 * 60 },
];

/**
 * Returns the next 7 days in Asia/Kolkata timezone starting today.
 */
export function getNext7DaysKolkata(): DayOption[] {
  const now = new Date();
  const kolkataDateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

  const [year, month, day] = kolkataDateStr.split('-').map(Number);
  const days: DayOption[] = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(Date.UTC(year, month - 1, day + i));
    const yStr = d.getUTCFullYear();
    const mStr = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dStr = String(d.getUTCDate()).padStart(2, '0');
    const dateString = `${yStr}-${mStr}-${dStr}`;

    const monthShort = d.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short' });
    const weekday = d.toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short' });

    let label = '';
    if (i === 0) {
      label = `Today (${dStr} ${monthShort})`;
    } else if (i === 1) {
      label = `Tomorrow (${dStr} ${monthShort})`;
    } else {
      label = `${weekday}, ${dStr} ${monthShort}`;
    }

    days.push({
      dateString,
      label,
      isToday: i === 0,
    });
  }

  return days;
}

/**
 * Alias for getNext7DaysKolkata using India Standard Time (IST).
 */
export const getNext7DaysIST = getNext7DaysKolkata;

/**
 * Returns available time slots for a given date in India Standard Time (IST / Asia/Kolkata).
 * Enforces a minimum 1-hour advance notice against current time in IST.
 */
export function getAvailableSlots(dateString: string): SlotOption[] {
  const now = new Date();
  const kolkataDateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

  // If selected date is in the past relative to IST today, all slots are unavailable
  if (dateString < kolkataDateStr) {
    return TIME_WINDOWS.map((w) => ({
      slot: w.slot,
      startMinutes: w.startMinutes,
      available: false,
    }));
  }

  // If selected date is in the future relative to IST today, all slots are available
  if (dateString > kolkataDateStr) {
    return TIME_WINDOWS.map((w) => ({
      slot: w.slot,
      startMinutes: w.startMinutes,
      available: true,
    }));
  }

  // Today in IST: calculate current minutes from midnight in Asia/Kolkata
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);

  let h = 0;
  let m = 0;
  for (const p of parts) {
    if (p.type === 'hour') {
      h = parseInt(p.value, 10);
    } else if (p.type === 'minute') {
      m = parseInt(p.value, 10);
    }
  }
  const currentMinutes = h * 60 + m;

  return TIME_WINDOWS.map((w) => ({
    slot: w.slot,
    startMinutes: w.startMinutes,
    available: w.startMinutes - currentMinutes >= 60,
  }));
}


// ----------------------------------------------------
// POST API: Booking & Lead Submissions
// ----------------------------------------------------

export interface BookingPayload {
  kind: 'booking';
  type: 'doorstep' | 'centre' | 'online';
  service: string;
  date: string; // YYYY-MM-DD
  slot: string;
  name: string;
  phone: string;
  email: string; // "email" column in Sheet (empty string or valid email)
  area: string;
  address: string;
  devices: string;
  problem: string;
  website: '';
}

export interface LeadPayload {
  kind: 'lead';
  source: 'lead-box' | 'business' | 'product' | 'quote' | 'Service Area Request' | string;
  name: string;
  phone: string;
  email: string;
  company: string;
  message: string;
  page: string;
  website: '';
}

export interface SheetPostResult {
  ok: boolean;
  ref?: string;
  token?: string;
  error?: string;
}

/**
 * Sends POST request to Google Apps Script.
 * Uses text/plain;charset=utf-8 to bypass CORS preflight.
 */
async function postToSheet(payload: Record<string, any>): Promise<SheetPostResult> {
  // 1. Try our backend Express API with MongoDB persistence & real email triggers
  try {
    const isBooking = Boolean(payload.service || payload.type === 'doorstep' || payload.type === 'centre');
    const endpoint = isBooking ? '/api/bookings' : '/api/leads';
    const apiPayload = isBooking
      ? {
          customerName: payload.name || payload.customerName,
          name: payload.name || payload.customerName,
          phone: payload.phone,
          email: payload.email,
          area: payload.area || '',
          address: payload.address || '',
          deviceType: payload.devices || payload.deviceType || payload.type || 'Laptop',
          brandModel: payload.devices || payload.brandModel || '',
          devices: payload.devices || `${payload.deviceBrand || ''} ${payload.deviceType || ''}`.trim() || 'Laptop',
          issueDescription: payload.problem || payload.details || payload.message || payload.service || 'Service Booking',
          problem: payload.problem || payload.details || payload.message || payload.service || 'Service Booking',
          serviceType: payload.service || (payload.type === 'centre' ? 'Workshop Drop-off' : 'Doorstep Diagnostic'),
          service: payload.service || (payload.type === 'centre' ? 'Workshop Drop-off' : 'Doorstep Diagnostic'),
          date: payload.date || '',
          slot: payload.slot || '',
          timeSlot: payload.slot || '',
          type: payload.type || 'doorstep',
        }
      : {
          name: payload.name,
          phone: payload.phone,
          email: payload.email,
          company: payload.company || '',
          serviceCategory: payload.source || 'General Inquiry',
          message: payload.message || payload.details || 'Customer Enquiry',
          source: payload.source || 'contact_page',
          page: payload.page || window.location.pathname,
        };

    const apiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(apiPayload),
    });

    if (apiRes.ok) {
      const apiData = await apiRes.json();
      const generatedRef = apiData.tokenId || (apiData.lead && `LEAD-${apiData.lead._id.slice(-4)}`) || `ITK-${Date.now().toString().slice(-6)}`;

      // Background mirror to Google Sheet if configured
      const sheetUrl = getSheetUrl();
      if (sheetUrl) {
        fetch(sheetUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        }).catch((e) => console.warn('Background Sheets sync note:', e));
      }

      return {
        ok: true,
        ref: generatedRef,
        token: generatedRef,
      };
    }
  } catch (backendErr) {
    console.debug('Backend API attempt noted, falling back to direct Sheet URL:', backendErr);
  }

  // 2. Direct Google Apps Script fallback if backend API was unreachable
  const url = getSheetUrl();
  if (!url) {
    return { ok: false, error: 'NOT_CONNECTED' };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return { ok: false, error: `HTTP_${res.status}` };
    }

    const data = (await res.json()) as SheetPostResult;
    // Normalize: Google Apps Script returns { ok: true, token: "ITK-..." } for bookings
    // and { ok: true, ref: "LEAD-..." } for leads. Ensure ref & token are uniformly populated.
    if (data && data.ok) {
      if (!data.ref && data.token) {
        data.ref = data.token;
      }
      if (!data.token && data.ref) {
        data.token = data.ref;
      }
    }
    return data;
  } catch (err: any) {
    console.error('Sheet POST connection error:', err);
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function submitBooking(payload: BookingPayload): Promise<SheetPostResult> {
  const result = await postToSheet(payload);
  if (result.ok) {
    fireDataLayer('booking_submit', {
      ref: result.ref,
      type: payload.type,
      service: payload.service,
      date: payload.date,
      slot: payload.slot,
    });
  }
  return result;
}

export async function submitLead(payload: LeadPayload): Promise<SheetPostResult> {
  const result = await postToSheet(payload);
  if (result.ok) {
    fireDataLayer('lead_submit', {
      ref: result.ref,
      source: payload.source,
      page: payload.page,
      company: payload.company,
    });
  }
  return result;
}

export interface ServiceAreaRequestPayload {
  name: string;
  phone: string;
  area: string;
  pincode: string;
  service: string;
  mode: 'doorstep' | 'centre' | 'online' | 'unsure';
  address?: string;
  details?: string;
  email?: string;
  website?: '';
}


/**
 * Submit Assembled Desktop Custom Quote Request
 */
export async function submitDesktopQuote(
  payload: DesktopQuotePayload
): Promise<SheetPostResult> {
  const phone = sanitizeIndianPhone(payload.phone);
  if (!isValidIndianMobile(phone)) {
    return { ok: false, error: 'bad_phone' };
  }

  // 1. Try our backend Express API with MongoDB persistence & transactional email
  try {
    const apiRes = await fetch('/api/desktop-quotes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: payload.name,
        phone,
        email: payload.email,
        companyName: payload.company || '',
        location: payload.location || '',
        useCase: payload.primaryUsage || '',
        category: payload.category || 'office-business',
        budget: payload.budget || '',
        warranty: payload.warranty || '',
        delivery: payload.delivery || '',
        workloadTier: payload.workloadTier || '',
        quantity: payload.quantity || 1,
        components: {
          category: payload.category || 'office-business',
          budget: payload.budget || '',
          cpu: [payload.cpuBrand, payload.cpuModel].filter(Boolean).join(' ') || '',
          motherboard: payload.motherboard || '',
          ram: [payload.ramCapacity, payload.ramType].filter(Boolean).join(' ') || '',
          storage: payload.primaryStorage || '',
          secondaryStorage: payload.secondaryStorage || '',
          gpu: [payload.gpuRequirement, payload.gpuModel].filter(Boolean).join(' ') || '',
          psu: payload.psu || '',
          cabinet: payload.cabinet || '',
          cooler: payload.cooling || '',
          monitor: payload.monitor || '',
          peripherals: payload.peripherals || '',
          networking: payload.connectivity || '',
          os: payload.os || '',
          productivity: payload.additionalSoftware || '',
          warrantyCare: payload.warranty || '',
          fulfillment: payload.delivery || '',
        },
        specialRequirements: payload.additionalNotes || '',
        gstin: payload.gst || '',
      }),
    });

    if (apiRes.ok) {
      const data = await apiRes.json();
      const quoteRef = data.quoteId || `PCQ-${Date.now().toString().slice(-6)}`;

      // Background mirror to Google Sheet if configured
      const sheetUrl = getSheetUrl();
      if (sheetUrl) {
        fetch(sheetUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ kind: 'desktop_quote', ...payload, phone }),
        }).catch(() => {});
      }

      return {
        ok: true,
        ref: quoteRef,
        token: quoteRef,
      };
    }
  } catch (err) {
    console.debug('Backend desktop quote attempt noted:', err);
  }

  // 2. Direct Apps Script fallback
  const url = getSheetUrl();
  if (!url) {
    return { ok: false, error: 'NOT_CONNECTED' };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        kind: 'desktop_quote',
        ...payload,
        phone,
      }),
    });

    if (!res.ok) {
      return { ok: false, error: 'bad_request' };
    }

    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function submitServiceAreaRequest(payload: ServiceAreaRequestPayload): Promise<SheetPostResult> {
  const modeLabels: Record<string, string> = {
    doorstep: 'Doorstep Visit',
    centre: 'Service Centre Visit',
    online: 'Remote / Online Support',
    unsure: 'Unsure / Need Advice',
  };

  const messageParts = [
    `Area: ${payload.area.trim()}`,
    `PIN: ${payload.pincode.trim()}`,
    `Service: ${payload.service.trim()}`,
    `Preferred Mode: ${modeLabels[payload.mode] || payload.mode}`,
  ];
  if (payload.address && payload.address.trim()) {
    messageParts.push(`Address: ${payload.address.trim()}`);
  }
  if (payload.details && payload.details.trim()) {
    messageParts.push(`Details: ${payload.details.trim()}`);
  }

  return submitLead({
    kind: 'lead',
    source: 'Service Area Request',
    name: payload.name.trim(),
    phone: sanitizeIndianPhone(payload.phone),
    email: (payload.email || '').trim(),
    company: `${payload.area.trim()} (PIN: ${payload.pincode.trim()})`,
    message: messageParts.join(' | '),
    page: '/service-areas',
    website: '',
  });
}

// ----------------------------------------------------
// GET API: Track Token & Products
// ----------------------------------------------------

export type {
  SimpleOrderStatus,
  SimpleRepairStatus,
} from '../types';
export {
  SIMPLE_ORDER_STATUSES,
  SIMPLE_REPAIR_STATUSES,
  toSimpleOrderStatus,
  toBackendFulfillmentStatus,
  toSimpleRepairStatus,
  toBackendJobStatus,
} from '../types';

export interface TrackResult {
  found: boolean;
  notFound?: boolean;
  status?: any; // status number or string
  tokenId?: string;
  deviceType?: string;
  brandModel?: string;
  serviceType?: string;
  technicianNotes?: string;
  history?: Array<{ status: string; timestamp: string | Date; note?: string }>;
  updatedAt?: string | Date;
  simpleStatus?: 'Started' | 'Completed';
  statusLabel?: string;
  isOrder?: boolean;
  service?: string;
  updated?: string;
  note?: string;
  locked?: boolean;
  error?: string;
}

export const STATUS_MAP: Record<number, string> = {
  0: 'Started',
  1: 'Started',
  2: 'Started',
  3: 'Completed',
};

export async function trackRepair(ref: string, phone?: string): Promise<TrackResult> {
  const cleanRef = (ref || '').trim().toUpperCase();
  if (!cleanRef) {
    return { found: false, error: 'Please enter a valid repair reference token.' };
  }

  // 1. Query real MongoDB backend tracking API
  try {
    const res = await fetch(`/api/bookings/track/${encodeURIComponent(cleanRef)}`);
    if (res.ok) {
      const json = await res.json();
      if (json && json.data && json.data.tokenId) {
        const d = json.data;
        const isCompleted = d.status === 'Delivered' || d.status === 'Repaired' || d.status === 'Completed';
        const numStatus = isCompleted ? 3 : d.status === 'New' ? 0 : 2;
        return {
          found: true,
          tokenId: d.tokenId,
          deviceType: d.deviceType || 'Laptop',
          brandModel: d.brandModel || '',
          serviceType: d.serviceType || 'Doorstep Diagnostic',
          technicianNotes: d.technicianNotes || '',
          history: d.history || [],
          updatedAt: d.updatedAt,
          status: numStatus,
          statusLabel: d.status,
          simpleStatus: isCompleted ? 'Completed' : 'Started',
          service: `${d.deviceType || 'Laptop'} · ${d.brandModel || 'Service Bench'}`,
          updated: new Date(d.updatedAt || d.createdAt || Date.now()).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
          note: d.technicianNotes || (d.history && d.history.length > 0 ? d.history[d.history.length - 1].note : '') || '',
        };
      }
    } else if (res.status === 404) {
      return { found: false, notFound: true, error: 'No such token' };
    }
  } catch (err) {
    console.debug('Backend track check noted:', err);
  }

  // 2. Google Apps Script fallback (optional mirror)
  const url = getSheetUrl();
  if (url && phone) {
    try {
      const cleanPhone = sanitizeIndianPhone(phone);
      const target = `${url}?action=track&ref=${encodeURIComponent(ref.trim())}&phone=${encodeURIComponent(cleanPhone)}`;
      const res = await fetch(target, { method: 'GET' });
      if (res.ok) {
        const data = (await res.json()) as TrackResult;
        return data;
      }
    } catch (err: any) {
      console.error('Sheet GET track error:', err);
    }
  }

  return { found: false, notFound: true, error: 'No such token' };
}

export interface SheetProduct {
  active?: boolean;
  name: string;
  category: string;
  description: string;
  image?: string;
  code?: string;
}

export interface ProductsResponse {
  products: SheetProduct[];
}

export async function fetchProducts(): Promise<SheetProduct[]> {
  const url = getSheetUrl();
  if (!url) {
    return [];
  }

  try {
    const res = await fetch(`${url}?action=products`, { method: 'GET' });
    if (!res.ok) {
      return [];
    }
    const data = (await res.json()) as ProductsResponse;
    const list = Array.isArray(data?.products) ? data.products : [];
    return list
      .filter((p: any) => {
        const activeVal = p.Active !== undefined ? p.Active : p.active;
        const isActive =
          activeVal === undefined || activeVal === null || activeVal === ''
            ? true
            : typeof activeVal === 'boolean'
            ? activeVal
            : ['true', 'yes', '1'].includes(String(activeVal).trim().toLowerCase());
        const name = String(p.name || p.Name || '').trim();
        return isActive && name.length > 0;
      })
      .map((p: any) => ({
        active: true,
        name: String(p.name || p.Name || '').trim(),
        category: String(p.category || p.Category || 'Hardware').trim(),
        description: String(p.description || p.Description || '').trim(),
        image: String(p.image || p['Image URL'] || p.Image || '').trim(),
        code: String(p.code || p['Enquiry code'] || p.Code || '').trim(),
      }));
  } catch (err) {
    console.error('Sheet GET products error:', err);
    return [];
  }
}

// ----------------------------------------------------
// POST API: Admin Dashboard Endpoints
// ----------------------------------------------------

export interface AdminLead {
  row: number;
  received: string;
  source: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  message: string;
  page: string;
  status: string;
  id?: string;
  leadId?: string;
  service?: string;
  requirementType?: string;
  quantity?: number;
  createdAt?: string;
  timestamp?: string;
}

export interface AdminBooking {
  row: number;
  received: string;
  ref: string;
  type: string;
  service: string;
  date: string;
  slot: string;
  name: string;
  phone: string;
  area: string;
  address: string;
  devices: string;
  problem: string;
  status: string;
  email: string;
  deviceBrand?: string;
  deviceType?: string;
  deviceModel?: string;
  serviceIssue?: string;
  symptoms?: string;
  technicianNotes?: string;
  notes?: string;
  token?: string;
  tokenId?: string;
  createdAt?: string;
}

export interface AdminJob {
  row: number;
  ref: string;
  phone: string;
  name: string;
  service: string;
  status: string;
  updated: string;
  note: string;
  email?: string;
  token?: string;
  tokenId?: string;
  technician?: string;
  device?: string;
  issue?: string;
  dateIn?: string;
  dateOut?: string;
}

export interface AdminStatuses {
  lead?: string[];
  booking?: string[];
  job?: string[];
  leads?: string[];
  bookings?: string[];
  jobs?: string[];
}

export interface AdminListResponse {
  ok: boolean;
  leads?: AdminLead[];
  bookings?: AdminBooking[];
  jobs?: AdminJob[];
  desktopQuotes?: AdminDesktopQuote[];
  logs?: AdminLogItem[];
  statuses?: AdminStatuses;
  error?: string;
}

export interface AdminGoogleLoginResponse {
  ok: boolean;
  session?: string;
  email?: string;
  name?: string;
  expiresIn?: number;
  error?:
    | 'not_allowed'
    | 'unauthorized'
    | 'locked'
    | 'google_off'
    | 'google_unreachable'
    | 'admin_off'
    | 'audience_mismatch'
    | 'token_expired'
    | 'email_unverified'
    | 'invalid_issuer'
    | 'backend_url_missing'
    | 'backend_unreachable'
    | 'backend_http_error'
    | 'malformed_response'
    | string;
  details?: string;
}

export async function adminCredentialLogin(email: string, password: string): Promise<AdminGoogleLoginResponse> {
  try {
    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success && data.token) {
      return {
        ok: true,
        session: data.token,
        email: data.user.email,
        name: data.user.name,
      };
    }
    return {
      ok: false,
      error: data.error || 'unauthorized',
      details: data.message,
    };
  } catch (err: any) {
    return { ok: false, error: 'backend_unreachable', details: err?.message };
  }
}

export interface AdminChangePasswordParams {
  currentPassword?: string;
  newPassword: string;
  confirmPassword: string;
  token?: string;
}

export interface AdminChangePasswordResponse {
  ok: boolean;
  message?: string;
  error?: string;
}

export async function adminChangePassword(
  params: AdminChangePasswordParams
): Promise<AdminChangePasswordResponse> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (params.token) {
      headers['Authorization'] = `Bearer ${params.token}`;
    }

    const res = await fetch('/api/admin/auth/change-password', {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({
        currentPassword: params.currentPassword,
        newPassword: params.newPassword,
        confirmPassword: params.confirmPassword,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      return {
        ok: true,
        message: data.message || 'Admin password updated successfully.',
      };
    }
    return {
      ok: false,
      error: data.error || 'change_password_failed',
      message: data.message || 'Failed to update admin password.',
    };
  } catch (err: any) {
    return {
      ok: false,
      error: 'backend_unreachable',
      message: err?.message || 'Could not connect to backend server.',
    };
  }
}

export async function adminGoogleLogin(credential: string): Promise<AdminGoogleLoginResponse> {
  // 1. Try our strict Express API endpoint POST /api/admin/auth/google
  try {
    const apiRes = await fetch('/api/admin/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: credential, googleCredential: credential }),
    });

    const apiData = await apiRes.json().catch(() => ({}));
    if (apiRes.ok && apiData.success && apiData.token) {
      return {
        ok: true,
        session: apiData.token,
        email: apiData.user.email,
        name: apiData.user.name,
      };
    }
    // Directly propagate backend validation errors
    if (apiRes.status === 403 || apiData.error) {
      return {
        ok: false,
        error: 'not_allowed',
        details: apiData.error || 'Access Restricted: itkingdom.support.in@gmail.com only.',
      };
    }
    if (!apiRes.ok) {
      return { ok: false, error: 'unauthorized', details: apiData.error || `HTTP error ${apiRes.status}` };
    }
  } catch (err: any) {
    console.debug('Backend Google login attempt noted:', err.message);
  }

  // 2. Fallback to Google Apps Script only if Sheet URL is explicitly configured
  const url = getSheetUrl();
  if (!url || url.includes('EXAMPLE') || url.includes('your-google-apps-script-url')) {
    return { ok: false, error: 'backend_unreachable', details: 'Unable to connect to authorization service.' };
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        kind: 'admin',
        action: 'googleLogin',
        credential,
      }),
    });
  } catch (err: any) {
    console.error('Backend Apps Script connection failure:', err);
    return { ok: false, error: 'backend_unreachable', details: err?.message || 'Network request failed' };
  }

  if (!res.ok) {
    console.error(`Backend Apps Script returned HTTP status ${res.status}`);
    return { ok: false, error: 'backend_http_error', details: `HTTP ${res.status}` };
  }

  let rawText = '';
  try {
    rawText = await res.text();
    const data = JSON.parse(rawText) as AdminGoogleLoginResponse;
    return data;
  } catch (err: any) {
    console.error('Failed to parse backend response as JSON:', rawText ? rawText.slice(0, 300) : err);
    return { ok: false, error: 'malformed_response', details: 'Invalid JSON returned by backend' };
  }
}

export async function adminLogout(session: string): Promise<{ ok: boolean; error?: string }> {
  const url = getSheetUrl();
  if (!url || !session) {
    return { ok: true };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        kind: 'admin',
        action: 'logout',
        session,
      }),
    });

    if (!res.ok) {
      return { ok: false, error: 'bad_request' };
    }

    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminList(session: string): Promise<AdminListResponse> {
  // 1. Try our MongoDB backend API
  try {
    const [bookingsRes, quotesRes, leadsRes] = await Promise.all([
      fetch('/api/bookings/admin?limit=100', { headers: { Authorization: `Bearer ${session}` } }),
      fetch('/api/desktop-quotes/admin?limit=100', { headers: { Authorization: `Bearer ${session}` } }),
      fetch('/api/leads/admin?limit=100', { headers: { Authorization: `Bearer ${session}` } }),
    ]);

    if (bookingsRes.ok && quotesRes.ok && leadsRes.ok) {
      const bData = await bookingsRes.json();
      const qData = await quotesRes.json();
      const lData = await leadsRes.json();

      const bookings: AdminBooking[] = (bData.items || []).map((b: any, idx: number) => ({
        row: idx + 2,
        received: b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN'),
        status: b.status || 'New',
        ref: b.tokenId || b.token || b.Token || `ITK-${idx + 1000}`,
        token: b.tokenId || b.token || b.Token || `ITK-${idx + 1000}`,
        tokenId: b.tokenId || b.token || b.Token || `ITK-${idx + 1000}`,
        name: b.customerName || b.name || 'Customer',
        phone: b.phone || '',
        email: b.email || '',
        type: b.type || b.serviceType || 'Doorstep Diagnostic',
        service: b.service || b.deviceType || 'Laptop',
        date: b.date || (b.createdAt ? new Date(b.createdAt).toISOString().split('T')[0] : ''),
        slot: b.slot || b.timeSlot || b.brandModel || 'Standard',
        area: b.area || b.address || '',
        address: b.address || '',
        devices: b.devices || b.brandModel || `${b.deviceBrand || ''} ${b.deviceType || ''}`.trim() || 'Laptop',
        deviceBrand: b.deviceBrand || '',
        deviceModel: b.deviceModel || b.brandModel || '',
        deviceType: b.deviceType || 'Laptop',
        problem: b.problem || b.issueDescription || b.symptoms || '',
        technicianNotes: b.technicianNotes || '',
        notes: b.technicianNotes || '',
        createdAt: b.createdAt || new Date().toISOString(),
      }));

      const desktopQuotes: AdminDesktopQuote[] = (qData.items || []).map((q: any, idx: number) => {
        const receivedFormatted = q.createdAt
          ? new Date(q.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '';
        const updatedFormatted = q.updatedAt
          ? new Date(q.updatedAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : receivedFormatted;

        return {
          row: idx + 2,
          ref: q.quoteId || `PCQ-${idx}`,
          quoteId: q.quoteId || `PCQ-${idx}`,
          received: receivedFormatted,
          time: receivedFormatted,
          updatedAt: updatedFormatted,
          createdAt: q.createdAt || '',
          status: q.status || 'New',
          name: q.customerName || '',
          customerName: q.customerName || '',
          phone: q.phone || '',
          email: q.email || '',
          company: q.companyName || '',
          companyName: q.companyName || '',
          location: q.location || 'Bengaluru',
          area: q.location || 'Bengaluru',
          useCase: q.useCase || '',
          primaryUsage: q.useCase || '',
          workloadTier: q.workloadTier || '',
          quantity: q.quantity || 1,
          qty: String(q.quantity || 1),
          cpu: q.components?.cpu || '',
          motherboard: q.components?.motherboard || '',
          mobo: q.components?.motherboard || '',
          ram: q.components?.ram || '',
          primaryStorage: q.components?.storage || '',
          ssd: q.components?.storage || '',
          secondaryStorage: q.components?.secondaryStorage || '',
          hdd: q.components?.secondaryStorage || '',
          gpu: q.components?.gpu || '',
          psu: q.components?.psu || '',
          cabinet: q.components?.cabinet || '',
          case: q.components?.cabinet || '',
          cooling: q.components?.cooler || '',
          cooler: q.components?.cooler || '',
          monitor: q.components?.monitor || '',
          peripherals: q.components?.peripherals || '',
          connectivity: q.components?.networking || '',
          wifi: q.components?.networking || '',
          os: q.components?.os || '',
          office: q.components?.productivity || '',
          warranty: q.components?.warrantyCare || '',
          delivery: q.components?.fulfillment || '',
          requiredDate: '',
          additionalNotes: q.specialRequirements || '',
          notes: q.specialRequirements || '',
          specialRequirements: q.specialRequirements || '',
          gst: q.gstin || '',
          gstin: q.gstin || '',
          adminNotes: q.adminNotes || '',
          pdfDriveUrl: q.pdfDriveUrl || '',
          history: q.history || [],
          components: q.components || {},
        };
      });

      const leads: AdminLead[] = (lData.items || []).map((l: any, idx: number) => ({
        row: idx + 2,
        received: l.createdAt ? new Date(l.createdAt).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN'),
        source: l.source || 'contact_page',
        name: l.name || '',
        phone: l.phone || '',
        email: l.email || '',
        company: l.company || '',
        message: l.message || '',
        page: l.source || '/contact',
        status: l.status || 'New',
        id: l._id,
        leadId: l.tokenId || l.leadId || l._id,
        createdAt: l.createdAt,
      }));

      let jobs: AdminJob[] = [];
      try {
        const jobsRes = await fetch('/api/admin/bench-jobs', { headers: { Authorization: `Bearer ${session}` } });
        if (jobsRes.ok) {
          const jData = await jobsRes.json();
          const rawList = jData.jobs || jData.benchJobs || jData.items || [];
          jobs = rawList.map((j: any, idx: number) => ({
            row: j.row || idx + 2,
            ref: j.ref || j.token || j.Token || j.tokenId || `JOB-${idx + 2}`,
            token: j.token || j.Token || j.tokenId || j.ref,
            tokenId: j.tokenId || j.token || j.Token || j.ref,
            name: j.name || j.customerName || j.Name || 'Workshop Intake',
            phone: j.phone || j.Phone || '',
            email: j.email || j.Email || '',
            service: j.service || j.device || j.Device || 'Laptop Repair',
            device: j.device || j.Device || j.service || 'Laptop',
            status: j.status || j.Status || 'Pending',
            technician: j.technician || j.Technician || 'Technician Desk 1 (Chip-Level)',
            updated: j.updated || (j.updatedAt ? new Date(j.updatedAt).toLocaleDateString('en-IN') : (j.dateIn ? new Date(j.dateIn).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN'))),
            dateIn: j.dateIn || j.DateIn || '',
            dateOut: j.dateOut || j.DateOut || '',
            note: j.note || j.issue || j.Issue || '',
            issue: j.issue || j.Issue || j.note || '',
            history: j.history || [],
          }));
        }
      } catch {}

      if (jobs.length === 0) {
        jobs = bookings.map((b) => ({
          row: b.row,
          ref: b.ref,
          name: b.name,
          phone: b.phone,
          email: b.email,
          service: b.service,
          status: b.status,
          updated: b.date || new Date().toLocaleDateString('en-IN'),
          note: b.problem,
        }));
      }

      return {
        ok: true,
        bookings,
        desktopQuotes,
        leads,
        jobs,
        logs: [],
        statuses: {
          lead: ['New', 'Contacted', 'Won', 'Lost'],
          booking: ['New', 'Under Inspection', 'Estimate Ready', 'In Progress', 'Repaired', 'Completed', 'Delivered', 'Cancelled'],
          job: ['Received', 'Diagnosed', 'Repair', 'Completed', 'Handover'],
        },
      };
    }
  } catch (err) {
    console.debug('Backend admin list attempt noted, falling back to Apps Script:', err);
  }

  // 2. Google Apps Script fallback
  const url = getSheetUrl();
  if (!url) {
    return { ok: false, error: 'admin_off' };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        kind: 'admin',
        action: 'list',
        session,
      }),
    });

    if (!res.ok) {
      return { ok: false, error: 'unauthorized' };
    }

    const data = (await res.json()) as AdminListResponse;
    return data;
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export interface AdminSetStatusResult {
  ok: boolean;
  booking?: any;
  emailed?: boolean;
  reason?: 'no_email' | 'send_failed' | 'status_has_no_email' | 'not_requested' | string;
  error?: string;
}

export async function adminSetStatus(
  session: string,
  tab: 'Leads' | 'Bookings' | 'Jobs' | 'Desktop Quotes' | 'Payments',
  row: number,
  phone: string,
  status: string,
  notify: boolean,
  bookingRef?: string
): Promise<AdminSetStatusResult> {
  // 1. Try our backend Express API
  try {
    let endpoint = '';
    const targetId = bookingRef || phone;
    if (tab === 'Bookings') endpoint = `/api/bookings/admin/${encodeURIComponent(targetId)}`;
    else if (tab === 'Desktop Quotes') endpoint = `/api/desktop-quotes/admin/${encodeURIComponent(targetId)}`;
    else if (tab === 'Leads') endpoint = `/api/leads/admin/${encodeURIComponent(targetId)}`;

    if (endpoint) {
      const apiRes = await fetch(endpoint, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session}`,
        },
        body: JSON.stringify({ status, notifyCustomer: notify, notify }),
      });
      if (apiRes.ok) {
        const resData = await apiRes.json();
        return { ok: true, booking: resData.booking || resData.lead, emailed: notify };
      }
      if (apiRes.status === 401) {
        return { ok: false, error: 'session_expired' };
      }
      const errData = await apiRes.json().catch(() => ({}));
      return { ok: false, error: errData.error || `HTTP_${apiRes.status}` };
    }
  } catch (err) {
    console.debug('Backend setStatus attempt noted, falling back to Apps Script:', err);
  }

  // 2. Google Apps Script fallback
  const url = getSheetUrl();
  if (!url) {
    return { ok: true, emailed: notify };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        kind: 'admin',
        action: 'setStatus',
        session,
        tab,
        row,
        phone,
        status,
        notify,
      }),
    });

    if (!res.ok) {
      return { ok: false, error: 'bad_request' };
    }

    const data = (await res.json()) as AdminSetStatusResult;
    return data;
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminDeleteBooking(
  session: string,
  token: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`/api/admin/bookings/${encodeURIComponent(token)}`, {
      method: 'DELETE',
      headers: {
        'Cache-Control': 'no-cache',
        Authorization: `Bearer ${session}`,
      },
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      if (typeof window !== 'undefined') {
        try {
          const bc = new BroadcastChannel('itk:booking-updated');
          bc.postMessage({ token, status: 'Deleted', timestamp: Date.now() });
          bc.close();
        } catch {}
      }
      return { ok: true };
    }
    return { ok: false, error: data.error || 'DELETE_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSetOrderStatus(
  session: string,
  row: number,
  phone: string,
  status: 'Order Received' | 'Processing / Ready for Delivery' | 'Delivered',
  notify = true
): Promise<AdminSetStatusResult> {
  return adminSetStatus(session, 'Payments', row, phone, status, notify);
}


export async function adminUpdateDesktopQuote(
  session: string,
  quoteRef: string,
  updates: {
    status?: string;
    adminNotes?: string;
    pdfDriveUrl?: string;
    notify?: boolean;
  }
): Promise<{ ok: boolean; data?: any; error?: string }> {
  try {
    const res = await fetch(`/api/desktop-quotes/admin/${encodeURIComponent(quoteRef)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session}`,
      },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return { ok: true, data: data.data || data.quote };
    }
    return { ok: false, error: data.error || 'Failed to update desktop quote' };
  } catch (err: any) {
    return { ok: false, error: err.message || 'Network error updating desktop quote' };
  }
}

export async function adminSetDesktopQuoteStatus(
  session: string,
  rowOrRef: number | string,
  phone: string,
  status: string,
  notify = false
): Promise<{ ok: boolean; emailed?: boolean; reason?: string; error?: string }> {
  const quoteRef = typeof rowOrRef === 'string' ? rowOrRef : phone;
  const directRes = await adminUpdateDesktopQuote(session, quoteRef, { status, notify });
  if (directRes.ok) {
    return { ok: true, emailed: notify };
  }
  return adminSetStatus(
    session,
    'Desktop Quotes',
    typeof rowOrRef === 'number' ? rowOrRef : 2,
    phone,
    status,
    notify,
    typeof rowOrRef === 'string' ? rowOrRef : undefined
  );
}

export async function adminSeedDemoDesktopProducts(
  session: string
): Promise<{ ok: boolean; count?: number; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'seedDemoDesktopProducts', session }),
    });
    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSeedDemoProducts(
  session: string
): Promise<{ ok: boolean; added?: number; total?: number; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'seedDemoProducts', session }),
    });
    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminRemoveDemoProducts(
  session: string
): Promise<{ ok: boolean; removed?: number; remaining?: number; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'removeDemoProducts', session }),
    });
    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSeedAllDemoData(
  session: string
): Promise<{ ok: boolean; results?: Record<string, any>; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'seedAllDemoData', session }),
    });
    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminRemoveAllDemoData(
  session: string
): Promise<{ ok: boolean; results?: Record<string, any>; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'removeAllDemoData', session }),
    });
    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminCreateJob(
  session: string,
  rowOrRef: number | string,
  phone: string,
  bookingRef?: string
): Promise<{ ok: boolean; ref?: string; existed?: boolean; booking?: any; error?: string }> {
  const targetRef = bookingRef || (typeof rowOrRef === 'string' && rowOrRef.startsWith('ITK') ? rowOrRef : phone);

  // 1. Try real Express backend API
  try {
    const apiRes = await fetch('/api/admin/bench-jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session}`,
      },
      body: JSON.stringify({
        bookingId: targetRef,
        technicianEmail: 'itkingdom.support.in@gmail.com',
        stage: 'Under Inspection',
        benchNotes: 'Bench tracker ticket opened and assigned to diagnostic engineer.',
      }),
    });

    if (apiRes.ok) {
      const data = await apiRes.json();
      return { ok: true, ref: data.ref || String(targetRef), existed: false, booking: data.booking };
    }
    if (apiRes.status === 401 || apiRes.status === 403) {
      return { ok: false, error: 'session_expired' };
    }
    const errData = await apiRes.json().catch(() => ({}));
    return { ok: false, error: errData.error || `HTTP_${apiRes.status}` };
  } catch (err) {
    console.debug('Backend createJob attempt noted, falling back to Apps Script:', err);
  }

  // 2. Apps Script fallback
  const url = getSheetUrl();
  if (!url) {
    return { ok: true, ref: String(targetRef), existed: false };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        kind: 'admin',
        action: 'createJob',
        session,
        row: typeof rowOrRef === 'number' ? rowOrRef : 0,
        phone,
      }),
    });

    if (!res.ok) {
      return { ok: false, error: 'bad_request' };
    }

    const data = await res.json();
    return data;
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export interface AdminSaveJobResult {
  ok: boolean;
  booking?: any;
  emailed?: boolean;
  reason?: 'no_email' | 'send_failed' | 'status_has_no_email' | 'not_requested' | string;
  error?: 'bad_email' | 'bad_request' | 'stale' | 'session_expired' | 'admin_off' | string;
}

export async function adminSaveJob(
  session: string,
  rowOrRef: number | string,
  phone: string,
  status: string,
  note: string,
  email?: string,
  notify?: boolean,
  bookingRef?: string
): Promise<AdminSaveJobResult> {
  const targetRef = bookingRef || (typeof rowOrRef === 'string' && rowOrRef.startsWith('ITK') ? rowOrRef : phone);

  // 1. Try real Express backend API
  try {
    const apiRes = await fetch('/api/admin/bench-jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session}`,
      },
      body: JSON.stringify({
        bookingId: targetRef,
        token: targetRef,
        tokenId: targetRef,
        ref: targetRef,
        technician: (typeof note === 'string' && note.includes('Technician')) ? undefined : undefined,
        technicianEmail: email || 'itkingdom.support.in@gmail.com',
        stage: status,
        status: status,
        benchNotes: note,
        issue: note,
        note: note,
        notify: notify ?? true,
      }),
    });

    if (apiRes.ok) {
      const data = await apiRes.json();
      return { ok: true, booking: data.booking || data.benchJob || data.job, emailed: notify };
    }
    if (apiRes.status === 401 || apiRes.status === 403) {
      return { ok: false, error: 'session_expired' };
    }
    const errData = await apiRes.json().catch(() => ({}));
    return { ok: false, error: errData.error || `HTTP_${apiRes.status}` };
  } catch (err) {
    console.debug('Backend saveJob attempt noted, falling back to Apps Script:', err);
  }

  // 2. Apps Script fallback
  const url = getSheetUrl();
  if (!url) {
    return { ok: true, emailed: notify };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        kind: 'admin',
        action: 'saveJob',
        session,
        row: typeof rowOrRef === 'number' ? rowOrRef : 0,
        phone,
        status,
        note,
        email: email !== undefined ? email.trim() : '',
        notify: !!notify,
      }),
    });

    if (!res.ok) {
      return { ok: false, error: 'bad_request' };
    }

    const data = (await res.json()) as AdminSaveJobResult;
    return data;
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

// ----------------------------------------------------
// Admin Content Management Types & API Functions
// ----------------------------------------------------

export interface AdminContentPost {
  row: number;
  status: 'Draft' | 'Published' | 'Archived' | 'Scheduled' | string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  image: string;
  date: string;
  updated?: string;
  body?: string;
  author?: string;
  authorRole?: string;
  seoTitle?: string;
  metaDescription?: string;
  socialImage?: string;
  tags?: string;
  lastUpdatedBy?: string;
}

export interface AdminContentService {
  id?: string;
  row?: number;
  active: boolean;
  order: number;
  name: string;
  slug: string;
  category?: string;
  icon: string;
  image?: string;
  alt?: string;
  badge?: string;
  short: string;
  long: string;
  status?: 'Draft' | 'Published' | 'Archived' | string;
  featuredOnHome?: boolean;
  whatWeFix?: string[];
  updatedAt?: string;
  createdAt?: string;
}

export interface AdminContentProduct {
  row: number;
  active: boolean;
  name: string;
  category: string;
  description: string;
  image: string;
  code: string;
}

export interface AdminContentSetting {
  row: number;
  name: string;
  value: string;
}

export interface AdminContentListResponse {
  ok: boolean;
  posts?: AdminContentPost[];
  services?: AdminContentService[];
  products?: AdminContentProduct[];
  settings?: AdminContentSetting[];
  postStatuses?: string[];
  settingKeys?: string[];
  error?: string;
}

export async function adminContentList(session: string): Promise<AdminContentListResponse> {
  try {
    // 1. Fetch settings from Node/Express API
    const settingsRes = await fetch(`/api/settings?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    });
    const settingsData = settingsRes.ok ? await settingsRes.json() : null;

    // 2. Fetch all products, services, and posts (including drafts) from catalog API
    const catalogRes = await fetch(`/api/admin/catalog/all?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
    });
    const catalogData = catalogRes.ok ? await catalogRes.json() : null;

    const settingsList: AdminContentSetting[] = [];
    if (settingsData && settingsData.settings) {
      Object.entries(settingsData.settings).forEach(([name, value], idx) => {
        settingsList.push({
          row: idx + 2,
          name,
          value: String(value ?? '').trim(),
        });
      });
    }

    const posts: AdminContentPost[] = (catalogData?.posts || []).map((p: any, idx: number) => ({
      row: idx + 2,
      status: p.status || (p.isPublished ? 'Published' : 'Draft'),
      title: p.title || '',
      slug: p.slug || '',
      category: p.category || 'General',
      summary: p.summary || '',
      image: p.image || '',
      date: p.date || '',
      updated: p.updatedAt || p.updated,
      body: p.body || '',
      author: p.author || 'IT Kingdom Team',
      tags: p.tags,
    }));

    const services: AdminContentService[] = (catalogData?.services || []).map((s: any, idx: number) => ({
      id: s.id || `SRV-${String(idx + 1).padStart(3, '0')}`,
      row: s.row || idx + 2,
      active: s.status ? s.status === 'Published' : (s.isPublished !== false && s.active !== false),
      order: Number(s.order || idx + 1),
      name: s.name || s.title || '',
      slug: s.slug || '',
      category: s.category || 'Laptop Repair',
      icon: s.icon || 'laptop_chromebook',
      image: s.image || '',
      alt: s.alt || '',
      badge: s.badge || 'Verified Service',
      short: s.short || s.shortDesc || s.description || '',
      long: s.long || s.fullDesc || s.short || '',
      status: s.status || (s.isPublished !== false && s.active !== false ? 'Published' : 'Draft'),
      featuredOnHome: Boolean(s.featuredOnHome),
      whatWeFix: Array.isArray(s.whatWeFix) ? s.whatWeFix : [],
      updatedAt: s.updatedAt || '',
    }));

    const products: AdminContentProduct[] = (catalogData?.products || []).map((p: any, idx: number) => ({
      row: idx + 2,
      active: p.isPublished !== false && p.active !== false,
      name: p.name || '',
      category: p.category || '',
      description: p.description || '',
      image: p.image || '',
      code: p.code || '',
    }));

    return {
      ok: true,
      posts,
      services,
      products,
      settings: settingsList,
      postStatuses: ['Draft', 'Published', 'Archived'],
      settingKeys: settingsList.map((s) => s.name),
    };
  } catch (err: any) {
    console.debug('[SheetService] Admin content list fallback:', err);
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminGetPost(
  session: string,
  row: number
): Promise<{ ok: boolean; post?: AdminContentPost; error?: string }> {
  try {
    const list = await adminContentList(session);
    const post = list.posts?.find((p) => p.row === row);
    return { ok: true, post };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSavePost(
  session: string,
  post: {
    title: string;
    slug?: string;
    category: string;
    summary: string;
    image: string;
    body: string;
    status: string;
    date?: string;
    author?: string;
    authorRole?: string;
    seoTitle?: string;
    metaDescription?: string;
    socialImage?: string;
    tags?: string;
    lastUpdatedBy?: string;
  },
  row?: number,
  expect?: string
): Promise<{ ok: boolean; row?: number; slug?: string; date?: string; error?: string }> {
  try {
    const res = await fetch('/api/admin/catalog/post', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
      body: JSON.stringify({ ...post, row, expect }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('itk-content-updated'));
        window.dispatchEvent(new CustomEvent('itk:settings-updated'));
      }
      return { ok: true, row: data.post?.row, slug: data.post?.slug, date: data.post?.date };
    }
    return { ok: false, error: data.error || 'SAVE_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSaveService(
  session: string,
  service: Partial<AdminContentService> & { name: string },
  row?: number,
  expect?: string
): Promise<{ ok: boolean; row?: number; slug?: string; service?: AdminContentService; error?: string }> {
  try {
    const res = await fetch('/api/admin/catalog/service', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
      body: JSON.stringify({ ...service, row, expect }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('itk-content-updated'));
        window.dispatchEvent(new CustomEvent('itk:settings-updated'));
      }
      return { ok: true, row: data.service?.row, slug: data.service?.slug, service: data.service };
    }
    return { ok: false, error: data.error || 'SAVE_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSaveProduct(
  session: string,
  product: {
    active: boolean;
    name: string;
    category: string;
    description: string;
    image: string;
    code: string;
  },
  row?: number,
  expect?: string
): Promise<{ ok: boolean; row?: number; error?: string }> {
  try {
    const res = await fetch('/api/admin/catalog/product', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
      body: JSON.stringify({ ...product, row, expect }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('itk-content-updated'));
        window.dispatchEvent(new CustomEvent('itk:settings-updated'));
      }
      return { ok: true, row: data.product?.row };
    }
    return { ok: false, error: data.error || 'SAVE_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminDeleteProduct(
  session: string,
  row: number,
  expect?: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`/api/admin/catalog/product/${encodeURIComponent(expect || '')}`, {
      method: 'DELETE',
      headers: {
        'Cache-Control': 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('itk-content-updated'));
      }
      return { ok: true };
    }
    return { ok: false, error: data.error || 'DELETE_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSaveSetting(
  session: string,
  name: string,
  value: string
): Promise<{ ok: boolean; value?: string; error?: string }> {
  try {
    const res = await fetch('/api/settings/admin', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
      body: JSON.stringify({ [name]: value }),
    });

    const data = await res.json();
    if (res.ok && data.success) {
      // Invalidate content and settings across current tab and all other tabs
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('itk:settings-updated'));
        window.dispatchEvent(new CustomEvent('itk-content-updated'));
        if ('BroadcastChannel' in window) {
          try {
            const ch = new BroadcastChannel('itk-sync');
            ch.postMessage({ type: 'SETTINGS_UPDATED', timestamp: Date.now() });
            ch.close();
          } catch (e) {}
        }
      }
      return { ok: true, value };
    }
    return { ok: false, error: data.error || 'SAVE_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminDeletePost(
  session: string,
  row: number,
  expect?: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`/api/admin/catalog/post/${encodeURIComponent(expect || '')}`, {
      method: 'DELETE',
      headers: {
        'Cache-Control': 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('itk-content-updated'));
      }
      return { ok: true };
    }
    return { ok: false, error: data.error || 'DELETE_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminDeleteService(
  session: string,
  row?: number,
  expect?: string,
  archive?: boolean
): Promise<{ ok: boolean; error?: string }> {
  try {
    const query = archive ? '?archive=true' : '';
    const res = await fetch(`/api/admin/catalog/service/${encodeURIComponent(expect || '')}${query}`, {
      method: 'DELETE',
      headers: {
        'Cache-Control': 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('itk-content-updated'));
        window.dispatchEvent(new CustomEvent('itk:settings-updated'));
      }
      return { ok: true };
    }
    return { ok: false, error: data.error || 'DELETE_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminToggleServiceFeatured(
  session: string,
  id: string,
  featured?: boolean
): Promise<{ ok: boolean; service?: AdminContentService; error?: string }> {
  try {
    const res = await fetch(`/api/admin/catalog/service/${encodeURIComponent(id)}/featured`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
      body: JSON.stringify({ featured }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('itk-content-updated'));
        window.dispatchEvent(new CustomEvent('itk:settings-updated'));
      }
      return { ok: true, service: data.service };
    }
    return { ok: false, error: data.error || 'TOGGLE_FEATURED_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminToggleServiceStatus(
  session: string,
  id: string,
  status: 'Draft' | 'Published' | 'Archived' | string
): Promise<{ ok: boolean; service?: AdminContentService; error?: string }> {
  try {
    const res = await fetch(`/api/admin/catalog/service/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('itk-content-updated'));
        window.dispatchEvent(new CustomEvent('itk:settings-updated'));
      }
      return { ok: true, service: data.service };
    }
    return { ok: false, error: data.error || 'TOGGLE_STATUS_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminReorderServices(
  session: string,
  items: { id: string; order: number }[]
): Promise<{ ok: boolean; services?: AdminContentService[]; error?: string }> {
  try {
    const res = await fetch('/api/admin/catalog/services/reorder', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        ...(session ? { Authorization: `Bearer ${session}` } : {}),
      },
      body: JSON.stringify({ services: items }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('itk-content-updated'));
        window.dispatchEvent(new CustomEvent('itk:settings-updated'));
      }
      return { ok: true, services: data.services };
    }
    return { ok: false, error: data.error || 'REORDER_FAILED' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}


/* ==========================================================================
 * GOOGLE REVIEWS API CLIENT
 * ========================================================================== */

let cachedPublicReviews: PublicReviewItem[] | null = null;
let lastPublicReviewsFetch = 0;
const REVIEWS_CACHE_TTL_MS = 60 * 1000;

export async function fetchPublicReviews(forceRefresh = false): Promise<PublicReviewItem[]> {
  const now = Date.now();
  if (!forceRefresh && cachedPublicReviews && now - lastPublicReviewsFetch < REVIEWS_CACHE_TTL_MS) {
    return cachedPublicReviews;
  }
  const url = getSheetUrl();
  if (!url) return [];
  try {
    const res = await fetch(`${url}?action=reviews`, { method: 'GET' });
    if (!res.ok) return cachedPublicReviews || [];
    const data = await res.json();
    if (data && Array.isArray(data.reviews)) {
      cachedPublicReviews = data.reviews;
      lastPublicReviewsFetch = now;
      return data.reviews;
    }
    return cachedPublicReviews || [];
  } catch (err) {
    console.error('fetchPublicReviews error:', err);
    return cachedPublicReviews || [];
  }
}

export function invalidatePublicReviewsCache(): void {
  cachedPublicReviews = null;
  lastPublicReviewsFetch = 0;
}

export interface AdminReviewListResponse {
  ok: boolean;
  reviews: GoogleReviewItem[];
  stats: {
    total: number;
    verified: number;
    featured: number;
    published: number;
  };
  error?: string;
}

export async function adminListReviews(session: string): Promise<AdminReviewListResponse> {
  const url = getSheetUrl();
  if (!url) {
    return { ok: false, reviews: [], stats: { total: 0, verified: 0, featured: 0, published: 0 }, error: 'NOT_CONNECTED' };
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'listReviews', session }),
    });
    if (!res.ok) {
      return { ok: false, reviews: [], stats: { total: 0, verified: 0, featured: 0, published: 0 }, error: 'HTTP_' + res.status };
    }
    const data = await res.json();
    return {
      ok: Boolean(data?.ok),
      reviews: Array.isArray(data?.reviews) ? data.reviews : [],
      stats: data?.stats || { total: 0, verified: 0, featured: 0, published: 0 },
      error: data?.error,
    };
  } catch (err: any) {
    return { ok: false, reviews: [], stats: { total: 0, verified: 0, featured: 0, published: 0 }, error: err?.message || 'Network request failed' };
  }
}

export async function adminSaveReview(
  session: string,
  review: Partial<GoogleReviewItem> & { id?: string; row?: number }
): Promise<{ ok: boolean; review?: GoogleReviewItem; error?: string; message?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'NOT_CONNECTED', message: 'Backend is not connected' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'saveReview', session, row: review.row || 0, review }),
    });
    if (!res.ok) return { ok: false, error: 'HTTP_' + res.status, message: 'Server returned HTTP ' + res.status };
    const data = await res.json();
    if (data?.ok) invalidatePublicReviewsCache();
    return data;
  } catch (err: any) {
    return { ok: false, error: 'network_error', message: err?.message || 'Network error' };
  }
}

export async function adminDeleteReview(
  session: string,
  id: string,
  row?: number
): Promise<{ ok: boolean; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'NOT_CONNECTED' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'deleteReview', session, id, row: row || 0 }),
    });
    if (!res.ok) return { ok: false, error: 'HTTP_' + res.status };
    const data = await res.json();
    if (data?.ok) invalidatePublicReviewsCache();
    return data;
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Network error' };
  }
}

export async function adminReorderReviews(
  session: string,
  items: { id: string; displayOrder: number; isFeatured?: boolean }[]
): Promise<{ ok: boolean; count?: number; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'NOT_CONNECTED' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'reorderReviews', session, items }),
    });
    if (!res.ok) return { ok: false, error: 'HTTP_' + res.status };
    const data = await res.json();
    if (data?.ok) invalidatePublicReviewsCache();
    return data;
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Network error' };
  }
}

export async function adminGetReviewSettings(session: string): Promise<GoogleSyncSettings> {
  const url = getSheetUrl();
  const fallbackSettings: GoogleSyncSettings = {
    listingUrl: 'https://www.google.com/maps/place/IT+Kingdom+-+Laptop+Service/@12.9258936,77.4832306,17z/data=!4m8!3m7!1s0x3bae3f453e7b63eb:0x7b462bdf8a2fb375!8m2!3d12.9258884!4d77.4858055!9m1!1b1!16s%2Fg%2F11jx5qnwfq',
    placeId: 'ChIJ62N7PkU_rjsRdfMvir0rRns',
    syncStatus: 'not_configured',
    lastSyncAt: null,
    syncMethod: 'manual_only',
    syncNotice: 'Automatic synchronization: Not configured — Google account access required.',
  };
  if (!url) return fallbackSettings;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'getReviewSettings', session }),
    });
    if (!res.ok) return fallbackSettings;
    const data = await res.json();
    return data?.settings || fallbackSettings;
  } catch (err) {
    console.error('adminGetReviewSettings error:', err);
    return fallbackSettings;
  }
}

export async function adminSaveReviewSettings(
  session: string,
  settings: Partial<GoogleSyncSettings>
): Promise<{ ok: boolean; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'NOT_CONNECTED' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', action: 'saveReviewSettings', session, settings }),
    });
    if (!res.ok) return { ok: false, error: 'HTTP_' + res.status };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Network error' };
  }
}
