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
    distanceNote: 'Bengaluru West — Hub & Facility',
    intro: 'Main service center location. Walk-in diagnostics and technician doorstep dispatch across Kengeri satellite town and Ring Road.',
    doorstep: true,
    confirmed: true,
  },
  {
    slug: 'ullal',
    name: 'Ullal',
    pincode: '560056',
    distanceNote: 'Bengaluru West',
    intro: 'Prompt technician dispatch for screen replacements, battery issues, OS diagnostics, and hardware servicing in Ullal.',
    doorstep: true,
    confirmed: true,
  },
  {
    slug: 'rr-nagar',
    name: 'RR Nagar',
    pincode: '560098',
    distanceNote: 'Bengaluru West',
    intro: 'Active service coverage for residential layouts and commercial complexes across RR Nagar and surrounding zones.',
    doorstep: true,
    confirmed: true,
  },
  {
    slug: 'nagarbhavi',
    name: 'Nagarbhavi',
    pincode: '560072',
    distanceNote: 'Bengaluru West',
    intro: 'Comprehensive laptop repair, hardware upgrades, and doorstep technician dispatch across Nagarbhavi 1st and 2nd Stages.',
    doorstep: true,
    confirmed: true,
  },
  {
    slug: 'vijayanagar',
    name: 'Vijayanagar',
    pincode: '560040',
    distanceNote: 'Bengaluru West',
    intro: 'On-site technician visits and hardware diagnostics for laptops and desktop systems in Vijayanagar.',
    doorstep: true,
    confirmed: true,
  },
  {
    slug: 'gnana-bharathi',
    name: 'Gnana Bharathi',
    pincode: '560056',
    distanceNote: 'Bengaluru West',
    intro: 'Hardware service desk assistance and doorstep pickup support for students, faculties, and residents in Gnana Bharathi.',
    doorstep: true,
    confirmed: true,
  },
  {
    slug: 'kumbalgodu',
    name: 'Kumbalgodu',
    pincode: '560074',
    distanceNote: 'Bengaluru West',
    intro: 'Industrial area and residential hardware support, commercial desktop repairs, and laptop servicing in Kumbalgodu.',
    doorstep: true,
    confirmed: true,
  },
  {
    slug: 'bidadi',
    name: 'Bidadi',
    pincode: '562109',
    distanceNote: 'Bengaluru West',
    intro: 'Industrial and commercial enterprise IT hardware support, laptop diagnostics, and pickup service in Bidadi.',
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
  const norm = slug.toLowerCase();
  return CONFIRMED_LOCATIONS.find(
    (a) =>
      a.slug === norm ||
      (norm === 'nagarabhavi' && a.slug === 'nagarbhavi') ||
      (norm === 'rajarajeshwari-nagar' && a.slug === 'rr-nagar')
  );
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

