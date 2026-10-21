/**
 * Service Areas Configuration
 * All active service areas are defined exclusively in Settings.serviceAreas on Google Sheets.
 * If Settings.serviceAreas is empty, no service areas are displayed.
 */

export interface AreaItem {
  slug: string;
  name: string;
  pincode?: string;
  distanceNote?: string;
  intro: string;
  commonIssues: string[];
  doorstep: boolean;
  confirmed: boolean;
}

export const SERVICE_AREAS: AreaItem[] = [];

export function getConfirmedAreas(): AreaItem[] {
  return [];
}

export function getAreaBySlug(_slug: string): AreaItem | undefined {
  return undefined;
}

/**
 * Parse comma-separated service areas from Settings.serviceAreas
 */
export function parseServiceAreas(raw?: string): string[] {
  if (!raw || typeof raw !== 'string') return [];
  return raw
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean);
}
