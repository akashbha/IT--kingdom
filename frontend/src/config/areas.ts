/**
 * Service Areas Configuration
 * 
 * Defines geographic coverage areas in Bengaluru for local SEO and service routing.
 * The client will populate verified areas here.
 * Only areas with `confirmed: true` are displayed on the website or included in sitemaps/prerendering.
 */

export interface AreaItem {
  slug: string;
  name: string;
  pincode?: string;
  distanceNote?: string;
  intro: string; // Unique, 80-120 words
  commonIssues: string[];
  doorstep: boolean;
  confirmed: boolean;
}

/**
 * Verified Bengaluru Service Areas
 * Kept empty initially per client instruction; populated as client confirms areas.
 */
export const SERVICE_AREAS: AreaItem[] = [];

/**
 * Returns only confirmed service areas.
 */
export function getConfirmedAreas(): AreaItem[] {
  return SERVICE_AREAS.filter((area) => area.confirmed);
}

/**
 * Retrieve area by URL slug.
 */
export function getAreaBySlug(slug: string): AreaItem | undefined {
  return SERVICE_AREAS.find((area) => area.slug === slug);
}
