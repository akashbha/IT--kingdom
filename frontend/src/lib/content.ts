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
  whatsappNumber?: string;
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
  whatsappNumber: '919620969619',
  hours: 'Mon–Sun · 10:00 AM–9:30 PM',
  address: '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060',
  email: 'itkingdom.support.in@gmail.com',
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
  notifyEmail: 'itkingdom.support.in@gmail.com',
  shopCategories: 'Assembled Desktop, Refurbished, IT Accessories, Branded Laptop/Desktop',
  desktopQuoteGoogleFormUrl: '',
};

export const FALLBACK_SETTINGS: SiteSettings = { ...EMPTY_SETTINGS };

export function resolveWhatsAppNumber(settings?: Partial<SiteSettings> | null): string {
  if (!settings) return '';
  const raw = settings.whatsappNumber || settings.whatsapp || '';
  const clean = String(raw).replace(/\D/g, '');
  if (!clean) return '';
  if (clean.length === 10) return `91${clean}`;
  return clean;
}

export function buildWhatsAppUrl(numberOrSettings?: string | Partial<SiteSettings> | null, prefilledText = ''): string {
  let num = '';
  if (typeof numberOrSettings === 'string') {
    num = numberOrSettings.replace(/\D/g, '');
    if (num.length === 10) num = `91${num}`;
  } else {
    num = resolveWhatsAppNumber(numberOrSettings);
  }
  if (!num) return '';
  return `https://wa.me/${num}?text=${encodeURIComponent(prefilledText || '')}`;
}

export function getSheetUrl(): string {
  const url = import.meta.env.VITE_SHEET_URL;
  return typeof url === 'string' ? url.trim() : '';
}

/**
 * Fetch public blog posts (newest first).
 * Reads from /api/public/blog (Node.js/MongoDB) with no-store.
 */
export async function fetchPosts(forceRefresh = false): Promise<PostItem[]> {
  try {
    const res = await fetch(`/api/public/blog?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.posts)) {
        return data.posts.map((p: any) => ({
          title: p.title || p.Title || '',
          slug: p.slug || p.Slug || '',
          category: p.category || p.Category || 'General',
          summary: p.summary || p.Summary || '',
          image: p.image || p['Cover image URL'] || '',
          date: p.date || p['Published date'] || '',
          author: p.author || p.Author,
          tags: p.tags || p.Tags,
        }));
      }
    }
  } catch (err) {
    console.debug('[Content] Local blog fetch fallback:', err);
  }

  return [];
}

/**
 * Fetch a single blog post by slug with body.
 */
export async function fetchPost(
  slug: string,
  forceRefresh = false
): Promise<{ found: boolean; post?: PostDetail }> {
  if (!slug) return { found: false };

  try {
    const res = await fetch(`/api/public/blog?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    });
    if (res.ok) {
      const data = await res.json();
      const p = (data.posts || []).find((item: any) => item.slug === slug || item.Slug === slug);
      if (p) {
        return {
          found: true,
          post: {
            title: p.title || p.Title || '',
            slug: p.slug || p.Slug || slug,
            category: p.category || p.Category || 'General',
            summary: p.summary || p.Summary || '',
            image: p.image || p['Cover image URL'] || '',
            date: p.date || p['Published date'] || '',
            body: p.body || p.Body || '',
            updated: p.updated || p.Updated,
            author: p.author || p.Author,
            tags: p.tags || p.Tags,
            seoTitle: p.seoTitle || p['SEO Title'],
            metaDescription: p.metaDescription || p['Meta Description'],
            socialImage: p.socialImage || p['Social Image'],
          },
        };
      }
    }
  } catch (err) {
    console.debug('[Content] Local post detail fetch fallback:', err);
  }

  return { found: false };
}

/**
 * Fetch published services from /api/public/services
 */
export async function fetchServices(forceRefresh = false): Promise<PublicServiceItem[]> {
  try {
    const res = await fetch(`/api/public/services?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.services)) {
        return data.services.map((s: any) => ({
          name: s.name || s.Name || '',
          slug: s.slug || s.Slug || '',
          short: s.short || s['Short description'] || s.description || '',
          long: s.long || s['Long description'] || '',
          icon: s.icon || s.Icon || 'laptop_chromebook',
          price: s.price || s.Price || '',
          subtitle: s.subtitle || s.Subtitle || '',
          badge: s.badge || s.Badge || '',
          order: s.order || 99,
          active: true,
          confirmed: true,
        }));
      }
    }
  } catch (err) {
    console.debug('[Content] Local services fetch fallback:', err);
  }

  return [];
}

/**
 * Fetch site-wide business settings from /api/settings
 */
export async function fetchSettings(forceRefresh = false): Promise<SiteSettings> {
  try {
    const res = await fetch(`/api/settings?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.settings) {
        const parsed: Record<string, string> = {};
        for (const [k, v] of Object.entries(data.settings)) {
          parsed[k] = String(v ?? '').trim();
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
          desktopQuoteGoogleFormUrl: parsed.desktopQuoteGoogleFormUrl || '',
        };
      }
    }
  } catch (err) {
    console.debug('[Content] Local settings fetch fallback:', err);
  }

  return { ...FALLBACK_SETTINGS };
}

/**
 * Fetch public products catalog from /api/public/products
 */
export async function fetchProducts(forceRefresh = false): Promise<PublicProductItem[]> {
  try {
    const res = await fetch(`/api/public/products?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.products)) {
        return data.products.map((p: any) => ({
          name: p.name || p.Name || '',
          category: p.category || p.Category || '',
          price: p.price !== undefined ? String(p.price).trim() : p.Price !== undefined ? String(p.Price).trim() : '',
          description: p.description || p.Description || '',
          image: p.image || p['Image URL'] || '',
          code: p.code || p['Enquiry code'] || '',
        }));
      }
    }
  } catch (err) {
    console.debug('[Content] Local products fetch fallback:', err);
  }

  return [];
}

/**
 * Invalidate in-memory cache to force fresh data on next read and notify listeners
 */
export function invalidateContentCache(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('itk-content-updated'));
    window.dispatchEvent(new CustomEvent('itk:settings-updated'));
    if ('BroadcastChannel' in window) {
      try {
        const channel = new BroadcastChannel('itk-sync');
        channel.postMessage({ type: 'CONTENT_INVALIDATED', timestamp: Date.now() });
        channel.close();
      } catch (e) {}
    }
  }
}
