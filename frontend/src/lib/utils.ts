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
 * Standard shop quote notice placeholder
 */
export function formatQuoteNotice(): string {
  return 'Contact us for a quote';
}

/**
 * Backwards compatibility helper returning quote notice
 */
export function formatCleanPriceDisplay(_raw?: any): string {
  return 'Contact us for a quote';
}
