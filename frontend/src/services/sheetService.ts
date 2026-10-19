/**
 * Google Apps Script Sheet Integration Service
 * Connects frontend directly to Google Apps Script backend using text/plain POST to avoid CORS preflight.
 */

import { api } from './api';
import {
  trackServiceEnquirySubmit,
  trackQuoteRequestSubmit,
  trackCorporateLeadSubmit,
} from '../lib/analytics';

declare global {
  interface Window {
    dataLayer?: any[];
  }
}

export const NOT_CONNECTED_MSG = 'Submissions are not connected yet';
export const SUPPORT_WHATSAPP_PHONE = '919620969619';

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
  // Always true: supported by Google Sheets (when configured) or Express REST backend fallback
  return true;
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
 * Builds prefilled WhatsApp fallback URL for 919620969619.
 */
export function getWhatsAppFallbackUrl(text: string): string {
  return `https://wa.me/${SUPPORT_WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
}

/**
 * Fire dataLayer events: lead_submit, booking_submit.
 */
export function fireDataLayer(event: 'lead_submit' | 'booking_submit', data: Record<string, any> = {}) {
  try {
    if (typeof window !== 'undefined') {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event,
        timestamp: new Date().toISOString(),
        ...data,
      });
    }
  } catch (e) {
    console.warn('Failed to push to dataLayer', e);
  }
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
 * Returns available time slots for a given date.
 * Same-day slots in Asia/Kolkata require at least 1 hour (60 mins) of notice.
 */
export function getAvailableSlots(dateString: string): SlotOption[] {
  const now = new Date();
  const kolkataDateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

  const isToday = dateString === kolkataDateStr;

  if (!isToday) {
    return TIME_WINDOWS.map((w) => ({
      slot: w.slot,
      startMinutes: w.startMinutes,
      available: true,
    }));
  }

  // Calculate current minutes from midnight in Asia/Kolkata
  const kolkataTimeStr = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).format(now);

  const [hStr, mStr] = kolkataTimeStr.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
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
  area: string;
  address: string;
  devices: string;
  problem: string;
  website: '';
  email?: string;
}

export interface LeadPayload {
  kind: 'lead';
  source: 'lead-box' | 'business' | 'product';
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
  error?: string;
}

/**
 * Sends POST request to Google Apps Script.
 * Uses text/plain;charset=utf-8 to bypass CORS preflight.
 */
async function postToSheet(payload: Record<string, any>): Promise<SheetPostResult> {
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
    return data;
  } catch (err: any) {
    console.error('Sheet POST connection error:', err);
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function submitBooking(payload: BookingPayload): Promise<SheetPostResult> {
  const cleanPhone = sanitizeIndianPhone(payload.phone);
  try {
    // 1. Authoritative Backend REST API Persistence
    const createdBooking = await api.createBooking({
      customerName: payload.name.trim(),
      customerPhone: cleanPhone,
      customerEmail: payload.email?.trim() || '',
      deviceCategory: payload.service || 'Laptop',
      deviceModel: payload.devices || payload.service || 'General Unit',
      issueType: payload.service || 'Hardware Repair',
      issueDescription: payload.problem || 'Service booking via web portal',
      serviceMode: payload.type === 'doorstep' ? 'pickup' : 'walkin',
      hubLocation: payload.area || (payload.type === 'doorstep' ? 'Doorstep Dispatch' : 'Chandra Layout Super Hub (HQ)'),
      address: payload.address || '',
      pincode: payload.area || '560040',
      timeSlot: `${payload.date} (${payload.slot})`,
      status: 'Pending Dispatch',
      statusStep: 1,
      assignedTechnician: payload.type === 'doorstep' ? 'Mobile Dispatch Unit #4' : 'Cleanroom Bench Alpha',
      technicianPhone: '095352 44594',
      estimatedCost: 'To be estimated post-diagnosis',
      diagnosticNotes: `Booked via web portal for ${payload.type === 'doorstep' ? 'Doorstep Pickup' : 'Lab Bench Drop'}. Slot: ${payload.slot}`,
    });

    const finalRef = createdBooking.id;

    // 2. Secondary non-blocking mirror to Google Sheet if configured
    const sheetUrl = getSheetUrl();
    if (sheetUrl) {
      postToSheet({ ...payload, phone: cleanPhone, ref: finalRef }).catch((e) => {
        console.debug('Sheet secondary mirror sync note:', e);
      });
    }

    trackServiceEnquirySubmit({
      service: payload.service,
      type: payload.type,
      date: payload.date,
      slot: payload.slot,
      ref: finalRef,
    });

    fireDataLayer('booking_submit', {
      ref: finalRef,
      type: payload.type,
      service: payload.service,
      date: payload.date,
      slot: payload.slot,
    });

    return { ok: true, ref: finalRef };
  } catch (apiErr: any) {
    console.error('Authoritative backend booking persistence failed:', apiErr);
    return { ok: false, error: apiErr?.message || 'Server error creating booking' };
  }
}

export async function submitLead(payload: LeadPayload): Promise<SheetPostResult> {
  const cleanPhone = sanitizeIndianPhone(payload.phone);
  try {
    const finalInquiryType = payload.company ? `B2B RFP: ${payload.company}` : `${payload.source.toUpperCase()} Inquiry`;
    const messageDetail = `${payload.message}${payload.email ? ` [Email: ${payload.email}]` : ''}${payload.page ? ` [Page: ${payload.page}]` : ''}`;

    const res = await api.submitContact({
      name: payload.name.trim(),
      phone: cleanPhone,
      inquiryType: finalInquiryType,
      message: messageDetail,
    });

    const finalRef = res?.inquiry?.id || `ITK-INQ-${Math.floor(10000 + Math.random() * 90000)}`;

    const sheetUrl = getSheetUrl();
    if (sheetUrl) {
      postToSheet({ ...payload, phone: cleanPhone, ref: finalRef }).catch((e) => {
        console.debug('Sheet secondary mirror lead sync note:', e);
      });
    }

    if (payload.source === 'business') {
      trackCorporateLeadSubmit({ ref: finalRef });
    } else if (payload.source === 'product') {
      trackQuoteRequestSubmit({
        itemCount: 1,
        totalAmount: 0,
        source: 'product_modal',
        ref: finalRef,
      });
    }

    fireDataLayer('lead_submit', {
      ref: finalRef,
      source: payload.source,
      page: payload.page,
      company: payload.company,
    });

    return { ok: true, ref: finalRef };
  } catch (apiErr: any) {
    console.error('Authoritative backend lead submission failed:', apiErr);
    return { ok: false, error: apiErr?.message || 'Failed to submit inquiry' };
  }
}

// ----------------------------------------------------
// GET API: Track Token & Products
// ----------------------------------------------------

export interface TrackResult {
  found: boolean;
  status?: number; // 0 to 3: 0 Received, 1 Diagnosed, 2 Repair, 3 Handover
  service?: string;
  updated?: string;
  note?: string;
  locked?: boolean;
}

export const STATUS_MAP: Record<number, string> = {
  0: 'Received',
  1: 'Diagnosed',
  2: 'Repair',
  3: 'Handover',
};

export async function trackRepair(ref: string, phone: string): Promise<TrackResult> {
  const cleanPhone = sanitizeIndianPhone(phone);
  const trimmedRef = ref.trim();

  // 1. Authoritative Backend REST API Lookup
  try {
    const res = await api.getBookingById(trimmedRef, cleanPhone);
    if (res && (res.booking || res.found || res.id)) {
      const b = res.booking || res;
      // Map statusStep (1..5) to TrackResult status (0..3)
      let mappedStatus = 0;
      if (b.statusStep === 2) {
        mappedStatus = 1;
      } else if (b.statusStep === 3 || b.statusStep === 4) {
        mappedStatus = 2;
      } else if (b.statusStep >= 5) {
        mappedStatus = 3;
      }

      return {
        found: true,
        status: mappedStatus,
        service: `${b.deviceCategory || 'Device'} - ${b.deviceModel || 'General Unit'} (${b.issueType || 'Diagnostics'})`,
        updated: b.updatedAt || b.createdAt ? new Date(b.updatedAt || b.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'Recently updated',
        note: b.diagnosticNotes || b.status || 'Under inspection in technical laboratory',
        locked: false,
      };
    }
  } catch (err: any) {
    console.debug('Backend track repair error, checking fallback:', err?.message);
  }

  // 2. Secondary fallback to Google Sheets if configured
  const url = getSheetUrl();
  if (url) {
    const target = `${url}?action=track&ref=${encodeURIComponent(trimmedRef)}&phone=${encodeURIComponent(cleanPhone)}`;
    try {
      const res = await fetch(target, { method: 'GET' });
      if (res.ok) {
        const data = (await res.json()) as TrackResult;
        return data;
      }
    } catch (err) {
      console.error('Sheet GET track error:', err);
    }
  }

  return { found: false };
}

export interface SheetProduct {
  name: string;
  category: string;
  price: number;
  description: string;
  image?: string;
  code?: string;
}

export interface ProductsResponse {
  products: SheetProduct[];
}

export async function fetchProducts(): Promise<SheetProduct[]> {
  try {
    const products = await api.getProducts();
    if (Array.isArray(products) && products.length > 0) {
      return products.map((p) => ({
        name: p.name,
        category: p.category,
        price: p.price,
        description: p.specs?.join(', ') || p.condition || '',
        image: p.image,
        code: p.id,
      }));
    }
  } catch (e) {
    console.warn('API getProducts failed, falling back to sheet:', e);
  }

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
    return Array.isArray(data?.products) ? data.products : [];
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
}

export interface AdminStatuses {
  lead?: string[];
  booking?: string[];
  job?: string[];
}

export interface AdminListResponse {
  ok: boolean;
  leads?: AdminLead[];
  bookings?: AdminBooking[];
  jobs?: AdminJob[];
  statuses?: AdminStatuses;
  error?: string;
}

export async function adminLogin(key: string): Promise<{ ok: boolean; error?: string }> {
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
        action: 'login',
        key,
      }),
    });

    if (!res.ok) {
      return { ok: false, error: 'unauthorized' };
    }

    const data = await res.json();
    return data;
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminList(key: string): Promise<AdminListResponse> {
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
        key,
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

export async function adminSetStatus(
  key: string,
  tab: 'Leads' | 'Bookings' | 'Jobs',
  row: number,
  phone: string,
  status: string,
  notify: boolean
): Promise<{ ok: boolean; emailed?: boolean; error?: string }> {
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
        action: 'setStatus',
        key,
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

    const data = await res.json();
    return data;
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminCreateJob(
  key: string,
  row: number,
  phone: string
): Promise<{ ok: boolean; ref?: string; error?: string }> {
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
        action: 'createJob',
        key,
        row,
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

export async function adminSaveJob(
  key: string,
  row: number,
  phone: string,
  status: string,
  note: string
): Promise<{ ok: boolean; error?: string }> {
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
        action: 'saveJob',
        key,
        row,
        phone,
        status,
        note,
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
}

export interface AdminContentService {
  row: number;
  active: boolean;
  order: number;
  name: string;
  slug: string;
  icon: string;
  short: string;
  long: string;
}

export interface AdminContentProduct {
  row: number;
  active: boolean;
  name: string;
  category: string;
  price: string;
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

export async function adminContentList(key: string): Promise<AdminContentListResponse> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', key, action: 'contentList' }),
    });

    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminGetPost(
  key: string,
  row: number
): Promise<{ ok: boolean; post?: AdminContentPost; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ kind: 'admin', key, action: 'getPost', row }),
    });

    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSavePost(
  key: string,
  post: {
    title: string;
    slug?: string;
    category: string;
    summary: string;
    image: string;
    body: string;
    status: string;
    date?: string;
  },
  row?: number,
  expect?: string
): Promise<{ ok: boolean; row?: number; slug?: string; date?: string; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };

  try {
    const payload: any = {
      kind: 'admin',
      key,
      action: 'savePost',
      post,
    };
    if (typeof row === 'number') payload.row = row;
    if (expect !== undefined) payload.expect = expect;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSaveService(
  key: string,
  service: {
    active: boolean;
    order: number;
    name: string;
    slug?: string;
    icon: string;
    short: string;
    long: string;
  },
  row?: number,
  expect?: string
): Promise<{ ok: boolean; row?: number; slug?: string; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };

  try {
    const payload: any = {
      kind: 'admin',
      key,
      action: 'saveService',
      service,
    };
    if (typeof row === 'number') payload.row = row;
    if (expect !== undefined) payload.expect = expect;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSaveProduct(
  key: string,
  product: {
    active: boolean;
    name: string;
    category: string;
    price: string;
    description: string;
    image: string;
    code: string;
  },
  row?: number,
  expect?: string
): Promise<{ ok: boolean; row?: number; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };

  try {
    const payload: any = {
      kind: 'admin',
      key,
      action: 'saveProduct',
      product,
    };
    if (typeof row === 'number') payload.row = row;
    if (expect !== undefined) payload.expect = expect;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}

export async function adminSaveSetting(
  key: string,
  name: string,
  value: string
): Promise<{ ok: boolean; value?: string; error?: string }> {
  const url = getSheetUrl();
  if (!url) return { ok: false, error: 'admin_off' };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        kind: 'admin',
        key,
        action: 'saveSetting',
        name,
        value,
      }),
    });

    if (!res.ok) return { ok: false, error: 'bad_request' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: err?.message || 'NETWORK_ERROR' };
  }
}
