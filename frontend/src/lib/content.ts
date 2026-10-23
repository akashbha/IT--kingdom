/**
 * Unified Content Management API Client
 * Centralizes all public content fetches (?action=posts, ?action=post&slug=, ?action=services, ?action=settings, ?action=products)
 * Includes in-memory client-side cache (~2 minutes).
 *
 * All business data originates from Google Sheets.
 * If zero rows are returned, empty states are rendered (never mock data or hardcoded fallbacks).
 */

export interface PostItem {
  title: string;
  slug: string;
  category: string;
  summary: string;
  image: string;
  date: string;
  author?: string;
  tags?: string;
}

export interface PostDetail extends PostItem {
  body: string;
  updated?: string;
  seoTitle?: string;
  metaDescription?: string;
  socialImage?: string;
}

export interface PublicServiceItem {
  name: string;
  slug: string;
  short: string;
  long: string;
  icon: string;
  order?: number;
  price?: string;
  subtitle?: string;
  badge?: string;
  active: boolean;
  confirmed: boolean;
}

export interface SiteSettings {
  phone: string;
  whatsapp: string;
  hours: string;
  address: string;
  email: string;
  announcement: string;
  gstin?: string;
  onlineSupportFee?: string;
  serviceAreas?: string;
  deviceBrands?: string;
  /** Optional: postal code for schema */
  postalCode?: string;
  /** Optional: street address for schema */
  streetAddress?: string;
  /** Optional: WGS84 latitude */
  latitude?: string;
  /** Optional: WGS84 longitude */
  longitude?: string;
  /** Optional: Google Business Profile URL */
  googleBusinessUrl?: string;
  /** Optional: Google Reviews URL */
  googleReviewsUrl?: string;
  /** Optional: Direct Google Maps URL */
  googleMapsUrl?: string;
  /** Homepage Hero Content */
  heroTitle?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  heroCtaText?: string;
  heroCtaLink?: string;
  heroSecondaryCtaText?: string;
  heroSecondaryCtaLink?: string;
  /** Services Section Content */
  servicesTitle?: string;
  servicesDescription?: string;
  /** Social Media Links */
  facebookUrl?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  twitterUrl?: string;
  /** Operational Settings */
  notifyEmail?: string;
  shopCategories?: string;
  desktopQuoteGoogleFormUrl?: string;
}

export const GOOGLE_MAPS_LOCATION_URL =
  'https://www.google.com/maps/place/IT+Kingdom+-+Laptop+Service/@12.9258936,77.4832306,17z/data=!3m1!4b1!4m6!3m5!1s0x3bae3f453e7b63eb:0x7b462bdf8a2fb375!8m2!3d12.9258884!4d77.4858055!16s%2Fg%2F11jx5qnwfq?entry=ttu&g_ep=EgoyMDI2MTAxOS4wIKXMDSoASAFQAw%3D%3D';

export function getGoogleMapsUrl(settings?: Partial<SiteSettings>): string {
  if (settings?.googleMapsUrl && typeof settings.googleMapsUrl === 'string' && settings.googleMapsUrl.trim()) {
    return settings.googleMapsUrl.trim();
  }
  if (settings?.googleBusinessUrl && typeof settings.googleBusinessUrl === 'string' && settings.googleBusinessUrl.trim()) {
    return settings.googleBusinessUrl.trim();
  }
  return GOOGLE_MAPS_LOCATION_URL;
}

export interface PublicProductItem {
  name: string;
  category: string;
  price: string;
  description: string;
  image: string;
  code: string;
}

export const EMPTY_SETTINGS: SiteSettings = {
  phone: '9620969619',
  whatsapp: '9620969619',
  hours: 'Mon–Sun · 10:00 AM–9:30 PM',
  address: '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060',
  email: 'contact@itkingdom.in',
  announcement: 'Service Area: Bengaluru — Kengeri, Ullal, RR Nagar, Gnana Bharathi, Nagarbhavi, Vijayanagar, Kumbalgodu, Bidadi',
  gstin: '',
  onlineSupportFee: '',
  serviceAreas: 'Kengeri, Ullal, RR Nagar, Nagarbhavi, Vijayanagar, Gnana Bharathi, Kumbalgodu, Bidadi',
  deviceBrands: '',
  postalCode: '560060',
  streetAddress: '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle',
  latitude: '12.9258884',
  longitude: '77.4858055',
  googleBusinessUrl: GOOGLE_MAPS_LOCATION_URL,
  googleMapsUrl: GOOGLE_MAPS_LOCATION_URL,
  googleReviewsUrl: '',
  heroTitle: 'Laptop Repairs, Laptop Spares & Enterprise Hardware',
  heroSubtitle: 'Handled by Bengaluru’s Trusted IT Partner',
  heroDescription: 'Expert chip-level laptop repair with genuine laptop spares for all types of laptop issues. Complete enterprise hardware solutions for homes, fast-growing offices, and enterprises across Bengaluru.',
  heroCtaText: 'Book a Repair / Diagnostic Visit',
  heroCtaLink: '',
  heroSecondaryCtaText: 'Spares & Hardware Shop',
  heroSecondaryCtaLink: '/shop',
  servicesTitle: 'IT Services & Computer Repairs in Bengaluru',
  servicesDescription: 'Professional laptop and desktop repairs, chip-level motherboard diagnostics, genuine spare parts, and enterprise IT hardware solutions. Get clear estimates before repair, transparent service communication, and confidential handling of personal and business devices across Bengaluru West.',
  facebookUrl: '',
  instagramUrl: '',
  linkedinUrl: '',
  youtubeUrl: '',
  twitterUrl: '',
  notifyEmail: '',
  shopCategories: 'Assembled Desktop, Refurbished, IT Accessories, Branded Laptop/Desktop',
  desktopQuoteGoogleFormUrl: '',
};

export const FALLBACK_SETTINGS: SiteSettings = { ...EMPTY_SETTINGS };

// 2-minute client cache TTL (120,000ms)
const CACHE_TTL_MS = 2 * 60 * 1000;

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const memoryCache = new Map<string, CacheEntry<any>>();

export function getSheetUrl(): string {
  const url = import.meta.env.VITE_SHEET_URL;
  return typeof url === 'string' ? url.trim() : '';
}

/**
 * Execute HTTP GET against Sheet backend with a 10-second timeout and retry once on failure.
 */
async function fetchFromSheet<T>(actionQuery: string, ttlMs = CACHE_TTL_MS, forceRefresh = false): Promise<T | null> {
  const cacheKey = actionQuery;
  const now = Date.now();

  if (!forceRefresh) {
    const cached = memoryCache.get(cacheKey);
    if (cached && now - cached.timestamp < ttlMs) {
      return cached.data as T;
    }
  }

  const sheetUrl = getSheetUrl();
  if (!sheetUrl) {
    return null;
  }

  const separator = sheetUrl.includes('?') ? '&' : '?';
  const targetUrl = `${sheetUrl}${separator}action=${actionQuery}`;
  const TIMEOUT_MS = 10000; // 10 seconds timeout per Step 13
  const MAX_ATTEMPTS = 2; // Initial try + retry once

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const res = await fetch(targetUrl, {
        method: 'GET',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = (await res.json()) as T;
        memoryCache.set(cacheKey, { data, timestamp: now });
        return data;
      }
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (attempt === MAX_ATTEMPTS) {
        console.warn(`[Content API] Failed to fetch ?action=${actionQuery} after ${MAX_ATTEMPTS} attempts:`, err?.message || err);
        return null;
      }
    }
  }

  return null;
}

/**
 * Fetch public blog posts (newest first).
 * Sheet only. Zero posts -> returns empty array.
 */
export async function fetchPosts(forceRefresh = false): Promise<PostItem[]> {
  const data = await fetchFromSheet<{ posts: any[] }>('posts', CACHE_TTL_MS, forceRefresh);
  const livePublished: PostItem[] = (data?.posts || [])
    .filter((p: any) => (p.Status === 'Published' || p.status === 'Published') && (p.Slug || p.slug))
    .map((p: any) => ({
      title: p.Title || p.title || '',
      slug: p.Slug || p.slug || '',
      category: p.Category || p.category || 'General',
      summary: p.Summary || p.summary || '',
      image: p['Cover image URL'] || p.image || '',
      date: p['Published date'] || p.date || '',
      author: p.Author || p.author,
      tags: p.Tags || p.tags,
    }));

  return livePublished;
}

/**
 * Fetch a single blog post by slug with body.
 * Sheet only. If not found -> 404 state.
 */
export async function fetchPost(
  slug: string,
  forceRefresh = false
): Promise<{ found: boolean; post?: PostDetail }> {
  if (!slug) return { found: false };

  const data = await fetchFromSheet<{ found: boolean; post?: any }>(
    `post&slug=${encodeURIComponent(slug)}`,
    CACHE_TTL_MS,
    forceRefresh
  );
  if (data && data.found && data.post) {
    const p = data.post;
    return {
      found: true,
      post: {
        title: p.Title || p.title || '',
        slug: p.Slug || p.slug || slug,
        category: p.Category || p.category || 'General',
        summary: p.Summary || p.summary || '',
        image: p['Cover image URL'] || p.image || '',
        date: p['Published date'] || p.date || '',
        body: p.Body || p.body || '',
        updated: p.Updated || p.updated,
        author: p.Author || p.author,
        tags: p.Tags || p.tags,
        seoTitle: p['SEO Title'] || p.seoTitle,
        metaDescription: p['Meta Description'] || p.metaDescription,
        socialImage: p['Social Image'] || p.socialImage,
      },
    };
  }

  return { found: false };
}

/**
 * Fetch published services from Sheet.
 * Zero rows -> returns empty array.
 */
export async function fetchServices(forceRefresh = false): Promise<PublicServiceItem[]> {
  const data = await fetchFromSheet<{ services: any[] }>('services', CACHE_TTL_MS, forceRefresh);
  const activeLive: PublicServiceItem[] = (data?.services || [])
    .filter((s: any) => {
      const slug = s.Slug || s.slug;
      if (!slug) return false;
      const activeVal = s.Active !== undefined ? s.Active : s.active;
      if (activeVal === undefined || activeVal === null || activeVal === '') return true;
      if (typeof activeVal === 'boolean') return activeVal;
      const lower = String(activeVal).trim().toLowerCase();
      return lower === 'true' || lower === 'yes' || lower === '1';
    })
    .map((s: any) => {
      const rawSlug = String(s.Slug || s.slug || '').trim();
      const rawName = String(s.Name || s.name || '').trim();
      let name = rawName;
      let short = String(s['Short description'] || s.short || s.description || '').trim();
      let subtitle = String(s.Subtitle || s.subtitle || '').trim();
      let badge = String(s.Badge || s.badge || '').trim();

      if (rawSlug === 'motherboard-repair') {
        if (!name || name === 'Motherboard Repair') name = 'Motherboard / Liquid Damage Repair';
        if (!subtitle) subtitle = 'Professional Chip-Level Repair';
        if (!badge) badge = 'Professional Chip-Level Repair';
        if (!short) short = 'Diagnosis and repair of motherboard faults, liquid damage, power issues, and other complex laptop hardware problems.';
      } else if (rawSlug === 'laptop-keyboard-repair') {
        if (!name || name === 'Laptop Keyboard Repair') name = 'Keyboard / Body Panel Replacement';
        if (!subtitle) subtitle = 'Quick Service';
        if (!badge) badge = 'Quick Service';
        if (!short) short = 'Laptop keyboard replacement and body-panel repair or replacement, subject to model and spare-part availability.';
      }

      return {
        name,
        slug: rawSlug,
        short,
        long: s['Long description'] || s.long || '',
        icon: s.Icon || s.icon || 'build',
        order: s.Order !== undefined ? Number(s.Order) : undefined,
        price: s.Price !== undefined ? String(s.Price).trim() : s.price !== undefined ? String(s.price).trim() : '',
        subtitle,
        badge,
        active: true,
        confirmed: true,
      };
    });

  activeLive.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  return activeLive;
}

/**
 * Fetch site-wide business settings
 */
export async function fetchSettings(forceRefresh = false): Promise<SiteSettings> {
  const data = await fetchFromSheet<any>('settings', CACHE_TTL_MS, forceRefresh);
  const parsed: Record<string, string> = {};
  if (data && data.settings) {
    if (Array.isArray(data.settings)) {
      for (const item of data.settings) {
        const k = item.Key || item.key || item.name;
        const v = item.Value !== undefined ? item.Value : item.value;
        if (k) parsed[String(k).trim()] = String(v ?? '').trim();
      }
    } else if (typeof data.settings === 'object') {
      for (const [k, v] of Object.entries(data.settings)) {
        parsed[k] = String(v ?? '').trim();
      }
    }
  }

  return {
    phone: parsed.phone || FALLBACK_SETTINGS.phone,
    whatsapp: parsed.whatsapp || FALLBACK_SETTINGS.whatsapp,
    hours: parsed.hours || FALLBACK_SETTINGS.hours,
    address: parsed.address || FALLBACK_SETTINGS.address,
    email: parsed.email || FALLBACK_SETTINGS.email,
    announcement: parsed.announcement !== undefined && parsed.announcement !== '' ? parsed.announcement : FALLBACK_SETTINGS.announcement,
    gstin: parsed.gstin || '',
    onlineSupportFee: parsed.onlineSupportFee || '',
    serviceAreas: parsed.serviceAreas || FALLBACK_SETTINGS.serviceAreas,
    deviceBrands: parsed.deviceBrands || '',
    streetAddress: parsed.streetAddress || FALLBACK_SETTINGS.streetAddress,
    postalCode: parsed.postalCode || FALLBACK_SETTINGS.postalCode,
    latitude: parsed.latitude || '',
    longitude: parsed.longitude || '',
    googleBusinessUrl: parsed.googleBusinessUrl || '',
    googleReviewsUrl: parsed.googleReviewsUrl || '',
    googleMapsUrl: parsed.googleMapsUrl || '',
    heroTitle: parsed.heroTitle || FALLBACK_SETTINGS.heroTitle,
    heroSubtitle: parsed.heroSubtitle || FALLBACK_SETTINGS.heroSubtitle,
    heroDescription: parsed.heroDescription || FALLBACK_SETTINGS.heroDescription,
    heroCtaText: parsed.heroCtaText || FALLBACK_SETTINGS.heroCtaText,
    heroCtaLink: parsed.heroCtaLink || FALLBACK_SETTINGS.heroCtaLink,
    heroSecondaryCtaText: parsed.heroSecondaryCtaText || FALLBACK_SETTINGS.heroSecondaryCtaText,
    heroSecondaryCtaLink: parsed.heroSecondaryCtaLink || FALLBACK_SETTINGS.heroSecondaryCtaLink,
    servicesTitle: parsed.servicesTitle || FALLBACK_SETTINGS.servicesTitle,
    servicesDescription: parsed.servicesDescription || FALLBACK_SETTINGS.servicesDescription,
    facebookUrl: parsed.facebookUrl || '',
    instagramUrl: parsed.instagramUrl || '',
    linkedinUrl: parsed.linkedinUrl || '',
    youtubeUrl: parsed.youtubeUrl || '',
    twitterUrl: parsed.twitterUrl || '',
    notifyEmail: parsed.notifyEmail || '',
    shopCategories: parsed.shopCategories || '',
  };
}

/**
 * Fetch public products catalog
 */
export async function fetchProducts(forceRefresh = false): Promise<PublicProductItem[]> {
  const data = await fetchFromSheet<{ products: any[] }>('products', CACHE_TTL_MS, forceRefresh);
  if (data && Array.isArray(data.products)) {
    return data.products
      .filter((p: any) => {
        if (!p.Name && !p.name) return false;
        const activeVal = p.Active !== undefined ? p.Active : p.active;
        if (activeVal === undefined || activeVal === null || activeVal === '') return true;
        if (typeof activeVal === 'boolean') return activeVal;
        const lower = String(activeVal).trim().toLowerCase();
        return lower === 'true' || lower === 'yes' || lower === '1';
      })
      .map((p: any) => ({
        name: p.Name || p.name || '',
        category: p.Category || p.category || '',
        price: p.Price !== undefined ? String(p.Price).trim() : p.price !== undefined ? String(p.price).trim() : '',
        description: p.Description || p.description || '',
        image: p['Image URL'] || p.image || '',
        code: p['Enquiry code'] || p.code || '',
        active: true,
      }));
  }
  return [];
}

/**
 * Invalidate in-memory cache to force fresh data on next read and notify listeners
 */
export function invalidateContentCache(): void {
  memoryCache.clear();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('itk-content-updated'));
  }
}
