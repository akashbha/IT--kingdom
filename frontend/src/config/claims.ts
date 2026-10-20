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
    text: 'Human-detection tripwires, remote smartphone app sync, and AI alerts',
    kind: 'capability',
    confirmed: false,
  },
  // Specific unconfirmed phrases from audit
  'precision-micro-soldering': {
    id: 'precision-micro-soldering',
    text: 'precision micro-soldering',
    kind: 'capability',
    confirmed: false,
  },
  'component-level-diagnostics': {
    id: 'component-level-diagnostics',
    text: 'component-level diagnostics',
    kind: 'capability',
    confirmed: false,
  },
  'oem-power-rail-testing': {
    id: 'oem-power-rail-testing',
    text: 'OEM Power Rail Certification Testing',
    kind: 'capability',
    confirmed: false,
  },
  'grade-a-panel-calibration': {
    id: 'grade-a-panel-calibration',
    text: 'Rigorous Grade-A Panel Calibration',
    kind: 'capability',
    confirmed: false,
  },
  'drive-inspection-recovery': {
    id: 'drive-inspection-recovery',
    text: 'Comprehensive Drive Inspection & Recovery',
    kind: 'capability',
    confirmed: false,
  },
  'priority-sla': {
    id: 'priority-sla',
    text: 'Priority SLA',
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
    text: "Bengaluru's premier enterprise IT hardware supplier and high-precision laptop chip-level diagnostic center.",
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
    text: 'Expert chip-level laptop repair, CCTV installation, high-speed networking, and genuine IT hardware sales — engineered for homes, fast-growing offices, and enterprises across Bengaluru.',
    kind: 'capability',
    confirmed: false,
  },
  'home-quality-spares': {
    id: 'home-quality-spares',
    text: 'Quality OEM Spares',
    kind: 'claim',
    confirmed: false,
  },
  'home-hardware-warranty': {
    id: 'home-hardware-warranty',
    text: 'Up to 1-Year Hardware Warranty',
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
  'badge-chip-level': {
    id: 'badge-chip-level',
    text: 'Chip-Level Lab',
    kind: 'capability',
    confirmed: false,
  },
  'badge-priority-sla': {
    id: 'badge-priority-sla',
    text: 'Priority SLA',
    kind: 'claim',
    confirmed: false,
  },
  'service-motherboard-title': {
    id: 'service-motherboard-title',
    text: 'Motherboard Chip-Level Repair',
    kind: 'capability',
    confirmed: false,
  },
  'service-motherboard-desc': {
    id: 'service-motherboard-desc',
    text: 'Micro-soldering and BGA reballing for GPU/CPU/Chipsets. Schematic-level board diagnostics.',
    kind: 'capability',
    confirmed: false,
  },
  'service-battery-oem': {
    id: 'service-battery-oem',
    text: 'Swift OEM battery swaps for swollen cells, fast draining, degraded cycle counts, and charging IC power rail diagnosis.',
    kind: 'claim',
    confirmed: false,
  },
  'service-data-recovery-cleanroom': {
    id: 'service-data-recovery-cleanroom',
    text: 'Cleanroom Mechanical Platter & NAND Flash Recovery',
    kind: 'capability',
    confirmed: false,
  },
  'service-screen-oem': {
    id: 'service-screen-oem',
    text: 'We stock original OEM display panels for Apple MacBook Retina, Dell XPS/Latitude, Lenovo ThinkPad, HP EliteBook, and high-refresh ASUS/Acer gaming laptops.',
    kind: 'claim',
    confirmed: false,
  },
  'service-screen-warranty': {
    id: 'service-screen-warranty',
    text: 'Every screen replacement comes with a comprehensive 6-month replacement warranty against flickering, touch dropouts, or vertical banding.',
    kind: 'claim',
    confirmed: false,
  },
  'service-corporate-amc-title': {
    id: 'service-corporate-amc-title',
    text: 'Corporate AMC & On-Site SLA',
    kind: 'claim',
    confirmed: false,
  },
  'home-genuine-hardware-tag': {
    id: 'home-genuine-hardware-tag',
    text: 'GENUINE IT HARDWARE',
    kind: 'claim',
    confirmed: false,
  },
  'home-refurbished-claim': {
    id: 'home-refurbished-claim',
    text: 'New and tested refurbished hardware backed by hardware warranty and official GST tax invoices for seamless input credit.',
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
    text: 'Up to 1-Year Comprehensive Warranty',
    kind: 'claim',
    confirmed: false,
  },
  'home-about-sla': {
    id: 'home-about-sla',
    text: 'From micro-soldering precision to robust corporate SLAs, we operate as an extension of your own engineering team.',
    kind: 'capability',
    confirmed: false,
  },
  'home-feat-genuine': {
    id: 'home-feat-genuine',
    text: 'Genuine Parts & 1-Year Warranty',
    kind: 'claim',
    confirmed: false,
  },
  'home-bga-techs': {
    id: 'home-bga-techs',
    text: 'BGA & Chip-Level Techs',
    kind: 'capability',
    confirmed: false,
  },
  'home-experience-claim': {
    id: 'home-experience-claim',
    text: '12+ years of hardware engineering experience. Component-level diagnostics and precision micro-soldering for damaged logic boards.',
    kind: 'capability',
    confirmed: false,
  },
  'corporate-sla-4h': {
    id: 'corporate-sla-4h',
    text: '4-Hour On-Site SLA',
    kind: 'claim',
    confirmed: false,
  },
  'corporate-sla-priority': {
    id: 'corporate-sla-priority',
    text: 'Priority Rapid Response SLA',
    kind: 'claim',
    confirmed: false,
  },
  'corporate-sla-1h': {
    id: 'corporate-sla-1h',
    text: '1-Hour Critical Emergency SLA',
    kind: 'claim',
    confirmed: false,
  },
  'blog-author-role': {
    id: 'blog-author-role',
    text: 'Senior Micro-soldering Engineer',
    kind: 'capability',
    confirmed: false,
  },
  'blog-header-experience': {
    id: 'blog-header-experience',
    text: 'Written by senior chip-level micro-soldering engineers and network architects with 12+ years of bench diagnostics experience in Bengaluru.',
    kind: 'capability',
    confirmed: false,
  },
  'faq-oem-battery': {
    id: 'faq-oem-battery',
    text: 'Most OEM laptop batteries and standard FHD/OLED displays are replaced in 45 minutes to 3 hours on the same day at our Indiranagar and Chandra Layout Hubs.',
    kind: 'claim',
    confirmed: false,
  },
  'faq-gst-invoices': {
    id: 'faq-gst-invoices',
    text: 'Yes, all new and refurbished hardware sales and AMC contracts include official GST invoices with applicable HSN/SAC codes for input tax credit claiming.',
    kind: 'claim',
    confirmed: false,
  },
  'contact-emergency-rework': {
    id: 'contact-emergency-rework',
    text: 'EMERGENCY CHIP-LEVEL REWORK',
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
