export type ClassValue =
  | string
  | number
  | boolean
  | undefined
  | null
  | { [key: string]: any }
  | ClassValue[];

/**
 * Lightweight, zero-dependency class name merger compatible with shadcn/ui.
 */
export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = [];

  function process(input: ClassValue) {
    if (!input) return;
    if (typeof input === 'string' || typeof input === 'number') {
      classes.push(String(input));
    } else if (Array.isArray(input)) {
      input.forEach(process);
    } else if (typeof input === 'object') {
      for (const [key, value] of Object.entries(input)) {
        if (value) classes.push(key);
      }
    }
  }

  inputs.forEach(process);
  return classes.join(' ');
}

/**
 * Strips literal "+GST", "+ GST", "(incl. GST)", etc. suffixes from customer-facing price displays,
 * ensuring prices display cleanly without modifying underlying values or falsely representing tax inclusion.
 */
export function formatCleanPriceDisplay(rawPrice?: string | number | null): string {
  if (rawPrice === undefined || rawPrice === null) return '';
  if (typeof rawPrice === 'number') {
    if (rawPrice <= 0) return '';
    return `₹${rawPrice.toLocaleString('en-IN')}`;
  }
  const str = String(rawPrice).trim();
  if (!str) return '';

  // Remove literal +GST / + GST / +gst / + gst or (incl. GST) suffixes/tags
  let clean = str
    .replace(/\s*(\+?\s*\(?(?:incl\.?|including)?\s*\d*%?\s*gst\)?)/gi, '')
    .trim();

  // If purely numeric without rupee prefix
  if (/^\d+$/.test(clean)) {
    const num = Number(clean);
    return `₹${num.toLocaleString('en-IN')}`;
  }
  // If formatted number with commas but missing rupee prefix (e.g. "1,499")
  if (/^[\d,.]+$/.test(clean)) {
    return `₹${clean}`;
  }
  // If it starts with ₹ followed by digits (e.g. "₹2499")
  if (/^₹\s*\d+$/.test(clean)) {
    const num = Number(clean.replace(/^₹\s*/, ''));
    return `₹${num.toLocaleString('en-IN')}`;
  }
  // Clean up any extra space after ₹ (e.g. "₹ 1,499")
  if (/^₹\s*/.test(clean)) {
    return clean.replace(/^₹\s*/, '₹');
  }
  return clean;
}
