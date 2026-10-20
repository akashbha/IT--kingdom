/**
 * Unified Content Management API Client
 * Centralizes all public content fetches (?action=posts, ?action=post&slug=, ?action=services, ?action=settings, ?action=products)
 * Includes in-memory client-side cache (~2 minutes) and reliable fallbacks so the site is never blank.
 *
 * ─── SERVICE FALLBACK POLICY ────────────────────────────────────────────────
 * Development (import.meta.env.DEV):
 *   Falls back to FALLBACK_SERVICES when the Sheet returns zero rows.
 *   Only confirmed: true entries are rendered (currently none, so UI shows CTA block).
 * Production:
 *   Uses ONLY the live Sheet. Zero rows → neutral "Tell us the problem" CTA block.
 *   No fallback service is ever shown in production.
 *
 * ─── BLOG POST FALLBACK POLICY ──────────────────────────────────────────────
 * Development (import.meta.env.DEV):
 *   Falls back to mock BLOG_POSTS when the Sheet returns zero published posts.
 * Production:
 *   Uses ONLY live Sheet posts. Zero posts → /blog shows "First articles coming soon" state.
 *   No mock post is ever published or included in sitemaps in production.
 */

import { FALLBACK_SERVICES, PublicServiceItem } from '../data/fallbackServices';

export interface PostItem {
  title: string;
  slug: string;
  category: string;
  summary: string;
  image: string;
  date: string;
}

export interface PostDetail extends PostItem {
  body: string;
  updated?: string;
}

export interface SiteSettings {
  phone: string;
  whatsapp: string;
  hours: string;
  address: string;
  email: string;
  announcement: string;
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
}

export interface PublicProductItem {
  name: string;
  category: string;
  price: string;
  description: string;
  image: string;
  code: string;
}

export const DEV_FALLBACK_SETTINGS: SiteSettings = {
  phone: '9620969619',
  whatsapp: '919620969619',
  hours: 'Mon-Sun 10:00 AM - 9:30 PM',
  address: '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060',
  email: 'itkingdom.support.in@gmail.com',
  announcement: '',
};

export const EMPTY_SETTINGS: SiteSettings = {
  phone: '',
  whatsapp: '',
  hours: '',
  address: '',
  email: '',
  announcement: '',
};

export const FALLBACK_SETTINGS: SiteSettings = import.meta.env.DEV ? DEV_FALLBACK_SETTINGS : EMPTY_SETTINGS;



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

  try {
    const separator = sheetUrl.includes('?') ? '&' : '?';
    // 3.5-second timeout to prevent stalling prerender or user experience
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(`${sheetUrl}${separator}action=${actionQuery}`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as T;
    memoryCache.set(cacheKey, { data, timestamp: now });
    return data;
  } catch (err) {
    console.warn(`[Content API] Failed to fetch ?action=${actionQuery}:`, (err as any)?.message || err);
    return null;
  }
}

/**
 * Fetch public blog posts (no body, newest first).
 *
 * Production: returns ONLY live Sheet posts (Status=Published).
 *   If the Sheet returns zero posts the caller receives an empty array
 *   and /blog renders the "First articles coming soon" state.
 * Development: merges live posts with bundled mock posts as fallback.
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
    }));

  // In production, never fall back to mock posts.
  if (!import.meta.env.DEV) {
    return livePublished;
  }

  // In development, merge live posts with mock posts if available
  try {
    const devMock = await import('../data/mockData');
    const merged = [...livePublished];
    for (const fb of devMock.BLOG_POSTS) {
      if (!merged.some((m) => m.slug === fb.id)) {
        merged.push({
          title: fb.title,
          slug: fb.id,
          category: fb.category,
          summary: fb.excerpt,
          image: fb.image,
          date: fb.date,
        });
      }
    }
    return merged;
  } catch {
    return livePublished;
  }
}

/**
 * Fetch a single blog post by slug with body.
 *
 * Production: Sheet only. If not found → 404 state.
 * Development: falls back to local mock BLOG_POSTS.
 */
export async function fetchPost(
  slug: string,
  forceRefresh = false
): Promise<{ found: boolean; post?: PostDetail }> {
  if (!slug) return { found: false };

  // Try live sheet first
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
      },
    };
  }

  // In production, do not fall back to mock posts.
  if (!import.meta.env.DEV) {
    return { found: false };
  }

  // In development, fall back to local mock blog post
  try {
    const devMock = await import('../data/mockData');
    const local = devMock.BLOG_POSTS.find((b: any) => b.id === slug);
    if (local) {
      const bodyContent = [
        ...(local.content || []),
        local.keyTakeaways && local.keyTakeaways.length > 0
          ? `### Key Takeaways\n\n${local.keyTakeaways.map((t: string) => `- ${t}`).join('\n')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      return {
        found: true,
        post: {
          title: local.title,
          slug: local.id,
          category: local.category,
          summary: local.excerpt,
          image: local.image,
          date: local.date,
          body: bodyContent,
        },
      };
    }
  } catch {}

  return { found: false };
}

/**
 * Fetch published services (already ordered).
 *
 * Production: uses ONLY live Sheet rows (Active=true).
 *   Zero rows → returns empty array; UI renders neutral CTA block.
 * Development: merges live rows with confirmed fallback entries.
 *   (Currently all fallback entries have confirmed: false, so the CTA
 *    block is shown in dev too unless the Sheet is connected.)
 */
export async function fetchServices(forceRefresh = false): Promise<PublicServiceItem[]> {
  const data = await fetchFromSheet<{ services: any[] }>('services', CACHE_TTL_MS, forceRefresh);
  const activeLive: PublicServiceItem[] = (data?.services || [])
    .filter(
      (s: any) =>
        (s.Active === true || s.active === true || s.Active === 'TRUE' || s.active === 'TRUE') &&
        (s.Slug || s.slug)
    )
    .map((s: any) => ({
      name: s.Name || s.name || '',
      slug: s.Slug || s.slug || '',
      short: s['Short description'] || s.short || s.description || '',
      long: s['Long description'] || s.long || '',
      icon: s.Icon || s.icon || 'build',
      order: s.Order !== undefined ? Number(s.Order) : undefined,
      active: true,
      confirmed: true, // rows from Sheet are confirmed by definition
    }));

  // In production, return only live Sheet rows (never fallback drafts).
  if (!import.meta.env.DEV) {
    return activeLive;
  }

  // In development, merge with confirmed fallback entries only.
  const confirmedFallback = FALLBACK_SERVICES.filter((f) => f.confirmed);
  const merged = [...activeLive];
  for (const fb of confirmedFallback) {
    if (!merged.some((m) => m.slug === fb.slug)) {
      merged.push(fb);
    }
  }
  return merged;
}

/**
 * Fetch site-wide business settings
 * Falls back to local defaults if empty or request fails.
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

  const devFallback = import.meta.env.DEV ? DEV_FALLBACK_SETTINGS : EMPTY_SETTINGS;

  return {
    phone: parsed.phone || devFallback.phone || '',
    whatsapp: parsed.whatsapp || devFallback.whatsapp || '',
    hours: parsed.hours || devFallback.hours || '',
    address: parsed.address || devFallback.address || '',
    email: parsed.email || devFallback.email || '',
    announcement: parsed.announcement || devFallback.announcement || '',
    streetAddress: parsed.streetAddress || '',
    postalCode: parsed.postalCode || '',
    latitude: parsed.latitude || '',
    longitude: parsed.longitude || '',
    googleBusinessUrl: parsed.googleBusinessUrl || '',
    googleReviewsUrl: parsed.googleReviewsUrl || '',
  };
}

/**
 * Fetch public products catalog
 */
export async function fetchProducts(forceRefresh = false): Promise<PublicProductItem[]> {
  const data = await fetchFromSheet<{ products: any[] }>('products', CACHE_TTL_MS, forceRefresh);
  if (data && Array.isArray(data.products)) {
    return data.products
      .filter(
        (p: any) =>
          (p.Active === true || p.Active === 'TRUE' || p.active === true || p.active === 'TRUE') &&
          Boolean(p.Name || p.name)
      )
      .map((p: any) => ({
        name: p.Name || p.name || '',
        category: p.Category || p.category || '',
        price: p.Price || p.price || '',
        description: p.Description || p.description || '',
        image: p['Image URL'] || p.image || '',
        code: p['Enquiry code'] || p.code || '',
        active: true,
      }));
  }
  return [];
}

/**
 * Invalidate in-memory cache to force fresh data on next read
 */
export function invalidateContentCache(): void {
  memoryCache.clear();
}
