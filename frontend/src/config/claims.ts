/**
 * Unconfirmed Claims & Capabilities Registry
 * 
 * Capability and promotional claim texts that the client has not explicitly confirmed.
 * All entries default to `confirmed: false`.
 * These are rendered only when `confirmed === true`.
 * Where hiding leaves a gap, components render neutral fallback wording
 * (e.g., "Tell us the problem and we will advise.")
 */

export interface ClaimItem {
  id: string;
  text: string;
  kind: 'capability' | 'claim';
  confirmed: boolean;
}

export const CLAIMS: Record<string, ClaimItem> = {
  'warranty-reliability-section': {
    id: 'warranty-reliability-section',
    text: 'Warranty & Reliability Section',
    kind: 'claim',
    confirmed: false,
  },
  'cctv-ai-features': {
    id: 'cctv-ai-features',
    text: 'Motion detection alerts and remote network access',
    kind: 'capability',
    confirmed: false,
  },
  // Specific unconfirmed phrases from audit
  'precision-micro-soldering': {
    id: 'precision-micro-soldering',
    text: 'precision soldering',
    kind: 'capability',
    confirmed: false,
  },
  'component-level-diagnostics': {
    id: 'component-level-diagnostics',
    text: 'component diagnostics',
    kind: 'capability',
    confirmed: false,
  },
  'power-rail-testing': {
    id: 'power-rail-testing',
    text: 'Power Rail Diagnostic Testing',
    kind: 'capability',
    confirmed: false,
  },
  'grade-a-panel-calibration': {
    id: 'grade-a-panel-calibration',
    text: 'Panel Calibration',
    kind: 'capability',
    confirmed: false,
  },
  'drive-inspection-recovery': {
    id: 'drive-inspection-recovery',
    text: 'Comprehensive Drive Inspection & Recovery',
    kind: 'capability',
    confirmed: false,
  },
  'priority-support': {
    id: 'priority-support',
    text: 'Priority Support',
    kind: 'claim',
    confirmed: false,
  },
  'official-gst-invoicing': {
    id: 'official-gst-invoicing',
    text: 'Official GST Invoicing',
    kind: 'claim',
    confirmed: false,
  },
  'tested-refurbished-hardware': {
    id: 'tested-refurbished-hardware',
    text: 'tested refurbished hardware',
    kind: 'claim',
    confirmed: false,
  },

  // Service & Hero Claims / Capabilities
  'footer-tagline': {
    id: 'footer-tagline',
    text: "Enterprise IT hardware supplier and laptop diagnostic center in Bengaluru.",
    kind: 'capability',
    confirmed: false,
  },
  'home-hero-headline': {
    id: 'home-hero-headline',
    text: 'Laptop Repairs, CCTV & Enterprise Hardware — Handled by Bengaluru’s Trusted IT Partner',
    kind: 'claim',
    confirmed: false,
  },
  'home-hero-subtitle': {
    id: 'home-hero-subtitle',
    text: 'Laptop repair, CCTV installation, high-speed networking, and IT hardware sales — engineered for homes, fast-growing offices, and enterprises across Bengaluru.',
    kind: 'capability',
    confirmed: false,
  },
  'home-quality-spares': {
    id: 'home-quality-spares',
    text: 'Tested Replacement Spares',
    kind: 'claim',
    confirmed: false,
  },
  'home-hardware-warranty': {
    id: 'home-hardware-warranty',
    text: 'Hardware Warranty Available',
    kind: 'claim',
    confirmed: false,
  },
  'badge-6m-warranty': {
    id: 'badge-6m-warranty',
    text: '6-Month Warranty',
    kind: 'claim',
    confirmed: false,
  },
  'badge-1y-warranty': {
    id: 'badge-1y-warranty',
    text: '1-Year Warranty',
    kind: 'claim',
    confirmed: false,
  },
  'badge-diagnostic-lab': {
    id: 'badge-diagnostic-lab',
    text: 'Diagnostic Bench',
    kind: 'capability',
    confirmed: false,
  },
  'badge-priority-support': {
    id: 'badge-priority-support',
    text: 'Priority Support',
    kind: 'claim',
    confirmed: false,
  },
  'service-motherboard-title': {
    id: 'service-motherboard-title',
    text: 'Motherboard Diagnostic & Repair',
    kind: 'capability',
    confirmed: false,
  },
  'service-motherboard-desc': {
    id: 'service-motherboard-desc',
    text: 'Board diagnostics and soldering for hardware issues.',
    kind: 'capability',
    confirmed: false,
  },
  'service-battery-compat': {
    id: 'service-battery-compat',
    text: 'Compatible battery swaps for swollen cells, fast draining, degraded cycle counts, and charging diagnosis.',
    kind: 'claim',
    confirmed: false,
  },
  'service-data-recovery-cleanroom': {
    id: 'service-data-recovery-cleanroom',
    text: 'Drive Inspection & Storage Recovery',
    kind: 'capability',
    confirmed: false,
  },
  'service-screen-compat': {
    id: 'service-screen-compat',
    text: 'We stock compatible display panels for Dell, Lenovo ThinkPad, HP, ASUS, and Acer laptops.',
    kind: 'claim',
    confirmed: false,
  },
  'service-screen-warranty': {
    id: 'service-screen-warranty',
    text: 'Screen replacements provided with itemized invoice and support against flickering or display defects.',
    kind: 'claim',
    confirmed: false,
  },
  'service-corporate-amc-title': {
    id: 'service-corporate-amc-title',
    text: 'Corporate AMC & On-Site Support',
    kind: 'claim',
    confirmed: false,
  },
  'home-hardware-tag': {
    id: 'home-hardware-tag',
    text: 'IT HARDWARE & SPARES',
    kind: 'claim',
    confirmed: false,
  },
  'home-refurbished-claim': {
    id: 'home-refurbished-claim',
    text: 'Tested commercial hardware backed by official GST tax invoices for input credit.',
    kind: 'claim',
    confirmed: false,
  },
  'home-gst-invoicing': {
    id: 'home-gst-invoicing',
    text: 'Official GST Invoicing Available',
    kind: 'claim',
    confirmed: false,
  },
  'home-comprehensive-warranty': {
    id: 'home-comprehensive-warranty',
    text: 'Comprehensive Service Support',
    kind: 'claim',
    confirmed: false,
  },
  'home-about-support': {
    id: 'home-about-support',
    text: 'From careful diagnostics to business IT support, we operate as an extension of your team.',
    kind: 'capability',
    confirmed: false,
  },
  'home-feat-spares': {
    id: 'home-feat-spares',
    text: 'Tested Spares & Service Support',
    kind: 'claim',
    confirmed: false,
  },
  'home-bga-techs': {
    id: 'home-bga-techs',
    text: 'Hardware Technicians',
    kind: 'capability',
    confirmed: false,
  },
  'home-experience-claim': {
    id: 'home-experience-claim',
    text: 'Experienced hardware engineering team providing component diagnostics for damaged boards.',
    kind: 'capability',
    confirmed: false,
  },
  'corporate-support-standard': {
    id: 'corporate-support-standard',
    text: 'On-Site Business Support',
    kind: 'claim',
    confirmed: false,
  },
  'corporate-support-priority': {
    id: 'corporate-support-priority',
    text: 'Priority Business Support',
    kind: 'claim',
    confirmed: false,
  },
  'corporate-support-critical': {
    id: 'corporate-support-critical',
    text: 'Critical Incident Support',
    kind: 'claim',
    confirmed: false,
  },
  'blog-author-role': {
    id: 'blog-author-role',
    text: 'Hardware Diagnostics Engineer',
    kind: 'capability',
    confirmed: false,
  },
  'blog-header-experience': {
    id: 'blog-header-experience',
    text: 'Written by experienced hardware engineers and network specialists in Bengaluru.',
    kind: 'capability',
    confirmed: false,
  },
  'faq-battery-service': {
    id: 'faq-battery-service',
    text: 'Laptop battery and display service times depend on component availability upon inspection.',
    kind: 'claim',
    confirmed: false,
  },
  'faq-gst-invoices': {
    id: 'faq-gst-invoices',
    text: 'Yes, commercial hardware sales and AMC contracts include official GST invoices with applicable HSN/SAC codes for input tax credit.',
    kind: 'claim',
    confirmed: false,
  },
  'contact-emergency-rework': {
    id: 'contact-emergency-rework',
    text: 'BENCH DIAGNOSTIC SERVICE',
    kind: 'capability',
    confirmed: false,
  },
  'claim-gst-itc': {
    id: 'claim-gst-itc',
    text: 'GST tax invoicing with 18% input tax credit reimbursement breakdown',
    kind: 'claim',
    confirmed: false,
  },
  'claim-doorstep-delivery': {
    id: 'claim-doorstep-delivery',
    text: 'Doorstep hardware delivery across Bengaluru',
    kind: 'claim',
    confirmed: false,
  },
  'claim-dedicated-account-managers': {
    id: 'claim-dedicated-account-managers',
    text: 'Dedicated corporate account managers',
    kind: 'claim',
    confirmed: false,
  },
  'claim-custom-volume-pricing': {
    id: 'claim-custom-volume-pricing',
    text: 'Custom B2B volume pricing',
    kind: 'claim',
    confirmed: false,
  },
  'claim-scheduled-delivery': {
    id: 'claim-scheduled-delivery',
    text: 'Scheduled multi-device delivery',
    kind: 'claim',
    confirmed: false,
  },
  'claim-specific-repairs-list': {
    id: 'claim-specific-repairs-list',
    text: 'List of specific repair services (screen, battery, motherboard)',
    kind: 'claim',
    confirmed: false,
  },
};

/**
 * Check if a claim has been verified and confirmed by the client.
 */
export function isClaimConfirmed(id: string): boolean {
  return CLAIMS[id]?.confirmed === true;
}

/**
 * Get claim text if confirmed; otherwise returns fallback neutral text.
 */
export function getClaim(id: string, fallback: string = ''): string {
  const claim = CLAIMS[id];
  return claim && claim.confirmed ? claim.text : fallback;
}
