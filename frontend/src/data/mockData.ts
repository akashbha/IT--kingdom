export interface ServiceItem {
  id: string;
  title: string;
  category: 'laptop' | 'hardware' | 'network' | 'cctv' | 'amc';
  icon: string;
  badge: string;
  shortDesc: string;
  fullDesc: string;
  startingPrice: number;
  priceDisplay: string;
  warranty: string;
  turnaround: string;
  highlights: string[];
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  mrp: number;
  condition: 'Brand New' | 'Certified Refurbished (Grade A+)';
  warranty: string;
  inStock: boolean;
  hubLocation: string;
  specs: string[];
  gstRate: number;
  icon: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  company: string;
  location: string;
  rating: number;
  date: string;
  quote: string;
  serviceUsed: string;
  avatar: string;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  readTime: string;
  author: string;
  authorRole: string;
  date: string;
  image: string;
  excerpt: string;
  content: string[];
  keyTakeaways: string[];
}

export interface HubCoverage {
  pincode: string;
  area: string;
  zone: 'West' | 'South' | 'East' | 'North' | 'Central';
  dispatchHub: string;
  eta: string;
  status: 'Same-Day Dispatch' | 'Express 2-Hr Available';
}

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'laptop-screen',
    title: 'Laptop Screen Repair',
    category: 'laptop',
    icon: 'laptop_chromebook',
    badge: '6-Month Warranty',
    shortDesc: 'Cracked OLED/FHD screens, flickering, dead vertical lines, or dim backlight. Original panels installed with color calibration.',
    fullDesc: 'We stock original OEM display panels for Apple MacBook Retina, Dell XPS/Latitude, Lenovo ThinkPad, HP EliteBook, and high-refresh ASUS/Acer gaming laptops. Includes bezel realignment, hinge torque adjustment, and display color profiling.',
    startingPrice: 1850,
    priceDisplay: 'From ₹1,850',
    warranty: '6 Months Replacement Warranty',
    turnaround: '2 - 4 Hours (Same Day)',
    highlights: ['Original IPS / OLED / FHD 120Hz-240Hz Panels', 'Zero Dead Pixel Guarantee', 'TrueTone & Color Profile Calibration', 'Hinge Re-torque & Bezel Resealing']
  },
  {
    id: 'battery-replacement',
    title: 'Battery & Power Replacement',
    category: 'laptop',
    icon: 'battery_charging_full',
    badge: '1-Year Warranty',
    shortDesc: 'Swift OEM battery swaps for swollen cells, fast draining, degraded cycle counts, and charging IC power rail diagnosis.',
    fullDesc: 'Degraded or swollen lithium-polymer batteries can crack your trackpad or warp aluminum chassis. We test internal resistance, calibrate SMBus charge controllers, and swap cells using OEM battery packs backed by a 1-year warranty.',
    startingPrice: 1450,
    priceDisplay: 'From ₹1,450',
    warranty: '1-Year Comprehensive Warranty',
    turnaround: '45 - 90 Minutes',
    highlights: ['Grade-A Japanese / Korean Li-Ion Cells', 'Zero Swelling Safety Guarantee', 'Type-C USB-PD Charging IC Testing', 'Eco-friendly disposal of hazardous cells']
  },
  {
    id: 'motherboard-repair',
    title: 'Motherboard Chip-Level Repair',
    category: 'laptop',
    icon: 'memory',
    badge: 'Chip-Level Lab',
    shortDesc: 'Advanced BGA rework for liquid damage, dead logic boards, shorted power rails, and boot-looping MacBooks or gaming PCs.',
    fullDesc: 'Our class-10,000 ESD-safe cleanroom lab features optical microscopes, infrared BGA rework stations, and thermal diagnostic cameras. We replace blown MOSFETs, shorted capacitors, EC/IO controllers, and VCORE power phases rather than forcing expensive board replacements.',
    startingPrice: 2200,
    priceDisplay: 'From ₹2,200',
    warranty: '3 Months Lab Warranty',
    turnaround: '24 - 48 Hours',
    highlights: ['Micro-soldering & BGA Reballing', 'Ultrasonic Liquid Damage Chemical Wash', 'Thermal Camera Short Circuit Tracing', 'Schematic-level board diagnostics']
  },
  {
    id: 'cctv-surveillance',
    title: 'Commercial CCTV & Surveillance',
    category: 'cctv',
    icon: 'videocam',
    badge: 'Turnkey Deploy',
    shortDesc: '4K IP camera arrays, NVR configuration, AI person-detection alerts, and encrypted remote live-streaming for homes & warehouses.',
    fullDesc: 'End-to-end commercial surveillance design with Hikvision, CP PLUS, and Dahua enterprise equipment. Includes weatherproof bullet cameras, 360° pan-tilt-zoom domes, dedicated Western Digital Purple NVR storage, and encrypted mobile remote monitoring.',
    startingPrice: 0,
    priceDisplay: 'Site Survey: Free',
    warranty: '2-Year On-Site Manufacturer Warranty',
    turnaround: '1 - 3 Days Installation',
    highlights: ['Ultra HD 4K Night Vision & Smart IR', 'AI Tripwire & Intrusion Warning Alerts', 'PoE Structured Switch Architecture', 'Centralized NVR / Cloud Remote Streaming']
  },
  {
    id: 'network-cabling',
    title: 'Enterprise Network & Wi-Fi Cabling',
    category: 'network',
    icon: 'hub',
    badge: 'Enterprise Cat6',
    shortDesc: 'Structured fiber/Cat6 trunking, server rack installation, VLAN routing, and Cisco/Ubiquiti enterprise mesh Wi-Fi optimization.',
    fullDesc: 'Complete office IT infrastructure cabling. We organize server racks with cable management patch panels, install Cisco Catalyst and Ubiquiti UniFi enterprise access points with zero dead zones, and configure segmented VLANs for guest and corporate traffic.',
    startingPrice: 4500,
    priceDisplay: 'Custom Blueprint',
    warranty: '5-Year Structural Cabling Warranty',
    turnaround: 'Custom Timeline',
    highlights: ['Cat6 / Cat6A Gigabit Structured Trunking', 'Ubiquiti UniFi Mesh Wi-Fi Roaming', 'Server Rack & Patch Panel Termination', 'Fluke Certified Cable Continuity Tests']
  },
  {
    id: 'corporate-amc',
    title: 'Corporate AMC & On-Site SLA',
    category: 'amc',
    icon: 'handshake',
    badge: '2-Hour SLA',
    shortDesc: 'Annual Maintenance Contracts with dedicated on-site technicians, scheduled preventative audits, and priority hardware loaners.',
    fullDesc: 'Keep your engineering, operations, and leadership hardware running with zero downtime. Includes preventative quarterly thermal repasting, OS patch audits, immediate hardware swap loaners, and priority 2-hour technician dispatch across Bengaluru.',
    startingPrice: 499,
    priceDisplay: 'From ₹499/Seat/Mo',
    warranty: 'Full Period SLA Coverage',
    turnaround: '2-Hour Emergency Response SLA',
    highlights: ['Dedicated Account Hardware Manager', 'Immediate Free Backup Loaner Laptops', 'Quarterly Preventive Hardware Servicing', '100% Tax-Deductible GST Billing']
  },
  {
    id: 'data-recovery',
    title: 'Data Recovery & Forensic Backup',
    category: 'laptop',
    icon: 'hard_drive',
    badge: 'Cleanroom Recovery',
    shortDesc: 'Deep sector recovery from clicking hard drives, corrupted SSD controllers, formatted partitions, and water-damaged NVMe modules.',
    fullDesc: 'Cleanroom head swaps, NAND chip-off extraction, and cryptographic bitstream recovery with strict Non-Disclosure Agreements (NDA). Your sensitive client and accounting data is treated with clinical confidentiality.',
    startingPrice: 2500,
    priceDisplay: 'From ₹2,500',
    warranty: 'Verified File Integrity',
    turnaround: '24 - 72 Hours',
    highlights: ['No Data, No Recovery Fee Guarantee', 'Strict Corporate Non-Disclosure (NDA)', 'Cleanroom Mechanical Platter Restoration', 'Encrypted Delivery on Secure Storage']
  },
  {
    id: 'keyboard-trackpad',
    title: 'Keyboard & Trackpad Overhaul',
    category: 'laptop',
    icon: 'keyboard',
    badge: 'OEM Riveted Fitting',
    shortDesc: 'Sticky keys, missed keypresses, broken scissor mechanisms, liquid spillage, or unresponsive multi-touch glass trackpads.',
    fullDesc: 'OEM backlit keyboard assemblies with precision rivet or screw mounting. We restore natural tactile response and calibrate haptic feedback on MacBook Force Touch trackpads.',
    startingPrice: 1200,
    priceDisplay: 'From ₹1,200',
    warranty: '6 Months Warranty',
    turnaround: '2 - 4 Hours',
    highlights: ['Original Backlit Key Mechanisms', 'Rivet-precision Chassis Installation', 'Haptic Touchpad Calibration', 'Complete Dust and Debris Removal']
  },
  {
    id: 'thermal-cooling',
    title: 'Thermal Overhaul & Fan Optimization',
    category: 'laptop',
    icon: 'mode_fan',
    badge: 'Kryonaut Compound',
    shortDesc: 'Aggressive thermal throttling, fan grinding noise, sudden shutdowns under load, and clogged copper heat pipes.',
    fullDesc: 'We disassemble cooling shrouds, clean high-density microfins, replace degraded thermal pads with high-conductivity silicone, and apply enthusiast-grade Thermal Grizzly Kryonaut compound.',
    startingPrice: 850,
    priceDisplay: 'From ₹850',
    warranty: '100% Drop in Peak Temps',
    turnaround: '1 Hour Express',
    highlights: ['Thermal Grizzly Kryonaut Paste', 'High-speed Magnetic Levitation Fan Inspection', 'Copper Vapor Chamber Heat-pipe Check', '15°C - 25°C Sustained Temperature Drop']
  },
  {
    id: 'nas-server-setup',
    title: 'Office NAS & Local Cloud Storage',
    category: 'network',
    icon: 'dns',
    badge: 'Synology / QNAP',
    shortDesc: 'Centralized high-speed storage for media agencies, architects, and engineering teams with automatic mirrored RAID redundancy.',
    fullDesc: 'Say goodbye to slow public clouds. We set up 10GbE network-attached storage with Synology or QNAP systems, automatic Mac Time Machine / Windows snapshots, and role-based folder permissions.',
    startingPrice: 6500,
    priceDisplay: 'From ₹6,500',
    warranty: '2-Year Configuration Support',
    turnaround: '1 - 2 Days',
    highlights: ['RAID 1 / RAID 5 Automated Redundancy', '10-Gigabit Local File Access Speeds', 'Encrypted Off-Site Ransomware Protection', 'Seamless Multi-User Access Permissions']
  }
];

export const PRODUCTS_DATA: ProductItem[] = [
  {
    id: 'p1',
    name: 'Lenovo ThinkPad T14 Gen 3 (Core i7 / 16GB / 512GB SSD)',
    category: 'Commercial Laptops',
    brand: 'Lenovo',
    price: 46500,
    mrp: 98000,
    condition: 'Certified Refurbished (Grade A+)',
    warranty: '1-Year Full Hardware Warranty',
    inStock: true,
    hubLocation: 'Indiranagar Hub',
    specs: ['Intel Core i7 12th Gen', '16GB DDR4 3200MHz', '512GB NVMe M.2 SSD', '14" FHD IPS Anti-Glare', 'Windows 11 Pro Licenced'],
    gstRate: 18,
    icon: 'computer'
  },
  {
    id: 'p2',
    name: 'Dell Latitude 7420 Business Ultrabook (i5 / 16GB / 256GB SSD)',
    category: 'Commercial Laptops',
    brand: 'Dell',
    price: 36900,
    mrp: 82000,
    condition: 'Certified Refurbished (Grade A+)',
    warranty: '1-Year Full Hardware Warranty',
    inStock: true,
    hubLocation: 'Chandra Layout HQ',
    specs: ['Intel Core i5 11th Gen vPro', '16GB LPDDR4x RAM', '256GB NVMe SSD', 'Carbon Fiber Chassis', 'Backlit Spill-Resistant Keyboard'],
    gstRate: 18,
    icon: 'computer'
  },
  {
    id: 'p3',
    name: 'Apple MacBook Pro 14" M1 Pro (16GB Unified / 512GB SSD)',
    category: 'Commercial Laptops',
    brand: 'Apple',
    price: 88500,
    mrp: 194900,
    condition: 'Certified Refurbished (Grade A+)',
    warranty: '1-Year IT Kingdom Warranty',
    inStock: true,
    hubLocation: 'Indiranagar Hub',
    specs: ['Apple M1 Pro 8-Core CPU', '14-Core GPU', '16GB Unified RAM', 'Liquid Retina XDR 120Hz ProMotion', '94% Battery Health'],
    gstRate: 18,
    icon: 'computer'
  },
  {
    id: 'p4',
    name: 'Hikvision 8-Channel 4K AcuSense NVR + 4x 4MP IP Dome Kit',
    category: 'HD CCTV Cameras',
    brand: 'Hikvision',
    price: 24800,
    mrp: 32000,
    condition: 'Brand New',
    warranty: '2-Year Manufacturer Warranty',
    inStock: true,
    hubLocation: 'Central Dispatch Node',
    specs: ['8-Channel PoE 4K NVR', '4x 4MP Outdoor/Indoor Audio Domes', 'H.265+ Compression', 'Human & Vehicle Classification', 'Mobile App Remote View'],
    gstRate: 18,
    icon: 'videocam'
  },
  {
    id: 'p5',
    name: 'HP LaserJet Pro M404dn Enterprise Duplex Printer',
    category: 'Thermal & Laser Printers',
    brand: 'HP',
    price: 22400,
    mrp: 29500,
    condition: 'Brand New',
    warranty: '1-Year On-Site Warranty',
    inStock: true,
    hubLocation: 'Chandra Layout HQ',
    specs: ['40 ppm Print Speed', 'Auto 2-Sided Duplex', 'Gigabit Ethernet + USB', 'High Capacity Toner Support', 'PIN Printing Security'],
    gstRate: 18,
    icon: 'print'
  },
  {
    id: 'p6',
    name: 'Ubiquiti UniFi 6 Pro Access Point (Wi-Fi 6 AX5400)',
    category: 'Network Devices',
    brand: 'Ubiquiti',
    price: 16900,
    mrp: 19999,
    condition: 'Brand New',
    warranty: '1-Year Official Warranty',
    inStock: true,
    hubLocation: 'Indiranagar Hub',
    specs: ['Dual-band Wi-Fi 6 Speed', 'Up to 350+ Concurrent Clients', 'PoE Powered (802.3at)', 'UniFi Network Central Controller', 'Gigabit Uplink'],
    gstRate: 18,
    icon: 'router'
  },
  {
    id: 'p7',
    name: 'Dell UltraSharp U2723QE 27" 4K IPS Black Hub Monitor',
    category: 'Professional Monitors',
    brand: 'Dell',
    price: 49800,
    mrp: 64000,
    condition: 'Brand New',
    warranty: '3-Year Dell Advanced Exchange',
    inStock: true,
    hubLocation: 'Indiranagar Hub',
    specs: ['4K UHD (3840 x 2160) IPS Black', '2000:1 Contrast Ratio', '90W USB-C Power Delivery', 'RJ45 Ethernet Pass-through', 'Built-in KVM Switch'],
    gstRate: 18,
    icon: 'display_settings'
  },
  {
    id: 'p8',
    name: 'Samsung 990 PRO 2TB NVMe M.2 PCIe 4.0 Internal SSD',
    category: 'Storage & SSD Drives',
    brand: 'Samsung',
    price: 15400,
    mrp: 21999,
    condition: 'Brand New',
    warranty: '5-Year Samsung Warranty',
    inStock: true,
    hubLocation: 'Chandra Layout HQ',
    specs: ['7,450 MB/s Read Speed', '6,900 MB/s Write Speed', 'V-NAND TLC Technology', '1200 TBW Durability', 'Free Data Migration Service'],
    gstRate: 18,
    icon: 'hard_drive'
  },
  {
    id: 'p9',
    name: 'D-Link Cat6 305-Meter 23AWG Solid Copper Cable Box',
    category: 'Structured Cabling',
    brand: 'D-Link',
    price: 8450,
    mrp: 11200,
    condition: 'Brand New',
    warranty: '25-Year System Performance Warranty',
    inStock: true,
    hubLocation: 'Central Dispatch Node',
    specs: ['305 Meters (1000 ft) Roll', '100% Pure Bare Copper', 'UTP 250MHz Bandwidth', 'Low Smoke Zero Halogen (LSZH)', 'High-Density PVC Sheath'],
    gstRate: 18,
    icon: 'cable'
  },
  {
    id: 'p10',
    name: 'Baseus 100W GaN 4-Port Fast Desktop Charger Hub',
    category: 'Laptop Accessories',
    brand: 'Baseus',
    price: 4200,
    mrp: 5999,
    condition: 'Brand New',
    warranty: '1-Year Replacement Warranty',
    inStock: true,
    hubLocation: 'Indiranagar Hub',
    specs: ['100W Max Single Port Output', '2x Type-C + 2x USB-A Ports', 'GaN III Semiconductor Tech', 'Powers MacBook Pro + iPhone simultaneously', 'Includes 100W e-Mark Cable'],
    gstRate: 18,
    icon: 'keyboard'
  },
  {
    id: 'p11',
    name: 'Microsoft Windows 11 Pro 64-bit OEM Lifetime Licence',
    category: 'Licensed Software & OS',
    brand: 'Microsoft',
    price: 5200,
    mrp: 12999,
    condition: 'Brand New',
    warranty: 'Lifetime Digital Activation Guarantee',
    inStock: true,
    hubLocation: 'Instant Digital Key / Dispatch',
    specs: ['BitLocker Device Encryption', 'Remote Desktop Protocol Support', 'Domain & Azure AD Join', 'Official GST Tax Invoice', 'Lifetime Single PC Activation'],
    gstRate: 18,
    icon: 'security'
  },
  {
    id: 'p12',
    name: 'Custom CAD / 3D Render Tower (Ryzen 9 / 64GB / RTX 4070Ti)',
    category: 'Desktop Workstations',
    brand: 'IT Kingdom Custom Rig',
    price: 142000,
    mrp: 178000,
    condition: 'Brand New',
    warranty: '3-Year On-Site AMC Included',
    inStock: true,
    hubLocation: 'Chandra Layout HQ',
    specs: ['AMD Ryzen 9 7900X 12-Core', '64GB DDR5 6000MHz Kingston Fury', 'NVIDIA GeForce RTX 4070 Ti 12GB', '2TB NVMe Gen4 + 4TB HDD', '850W Gold Modular PSU'],
    gstRate: 18,
    icon: 'desktop_windows'
  }
];

export const REVIEWS_DATA: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Rajesh K.',
    role: 'Senior IT Lead',
    company: 'FinTech Solutions',
    location: 'Chandra Layout, Bengaluru',
    rating: 5,
    date: '2 days ago',
    quote: 'IT Kingdom resolved our 18 Dell Latitude screen and keyboard replacements within 36 hours. Best AMC partner in Chandra Layout. Flawless GST billing process and fast turnaround.',
    serviceUsed: 'Corporate Fleet AMC',
    avatar: 'RK'
  },
  {
    id: 'rev-2',
    author: 'Priya Sundaram',
    role: 'Freelance UI Architect',
    company: 'Studio Craft',
    location: 'Indiranagar, Bengaluru',
    rating: 5,
    date: '1 week ago',
    quote: 'Spilled coffee on my MacBook Pro. Certified Apple repair center said motherboard replacement would cost ₹45k. IT Kingdom fixed the logic board within 24 hours for ₹8,500 with warranty! Saved my design project.',
    serviceUsed: 'MacBook Logic Board BGA Repair',
    avatar: 'PS'
  },
  {
    id: 'rev-3',
    author: 'Anil Gowda',
    role: 'Operations Manager',
    company: 'Kumbalgodu Hub Logistics',
    location: 'Kumbalgodu Industrial, Bengaluru',
    rating: 5,
    date: '2 weeks ago',
    quote: 'Full CCTV surveillance and networking done for our 6,000 sq ft warehouse in Kumbalgodu. Flawless execution, zero cable clutter, and real-time remote mobile monitoring setup.',
    serviceUsed: 'Commercial CCTV & Cat6 Cabling',
    avatar: 'AG'
  },
  {
    id: 'rev-4',
    author: 'Dr. Srinivas Murthy',
    role: 'Chief of Diagnostics',
    company: 'CareLine Clinics',
    location: 'HSR Layout, Bengaluru',
    rating: 5,
    date: '3 weeks ago',
    quote: 'Our patient management workstations crashed due to power surge. Technician was on site in 45 minutes with replacement power supplies and rescued all offline patient database records.',
    serviceUsed: 'Emergency Power Surge Rescue',
    avatar: 'SM'
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'battery-warning-signs',
    title: '5 Warning Signs Your Business Laptop Battery Is Failing (And Fire Hazards to Avoid)',
    category: 'Battery Safety',
    readTime: '5 Min Read',
    author: 'Senior Chip Engineer',
    authorRole: 'Head of Power Management Lab',
    date: 'Oct 2026',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCc7TXLSMW1Mj8QRF0vAOk9uDedgEgtXb6MjTmrAFoGWwswhc9dVTm4BYLYNRver2qlYGelzUvXVHh6o4am19L7UJevohqcIAaqB3dK-71Wkeu6gPy7dHbwuqlaO5a_hgla22BzXb5_GxiB2-7W-J6tmXKUW92-0_zLK8JPMI0buXAS4U6Q2Hk6oB5iYR41JSkcUiwd4cpIpJjnsAldI2a62nBh6J5jzBK71DVS5NCu6u9ieX9oYaxiGQ',
    excerpt: 'Recognize trackpad lifting, rapid percentage drops, and overheating symptoms before thermal runaway causes motherboard damage.',
    content: [
      'Lithium-polymer laptop batteries degrade through charge-discharge cycles, elevated ambient heat, and over-voltage charging bricks. In modern slim chassis, batteries are positioned directly under the glass trackpad.',
      'Sign 1: Trackpad Stiffening or Lifting. If your physical trackpad stops clicking smoothly or bulges slightly upward, stop charging immediately. The pouch cells are outgassing and pushing against the frame.',
      'Sign 2: Percentage Drops from 40% to 5% within 10 seconds. This indicates an internal cell mismatch where one series bank has collapsed.',
      'Sign 3: Severe palm-rest warmth even when idle. Internal resistance rises as electrolyte oxidizes, converting charging current into raw heat.',
      'Sign 4: Windows Battery Report / macOS System Profiler showing capacity below 70% design spec with Cycle Count > 600.',
      'Sign 5: Sudden sleep or shutdown when unplugged from AC adapter.'
    ],
    keyTakeaways: [
      'Do not pierce or press down on a bulging laptop bottom cover.',
      'Always use original OEM chargers with proper USB-PD negotiated profiles.',
      'Swap degrading batteries early to prevent permanent aluminum chassis warping.'
    ]
  },
  {
    id: 'cctv-setup-guide',
    title: 'CCTV System Setup Guide for Offices: IP Cameras vs Analog HD Explained',
    category: 'Infrastructure',
    readTime: '7 Min Read',
    author: 'Systems Architect',
    authorRole: 'Surveillance & Network Specialist',
    date: 'Sep 2026',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCgknnW0QRu-0FBcPuxZfvoKDp1WC2gpcVn9lk08Tg89dHHTGk23wJ989fMc4a34fU0Iukt5Yl9ZzUFsv1G_vOgyM6sD5eukVBROfFuCnmTz3XyLMC-YgI7wNGftEV0FV-8O2uTG8d12zyC5836PZTz8z2W-N-LGTbF5fU9VnvFeDf61M5pCf_CQLnWSGPet7d4As2A6k2TbLylg4g4J2PGvV47v85BhmHKjbU1mIRc_or6wjSF3e4o8Q',
    excerpt: 'How Power-over-Ethernet (PoE) simplifies modern cabling compared to legacy coaxial networks for commercial spaces in Bengaluru.',
    content: [
      'When safeguarding commercial office space or warehousing in Bengaluru, business leaders routinely ask whether to deploy legacy Analog HD (Coaxial RG59) or contemporary IP PoE (Cat6) setups.',
      'Analog HD uses separate power and video lines. For a 16-camera office, this means 32 bulky cables terminating into an analog DVR, creating messy cable trays and signal degradation over runs exceeding 60 meters.',
      'IP PoE (Power-over-Ethernet) runs a single standard Cat6 ethernet wire to each camera, conveying both 4K digital video streams and clean DC power from a central managed PoE switch.',
      'Resolution advantage: Modern IP cameras feature on-board AI edge computing: human vehicle shape recognition, facial classification, and tripwire alerts that notify security guards on Android / iOS apps immediately.'
    ],
    keyTakeaways: [
      'IP PoE systems reduce cable labor by 60% and allow clean future upgrades.',
      'Always mandate Surveillance-rated hard drives (WD Purple / Seagate SkyHawk) engineered for 24/7 continuous write workloads.',
      'Ensure camera subnets are isolated on dedicated VLANs to prevent unauthorized IoT intrusion.'
    ]
  },
  {
    id: 'screen-flickering-troubleshooting',
    title: 'Laptop Screen Flickering? 4 Diagnostic Steps Before You Pay for a Screen Replacement',
    category: 'Diagnostics',
    readTime: '4 Min Read',
    author: 'Lead Hardware Tech',
    authorRole: 'Senior Micro-soldering Engineer',
    date: 'Aug 2026',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuApkVhHqNKjBC0XgOtmvK4STgrxME3c9xUEG1UBxZ_Gi71MqIJyfZo1wTxt9GyodcjZGdMAeCk9snRvTe4aVjykadRK4QxH8GO8aUip0P539DMPVvCQLPvqjq_hIhZYbszLT_t3j8q6bV6JoOjmQABNkCMZR9Ckj22C0e4nTUX3E2l6Ds-aa3OazUme4ZMC7RFFw2qRxbzCApRlE10ElJO6c1tp91EMUu1FrvKxli_v62P2At4tTLGRHQ',
    excerpt: 'Isolate loose eDP ribbon cables, GPU driver conflicts, and inverter capacitor faults to avoid unnecessary screen swap costs.',
    content: [
      'A flickering or flashing laptop display does not always require purchasing a costly ₹8,000 panel replacement. Follow this systematic engineering isolation protocol:',
      'Step 1: The External Monitor Test. Connect the laptop via HDMI or Type-C to an external monitor or office TV. If the external display remains razor-sharp without flickering, the graphics chip (GPU) is healthy and the issue is restricted to the internal display ribbon or panel.',
      'Step 2: The Physical Hinge Tilt Angle Test. Gently open and close the laptop display while observing the flicker. If the screen glitches at 90° but stabilizes at 120°, the 30-pin/40-pin eDP ribbon cable routed through the hinge is pinched or frayed.',
      'Step 3: Refresh Rate & Windows Variable Refresh Toggle. Conflicted Intel Iris / NVIDIA Optimus drivers can miscommunicate timings. Boot into Safe Mode or BIOS/UEFI. If flickering vanishes in BIOS, it is 100% a software driver mismatch.',
      'Step 4: Chip-level Backlight Rail Ripple. If the screen dims intermittently, our lab inspects the 19V backlight power rail capacitors on the logic board before approving a panel swap.'
    ],
    keyTakeaways: [
      'Always test with an external HDMI display before assuming the screen is dead.',
      'Pinched eDP cables can be replaced for 1/4th the price of a full OLED display.',
      'IT Kingdom provides free bench diagnostics with zero inspection fees if not repaired.'
    ]
  }
];

export const HUBS_DATA: HubCoverage[] = [
  { pincode: '560040', area: 'Chandra Layout (HQ)', zone: 'West', dispatchHub: 'Chandra Layout Super Hub', eta: '15 - 30 Mins', status: 'Express 2-Hr Available' },
  { pincode: '560060', area: 'Kengeri Satellite Town', zone: 'West', dispatchHub: 'Chandra Layout Super Hub', eta: '30 - 45 Mins', status: 'Same-Day Dispatch' },
  { pincode: '560072', area: 'Nagarbhavi', zone: 'West', dispatchHub: 'Chandra Layout Super Hub', eta: '20 - 35 Mins', status: 'Express 2-Hr Available' },
  { pincode: '560098', area: 'Rajarajeshwari Nagar (RR)', zone: 'West', dispatchHub: 'Chandra Layout Super Hub', eta: '25 - 40 Mins', status: 'Same-Day Dispatch' },
  { pincode: '560056', area: 'Ullal Main Road', zone: 'West', dispatchHub: 'Chandra Layout Super Hub', eta: '25 - 40 Mins', status: 'Same-Day Dispatch' },
  { pincode: '560056', area: 'Gnanabharathi Layout', zone: 'West', dispatchHub: 'Chandra Layout Super Hub', eta: '25 - 40 Mins', status: 'Same-Day Dispatch' },
  { pincode: '560074', area: 'Kumbalgodu Industrial', zone: 'West', dispatchHub: 'South-West Industrial Fleet', eta: '35 - 50 Mins', status: 'Same-Day Dispatch' },
  { pincode: '560040', area: 'Vijayanagar', zone: 'West', dispatchHub: 'Chandra Layout Super Hub', eta: '20 - 35 Mins', status: 'Express 2-Hr Available' },
  { pincode: '560038', area: 'Indiranagar Hub', zone: 'East', dispatchHub: 'Indiranagar 100ft Rd Hub', eta: '20 - 35 Mins', status: 'Express 2-Hr Available' },
  { pincode: '560102', area: 'HSR Layout Hub', zone: 'South', dispatchHub: 'HSR Sector 3 Dispatch Node', eta: '20 - 35 Mins', status: 'Express 2-Hr Available' },
  { pincode: '560034', area: 'Koramangala', zone: 'South', dispatchHub: 'HSR Sector 3 Dispatch Node', eta: '25 - 40 Mins', status: 'Express 2-Hr Available' },
  { pincode: '560066', area: 'Whitefield & ITPL', zone: 'East', dispatchHub: 'East Corridor Mobile Van', eta: '45 - 60 Mins', status: 'Same-Day Dispatch' },
  { pincode: '560100', area: 'Electronic City Phase 1 & 2', zone: 'South', dispatchHub: 'South Corridor Mobile Van', eta: '40 - 55 Mins', status: 'Same-Day Dispatch' },
  { pincode: '560045', area: 'Manyata Tech Park / Nagawara', zone: 'North', dispatchHub: 'North Ring Road Van', eta: '45 - 60 Mins', status: 'Same-Day Dispatch' }
];

export const HUB_COVERAGE = HUBS_DATA;

export type RepairStatus =
  | 'Pending Dispatch'
  | 'Technician Assigned'
  | 'Device Received in Lab'
  | 'BGA Diagnostics in Progress'
  | 'Awaiting OEM Parts'
  | 'Quality Testing & QC'
  | 'Ready for Delivery'
  | 'Completed & Invoiced';

export interface RepairBooking {
  id: string; // Token ID e.g. "ITK-BLR-84920"
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deviceCategory: string;
  deviceModel: string;
  issueType: string;
  issueDescription: string;
  serviceMode: 'pickup' | 'walkin';
  hubLocation: string;
  address?: string;
  pincode: string;
  timeSlot: string;
  status: RepairStatus;
  statusStep: 1 | 2 | 3 | 4 | 5;
  assignedTechnician?: string;
  technicianPhone?: string;
  estimatedCost?: string;
  diagnosticNotes?: string;
}

export const INITIAL_BOOKINGS: RepairBooking[] = [
  {
    id: 'ITK-BLR-84920',
    createdAt: 'Today, 09:30 AM',
    customerName: 'Rajesh K.',
    customerPhone: '098450 12345',
    customerEmail: 'rajesh.k@fintechsolutions.in',
    deviceCategory: 'Windows Laptop',
    deviceModel: 'Dell Latitude 7420 Business Ultrabook',
    issueType: 'Screen Cracked / Flickering',
    issueDescription: 'Screen started flickering intermittently after hinge tilt. Needs original FHD display.',
    serviceMode: 'pickup',
    hubLocation: 'Chandra Layout Super Hub (HQ)',
    address: 'Flat 402, Green Valley Apts, Chandra Layout, Bengaluru',
    pincode: '560040',
    timeSlot: '10:00 AM - 1:00 PM (Morning Slot)',
    status: 'Quality Testing & QC',
    statusStep: 4,
    assignedTechnician: 'Karthik Rao (Senior Display Tech)',
    technicianPhone: '095352 44594 - Ext 12',
    estimatedCost: '₹3,450 + GST',
    diagnosticNotes: 'Original IPS panel fitted and color profiled. Running 4-hour continuous burn-in video stress test. QC verified.'
  },
  {
    id: 'ITK-BLR-73194',
    createdAt: 'Today, 10:15 AM',
    customerName: 'Priya Sundaram',
    customerPhone: '097412 88921',
    customerEmail: 'priya@studiocraft.design',
    deviceCategory: 'Apple MacBook',
    deviceModel: 'MacBook Pro 14" M1 Pro (2021)',
    issueType: 'Motherboard Short / Liquid Spill',
    issueDescription: 'Spilled water on keyboard, device went black and stopped turning on.',
    serviceMode: 'walkin',
    hubLocation: 'Indiranagar 100ft Rd Hub',
    address: 'Indiranagar Hub Walk-In Lab',
    pincode: '560038',
    timeSlot: '2:00 PM - 5:00 PM (Afternoon Slot)',
    status: 'BGA Diagnostics in Progress',
    statusStep: 3,
    assignedTechnician: 'Manjunath N. (Chief BGA Specialist)',
    technicianPhone: '095352 44594 - Ext 05',
    estimatedCost: '₹8,500 + GST',
    diagnosticNotes: 'Ultrasonic chemical bath completed. Isolated short on PPBUS_G3H 12.6V rail under optical microscope. Replacing shorted 0402 ceramic caps.'
  },
  {
    id: 'ITK-BLR-61028',
    createdAt: 'Yesterday, 04:30 PM',
    customerName: 'Anil Gowda',
    customerPhone: '099001 77341',
    customerEmail: 'anil.gowda@kumbalgodu.com',
    deviceCategory: 'Commercial CCTV',
    deviceModel: 'Hikvision 8-Channel 4K AcuSense NVR',
    issueType: 'CCTV Installation / Maintenance',
    issueDescription: 'Camera channel 3 and 7 lost video stream. Need on-site cabling & PoE switch diagnosis.',
    serviceMode: 'pickup',
    hubLocation: 'Kumbalgodu Industrial Dispatch Node',
    address: 'Shed 14, Phase 2, Kumbalgodu Industrial Area, Bengaluru',
    pincode: '560074',
    timeSlot: '10:00 AM - 1:00 PM (Morning Slot)',
    status: 'Technician Assigned',
    statusStep: 2,
    assignedTechnician: 'Suresh Kumar (Network Field Lead)',
    technicianPhone: '095352 44594 - Ext 18',
    estimatedCost: 'Site Survey: Free',
    diagnosticNotes: 'Mobile van dispatched with replacement PoE switch & Fluke Cat6 cable tester.'
  },
  {
    id: 'ITK-BLR-55419',
    createdAt: '2 days ago',
    customerName: 'Dr. Srinivas Murthy',
    customerPhone: '098860 33412',
    customerEmail: 'dr.srinivas@careline.in',
    deviceCategory: 'Windows Laptop',
    deviceModel: 'Lenovo ThinkPad T14 Gen 3',
    issueType: 'Battery Degrading / Swollen',
    issueDescription: 'Battery bulging has lifted the bottom cover slightly. Charging drops from 50% to 0%.',
    serviceMode: 'pickup',
    hubLocation: 'HSR Layout Sector 3 Hub',
    address: '14th Main, Sector 3, HSR Layout, Bengaluru',
    pincode: '560102',
    timeSlot: '5:00 PM - 8:30 PM (Evening Express)',
    status: 'Ready for Delivery',
    statusStep: 5,
    assignedTechnician: 'Darshan V. (Rapid Dispatch)',
    technicianPhone: '095352 44594 - Ext 09',
    estimatedCost: '₹3,200 + GST',
    diagnosticNotes: 'Swollen pouch replaced with genuine OEM ThinkPad 50Wh battery pack. SMBus calibration complete, chassis restored with zero warping.'
  }
];

