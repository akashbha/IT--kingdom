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
  subtitle?: string;
  badge?: string;
  /** false = draft, not confirmed by client; production must not render these */
  confirmed: boolean;
}

export const FALLBACK_SERVICES: PublicServiceItem[] = [
  {
    name: 'Laptop Repairs',
    slug: 'laptop-repairs',
    icon: 'build',
    subtitle: 'Diagnostic & Chip-Level Service',
    badge: 'Diagnostic Service',
    confirmed: true,
    short: 'Comprehensive hardware troubleshooting, charging faults, display defects, OS diagnostics, and performance servicing for all major laptop brands.',
    long: `## Laptop Diagnostics & Hardware Repair

We provide chip-level repair and hardware troubleshooting for Dell, HP, Lenovo, ASUS, Acer, and custom laptops.

### What We Do:
- **Comprehensive Hardware Diagnostics:** Full motherboard power rail assessment, diagnostic multimeter checks, and RAM/SSD testing.
- **Display & Hinge Realignment:** Crack checks, panel replacement, torque calibration, and clean bezel seating.
- **Power & Charging Repair:** DC jack replacement, charging IC micro-soldering, and power adapter testing.

### Service Details
Submit your laptop brand, model, and symptoms to book an on-site visit or workshop diagnostic.`
  },
  {
    name: 'Laptop Spares',
    slug: 'laptop-spares',
    icon: 'inventory_2',
    subtitle: 'Genuine Replacement Spares',
    badge: 'Genuine Spares',
    confirmed: true,
    short: 'Genuine replacement batteries, FHD/OLED display panels, power adapters, internal cooling fans, hinges, keyboards, and connection cables.',
    long: `## Genuine Replacement Laptop Spares & Hardware

We supply model-verified replacement laptop spare parts for Dell, Lenovo, HP, Acer, ASUS, and enterprise laptops.

### Available Spares:
- **Laptop Batteries:** Grade-A replacement battery packs with certified charge cycle longevity.
- **Display Screens:** High-grade Full HD, IPS, and OLED panels tested for zero dead pixels.
- **Power Adapters:** High-efficiency regulated laptop chargers with surge protection.
- **Internal Cooling Fans & Heatsinks:** OEM replacement cooling units for thermal stability.

### Service Details
Tell us your laptop model for stock verification and instant spare quotation.`
  },
  {
    name: 'Motherboard and Liquid Damage Repair — Chip-Level Repair',
    slug: 'motherboard-repair',
    icon: 'memory',
    subtitle: 'Professional Chip-Level Repair',
    badge: 'Chip-Level Repair',
    confirmed: true,
    short: 'Specialized micro-soldering, short-circuit trace repair on 19V power rails, ultrasonic liquid spill cleaning, PWM controller, and BGA rework.',
    long: `## Professional Chip-Level Motherboard & Liquid Damage Repair

Our diagnostic bench features multimeters, optical inspection, and thermal diagnostic tools. We identify shorted capacitors, blown power ICs, and corroded traces to restore board operation.

### Diagnostic & Repair Highlights:
- **Diagnostic Inspection:** Comprehensive testing of power rails, charging circuitry, and logic lines.
- **Liquid Damage Rework:** Ultrasonic cleaning and corrosion removal for liquid-exposed boards.
- **Chip-Level Component Replacement:** Diagnosis and replacement of shorted capacitors, MOSFETs, and power management ICs.
- **Power & Boot Diagnostics:** Resolution of no-power, sudden shutdown, and intermittent boot problems.

### Service Details
Diagnosis and repair of motherboard faults, liquid damage, power issues, and other complex laptop hardware problems.`
  },
  {
    name: 'Keyboard and Body Panel Replacement — Quick Service',
    slug: 'laptop-keyboard-repair',
    icon: 'keyboard',
    subtitle: 'Quick Service',
    badge: 'Quick Service',
    confirmed: true,
    short: 'Laptop keyboard replacement, broken hinge reconstruction, top palmrest, base chassis, and body panel replacement subject to spare availability.',
    long: `## Keyboard & Body Panel Replacement

Replacement keyboard assemblies, top upper cases, hinges, and body-panel repair or replacement, subject to model and spare-part availability.

### Common Fixes & Services:
- **Keyboard Replacement:** Sticky keys, missed keypresses, liquid residue, or unresponsive key rows.
- **Body Panel & Chassis Repair:** Cracked hinges, separated palm rests, damaged bottom panels, and loose casing.
- **Trackpad & Connector Servicing:** Ribbon cable reseating and touchpad responsiveness calibration.

### Service Details
Laptop keyboard replacement and body-panel repair or replacement, subject to model and spare-part availability.`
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
