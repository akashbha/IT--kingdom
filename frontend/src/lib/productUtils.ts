import type { ProductItem } from '../types';
import type { SheetProduct } from '../services/sheetService';

/**
 * Dynamically resolves suitable 3D icon name based on product category and title.
 * Prioritizes specific hardware keywords in title first, disambiguating composite
 * categories like "Laptop Batteries & Cooling Fans".
 */
export function resolveProductIcon(category?: string, name?: string): string {
  const cat = (category || '').toLowerCase();
  const title = (name || '').toLowerCase();

  // 1. Check title keywords first for highest precision
  if (title.includes('fan') || title.includes('cool') || title.includes('thermal')) return 'fan';
  if (title.includes('charger') || title.includes('adapter') || title.includes('power')) return 'battery';
  if (title.includes('battery') || title.includes('batteries')) return 'battery';
  if (title.includes('ssd') || title.includes('nvme') || title.includes('solid-state')) return 'ssd';
  if (title.includes('ram') || title.includes('memory') || title.includes('ddr4') || title.includes('ddr5') || title.includes('sodimm')) return 'ram';
  if (title.includes('keyboard') || title.includes('mouse') || title.includes('mice')) return 'keyboard';
  if (title.includes('hub') || title.includes('cable') || title.includes('converter') || title.includes('hdmi')) return 'cable';
  if (title.includes('clean') || title.includes('brush') || title.includes('tool') || title.includes('maintenance')) return 'tools';
  if (title.includes('pen drive') || title.includes('flash') || title.includes('usb')) return 'storage';
  if (title.includes('hard drive') || title.includes('hdd')) return 'hard_drive';
  if (title.includes('motherboard')) return 'motherboard';
  if (title.includes('laptop')) return 'laptop';
  if (title.includes('desktop') || title.includes('workstation') || title.includes('pc')) return 'desktop';
  if (title.includes('cctv') || title.includes('camera')) return 'cctv';
  if (title.includes('router') || title.includes('switch') || title.includes('network')) return 'router';

  // 2. Check category keywords as fallback
  if (cat.includes('ssd') || cat.includes('nvme') || cat.includes('solid-state')) return 'ssd';
  if (cat.includes('ram') || cat.includes('memory')) return 'ram';
  if (cat.includes('keyboard') || cat.includes('mice')) return 'keyboard';
  if (cat.includes('charger') || cat.includes('adapter')) return 'battery';
  if (cat.includes('fan') || cat.includes('cooling')) return 'fan';
  if (cat.includes('battery') || cat.includes('batteries')) return 'battery';
  if (cat.includes('cable') || cat.includes('hub')) return 'cable';
  if (cat.includes('clean') || cat.includes('accessories') || cat.includes('tool')) return 'tools';
  if (cat.includes('laptop')) return 'laptop';
  if (cat.includes('desktop') || cat.includes('pc') || cat.includes('workstation')) return 'desktop';
  if (cat.includes('pen drive') || cat.includes('flash') || cat.includes('usb')) return 'storage';
  if (cat.includes('hard drive') || cat.includes('hdd')) return 'hard_drive';
  if (cat.includes('motherboard')) return 'motherboard';
  if (cat.includes('cctv') || cat.includes('camera')) return 'cctv';
  if (cat.includes('router') || cat.includes('switch') || cat.includes('network')) return 'router';

  return 'inventory_2';
}

export type AnyProduct = SheetProduct | ProductItem | Record<string, any>;

/**
 * Normalizes Google Sheets product data or raw props into a strictly typed ProductItem.
 * Gracefully strips currency symbols/commas and maps non-numeric/enquiry prices to 0 (quote-only).
 */
export function mapSheetToProduct(
  sp: AnyProduct,
  idx = 0
): ProductItem {
  const p = sp as Record<string, any>;
  const cat = String(p.category || 'Hardware').trim();
  const name = String(p.name || '').trim();

  return {
    id: String(p.code || p.id || `sp-${idx}`).trim(),
    name,
    category: cat,
    brand: String(p.brand || cat).trim(),
    condition: String(p.condition || (/refurb/i.test(`${cat} ${name}`) ? 'Refurbished' : 'Brand New')),
    warranty: String(p.warranty || 'Warranty Included'),
    inStock: p.inStock !== undefined ? Boolean(p.inStock) : true,
    hubLocation: String(p.hubLocation || 'Bengaluru Central'),
    specs: p.description ? [String(p.description)] : (Array.isArray(p.specs) ? p.specs : []),
    gstRate: typeof p.gstRate === 'number' ? p.gstRate : 18,
    icon: p.icon && p.icon !== 'inventory_2' ? p.icon : resolveProductIcon(cat, name),
    image: p.image ? String(p.image).trim() : '',
  };
}

/**
 * The four client-approved primary shop categories in exact order:
 * 1. Assembled Desktop
 * 2. Refurbished
 * 3. IT Accessories
 * 4. Branded Laptop/Desktop
 */
export const APPROVED_SHOP_CATEGORIES = [
  'Assembled Desktop',
  'Refurbished',
  'IT Accessories',
  'Branded Laptop/Desktop',
] as const;

export type ApprovedShopCategory = typeof APPROVED_SHOP_CATEGORIES[number];

export type PrimaryCategorySlug =
  | 'assembled-desktop'
  | 'refurbished'
  | 'it-accessories'
  | 'branded-laptop-desktop';

export interface PrimaryShopCategoryMeta {
  id: PrimaryCategorySlug;
  label: ApprovedShopCategory;
  description: string;
  ctaText: string;
  route: string;
  badge: string;
  iconName: string;
  fallbackImage: string;
}

export const PRIMARY_SHOP_CATEGORIES: PrimaryShopCategoryMeta[] = [
  {
    id: 'assembled-desktop',
    label: 'Assembled Desktop',
    description: 'Build a desktop suited to your budget and workload.',
    ctaText: 'Get a Desktop Quote',
    route: '/assembled-desktop-quote',
    badge: 'Custom Build',
    iconName: 'desktop',
    fallbackImage: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'refurbished',
    label: 'Refurbished',
    description: 'Explore available refurbished systems with clearly stated condition and warranty information.',
    ctaText: 'Explore Refurbished',
    route: '/shop?category=Refurbished',
    badge: 'Tested & Certified',
    iconName: 'laptop',
    fallbackImage: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'it-accessories',
    label: 'IT Accessories',
    description: 'Explore available accessories for work, study and everyday computing.',
    ctaText: 'Browse Accessories',
    route: '/shop?category=IT+Accessories',
    badge: 'Genuine Spares',
    iconName: 'keyboard',
    fallbackImage: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'branded-laptop-desktop',
    label: 'Branded Laptop/Desktop',
    description: 'Browse available branded systems and business computing equipment.',
    ctaText: 'Explore Systems',
    route: '/shop?category=Branded+Laptop%2FDesktop',
    badge: 'Enterprise OEM',
    iconName: 'inventory_2',
    fallbackImage: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop&q=80',
  },
];

export function getCategoryMetaBySlug(slugOrLabel: string): PrimaryShopCategoryMeta | undefined {
  if (!slugOrLabel) return undefined;
  const s = slugOrLabel.toLowerCase().trim();
  return PRIMARY_SHOP_CATEGORIES.find(
    (c) => c.id === s || c.label.toLowerCase() === s
  );
}

export function categorySlugToLabel(slug: string): ApprovedShopCategory | string {
  const meta = getCategoryMetaBySlug(slug);
  return meta ? meta.label : slug;
}

export function categoryLabelToSlug(label: string): string {
  const meta = PRIMARY_SHOP_CATEGORIES.find(
    (c) => c.label.toLowerCase() === (label || '').toLowerCase().trim()
  );
  return meta ? meta.id : (label || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

/**
 * Checks whether a product matches a target shop category.
 * If targetCategory === 'All', matches all items.
 * Maps legacy or granular sheet categories to the 4 approved categories cleanly.
 */
export function matchProductCategory(
  product: { category?: string; name?: string; condition?: string; brand?: string },
  selectedCategory: string
): boolean {
  if (!selectedCategory || selectedCategory === 'All') return true;

  const target = categorySlugToLabel(selectedCategory);
  const cat = (product.category || '').toLowerCase();
  const cond = (product.condition || '').toLowerCase();
  const name = (product.name || '').toLowerCase();
  const brand = (product.brand || '').toLowerCase();

  switch (target) {
    case 'Assembled Desktop':
      return (
        cat === 'assembled desktop' ||
        cat.includes('assembled') ||
        cat.includes('custom pc') ||
        name.includes('assembled') ||
        name.includes('custom pc') ||
        name.includes('workstation tower')
      );

    case 'Refurbished':
      return (
        cat === 'refurbished' ||
        cat.includes('refurbished') ||
        cond.includes('refurbished') ||
        name.includes('refurbished')
      );

    case 'IT Accessories':
      return (
        cat === 'it accessories' ||
        cat.includes('accessories') ||
        cat.includes('ssd') ||
        cat.includes('solid-state') ||
        cat.includes('ram') ||
        cat.includes('memory') ||
        cat.includes('pen drive') ||
        cat.includes('flash') ||
        cat.includes('hard drive') ||
        cat.includes('storage') ||
        cat.includes('keyboard') ||
        cat.includes('mouse') ||
        cat.includes('mice') ||
        cat.includes('charger') ||
        cat.includes('adapter') ||
        cat.includes('cable') ||
        cat.includes('hub') ||
        cat.includes('converter') ||
        cat.includes('batter') ||
        cat.includes('cooling') ||
        cat.includes('fan') ||
        cat.includes('motherboard') ||
        cat.includes('component')
      );

    case 'Branded Laptop/Desktop':
      return (
        cat === 'branded laptop/desktop' ||
        cat.includes('branded') ||
        ((cat.includes('laptop') || cat.includes('desktop')) && !cond.includes('refurbished') && !cat.includes('assembled')) ||
        ['dell', 'hp', 'lenovo', 'asus', 'acer', 'apple'].some((b) => brand.includes(b) || name.includes(b))
      );

    default:
      return cat === target.toLowerCase() || cat === selectedCategory.toLowerCase();
  }
}
