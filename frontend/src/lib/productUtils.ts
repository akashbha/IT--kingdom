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
  const rawPrice = String(p.price || '').trim();
  const cleanPrice = rawPrice.replace(/[^\d.]/g, '');
  const priceNum = cleanPrice ? Number(cleanPrice) || 0 : 0;
  const cat = String(p.category || 'Hardware').trim();
  const name = String(p.name || '').trim();

  return {
    id: String(p.code || p.id || `sp-${idx}`).trim(),
    name,
    category: cat,
    brand: String(p.brand || cat).trim(),
    price: priceNum,
    mrp: p.mrp ? Number(p.mrp) || priceNum : priceNum,
    condition: String(p.condition || 'Brand New'),
    warranty: String(p.warranty || 'Warranty Included'),
    inStock: p.inStock !== undefined ? Boolean(p.inStock) : true,
    hubLocation: String(p.hubLocation || 'Bengaluru Central'),
    specs: p.description ? [String(p.description)] : (Array.isArray(p.specs) ? p.specs : []),
    gstRate: typeof p.gstRate === 'number' ? p.gstRate : 18,
    icon: p.icon && p.icon !== 'inventory_2' ? p.icon : resolveProductIcon(cat, name),
    image: p.image ? String(p.image).trim() : '',
  };
}
