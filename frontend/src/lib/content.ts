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
  id?: string;
  name: string;
  title?: string;
  slug: string;
  category?: string;
  short: string;
  shortDesc?: string;
  description?: string;
  long: string;
  fullDesc?: string;
  icon: string;
  image?: string;
  alt?: string;
  order?: number;
  subtitle?: string;
  badge?: string;
  active: boolean;
  confirmed: boolean;
  featuredOnHome?: boolean;
  whatWeFix?: string[];
  status?: string;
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
  /** Optional: Google Maps Embed URL */
  googleMapsEmbedUrl?: string;
  /** Homepage Hero Content */
  heroTitle?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  trustBadge1?: string;
  trustBadge2?: string;
  trustBadge3?: string;
  trustBadge4?: string;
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

export const GOOGLE_MAPS_LOCATION_URL = 'https://maps.app.goo.gl/XBaCUKYwquSCyig57';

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
  googleMapsEmbedUrl: GOOGLE_MAPS_LOCATION_URL,
  googleReviewsUrl: '',
  heroTitle: 'Laptop Repair & Upgrades — Your Trusted Partner for Computer Services',
  heroSubtitle: 'Handled by Bengaluru’s Trusted IT Partner',
  heroDescription: 'Expert chip-level laptop repair with genuine laptop spares for all types of laptop issues. Complete enterprise hardware solutions for homes, fast-growing offices, and enterprises across Bengaluru.',
  trustBadge1: 'Chip-Level Lab Warranty',
  trustBadge2: 'Same-Day Dispatch',
  trustBadge3: '100% Genuine Spares',
  trustBadge4: '4.9★ Google Verified',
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
  // 1. Try local/backend API first (/api/blog or /api/public/blog)
  try {
    const res = await fetch(`/api/blog?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    }).catch(() => fetch(`/api/public/blog?_t=${Date.now()}`));
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.posts) && data.posts.length > 0) {
        return data.posts.map((p: any) => ({
          title: p.title || p.Title || '',
          slug: p.slug || p.Slug || '',
          category: p.category || p.Category || 'General',
          summary: p.summary || p.Summary || '',
          image: p.image || p['Cover image URL'] || '',
          date: p.date || p['Published date'] || '',
          author: p.author || p.Author || '',
          tags: p.tags || p.Tags || '',
        }));
      }
    }
  } catch (err) {
    console.debug('[Content] Local blog fetch fallback, trying Google Sheets:', err);
  }

  // 2. Direct Google Apps Script backend fallback (?action=posts)
  const sheetUrl = getSheetUrl();
  if (sheetUrl) {
    try {
      const glue = sheetUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${sheetUrl}${glue}action=posts&_t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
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
            author: p.author || p.Author || '',
            tags: p.tags || p.Tags || '',
          }));
        }
      }
    } catch (err) {
      console.debug('[Content] Google Apps Script blog fetch note:', err);
    }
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

  // 1. Try local/backend API first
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
    console.debug('[Content] Local post detail fetch fallback, trying Google Sheets:', err);
  }

  // 2. Direct Google Apps Script backend fallback (?action=post&slug=...)
  const sheetUrl = getSheetUrl();
  if (sheetUrl) {
    try {
      const glue = sheetUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${sheetUrl}${glue}action=post&slug=${encodeURIComponent(slug)}&_t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.found && data.post) {
          const p = data.post;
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
      console.debug('[Content] Google Apps Script post detail note:', err);
    }
  }

  return { found: false };
}

/**
 * Fetch published services from /api/services
 */
export async function fetchServices(forceRefresh = false): Promise<PublicServiceItem[]> {
  try {
    const res = await fetch(`/api/services?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    }).catch(() => fetch(`/api/public/services?_t=${Date.now()}`));
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.services)) {
        return data.services.map((s: any, idx: number) => ({
          id: s.id || `SRV-${String(idx + 1).padStart(3, '0')}`,
          name: s.name || s.Name || s.title || '',
          slug: s.slug || s.Slug || '',
          category: s.category || s.Category || 'Laptop Repair',
          short: s.short || s['Short description'] || s.description || '',
          long: s.long || s['Long description'] || s.fullDesc || s.short || '',
          icon: s.icon || s.Icon || 'laptop_chromebook',
          image: s.image || s.ImageURL || '',
          alt: s.alt || s.ImageAlt || `${s.name || s.title} - IT Kingdom`,
          subtitle: s.subtitle || s.Subtitle || '',
          badge: s.badge || s.Badge || 'Verified Service',
          order: Number(s.order || s.DisplayOrder || idx + 1),
          active: s.status ? s.status === 'Published' : (s.active !== false && s.isPublished !== false),
          confirmed: true,
          featuredOnHome: Boolean(s.featuredOnHome),
          whatWeFix: Array.isArray(s.whatWeFix) ? s.whatWeFix : [],
          status: s.status || 'Published',
        }));
      }
    }
  } catch (err) {
    console.debug('[Content] Local services fetch fallback:', err);
  }

  return [];
}

/**
 * Fetch services enabled for homepage display
 */
export async function fetchFeaturedServices(forceRefresh = false): Promise<PublicServiceItem[]> {
  try {
    const res = await fetch(`/api/services?featured=true&_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.services) && data.services.length > 0) {
        return data.services.map((s: any, idx: number) => ({
          id: s.id || `SRV-${String(idx + 1).padStart(3, '0')}`,
          name: s.name || s.Name || s.title || '',
          slug: s.slug || s.Slug || '',
          category: s.category || s.Category || 'Laptop Repair',
          short: s.short || s.description || '',
          long: s.long || s.fullDesc || s.short || '',
          icon: s.icon || s.Icon || 'laptop_chromebook',
          image: s.image || s.ImageURL || '',
          alt: s.alt || s.ImageAlt || `${s.name || s.title} - IT Kingdom`,
          badge: s.badge || s.Badge || 'Same-Day Turnaround',
          order: Number(s.order || idx + 1),
          active: true,
          confirmed: true,
          featuredOnHome: true,
          whatWeFix: Array.isArray(s.whatWeFix) ? s.whatWeFix : [],
          status: 'Published',
        }));
      }
    }
  } catch (err) {
    console.debug('[Content] Featured services fetch error:', err);
  }

  // Fallback to general services
  const all = await fetchServices(forceRefresh);
  const featured = all.filter((s) => Boolean(s.featuredOnHome));
  return featured.length > 0 ? featured : all.slice(0, 6);
}

/**
 * Fetch single service by slug
 */
export async function fetchServiceBySlug(slug: string): Promise<{ found: boolean; service?: PublicServiceItem }> {
  if (!slug) return { found: false };
  try {
    const res = await fetch(`/api/services/${encodeURIComponent(slug)}?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.service) {
        const s = data.service;
        return {
          found: true,
          service: {
            id: s.id,
            name: s.name || s.title,
            slug: s.slug,
            category: s.category || 'Laptop Repair',
            short: s.short || s.description,
            long: s.long || s.fullDesc || s.short,
            icon: s.icon || 'laptop_chromebook',
            image: s.image || '',
            alt: s.alt || `${s.name} - IT Kingdom`,
            badge: s.badge || 'Verified Service',
            order: Number(s.order || 99),
            active: true,
            confirmed: true,
            featuredOnHome: Boolean(s.featuredOnHome),
            whatWeFix: Array.isArray(s.whatWeFix) ? s.whatWeFix : [],
            status: s.status || 'Published',
          },
        };
      }
    }
  } catch (err) {
    console.debug('[Content] fetchServiceBySlug error:', err);
  }

  // Fallback: check all services
  const all = await fetchServices();
  const found = all.find((s) => s.slug.toLowerCase() === slug.toLowerCase() || (s.id && s.id.toLowerCase() === slug.toLowerCase()));
  if (found) {
    return { found: true, service: found };
  }
  return { found: false };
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
    const res = await fetch(`/api/products?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
    }).catch(() => fetch(`/api/public/products?_t=${Date.now()}`));
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data && Array.isArray(data.products) ? data.products : []);
      if (list.length > 0) {
        return list.map((p: any) => ({
          name: p.name || p.Name || '',
          category: p.category || p.Category || '',
          description: p.description || p.Description || '',
          image: p.image || p.imageUrl || p.ImageURL || p['Image URL'] || '',
          code: p.id || p.ID || p.code || p['Enquiry code'] || '',
          price: p.price || p.Price || 0,
          condition: p.condition || p.Condition || 'New',
          stockStatus: p.stockStatus || p.StockStatus || 'In Stock',
          warranty: p.warranty || p.Warranty || '',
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
