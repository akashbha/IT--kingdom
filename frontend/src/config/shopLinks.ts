/**
 * Configuration and deep links for the external online store (RefurbLaptops.in)
 * All transactions, inventory, and cart checkout are managed on that platform.
 */

declare global {
  interface Window {
    dataLayer?: any[];
  }
}

export const REFURBISHED_STORE_URL = 'https://www.refurblaptops.in/';

const RAW_SHOP_URL = (import.meta.env.VITE_SHOP_URL || 'https://www.refurblaptops.in').trim();

/**
 * Validates if the shop URL is properly set up with an HTTPS protocol.
 * If missing or insecure, logs a warning in development and returns false.
 */
export function isShopConfigured(): boolean {
  const isValid = Boolean(RAW_SHOP_URL && RAW_SHOP_URL.startsWith('https://'));
  if (!isValid && import.meta.env.DEV) {
    console.warn(
      '[Shop Config Warning] VITE_SHOP_URL is missing or not an https URL. Direct online purchase links will be hidden in favor of WhatsApp enquiries.'
    );
  }
  return isValid;
}

export function getShopBaseUrl(): string {
  return RAW_SHOP_URL.replace(/\/+$/, '');
}

/**
 * Appends standard campaign tracking UTM parameters to deep links:
 * utm_source=itkingdom.in&utm_medium=website&utm_campaign=shop&utm_content=<categoryKey>
 */
export function buildShopUrl(path: string, categoryKey: string): string {
  if (!isShopConfigured()) {
    return '';
  }

  const base = getShopBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const separator = cleanPath.includes('?') ? '&' : '?';
  const utm = `utm_source=itkingdom.in&utm_medium=website&utm_campaign=shop&utm_content=${encodeURIComponent(
    categoryKey
  )}`;

  return `${base}${cleanPath}${separator}${utm}`;
}

import { trackEvent } from '../lib/tracking';

/**
 * Pushes standard analytics event to window.dataLayer on store link clicks.
 */
export function trackShopClick(categoryKey: string): void {
  trackEvent('shop_click', {
    category: categoryKey,
  });
}

export interface ShopCategoryItem {
  key: string;
  title: string;
  path: string;
  description: string;
  icon: string;
}

export interface ShopBrandItem {
  key: string;
  name: string;
  path: string;
}

/**
 * Refurbished laptop, desktop & monitor category definitions.
 * Only simple icons or illustrations; no product photos, no brand logos, no prices,
 * and NO false warranty or discount claims in copy.
 */
export const SHOP_CATEGORIES: ShopCategoryItem[] = [
  {
    key: 'Business laptops',
    title: 'Business Laptops',
    path: '/products?category=Business',
    description: 'Engineered for productivity, durability, and all-day office reliability.',
    icon: 'laptop_mac',
  },
  {
    key: 'Ultrabooks',
    title: 'Ultrabooks',
    path: '/products?category=Ultrabook',
    description: 'Featherweight, slim laptops designed for daily commutes and mobile workflows.',
    icon: 'laptop_chromebook',
  },
  {
    key: 'Student laptops',
    title: 'Student Laptops',
    path: '/products?category=Student',
    description: 'Practical, dependable laptops built for lectures, assignments, and research.',
    icon: 'school',
  },
  {
    key: 'Creative laptops',
    title: 'Creative Laptops',
    path: '/products?category=Creative',
    description: 'Dedicated graphics processing and color-accurate displays for media tasks.',
    icon: 'palette',
  },
  {
    key: 'Desktops',
    title: 'Desktops',
    path: '/products?type=Desktop',
    description: 'Compact micro-towers and full-size desktop units for desks and workstations.',
    icon: 'desktop_windows',
  },
  {
    key: 'Monitors',
    title: 'Monitors',
    path: '/products?type=Monitor',
    description: 'FHD and high-resolution IPS display panels to build dual-screen setups.',
    icon: 'monitor',
  },
];

/**
 * Brand filter rows
 */
export const SHOP_BRANDS: ShopBrandItem[] = [
  { key: 'Dell', name: 'Dell', path: '/products?brand=Dell' },
  { key: 'HP', name: 'HP', path: '/products?brand=HP' },
  { key: 'Lenovo', name: 'Lenovo', path: '/products?brand=Lenovo' },
  { key: 'Acer', name: 'Acer', path: '/products?brand=Acer' },
  { key: 'ASUS', name: 'ASUS', path: '/products?brand=ASUS' },
];

/**
 * Global deep links dictionary
 */
export const SHOP_DEEP_LINKS = {
  allProducts: { key: 'All products', path: '/products' },
  sellToUs: { key: 'Sell your old laptop', path: '/sell-to-us' },
};
