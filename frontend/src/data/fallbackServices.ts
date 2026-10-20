/**
 * FALLBACK SERVICE DEFINITIONS
 *
 * ⚠️  DRAFT / UNCONFIRMED — all entries have confirmed: false.
 *
 * These records were created from a design draft and have NOT been reviewed
 * by the client. They are used ONLY in development (import.meta.env.DEV).
 *
 * In production the site uses only the live Google Sheet
 * (?action=services). If the Sheet returns zero rows the site renders
 * a neutral "Tell us the problem" CTA block — these fallback rows are
 * never published.
 *
 * To promote a row to production: set it as Active in the Google Sheet.
 * The corresponding slug proposals are documented in services-seed.PROPOSAL.csv.
 */

export interface PublicServiceItem {
  name: string;
  slug: string;
  icon: string;
  short: string;
  long: string;
  /** false = draft, not confirmed by client; production must not render these */
  confirmed: boolean;
}

export const FALLBACK_SERVICES: PublicServiceItem[] = [
  {
    name: 'Laptop Screen Repair',
    slug: 'laptop-screen-repair',
    icon: 'laptop_chromebook',
    confirmed: false,
    short: 'Cracked OLED/FHD screens, flickering, dead vertical lines, or dim backlight. Quality replacement panels installed with care.',
    long: `## Display Replacement & Diagnostics

We provide display replacements for Apple MacBook, Dell, Lenovo ThinkPad, HP, ASUS, and Acer laptops.

### What We Do:
- **Display Inspection:** Screen crack inspection, dead pixel checks, and digitizer assessment.
- **Fitting & Assembly:** Hinge torque adjustment, chassis re-alignment, and clean bezel resealing.
- **Display Testing:** Color verification and brightness checks across multiple test backgrounds.

### Service Details
Tell us your laptop model and issue, and we will advise on compatible panel options and turnaround time.`
  },
  {
    name: 'Battery & Power Replacement',
    slug: 'laptop-battery-replacement',
    icon: 'battery_charging_full',
    confirmed: false,
    short: 'Battery replacements for swollen cells, rapid battery drain, degraded cycle counts, and charging diagnosis.',
    long: `## Battery Swaps & Charging Circuit Diagnostics

Degraded or swollen lithium-polymer batteries can impair trackpad movement or warp aluminum chassis. We test internal charge behavior and replace degraded cells with compatible battery packs.

### Key Diagnostics:
- Battery health status and runtime verification.
- Power adapter and charging port inspection.
- Safe removal and eco-friendly disposal of swollen cells.

### Service Details
Tell us your device brand and model for battery availability and replacement estimates.`
  },
  {
    name: 'Motherboard Repair',
    slug: 'motherboard-repair',
    icon: 'memory',
    confirmed: false,
    short: 'Hardware diagnostics for liquid damage, dead logic boards, shorted power rails, and boot issues.',
    long: `## Hardware Diagnostics & Board Repair

Our diagnostic bench features multimeters, optical inspection, and thermal diagnostic tools. We identify shorted capacitors, blown power ICs, and corroded traces to restore board operation.

### Diagnostic Services:
- Diagnostic inspection for power rails and charging circuitry.
- Ultrasonic cleaning for liquid-exposed boards.
- Diagnostic thermal tracing for short circuits.
- Circuit-level testing for MacBooks and Windows laptops.`
  },
  {
    name: 'CCTV Installation',
    slug: 'cctv-installation',
    icon: 'videocam',
    confirmed: false,
    short: 'IP camera arrays, NVR configuration, motion alerts, and remote live-streaming for homes, offices & warehouses.',
    long: `## CCTV Surveillance Setup & Configuration

End-to-end commercial surveillance design with high-definition IP camera equipment. Includes weatherproof outdoor cameras, indoor dome cameras, dedicated NVR storage, and mobile remote monitoring.

### Surveillance Highlights:
- High-definition night vision and wide-angle coverage.
- Motion detection alerts and scheduled storage recording.
- PoE network switch cabling with uninterruptible power supply support.`
  },
  {
    name: 'Network & Wi-Fi Setup',
    slug: 'network-and-wifi-setup',
    icon: 'hub',
    confirmed: false,
    short: 'Structured Cat6/fiber trunking, server rack installation, VLAN routing, and mesh Wi-Fi optimization.',
    long: `## Structured Cabling, Server Racks & Mesh Wi-Fi

Complete office IT infrastructure cabling. We organize server racks with patch panels, install high-performance wireless access points, and configure segmented networks for guest and office systems.

### Infrastructure Solutions:
- Cat6 gigabit structured trunking and terminal testing.
- Mesh Wi-Fi coverage across multi-room or multi-floor facilities.
- Router configuration, firewall setup, and bandwidth management.`
  },
  {
    name: 'Office IT Maintenance',
    slug: 'office-it-maintenance',
    icon: 'handshake',
    confirmed: false,
    short: 'Corporate IT maintenance agreements with scheduled preventative audits, on-site support, and dedicated technical assistance.',
    long: `## IT Maintenance & Fleet Support for Offices

Keep your business workstations, laptops, and networking hardware operating smoothly. Includes preventative cleaning, OS updates, hardware checks, and responsive technician support across Bengaluru.

### Plan Inclusions:
- Scheduled preventative hardware checks and internal dusting.
- Operating system cleanup and driver updates.
- Priority repair handling for office laptops and workstations.
- Itemized billing and GST invoices.`
  },
  {
    name: 'Data Backup & Recovery',
    slug: 'data-backup-and-recovery',
    icon: 'hard_drive',
    confirmed: false,
    short: 'Data retrieval from unreadable hard drives, corrupted SSDs, formatted partitions, and damaged storage drives.',
    long: `## Hard Drive & Flash Storage Data Retrieval

Data retrieval services for inaccessible hard drives, corrupted file systems, and accidental partition loss. Your sensitive business and personal data is handled with strict confidentiality.

### Policy & Handling:
- Transparent initial diagnostic evaluation.
- Sector-level disk imaging to prevent further platter wear.
- Client confidentiality maintained throughout retrieval.
- Handover on client-provided external storage media.`
  },
  {
    name: 'Laptop Keyboard Repair',
    slug: 'laptop-keyboard-repair',
    icon: 'keyboard',
    confirmed: false,
    short: 'Sticky keys, missed keypresses, liquid spillage, or unresponsive multi-touch trackpads.',
    long: `## Keyboard Replacement & Trackpad Servicing

Replacement keyboard assemblies and trackpad servicing with precision mounting. We restore comfortable keypress feedback and smooth trackpad cursor response.

### Common Fixes:
- Sticky, unresponsive, or physically broken keyboard keys.
- Liquid spillage residue cleaning and ribbon connector inspection.
- Trackpad alignment and touch responsiveness adjustments.`
  },
  {
    name: 'Laptop Cooling & Fan Service',
    slug: 'laptop-cooling-and-fan-service',
    icon: 'mode_fan',
    confirmed: false,
    short: 'Laptop overheating, fan noise, sudden thermal shutdowns, and clogged cooling vents.',
    long: `## Thermal Paste Application & Fan Cleaning

We disassemble laptop cooling assemblies, clear dust accumulation from heat sink fins, clean fan bearings, and apply high-grade thermal compound.

### Benefits:
- Noticeable reduction in operating temperatures.
- Quieter fan operation and reduced thermal throttling.
- Stable performance during intensive workloads and multitasking.`
  },
  {
    name: 'Office NAS Storage',
    slug: 'office-nas-storage',
    icon: 'dns',
    confirmed: false,
    short: 'Centralized network storage for teams with automated backup redundancy and folder permissions.',
    long: `## Network-Attached Storage (NAS) Setup

Local network storage setups for teams, media creators, and office workspaces. Automated snapshot backups and user access controls keep files organized and protected.

### Highlights:
- Mirrored RAID drive fault tolerance.
- User permission levels and scheduled backup tasks.
- Fast local network file sharing for office productivity.`
  }
];

/**
 * Returns only confirmed services.
 * In production this will always be empty (all confirmed: false).
 * The real service list comes from the live Google Sheet.
 */
export function getConfirmedFallbackServices(): PublicServiceItem[] {
  return FALLBACK_SERVICES.filter((s) => s.confirmed);
}
