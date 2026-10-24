/**
 * IT Kingdom Bengaluru — Comprehensive Service Metadata & Local SEO Engine
 * Provides structured What We Fix, 3-Step Process, Brands Serviced, Service Areas,
 * and 5-8 FAQs per service category to power Google Map Pack & Local SEO rankings.
 */

export interface DetailedServiceMeta {
  slug: string;
  category: string;
  name: string;
  seoTitle: string;
  locationHeadline: string;
  shortDesc: string;
  fullDesc: string;
  whatWeFix: string[];
  howItWorks: { step: string; title: string; desc: string }[];
  brandsServiced: string[];
  serviceAreas: string[];
  faqs: { question: string; answer: string }[];
}

export const DETAILED_SERVICES_MAP: Record<string, DetailedServiceMeta> = {
  'laptop-screen-repair': {
    slug: 'laptop-screen-repair',
    category: 'Laptop Repair',
    name: 'Laptop Screen Repair',
    seoTitle: 'Laptop Screen Repair in Kengeri | IT Kingdom Bengaluru',
    locationHeadline: 'Laptop Screen Repair in Kengeri — Same-Day, Genuine Parts',
    shortDesc: 'Certified IPS, OLED, and FHD replacement screens for all laptop brands with zero dead pixel guarantee.',
    fullDesc: 'Cracked, flickering, or dim laptop display? IT Kingdom delivers precision laptop screen replacement across Kengeri and Bengaluru West. Our cleanroom-trained technicians test EDP cable pinouts, inverter lines, and refresh rates before installation.',
    whatWeFix: [
      'Cracked or physically shattered display panels',
      'Flickering screen and horizontal / vertical color lines',
      'Completely black screen with working power lights',
      'Backlight burnout, dim display, or stage-light effects',
      'Loose or damaged display flex cables and hinge strain',
    ],
    howItWorks: [
      { step: '01', title: 'Call or WhatsApp', desc: 'Share your laptop make and screen symptoms with our Kengeri desk.' },
      { step: '02', title: 'Inspection', desc: 'Our technician verifies panel part number and connector pinout.' },
      { step: '03', title: 'Same-Day Replacement', desc: 'Screen installed in our ESD-safe cleanroom and delivered back same day.' },
    ],
    brandsServiced: ['Dell', 'HP', 'Lenovo', 'Apple MacBook', 'ASUS', 'Acer', 'MSI'],
    serviceAreas: ['Kengeri', 'Nagarbhavi', 'RR Nagar', 'Ullal', 'Kumbalgodu', 'Bengaluru West'],
    faqs: [
      {
        question: 'How long does a laptop screen replacement take?',
        answer: 'Most standard Full HD IPS screens (14-inch and 15.6-inch) are replaced within 2 to 4 hours on the same day when brought to our Kengeri service facility.',
      },
      {
        question: 'Are replacement screens covered by warranty?',
        answer: 'Yes, all replacement screens installed by IT Kingdom carry up to 1-Year replacement warranty against manufacturing defects and lines.',
      },
      {
        question: 'Do you offer doorstep pickup for laptop screen repairs in Bengaluru?',
        answer: 'Yes, our technicians provide doorstep pickup across Kengeri, Nagarbhavi, RR Nagar, Ullal, and nearby Bengaluru West neighbourhoods.',
      },
      {
        question: 'Can you replace Apple MacBook retina display assemblies?',
        answer: 'Yes, we replace retina display panels and full top-lid assemblies for MacBook Air and MacBook Pro with genuine color gamut calibration.',
      },
      {
        question: 'Will changing the screen delete my personal data?',
        answer: 'No. Screen replacement is strictly an external hardware repair and does not affect your hard drive, operating system, or stored personal files.',
      },
    ],
  },

  'laptop-battery-replacement': {
    slug: 'laptop-battery-replacement',
    category: 'Laptop Repair',
    name: 'Laptop Battery Replacement',
    seoTitle: 'Laptop Battery Replacement in Kengeri | IT Kingdom Bengaluru',
    locationHeadline: 'Laptop Battery Replacement in Kengeri — 1-Year Warranty, Genuine OEM',
    shortDesc: 'Certified Grade-A battery cells with safety circuit protection for Dell, HP, Lenovo, ASUS, and Apple laptops.',
    fullDesc: 'Experiencing rapid battery drain, sudden shutdowns, or a swollen trackpad? Our battery replacement service provides verified OEM-spec batteries with smart battery telemetry and safe disposal of degraded lithium-ion cells.',
    whatWeFix: [
      'Battery not holding charge or draining in under 30 minutes',
      'Swollen battery causing trackpad or bottom chassis to bulge',
      '"Plugged in, not charging" or 0% charging loop errors',
      'Laptop shuts down immediately when unplugged from AC wall adapter',
      'BIOS battery health alert: "Battery degraded / needs replacement"',
    ],
    howItWorks: [
      { step: '01', title: 'Model Check', desc: 'Provide your laptop model number or battery part code.' },
      { step: '02', title: 'Battery Health Scan', desc: 'We test charging circuit and current mAh capacity on-site.' },
      { step: '03', title: 'Safe Installation', desc: 'Installed with proper calibration and 1-Year warranty card issued.' },
    ],
    brandsServiced: ['Dell', 'HP', 'Lenovo ThinkPad', 'Apple MacBook', 'ASUS', 'Acer', 'Samsung'],
    serviceAreas: ['Kengeri', 'Nagarbhavi', 'RR Nagar', 'Ullal', 'Kumbalgodu', 'Bengaluru West'],
    faqs: [
      {
        question: 'How do I know if my laptop battery is swollen?',
        answer: 'If your touchpad is lifting, the keyboard deck feels tight, or the bottom cover is bulging, turn off the laptop immediately and book battery replacement to avoid cell puncture.',
      },
      {
        question: 'What warranty comes with a new laptop battery?',
        answer: 'All laptop batteries supplied by IT Kingdom include an official 1-Year replacement warranty against sudden capacity drops or charge failure.',
      },
      {
        question: 'Do you replace internal built-in batteries as well as removable ones?',
        answer: 'Yes, we service both internal sealed li-polymer pouch batteries and external click-in battery packs.',
      },
      {
        question: 'How long will the new replacement battery last?',
        answer: 'Our Grade-A OEM batteries typically deliver 500 to 800 charge cycles, providing 3 to 4 years of typical usage.',
      },
      {
        question: 'Do you provide GST invoices for battery purchases?',
        answer: 'Yes, every battery purchase is backed by an official tax invoice with 18% GST input credit support.',
      },
    ],
  },

  'motherboard-repair': {
    slug: 'motherboard-repair',
    category: 'Laptop Repair',
    name: 'Motherboard & Liquid Damage Repair',
    seoTitle: 'Laptop Motherboard Repair in Kengeri | IT Kingdom Bengaluru',
    locationHeadline: 'Laptop Motherboard & Chip-Level Repair in Kengeri — Cleanroom Bench',
    shortDesc: 'Micro-soldering, short-circuit trace repair on 19V power rails, ultrasonic liquid spill cleaning, and BGA rework.',
    fullDesc: 'When other service centers declare your laptop "dead" and suggest an expensive board replacement, IT Kingdom fixes it at component level. Our cleanroom bench engineers trace schematics, isolate shorted capacitors, and replace damaged PWM controllers.',
    whatWeFix: [
      'Dead laptop showing zero power lights or charging indications',
      'Liquid spill damage: coffee, tea, water, or moisture corrosion',
      'Short circuits on 19V main power rail or 3.3V/5V standby rails',
      'Laptop powers on for 2 seconds and immediately cuts off',
      'Overheating motherboard causing sudden thermal shutdowns',
    ],
    howItWorks: [
      { step: '01', title: 'Cleanroom Intake', desc: 'Device opened under ESD-safe cleanroom conditions.' },
      { step: '02', title: 'Multimeter Schematics Tracing', desc: 'Power rails mapped to locate shorted components and corroded traces.' },
      { step: '03', title: 'Micro-Soldering & Ultrasonic Wash', desc: 'Precision component rework followed by 24-hour thermal stress test.' },
    ],
    brandsServiced: ['Dell', 'HP', 'Lenovo', 'Apple MacBook', 'ASUS ROG', 'Acer Predator', 'Alienware'],
    serviceAreas: ['Kengeri', 'Nagarbhavi', 'RR Nagar', 'Ullal', 'Kumbalgodu', 'Bengaluru West'],
    faqs: [
      {
        question: 'What should I do immediately after spilling water on my laptop?',
        answer: 'Turn off the laptop immediately, disconnect the charger, and DO NOT turn it back on. Bring it to our Kengeri cleanroom bench for ultrasonic cleaning before corrosion eats through board traces.',
      },
      {
        question: 'Can chip-level repair save money compared to board replacement?',
        answer: 'Yes, component-level motherboard repair typically saves 65% to 80% compared to purchasing a complete new motherboard from an authorized brand center.',
      },
      {
        question: 'What warranty is provided on motherboard repairs?',
        answer: 'All motherboard component repairs include a 90-day warranty covering the serviced circuitry and power rails.',
      },
      {
        question: 'Do you service gaming laptop motherboards with dedicated GPUs?',
        answer: 'Yes, we regularly repair ASUS ROG, Acer Predator, Lenovo Legion, and Dell Alienware gaming motherboards with GPU VRM failures.',
      },
      {
        question: 'How long does chip-level diagnosis take?',
        answer: 'Initial bench diagnostic evaluation is completed within 24 to 48 hours, followed by prompt component replacement.',
      },
    ],
  },

  'laptop-keyboard-repair': {
    slug: 'laptop-keyboard-repair',
    category: 'Laptop Repair',
    name: 'Keyboard & Body Panel Replacement',
    seoTitle: 'Laptop Keyboard Repair in Bengaluru | IT Kingdom',
    locationHeadline: 'Laptop Keyboard & Body Panel Replacement in Kengeri — Quick Service',
    shortDesc: 'Backlit keyboard replacement, broken hinge reconstruction, and top palmrest chassis repairs.',
    fullDesc: 'Sticky keys, broken hinges pulling the bezel apart, or broken palmrests? IT Kingdom provides factory-spec keyboard replacements and brass threaded-insert hinge reconstruction that prevents future chassis cracking.',
    whatWeFix: [
      'Individual non-working keys or typing repeating characters',
      'Liquid-damaged sticky keyboard mechanisms',
      'Broken hinge pulling display bezel away from bottom chassis',
      'Cracked bottom base or damaged top palmrest casing',
      'Backlit keyboard illumination failure',
    ],
    howItWorks: [
      { step: '01', title: 'Inspection', desc: 'Inspect layout (US/UK) and hinge anchor points.' },
      { step: '02', title: 'Precision Fit', desc: 'Install OEM backlit keyboard and re-anchor metal hinges.' },
      { step: '03', title: 'Torque Calibration', desc: 'Calibrate hinge opening resistance and test all 104 key switches.' },
    ],
    brandsServiced: ['Dell Latitude / Inspiron', 'HP Pavilion / EliteBook', 'Lenovo ThinkPad / IdeaPad', 'ASUS ZenBook', 'Apple MacBook'],
    serviceAreas: ['Kengeri', 'Nagarbhavi', 'RR Nagar', 'Ullal', 'Kumbalgodu', 'Bengaluru West'],
    faqs: [
      {
        question: 'Can you repair a broken laptop hinge without replacing the entire screen?',
        answer: 'Yes. In 90% of cases we reconstruct the broken plastic screw standoffs using reinforced brass threaded inserts, saving the cost of a full screen assembly.',
      },
      {
        question: 'Do you have backlit keyboards in stock?',
        answer: 'Yes, we stock OEM backlit and non-backlit keyboards for leading Dell, Lenovo, HP, and ASUS models.',
      },
      {
        question: 'How long does a keyboard replacement take?',
        answer: 'Standard laptop keyboards are replaced within 2 to 3 hours.',
      },
      {
        question: 'Is there a warranty on replacement keyboards?',
        answer: 'Yes, replacement keyboards carry a 6-month to 1-year replacement warranty.',
      },
      {
        question: 'Can individual keycaps be fixed if only one plastic hinge snapped?',
        answer: 'If the scissor clip is intact we can often source the matching keycap. If the membrane is unresponsive, keyboard replacement is advised.',
      },
    ],
  },

  'data-recovery': {
    slug: 'data-recovery',
    category: 'Data Recovery',
    name: 'Data Recovery & Storage Restoration',
    seoTitle: 'Data Recovery Service in Bengaluru | IT Kingdom',
    locationHeadline: 'Hard Drive & SSD Data Recovery in Bengaluru — Safe Cleanroom Extraction',
    shortDesc: 'Recovery from clicking HDDs, unreadable NVMe SSDs, corrupted partitions, and formatted external drives.',
    fullDesc: 'Losing business accounts, family photos, or critical codebases is stressful. IT Kingdom provides safe data recovery from mechanical hard drives, encrypted drives, formatted SSDs, and crashed NAS arrays with strict confidentiality NDAs.',
    whatWeFix: [
      'Clicking, beeping, or undetected mechanical hard drives',
      'Dead or unreadable NVMe / SATA SSD drives',
      'Accidentally formatted drives or deleted OS partitions',
      'Corrupted external USB hard drives asking to be formatted',
      'Ransomware-encrypted or partition-damaged file systems',
    ],
    howItWorks: [
      { step: '01', title: 'Non-Destructive Diagnostic', desc: 'Drive imaged in read-only mode to prevent head damage.' },
      { step: '02', title: 'Sector Recovery', desc: 'Advanced firmware patching and sector-by-sector extraction.' },
      { step: '03', title: 'Secure Handover', desc: 'Data transferred to an encrypted drive with confidentiality sign-off.' },
    ],
    brandsServiced: ['Seagate', 'Western Digital', 'Samsung EVO', 'Crucial', 'SanDisk', 'Kingston', 'Toshiba'],
    serviceAreas: ['Kengeri', 'Nagarbhavi', 'RR Nagar', 'Ullal', 'Bengaluru West', 'Pan-Bengaluru'],
    faqs: [
      {
        question: 'Can data be recovered if my hard drive is clicking?',
        answer: 'Yes. Stop powering on the clicking drive immediately to prevent platter scratches. Bring it to our bench for safe head assembly and firmware recovery.',
      },
      {
        question: 'Is my confidential data kept private?',
        answer: 'Yes. We sign non-disclosure agreements (NDAs) for corporate clients and strictly wipe all diagnostic mirror clones after customer verification.',
      },
      {
        question: 'What is your data recovery success rate?',
        answer: 'Our diagnostic extraction success rate exceeds 92% on logical corruptions and undamaged platter drives.',
      },
      {
        question: 'Can you recover data from water-damaged laptops?',
        answer: 'Yes, we remove the internal NVMe or SATA drive and recover raw data safely via hardware write-blockers.',
      },
      {
        question: 'How long does data recovery take?',
        answer: 'Logical data recovery takes 24 to 48 hours. Physical head repairs on mechanical drives take 3 to 5 business days.',
      },
    ],
  },

  'cctv-installation': {
    slug: 'cctv-installation',
    category: 'CCTV Installation',
    name: 'CCTV & Security Installation',
    seoTitle: 'CCTV Installation in Kengeri Bengaluru | IT Kingdom',
    locationHeadline: 'Office & Home CCTV Installation in Bengaluru West — 4K IP & Remote View',
    shortDesc: 'Commercial and residential CCTV systems, PoE arrays, night-vision cameras, and mobile remote monitoring.',
    fullDesc: 'Secure your office, showroom, warehouse, or residence with commercial-grade surveillance from IT Kingdom. We design, cable, install, and configure high-definition IP cameras, NVRs, and remote mobile viewing with zero blind spots.',
    whatWeFix: [
      'CCTV cameras showing "No Video" or black screen signals',
      'Hard drive recording failure or NVR error beeping',
      'Mobile app remote viewing offline or Wi-Fi disconnection',
      'Burnt power supplies, damaged coax, or severed Cat6 cable lines',
      'Night-vision infrared LED burnout or foggy lenses',
    ],
    howItWorks: [
      { step: '01', title: 'Site Survey', desc: 'We assess coverage angles, lighting conditions, and cable routes.' },
      { step: '02', title: 'Structured Cabling', desc: 'Neat concealed Cat6 cabling and weather-proof camera mounting.' },
      { step: '03', title: 'NVR & Mobile Setup', desc: 'Configure recording schedule and setup secure smartphone viewing.' },
    ],
    brandsServiced: ['CP PLUS', 'Hikvision', 'Dahua', 'Honeywell', 'Ubiquiti UniFi'],
    serviceAreas: ['Kengeri', 'Nagarbhavi', 'RR Nagar', 'Ullal', 'Kumbalgodu', 'Bidadi'],
    faqs: [
      {
        question: 'Can I view my CCTV footage on my phone when away from the office?',
        answer: 'Yes. We configure secure mobile cloud apps (Hik-Connect / gCMOB) allowing live viewing and playback from any smartphone.',
      },
      {
        question: 'How many days of video recording does the hard drive store?',
        answer: 'Depending on camera resolution (2MP, 4MP, or 4K) and hard drive size (1TB to 8TB), storage typically holds 15 to 45 days of continuous footage with H.265+ compression.',
      },
      {
        question: 'Do you provide on-site repair for existing CCTV setups?',
        answer: 'Yes. We diagnose and repair non-functioning cameras, replace faulty power supply units (SMPS), and fix offline NVRs.',
      },
      {
        question: 'What is the warranty on new CCTV cameras and recorders?',
        answer: 'All Hikvision and CP PLUS equipment carries a 2-Year official manufacturer replacement warranty with 1-Year on-site service support.',
      },
      {
        question: 'Do you install CCTV for apartment societies and commercial buildings?',
        answer: 'Yes, we handle large multi-camera projects with fiber optic backbones and centralized security guard room monitoring.',
      },
    ],
  },

  'network-setup': {
    slug: 'network-setup',
    category: 'Network Setup',
    name: 'Enterprise Wi-Fi & Network Setup',
    seoTitle: 'Office Network Setup in Bengaluru | IT Kingdom',
    locationHeadline: 'Office Wi-Fi & Structured Network Cabling in Bengaluru — Gigabit & Mesh',
    shortDesc: 'Structured Cat6 LAN cabling, managed switches, UniFi mesh Wi-Fi access points, and firewall routers.',
    fullDesc: 'Eliminate office dead zones, slow file transfers, and dropped video calls. IT Kingdom delivers end-to-end network architecture for growing companies, developer studios, and homes across Bengaluru.',
    whatWeFix: [
      'Frequent Wi-Fi drops, dead zones, and slow transfer speeds',
      'Messy network server racks and unlabeled patch panels',
      'Office bandwidth bottlenecks and unmanaged IP conflicts',
      'NAS storage file access errors across the local network',
      'Dual-WAN failover router setup for uninterrupted internet',
    ],
    howItWorks: [
      { step: '01', title: 'Bandwidth Audit', desc: 'Assess concurrent users, device density, and coverage footprint.' },
      { step: '02', title: 'Structured Termination', desc: 'Run shielded Cat6 cabling, install server rack & patch panels.' },
      { step: '03', title: 'Optimization & Speed Testing', desc: 'Configure seamless mesh roaming, VLANs, and firewall rules.' },
    ],
    brandsServiced: ['Cisco', 'Ubiquiti UniFi', 'TP-Link Omada', 'MikroTik', 'D-Link', 'Netgear'],
    serviceAreas: ['Kengeri', 'Nagarbhavi', 'RR Nagar', 'Ullal', 'Bengaluru West', 'Pan-Bengaluru'],
    faqs: [
      {
        question: 'What is structured Cat6 cabling and why does our office need it?',
        answer: 'Structured cabling uses certified Cat6 cables terminated into patch panels, ensuring gigabit transmission speeds (up to 10 Gbps) and eliminating messy tangled cables.',
      },
      {
        question: 'Can you set up two internet connections for automatic failover?',
        answer: 'Yes. We configure dual-WAN routers (e.g. Airtel + Jio) so if one ISP fails, your office automatically switches to the backup line without interrupting work.',
      },
      {
        question: 'Do you configure VLANs for office guest networks and billing systems?',
        answer: 'Yes, we isolate visitor Wi-Fi from internal accounting systems and servers using secure 802.1Q VLANs.',
      },
      {
        question: 'How many access points does a 3,000 sq ft office need?',
        answer: 'Typically 2 to 3 enterprise ceiling access points (like Ubiquiti UniFi U6) provide full coverage for 50+ concurrent laptop and smartphone clients.',
      },
      {
        question: 'Do you offer network maintenance contracts for offices?',
        answer: 'Yes, our corporate AMC includes proactive router updates, firewall monitoring, and priority engineer response.',
      },
    ],
  },

  'printer-service': {
    slug: 'printer-service',
    category: 'Printer Service',
    name: 'Laser & Tank Printer Repair',
    seoTitle: 'Printer Repair Service in Kengeri Bengaluru | IT Kingdom',
    locationHeadline: 'Laser & Tank Printer Repair in Kengeri — Same-Day Service & Spares',
    shortDesc: 'Roller replacement, laser toner cartridge fixing, printhead unclogging, and logic board repair.',
    fullDesc: 'Paper jams, blank pages, smudged printouts, or Wi-Fi offline errors? IT Kingdom services HP, Canon, Epson, and Brother laser and ink-tank printers with genuine replacement rollers, gears, and logic boards.',
    whatWeFix: [
      'Frequent paper jams, double sheet feeding, or paper pickup errors',
      'Faded printouts, vertical black streaks, or toner smudging',
      'Epson / Canon ink tank printhead clogging and missing colors',
      'Printer logic board errors (5B00, service required warnings)',
      'Network printer offline or USB communication failures',
    ],
    howItWorks: [
      { step: '01', title: 'Intake Diagnosis', desc: 'Inspect rollers, laser scanner, and printhead nozzles.' },
      { step: '02', title: 'Precision Servicing', desc: 'Ultrasonic printhead cleaning and OEM pickup roller replacement.' },
      { step: '03', title: '50-Page Print Test', desc: 'Alignment calibration and thorough continuous print testing.' },
    ],
    brandsServiced: ['HP LaserJet', 'Epson EcoTank', 'Canon imageCLASS / PIXMA', 'Brother'],
    serviceAreas: ['Kengeri', 'Nagarbhavi', 'RR Nagar', 'Ullal', 'Kumbalgodu', 'Bengaluru West'],
    faqs: [
      {
        question: 'Why does my printer keep picking up multiple sheets at once?',
        answer: 'This is caused by a worn-out separation pad or dried pickup rollers. We replace the rubber rollers to restore single-sheet feed.',
      },
      {
        question: 'Can you fix clogged printheads on Epson EcoTank printers?',
        answer: 'Yes, we use specialized chemical flushing and ultrasonic nozzle cleaning to restore clear prints without replacing the expensive printhead.',
      },
      {
        question: 'Do you service commercial laser printers on-site?',
        answer: 'Yes, our technicians visit offices in Bengaluru West for laser printer servicing, fuser roller replacement, and toner maintenance.',
      },
      {
        question: 'Is it worth repairing an older laser printer?',
        answer: 'Heavy-duty laser printers (like HP 1020, 1005, M1136) are built to last and are highly economical to service compared to newer models.',
      },
      {
        question: 'What warranty is provided on printer repairs?',
        answer: 'All printer spare replacements include a 3-month operational warranty.',
      },
    ],
  },

  'corporate-amc': {
    slug: 'corporate-amc',
    category: 'Corporate AMC',
    name: 'Corporate IT Maintenance (AMC)',
    seoTitle: 'Corporate IT AMC in Bengaluru | IT Kingdom',
    locationHeadline: 'Corporate IT Annual Maintenance Contracts in Bengaluru — Priority SLA',
    shortDesc: 'Comprehensive preventive maintenance, on-site engineer dispatch, priority SLAs, and hardware lifecycle support.',
    fullDesc: 'Downtime costs businesses thousands of rupees per hour. IT Kingdom provides dependable Annual Maintenance Contracts (AMC) for startups, clinics, corporate offices, and institutions across Bengaluru with dedicated account managers and fast SLA response.',
    whatWeFix: [
      'Preventive scheduled cleaning and thermal servicing for desktop/laptop fleets',
      'Antivirus, operating system patch deployment, and network security updates',
      'Emergency technician dispatch for hardware breakdowns with standby loaner laptops',
      'Server backup verification, NAS storage health checks, and UPS testing',
      'GST-compliant IT asset auditing and e-waste disposal certification',
    ],
    howItWorks: [
      { step: '01', title: 'Infrastructure Audit', desc: 'Comprehensive audit of all workstations, printers, and network gear.' },
      { step: '02', title: 'SLA Definition', desc: 'Customized contract with guaranteed 2-hour or 4-hour response SLAs.' },
      { step: '03', title: 'Active Management', desc: 'Monthly preventive visits, unlimited emergency visits, and SLA reporting.' },
    ],
    brandsServiced: ['Dell', 'HP', 'Lenovo', 'Apple', 'Cisco', 'Fortinet', 'Synology'],
    serviceAreas: ['Bengaluru West', 'Kengeri', 'Nagarbhavi', 'RR Nagar', 'Electronic City', 'Whitefield', 'Pan-Bengaluru'],
    faqs: [
      {
        question: 'What is included in an IT Kingdom Corporate AMC?',
        answer: 'Our AMC includes regular preventive maintenance, unlimited emergency breakdown visits, network troubleshooting, printer support, antivirus patch management, and temporary standby hardware during repairs.',
      },
      {
        question: 'What are your emergency response times (SLAs)?',
        answer: 'We provide 2-hour emergency response for critical network/server issues and 4-hour response for standard desktop/laptop tickets.',
      },
      {
        question: 'Can you provide loaner laptops if an employee machine requires bench repair?',
        answer: 'Yes, our AMC plans include temporary standby laptops so employee productivity is never interrupted during component repairs.',
      },
      {
        question: 'Do you offer monthly payment options for corporate AMCs?',
        answer: 'Yes, we offer quarterly, bi-annual, and annual billing with full 18% GST input credit invoicing.',
      },
      {
        question: 'How do employees raise IT support tickets?',
        answer: 'Employees can raise support tickets via dedicated WhatsApp channel, phone hotline, or online ticket submission.',
      },
    ],
  },

  'on-site-support': {
    slug: 'on-site-support',
    category: 'On-Site Support',
    name: 'On-Site Diagnostic & Support',
    seoTitle: 'Doorstep Computer Support in Bengaluru | IT Kingdom',
    locationHeadline: 'On-Site IT Technician Support in Bengaluru — Rapid Doorstep Dispatch',
    shortDesc: 'Experienced hardware engineers dispatched directly to your doorstep for home and office troubleshooting.',
    fullDesc: 'Too busy to visit a service center? IT Kingdom brings the workbench to your doorstep. Our technicians carry diagnostic kits, replacement spares, and testing tools directly to your home or office across Bengaluru West.',
    whatWeFix: [
      'Desktop PC not booting, blue screen of death (BSOD), or crashing',
      'Office Wi-Fi router setup and multi-device connection issues',
      'Printer network configuration, scanning, and driver installation',
      'RAM and SSD upgrades performed in front of you at your premises',
      'OS reinstallation, virus removal, and secure data migration',
    ],
    howItWorks: [
      { step: '01', title: 'Book Slot', desc: 'Select preferred morning, afternoon, or evening time slot.' },
      { step: '02', title: 'Technician Dispatched', desc: 'Engineer arrives with identification badge and diagnostic toolkit.' },
      { step: '03', title: 'On-Site Fix or Pickup', desc: 'Repairs completed on-site. Complex micro-soldering picked up with receipt.' },
    ],
    brandsServiced: ['All Major PC & Laptop Brands', 'Dell', 'HP', 'Lenovo', 'Apple', 'ASUS', 'Custom Rigs'],
    serviceAreas: ['Kengeri', 'Nagarbhavi', 'RR Nagar', 'Ullal', 'Kumbalgodu', 'Vijayanagar'],
    faqs: [
      {
        question: 'Can RAM and SSD upgrades be completed on-site?',
        answer: 'Yes! Our technicians carry NVMe/SATA SSDs and DDR4/DDR5 RAM and complete the installation and OS cloning directly at your home or office in under an hour.',
      },
      {
        question: 'What happens if the repair cannot be solved on-site?',
        answer: 'If cleanroom micro-soldering or ultrasonic cleaning is needed, our technician provides an official digital tracking token receipt and safely transports the device to our Kengeri facility.',
      },
      {
        question: 'How quickly can a technician visit my location in Bengaluru?',
        answer: 'Same-day technician visits are typically dispatched within 2 to 4 hours across Bengaluru West localities.',
      },
      {
        question: 'Are on-site technicians verified and insured?',
        answer: 'Yes, all IT Kingdom technicians are company employees, background-verified, and cleanroom ESD-certified.',
      },
      {
        question: 'What are your payment options for doorstep service?',
        answer: 'We accept Razorpay online payments, UPI, debit/credit cards, and bank transfers with instant digital receipts.',
      },
    ],
  },
};

/**
 * Helper to fetch detailed service metadata by slug
 */
export function getDetailedServiceMeta(slug?: string): DetailedServiceMeta | null {
  if (!slug) return null;
  const clean = slug.toLowerCase().trim();

  if (DETAILED_SERVICES_MAP[clean]) {
    return DETAILED_SERVICES_MAP[clean];
  }

  // Check partial match
  for (const [key, meta] of Object.entries(DETAILED_SERVICES_MAP)) {
    if (clean.includes(key) || key.includes(clean)) {
      return meta;
    }
  }

  // Fallback template
  return {
    slug: clean,
    category: 'IT Service',
    name: slug.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
    seoTitle: `${slug.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')} in Bengaluru | IT Kingdom`,
    locationHeadline: `${slug.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')} in Bengaluru — Genuine Parts & Diagnostics`,
    shortDesc: 'Professional diagnostic inspection, certified component replacement, and doorstep service across Bengaluru West.',
    fullDesc: 'Expert IT hardware repair and diagnostic services handled by IT Kingdom Bengaluru. We provide comprehensive inspection, transparent service tracking, and verified warranty documentation.',
    whatWeFix: [
      'Hardware malfunction and power rail defects',
      'Diagnostic component inspection and short-circuit removal',
      'Certified replacement spares and firmware restoration',
      'Thermal optimization and performance degradation',
      'Preventive servicing and system recalibration',
    ],
    howItWorks: [
      { step: '01', title: 'Book Diagnostic', desc: 'Call, WhatsApp, or submit your issue online.' },
      { step: '02', title: 'Inspection', desc: 'Our engineers conduct cleanroom bench testing.' },
      { step: '03', title: 'Resolution', desc: 'Component replaced with warranty and delivered to your doorstep.' },
    ],
    brandsServiced: ['Dell', 'HP', 'Lenovo', 'Apple', 'ASUS', 'Acer', 'Custom PCs'],
    serviceAreas: ['Kengeri', 'Nagarbhavi', 'RR Nagar', 'Ullal', 'Kumbalgodu', 'Bengaluru West'],
    faqs: [
      {
        question: 'How do I book this repair service?',
        answer: 'You can click "Book This Repair", message us on WhatsApp, or call our desk at +91 9620969619.',
      },
      {
        question: 'Is doorstep pickup available in my area?',
        answer: 'Yes, doorstep pickup is active across Kengeri, Nagarbhavi, RR Nagar, Ullal, and surrounding Bengaluru West localities.',
      },
      {
        question: 'What warranty is provided?',
        answer: 'All replacement parts carry up to 1-Year replacement warranty with official GST tax invoicing.',
      },
      {
        question: 'How long does diagnosis take?',
        answer: 'Initial diagnostic assessment is completed within 2 to 4 hours on the same day.',
      },
      {
        question: 'Do you provide GST invoices?',
        answer: 'Yes, every repair and spare purchase is accompanied by an official 18% GST tax invoice.',
      },
    ],
  };
}
