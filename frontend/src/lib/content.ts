/**
 * Unified Content Management API Client
 * Centralizes all public content fetches (?action=posts, ?action=post&slug=, ?action=services, ?action=settings, ?action=products)
 * Includes in-memory client-side cache (~2 minutes) and reliable fallbacks so the site is never blank.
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
}

export interface PublicProductItem {
  name: string;
  category: string;
  price: string;
  description: string;
  image: string;
  code: string;
}

export const FALLBACK_SETTINGS: SiteSettings = {
  phone: '095352 44594',
  whatsapp: '919620969619',
  hours: 'Mon-Sun 10:00 AM - 9:30 PM',
  address: 'Bengaluru (Chandra Layout, Indiranagar, Koramangala, Kengeri)',
  email: 'support@itkingdom.in',
  announcement: '',
};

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
    const res = await fetch(`${sheetUrl}${separator}action=${actionQuery}`, {
      method: 'GET',
    });

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as T;
    memoryCache.set(cacheKey, { data, timestamp: now });
    return data;
  } catch (err) {
    console.warn(`[Content API] Failed to fetch ?action=${actionQuery}:`, err);
    return null;
  }
}

/**
 * Fetch public blog posts (no body, newest first)
 */
export async function fetchPosts(forceRefresh = false): Promise<PostItem[]> {
  const data = await fetchFromSheet<{ posts: PostItem[] }>('posts', CACHE_TTL_MS, forceRefresh);
  if (data && Array.isArray(data.posts)) {
    return data.posts;
  }
  return [];
}

/**
 * Fetch a single blog post by slug with body
 */
export async function fetchPost(
  slug: string,
  forceRefresh = false
): Promise<{ found: boolean; post?: PostDetail }> {
  if (!slug) return { found: false };
  const data = await fetchFromSheet<{ found: boolean; post?: PostDetail }>(
    `post&slug=${encodeURIComponent(slug)}`,
    CACHE_TTL_MS,
    forceRefresh
  );
  if (data && data.found && data.post) {
    return { found: true, post: data.post };
  }
  return { found: false };
}

/**
 * Fetch published services (already ordered)
 * If backend request fails or returns zero services, returns local bundled fallback services.
 */
export async function fetchServices(forceRefresh = false): Promise<PublicServiceItem[]> {
  const data = await fetchFromSheet<{ services: PublicServiceItem[] }>('services', CACHE_TTL_MS, forceRefresh);
  if (data && Array.isArray(data.services) && data.services.length > 0) {
    return data.services;
  }
  return FALLBACK_SERVICES;
}

/**
 * Fetch site-wide business settings
 * Falls back to local defaults if empty or request fails.
 */
export async function fetchSettings(forceRefresh = false): Promise<SiteSettings> {
  const data = await fetchFromSheet<{ settings: Partial<SiteSettings> }>('settings', CACHE_TTL_MS, forceRefresh);
  if (data && data.settings) {
    return {
      phone: data.settings.phone || FALLBACK_SETTINGS.phone,
      whatsapp: data.settings.whatsapp || FALLBACK_SETTINGS.whatsapp,
      hours: data.settings.hours || FALLBACK_SETTINGS.hours,
      address: data.settings.address || FALLBACK_SETTINGS.address,
      email: data.settings.email || FALLBACK_SETTINGS.email,
      announcement: data.settings.announcement || '',
    };
  }
  return FALLBACK_SETTINGS;
}

/**
 * Fetch public products catalog
 */
export async function fetchProducts(forceRefresh = false): Promise<PublicProductItem[]> {
  const data = await fetchFromSheet<{ products: PublicProductItem[] }>('products', CACHE_TTL_MS, forceRefresh);
  if (data && Array.isArray(data.products)) {
    return data.products;
  }
  return [];
}

/**
 * Invalidate in-memory cache to force fresh data on next read
 */
export function invalidateContentCache(): void {
  memoryCache.clear();
}
