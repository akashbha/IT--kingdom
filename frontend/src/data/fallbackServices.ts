export interface PublicServiceItem {
  name: string;
  slug: string;
  icon: string;
  short: string;
  long: string;
}

export const FALLBACK_SERVICES: PublicServiceItem[] = [
  {
    name: 'Laptop Screen Repair',
    slug: 'laptop-screen-repair',
    icon: 'laptop_chromebook',
    short: 'Cracked OLED/FHD screens, flickering, dead vertical lines, or dim backlight. Original panels installed with color calibration.',
    long: `## Original Display Replacement & Color Calibration

We stock original OEM display panels for Apple MacBook Retina, Dell XPS/Latitude, Lenovo ThinkPad, HP EliteBook, and high-refresh ASUS/Acer gaming laptops. 

### What We Do:
- **Display Inspection:** Zero dead pixel verification and touch digitizer assessment.
- **Precision Installation:** Hinge torque adjustment, chassis re-alignment, and dust-free bezel resealing.
- **Color Calibration:** TrueTone and ICC color profile calibration for designers and creators.

### Quality Guarantee
Every screen replacement comes with a comprehensive **6-month replacement warranty** against flickering, touch dropouts, or vertical banding. Same-day turnaround (2 - 4 hours) is available at our lab.`
  },
  {
    name: 'Battery & Power Replacement',
    slug: 'battery-power-replacement',
    icon: 'battery_charging_full',
    short: 'Swift OEM battery swaps for swollen cells, fast draining, degraded cycle counts, and charging IC power rail diagnosis.',
    long: `## Swift OEM Battery Swaps & Charging Circuit Diagnostics

Degraded or swollen lithium-polymer batteries can crack your trackpad or warp aluminum chassis. We test internal resistance, calibrate SMBus charge controllers, and swap cells using OEM battery packs.

### Key Diagnostics:
- Battery cycle count and health percentage verification.
- Power Management IC (PMIC) and USB Type-C Power Delivery controller diagnostics.
- Thermal sensor calibration and safe disposal of swollen cells.

### Peace of Mind
Includes a **1-Year Comprehensive Replacement Warranty** with zero swelling guarantee.`
  },
  {
    name: 'Motherboard Chip-Level Repair',
    slug: 'motherboard-chip-level-repair',
    icon: 'memory',
    short: 'Advanced BGA rework for liquid damage, dead logic boards, shorted power rails, and boot-looping MacBooks or gaming PCs.',
    long: `## Advanced BGA Rework & Liquid Damage Restoration

Our class-10,000 ESD-safe cleanroom lab features optical microscopes, infrared BGA rework stations, and thermal diagnostic cameras. We replace blown MOSFETs, shorted capacitors, EC/IO controllers, and VCORE power phases rather than forcing expensive board replacements.

### Lab Capabilities:
- Micro-soldering and BGA reballing for GPU/CPU/Chipsets.
- Ultrasonic chemical wash for liquid-corroded traces.
- Thermal camera short-circuit tracing down to 0.05V drops.
- Board schematic analysis for MacBook logic boards and PC motherboards.`
  },
  {
    name: 'Commercial CCTV & Surveillance',
    slug: 'commercial-cctv-surveillance',
    icon: 'videocam',
    short: '4K IP camera arrays, NVR configuration, AI person-detection alerts, and encrypted remote live-streaming for homes & warehouses.',
    long: `## Commercial 4K IP Surveillance & AI Monitoring

End-to-end commercial surveillance design with Hikvision, CP PLUS, and Dahua enterprise equipment. Includes weatherproof bullet cameras, 360° pan-tilt-zoom domes, dedicated Western Digital Purple NVR storage, and encrypted mobile remote monitoring.

### Surveillance Highlights:
- Ultra HD 4K night vision with Smart IR and color-at-night sensors.
- AI perimeter protection, tripwire alerts, and license plate recognition.
- PoE structured switch cabling with centralized uninterruptible power supply (UPS).`
  },
  {
    name: 'Enterprise Network & Wi-Fi Cabling',
    slug: 'enterprise-network-wifi-cabling',
    icon: 'hub',
    short: 'Structured fiber/Cat6 trunking, server rack installation, VLAN routing, and Cisco/Ubiquiti enterprise mesh Wi-Fi optimization.',
    long: `## Structured Cabling, Server Racks & Mesh Wi-Fi

Complete office IT infrastructure cabling. We organize server racks with cable management patch panels, install Cisco Catalyst and Ubiquiti UniFi enterprise access points with zero dead zones, and configure segmented VLANs for guest and corporate traffic.

### Infrastructure Solutions:
- Cat6 and Cat6A gigabit structured trunking with Fluke certification.
- Seamless mesh Wi-Fi roaming across multi-floor commercial facilities.
- Firewall setup, QoS traffic shaping, and redundant dual-WAN failover.`
  },
  {
    name: 'Corporate AMC & On-Site SLA',
    slug: 'corporate-amc-onsite-sla',
    icon: 'handshake',
    short: 'Annual Maintenance Contracts with dedicated on-site technicians, scheduled preventative audits, and priority hardware loaners.',
    long: `## Guaranteed 2-Hour SLA Maintenance for Corporate Fleets

Keep your engineering, operations, and leadership hardware running with zero downtime. Includes preventative quarterly thermal repasting, OS patch audits, immediate hardware swap loaners, and priority 2-hour technician dispatch across Bengaluru.

### Plan Inclusions:
- Dedicated account hardware manager.
- Free backup laptop loaners during major repairs.
- Quarterly preventative hardware cleaning, thermal re-pasting, and OS audits.
- 100% tax-deductible GST invoicing.`
  },
  {
    name: 'Data Recovery & Forensic Backup',
    slug: 'data-recovery-forensic-backup',
    icon: 'hard_drive',
    short: 'Deep sector recovery from clicking hard drives, corrupted SSD controllers, formatted partitions, and water-damaged NVMe modules.',
    long: `## Cleanroom Mechanical Platter & NAND Flash Recovery

Cleanroom head swaps, NAND chip-off extraction, and cryptographic bitstream recovery with strict Non-Disclosure Agreements (NDA). Your sensitive client and accounting data is treated with clinical confidentiality.

### Policy & Security:
- **No Data, No Recovery Fee** policy.
- ISO-compliant ESD cleanroom handling.
- Bit-by-bit cloning to preserve initial evidence.
- Encrypted handover on client-provided target storage.`
  },
  {
    name: 'Keyboard & Trackpad Overhaul',
    slug: 'keyboard-trackpad-overhaul',
    icon: 'keyboard',
    short: 'Sticky keys, missed keypresses, broken scissor mechanisms, liquid spillage, or unresponsive multi-touch glass trackpads.',
    long: `## Rivet-Precision Keyboard Replacement & Haptic Calibration

OEM backlit keyboard assemblies with precision rivet or screw mounting. We restore natural tactile response and calibrate haptic feedback on MacBook Force Touch trackpads.

### Common Fixes:
- Sticky, broken scissor, or butterfly key mechanisms.
- Liquid spillage residue removal and ribbon cable replacement.
- Glass trackpad re-centering and click sensitivity recalibration.`
  },
  {
    name: 'Thermal Overhaul & Fan Optimization',
    slug: 'thermal-overhaul-fan-optimization',
    icon: 'mode_fan',
    short: 'Aggressive thermal throttling, fan grinding noise, sudden shutdowns under load, and clogged copper heat pipes.',
    long: `## Thermal Grizzly Kryonaut Repasting & Microfin Ultrasonic Clean

We disassemble cooling shrouds, clean high-density microfins, replace degraded thermal pads with high-conductivity silicone, and apply enthusiast-grade Thermal Grizzly Kryonaut compound.

### Thermal Benchmark:
- 15°C to 25°C drop in peak thermal junction temperatures.
- Elimination of fan grinding noise and bearing wear.
- Sustained clock speeds during gaming, CAD rendering, and code compilation.`
  },
  {
    name: 'Office NAS & Local Cloud Storage',
    slug: 'office-nas-local-cloud-storage',
    icon: 'dns',
    short: 'Centralized high-speed storage for media agencies, architects, and engineering teams with automatic mirrored RAID redundancy.',
    long: `## 10GbE Synology & QNAP Local Private Cloud Storage

Say goodbye to slow public clouds. We set up 10GbE network-attached storage with Synology or QNAP systems, automatic Mac Time Machine / Windows snapshots, and role-based folder permissions.

### Highlights:
- Mirrored RAID 1, 5, or 10 fault tolerance.
- Multi-user ACL permissions and off-site encrypted ransomware sync.
- 10-Gigabit file transfers for high-bitrate video editing and CAD models.`
  }
];
