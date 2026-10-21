/**
 * Service Areas Configuration
 * Confirmed service areas for IT KINGDOM in Bengaluru.
 * Preserves dynamic configuration via Settings.serviceAreas on Google Sheets.
 */

export interface AreaItem {
  slug: string;
  name: string;
  pincode?: string;
  distanceNote?: string;
  intro: string;
  commonIssues?: string[];
  doorstep?: boolean;
  confirmed: boolean;
}

export const CONFIRMED_LOCATIONS: AreaItem[] = [
  {
    slug: 'kengeri',
    name: 'Kengeri',
    pincode: '560060',
    distanceNote: 'Primary Service Desk & Hub',
    intro: 'Main service center location. Walk-in diagnostics and technician doorstep dispatch across Kengeri satellite town and Ring Road.',
    doorstep: true,
    confirmed: true,
  },
  {
    slug: 'nagarabhavi',
    name: 'Nagarabhavi',
    pincode: '560072',
    distanceNote: 'West Bengaluru Zone',
    intro: 'Comprehensive laptop repair, hardware upgrades, and doorstep technician dispatch across Nagarabhavi 1st and 2nd Stages.',
    doorstep: true,
    confirmed: true,
  },
  {
    slug: 'rr-nagar',
    name: 'Rajarajeshwari Nagar (RR Nagar)',
    pincode: '560098',
    distanceNote: 'South-West Corridor',
    intro: 'Active service coverage for residential layouts and commercial complexes across RR Nagar and surrounding zones.',
    doorstep: true,
    confirmed: true,
  },
  {
    slug: 'ullal',
    name: 'Ullal, Bengaluru',
    pincode: '560056',
    distanceNote: 'West Suburban Zone',
    intro: 'Prompt technician dispatch for screen replacements, battery issues, OS diagnostics, and hardware servicing in Ullal.',
    doorstep: true,
    confirmed: true,
  },
];

export const DEFAULT_CONFIRMED_AREAS: string[] = CONFIRMED_LOCATIONS.map((loc) => loc.name);

export const SERVICE_AREAS: AreaItem[] = CONFIRMED_LOCATIONS;

/**
 * Returns confirmed service area objects.
 * If dynamic setting from Google Sheets is provided, maps each dynamic name
 * to an AreaItem, enriching with confirmed details where matched.
 */
export function getConfirmedAreas(raw?: string): AreaItem[] {
  if (!raw || typeof raw !== 'string') {
    return CONFIRMED_LOCATIONS;
  }

  const parsed = raw
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean);

  if (parsed.length === 0) {
    return CONFIRMED_LOCATIONS;
  }

  return parsed.map((name) => {
    const matched = CONFIRMED_LOCATIONS.find(
      (loc) => loc.name.toLowerCase() === name.toLowerCase() || loc.slug === name.toLowerCase()
    );
    if (matched) return matched;
    return {
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      name,
      distanceNote: 'Bengaluru Locality',
      intro: `Hardware diagnostic inspection and laptop repair coordination for ${name}.`,
      confirmed: true,
      doorstep: true,
    };
  });
}

export function getAreaBySlug(slug: string): AreaItem | undefined {
  return CONFIRMED_LOCATIONS.find((a) => a.slug === slug);
}

/**
 * Parse comma-separated service areas from Settings.serviceAreas.
 * Preserves dynamic configuration from Google Sheets when provided.
 * If dynamic setting is empty, defaults to the 4 confirmed localities.
 */
export function parseServiceAreas(raw?: string): string[] {
  if (!raw || typeof raw !== 'string') return DEFAULT_CONFIRMED_AREAS;
  const parsed = raw
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_CONFIRMED_AREAS;
}

