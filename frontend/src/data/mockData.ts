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
  published?: boolean;
  slug?: string;
  metaTitle?: string;
  metaDescription?: string;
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
  image?: string;
  sku?: string;
  stockQuantity?: number;
  lowStockThreshold?: number;
  published?: boolean;
  description?: string;
}

export interface StockMovement {
  id: string;
  timestamp: string;
  productId: string;
  productName: string;
  sku: string;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: 'PROCUREMENT' | 'CUSTOMER_SALE' | 'BENCH_CONSUMED' | 'DAMAGED_RMA' | 'STOCKTAKE_ADJUSTMENT';
  notes?: string;
  adminUser: string;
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
  body?: string;
  updated?: string;
  slug?: string;
  status?: 'Draft' | 'Published' | 'Archived';
  tags?: string[];
  metaDescription?: string;
}

export interface LeadItem {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  source: 'doorstep' | 'walkin' | 'web_rfp' | 'quote_request' | 'phone_inquiry' | 'direct';
  serviceCategory?: string;
  status: 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CONVERTED' | 'LOST';
  priority: 'NORMAL' | 'HIGH' | 'URGENT';
  followUpDate?: string;
  assignedTo?: string;
  notes: string;
  estimatedValue?: number;
}

export interface QuotationLine {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface Quotation {
  id: string;
  createdAt: string;
  validUntil: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  company?: string;
  items: QuotationLine[];
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  notes?: string;
  convertedOrderId?: string;
}

export interface OrderItem {
  product: ProductItem;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  paymentStatus: 'UNPAID' | 'PAID_CASH' | 'PAID_UPI' | 'PAID_NEFT' | 'REFUNDED';
  fulfillmentStatus: 'PENDING_CONFIRMATION' | 'PROCESSING' | 'DISPATCHED' | 'DELIVERED' | 'CANCELLED';
  status?: string;
  notes?: string;
}

export interface CustomerProfile {
  phone: string;
  name: string;
  email?: string;
  address?: string;
  totalBookings: number;
  totalOrders: number;
  totalSpend: number;
  lastActive: string;
  devices: string[];
  history: {
    type: 'BOOKING' | 'ORDER' | 'INQUIRY' | 'QUOTE';
    id: string;
    date: string;
    title: string;
    amount?: number;
    status: string;
  }[];
}

export interface AdminAuditLog {
  id: string;
  timestamp: string;
  adminEmail: string;
  action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'STOCK_ADJUST' | 'STATUS_CHANGE' | 'SETTINGS_UPDATE';
  entityType: 'SERVICE' | 'PRODUCT' | 'INVENTORY' | 'BOOKING' | 'LEAD' | 'QUOTE' | 'SALE' | 'BLOG' | 'SETTINGS';
  entityId: string;
  details: string;
  ipAddress?: string;
}

export interface HubSettings {
  businessName: string;
  supportPhone: string;
  supportEmail: string;
  whatsappPhone: string;
  headquartersAddress: string;
  gstin: string;
  emergencySlaMinutes: number;
  lowStockGlobalThreshold: number;
  maintenanceMode: boolean;
  announcementBanner?: string;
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
  },
  {
    id: 'p13',
    name: 'HP EliteBook 840 G8 Corporate Ultrabook (Core i5 / 16GB / 512GB SSD)',
    category: 'Commercial Laptops',
    brand: 'HP',
    price: 38500,
    mrp: 89000,
    condition: 'Certified Refurbished (Grade A+)',
    warranty: '1-Year Full Hardware Warranty',
    inStock: true,
    hubLocation: 'Indiranagar Hub',
    specs: ['Intel Core i5 11th Gen vPro', '16GB DDR4 3200MHz', '512GB NVMe M.2 SSD', '14" FHD IPS SureView Privacy Screen', 'Bang & Olufsen Audio + Backlit Keyboard'],
    gstRate: 18,
    icon: 'computer'
  },
  {
    id: 'p14',
    name: 'Apple MacBook Air 13.6" M2 (8GB Unified / 256GB SSD - Midnight)',
    category: 'Commercial Laptops',
    brand: 'Apple',
    price: 68900,
    mrp: 99900,
    condition: 'Certified Refurbished (Grade A+)',
    warranty: '1-Year IT Kingdom Warranty',
    inStock: true,
    hubLocation: 'Chandra Layout HQ',
    specs: ['Apple M2 8-Core CPU / 8-Core GPU', '8GB Unified Memory', '256GB High-Speed SSD', 'Liquid Retina Display with True Tone', 'MagSafe 3 Charging + 100% Battery Health'],
    gstRate: 18,
    icon: 'computer'
  },
  {
    id: 'p15',
    name: 'Crucial Pro 32GB (2x16GB) DDR5 5600MHz CL46 Desktop RAM Kit',
    category: 'Storage & SSD Drives',
    brand: 'Crucial',
    price: 8750,
    mrp: 12500,
    condition: 'Brand New',
    warranty: 'Lifetime Official Warranty',
    inStock: true,
    hubLocation: 'Central Dispatch Node',
    specs: ['32GB Kit (2x16GB Modules)', 'DDR5 5600MHz Speed', 'Intel XMP 3.0 & AMD EXPO Compatible', 'Universal 1.1V Low Power Operation', 'Matte Black Aluminum Heat Spreader'],
    gstRate: 18,
    icon: 'memory'
  },
  {
    id: 'p16',
    name: 'Western Digital Red Pro 4TB 7200 RPM Enterprise NAS Internal Hard Drive',
    category: 'Storage & SSD Drives',
    brand: 'Western Digital',
    price: 11900,
    mrp: 16999,
    condition: 'Brand New',
    warranty: '5-Year Western Digital Warranty',
    inStock: true,
    hubLocation: 'Indiranagar Hub',
    specs: ['4TB Capacity 3.5" Form Factor', '7200 RPM Spin Speed', '256MB Cache with CMR Architecture', 'Engineered for 24/7 Multi-Bay NAS Arrays', 'NASware 3.0 Firmware Technology'],
    gstRate: 18,
    icon: 'hard_drive'
  },
  {
    id: 'p17',
    name: 'Cisco Catalyst 1000 24-Port Gigabit Managed PoE+ Network Switch',
    category: 'Network Devices',
    brand: 'Cisco',
    price: 34500,
    mrp: 48000,
    condition: 'Brand New',
    warranty: 'Enhanced Limited Lifetime Warranty',
    inStock: true,
    hubLocation: 'Central Dispatch Node',
    specs: ['24x Gigabit 10/100/1000 PoE+ Ports', '195W Total PoE Power Budget', '4x 1G SFP Fiber Uplinks', 'Fanless Silent Operation Design', 'Enterprise Layer 2 VLAN & QoS Management'],
    gstRate: 18,
    icon: 'router'
  },
  {
    id: 'p18',
    name: 'Dahua 4MP WizSense Starlight Full-Color Active Deterrence CCTV Camera',
    category: 'HD CCTV Cameras',
    brand: 'Dahua',
    price: 14200,
    mrp: 19800,
    condition: 'Brand New',
    warranty: '2-Year Manufacturer Warranty',
    inStock: true,
    hubLocation: 'Indiranagar Hub',
    specs: ['4MP 1/2.7" CMOS High-Sensitivity Sensor', '24/7 Full-Color Starlight Night Vision', 'Red & Blue Flashing Warning Lights', 'Built-in Siren & Two-Way Talk Speaker', 'IP67 Weatherproof Outdoor Rating'],
    gstRate: 18,
    icon: 'videocam'
  },
  {
    id: 'p19',
    name: 'Thermal Grizzly Kryonaut Extreme 2g High-Performance Thermal Paste',
    category: 'Laptop Accessories',
    brand: 'Thermal Grizzly',
    price: 1450,
    mrp: 2199,
    condition: 'Brand New',
    warranty: '100% Genuine Direct Import Guarantee',
    inStock: true,
    hubLocation: 'Chandra Layout HQ',
    specs: ['14.2 W/mK Extreme Thermal Conductivity', 'Non-Electrically Conductive & Non-Curing', 'Recommended for BGA Reballing & Gaming Laptops', 'Includes Precision Applicator Spatulas', 'Zero Thermal Bleed or Degradation'],
    gstRate: 18,
    icon: 'mode_fan'
  },
  {
    id: 'p20',
    name: 'Quick 861DW 1000W Digital Lead-Free SMD BGA Hot Air Rework Station',
    category: 'Hardware Tools & Spares',
    brand: 'Quick',
    price: 26800,
    mrp: 34500,
    condition: 'Brand New',
    warranty: '1-Year Professional Warranty',
    inStock: true,
    hubLocation: 'Chandra Layout HQ',
    specs: ['1000W High Power Ceramic Core Heating', '120L/min Maximum Vortex Air Volume', '3 Programmable Memory Channels (CH1, CH2, CH3)', 'Automatic Magnetic Stand Sleep Sensor', 'Lead-Free Chip-Level Micro-Soldering Certified'],
    gstRate: 18,
    icon: 'build'
  },
  {
    id: 'p21',
    name: 'Apple 96W USB-C Power Adapter + 2m MagSafe 3 Braided Fast Charging Cable',
    category: 'Laptop Accessories',
    brand: 'Apple',
    price: 6400,
    mrp: 8500,
    condition: 'Brand New',
    warranty: '1-Year Apple Warranty',
    inStock: true,
    hubLocation: 'Indiranagar Hub',
    specs: ['96W USB-C PD Fast Charging Adapter', 'Genuine Apple 2m Braided MagSafe 3 Cable', '50% Charge in 30 Mins on MacBook Pro 14" & 16"', 'Over-Current & Thermal Protection Built-in', '100% Genuine OEM Apple Accessory'],
    gstRate: 18,
    icon: 'battery_charging_full'
  },
  {
    id: 'p22',
    name: 'FNIRSI FNB58 Bluetooth USB Power Meter & Fast Charge Protocol Tester',
    category: 'Hardware Tools & Spares',
    brand: 'FNIRSI',
    price: 4850,
    mrp: 6999,
    condition: 'Brand New',
    warranty: '1-Year Replacement Warranty',
    inStock: true,
    hubLocation: 'Indiranagar Hub',
    specs: ['2.0" High-Definition Color LCD Display', 'PD 3.1 48V/5A 240W Real-time Monitoring', 'Automated Trigger for PD, QC, VOOC, FCP protocols', 'Internal Resistance & Ripple Waveform Curve', 'Bluetooth PC & Mobile Telemetry Sync'],
    gstRate: 18,
    icon: 'speed'
  },
  {
    id: 'p23',
    name: 'Zebra ZD220 4-Inch Direct Thermal Barcode & Shipping Label Printer',
    category: 'Thermal & Laser Printers',
    brand: 'Zebra',
    price: 13800,
    mrp: 18500,
    condition: 'Brand New',
    warranty: '1-Year On-Site Manufacturer Warranty',
    inStock: true,
    hubLocation: 'Central Dispatch Node',
    specs: ['4-Inch Print Width for 4x6 Shipping Waybills', '102 mm/sec Fast Industrial Print Speed', 'USB 2.0 Plug-and-Play Interface', 'EPL & ZPL Firmware Protocol Support', 'Double-Walled Clamshell Heavy-Duty Casing'],
    gstRate: 18,
    icon: 'print'
  },
  {
    id: 'p24',
    name: 'Microsoft Office Home & Business 2024 Lifetime Retail License',
    category: 'Licensed Software & OS',
    brand: 'Microsoft',
    price: 14900,
    mrp: 24999,
    condition: 'Brand New',
    warranty: 'Lifetime Official Microsoft Activation Guarantee',
    inStock: true,
    hubLocation: 'Instant Digital Key / Dispatch',
    specs: ['Word, Excel, PowerPoint, Outlook 2024', 'Licensed for Commercial & Business Use', 'One-time Purchase for 1 PC or Mac', 'Official GST Input Tax Invoice Included', 'Direct Link to Official Microsoft Account'],
    gstRate: 18,
    icon: 'verified'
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
    category: 'Battery & Power Safety',
    readTime: '6 Min Read',
    author: 'IT Kingdom Technical Team',
    authorRole: 'Hardware Diagnostics & Lab Staff',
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
    ],
    body: `## The Mechanics of Lithium-Polymer Cell Aging

Modern laptops utilize high-energy-density Lithium-ion Polymer (LiPo) soft pouch cells rather than rigid cylindrical 18650 cells. In ultrabooks such as Apple MacBooks, Dell Latitudes, and Lenovo ThinkPads, these battery packs are adhesively bonded directly underneath the keyboard deck and haptic glass trackpad.

As pouch cells undergo charge and discharge cycles, electrolytic oxidation generates carbon dioxide, hydrogen, and volatile organic gases. In healthy cells, this outgassing is negligible. However, under high thermal loads or overcharging, outgassing expands the sealed polymer pouch, turning a flat battery pack into a rigid cushion.

### Critical Warning Indicators to Watch For

1. **Trackpad Stiffening or Failure to Click**: Because the battery sits directly underneath the click mechanism, an outgassing battery immediately absorbs the travel distance of the trackpad. If your trackpad feels rigid, resists clicks, or displays an uneven edge, discontinue AC charging immediately.
2. **Abrupt Capacity Drop Offs**: If battery percentage plummets from 45% to 7% within minutes of unplugging, one of the series-wired cell banks (e.g., in a 3S or 4S configuration) has suffered a severe drop in cell balance.
3. **Elevated Palmrest Surface Temperatures**: High internal resistance (impedance) forces charging current to dissipate as raw thermal energy, making the aluminum deck uncomfortably hot even while idle.
4. **Sudden Power Cuts Under Load**: When CPU clock speeds boost, the battery must deliver high transient current. High-impedance degraded cells suffer voltage droop, tripping the undervoltage protection circuit on the Battery Management System (BMS).

| Battery Health State | Cycle Count Metric | Full Charge vs Design Capacity | Safe Action |
| :--- | :--- | :--- | :--- |
| **Normal / Healthy** | 0 - 350 cycles | 85% - 100% | Regular use; avoid 0% deep discharges |
| **Degraded** | 350 - 600 cycles | 70% - 84% | Schedule replacement within 60 days |
| **End of Life / Swollen** | 600+ cycles or physical bulge | Below 70% or cell imbalance | Unplug immediately; replace at lab |

### Dangerous Mistakes to Avoid

> [!CAUTION]
> **Never puncture a swollen battery pouch.** Puncturing a swollen pouch cell exposes lithium salts and volatile solvents to atmospheric moisture and oxygen, inducing violent ignition and toxic hydrofluoric fumes. Do not attempt to force the warped bottom cover closed with screws.

### Safe Maintenance & Replacement Protocol

To diagnose battery health in Windows, run PowerShell as Administrator and execute:
\`\`\`powershell
powercfg /batteryreport /output "C:\\battery-report.html"
\`\`\`
On macOS, hold the **Option (⌥)** key and click the Apple icon in the menu bar &gt; **System Information** &gt; **Power**, and review the Cycle Count and Condition rating.

If your battery condition indicates "Service Recommended" or displays physical expansion, swap the pack with an authentic OEM unit featuring calibrated SMBus gas gauges. IT Kingdom provides same-day Grade-A OEM battery replacements with comprehensive 1-year warranties across Bengaluru.`
  },
  {
    id: 'cctv-setup-guide',
    title: 'CCTV System Setup Guide for Offices: IP PoE Cameras vs Analog HD Explained',
    category: 'Surveillance & Security',
    readTime: '7 Min Read',
    author: 'IT Kingdom Technical Team',
    authorRole: 'Hardware Diagnostics & Lab Staff',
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
    ],
    body: `## Modern Surveillance Architecture: IP PoE vs Analog HD

Selecting a commercial surveillance system for an office, warehouse, or retail facility in Bengaluru requires evaluating initial deployment costs, cabling complexity, long-term scalability, and data security.

Two primary technologies dominate modern commercial security: **Analog High Definition (AHD/TVI/CVI)** and **Digital IP with Power-over-Ethernet (PoE)**.

### Architecture Comparison

| Feature | Legacy Analog HD (RG59 Coax) | Modern IP PoE (Cat6 Ethernet) |
| :--- | :--- | :--- |
| **Cabling Requirement** | Dual cables: Coaxial for video + 2-core 12V DC copper | Single standard 4-pair Cat6 cable carries power and data |
| **Maximum Run Distance** | 60 - 80m before video degradation and signal loss | 100m per standard run (extendable via PoE repeater switches) |
| **Resolution Ceiling** | Usually capped at 2MP - 5MP with analog compression artifacts | 4K UHD (8MP - 12MP) crisp uncompressed digital streams |
| **Edge AI Intelligence** | Centralized DVR motion detection (prone to rain/bug false alarms) | On-camera neural chipsets (Human / Vehicle classification, Tripwire) |
| **Future Expansion** | Requires pulling new home-run cables back to central DVR | Add a local PoE switch and link via a single Cat6 or fiber trunk |

### Storage Sizing & SMR vs CMR Hard Drive Traps

A common failure point in commercial CCTV installations is hard drive selection. Standard desktop hard drives (such as budget PC drives using Shingled Magnetic Recording - SMR) are designed for intermittent read/write bursts (8 hours per day, 5 days per week).

When subjected to 16 concurrent 4K camera streams writing 24 hours a day, SMR drive cache buffers fill up within days, resulting in frame dropping, recording gaps, and premature head crashes.

> [!IMPORTANT]
> **Always insist on dedicated Surveillance-Grade drives** (such as Western Digital Purple or Seagate SkyHawk). These drives feature Conventional Magnetic Recording (CMR), vibration dampening sensors for multi-bay NVRs, and firmware tuned for streaming writes with zero frame skipping.

### Network Segmentation & Cyber Hygiene

IP cameras are network endpoints running Linux-based firmware. If connected directly to your office's main local area network, an unpatched camera can serve as a pivot point for network penetration.

1. **VLAN Isolation**: Configure an isolated, non-routable Virtual LAN (VLAN) solely for the NVR and IP camera interfaces.
2. **Disable UPnP and P2P Cloud Defaults**: Disable Universal Plug-and-Play (UPnP) on your gateway router to prevent cameras from punching open external firewall ports.
3. **Dedicated PoE Switches**: Utilize managed 802.3af/at PoE switches with storm control and port isolation to ensure surveillance packets do not degrade corporate Wi-Fi bandwidth.`
  },
  {
    id: 'screen-flickering-troubleshooting',
    title: 'Laptop Screen Flickering? 4 Diagnostic Steps Before You Pay for a Screen Replacement',
    category: 'Hardware Diagnostics',
    readTime: '5 Min Read',
    author: 'IT Kingdom Technical Team',
    authorRole: 'Hardware Diagnostics & Lab Staff',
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
    ],
    body: `## Systematic Diagnostic Steps for Laptop Display Flickering

Before paying for an expensive whole-display replacement, follow this systematic isolation protocol used on our cleanroom diagnostic benches in Bengaluru.

A display flicker can stem from three distinct fault domains: **Software/Driver mismatch**, **Physical eDP ribbon cable friction**, or **Internal LCD panel/backlight failure**.

### Step 1: The External Display Verification Test

Connect your laptop to an external desktop monitor or conference TV via HDMI, DisplayPort, or USB-C DisplayPort Alt Mode.

- **If the external monitor also flickers**: The problem is located within the graphics pipeline (corrupted GPU driver, DirectX runtime error, or failing dedicated GPU VRAM). Replacing the laptop screen will not fix this!
- **If the external monitor remains perfectly stable**: The GPU, VRAM, and operating system display pipeline are functioning normally. The issue is isolated to the laptop's internal panel, eDP cable, or hinge routing.

### Step 2: The Physical Hinge Angle & Torque Test

Gently move the laptop screen back and forth between 60 degrees and 135 degrees.

- If the flicker, colored vertical banding, or backlight dimming changes frequency, disappears, or triggers at specific physical angles, the issue is almost certainly a **frayed embedded DisplayPort (eDP) ribbon cable**.
- The eDP cable consists of 30 or 40 micro-coaxial strands wrapped in conductive shielding routed directly through the left or right mechanical hinge. Over thousands of open-close cycles, metal fatigue can sever the grounding or signal strands. Replacing the ribbon cable costs a fraction of a full display assembly.

### Step 3: BIOS / UEFI Firmware Isolation

Restart your laptop and enter the firmware screen (repeatedly press **F2**, **F12**, or **Del** depending on manufacturer):

- **If flickering vanishes inside BIOS/UEFI**: The hardware is physically sound. In Windows, this indicates a refresh rate conflict (e.g., mismatched 60Hz vs 120Hz switching), Intel Graphics Command Center Self-Refresh bug, or a corrupted graphics driver. Reinstall display drivers using Display Driver Uninstaller (DDU) in Safe Mode.
- **If flickering persists inside BIOS/UEFI**: The issue is verified hardware degradation.

### Step 4: Logic Board Backlight Power Rail Checks

If the screen exhibits rapid brightness pulsing or goes pitch dark while the image remains faintly visible under a phone flashlight, the panel itself is undamaged. The failure is on the motherboard's backlight boost circuit (typically converting 19V DC to 35-50V for LED strips). Micro-soldering a shorted ceramic filtering capacitor or PWM driver IC restores the backlight completely.`
  },
  {
    id: 'laptop-overheating-troubleshooting',
    title: 'Laptop Overheating & Thermal Throttling: Step-by-Step Diagnostic Guide & Safe Maintenance',
    category: 'Hardware Diagnostics',
    readTime: '6 Min Read',
    author: 'IT Kingdom Technical Team',
    authorRole: 'Hardware Diagnostics & Lab Staff',
    date: 'Oct 2026',
    image: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=1200&q=80',
    excerpt: 'Diagnose thermal throttling, dried thermal paste pump-out, and clogged heatsink fins to restore peak clock speeds safely.',
    content: [
      'Laptop overheating causes severe thermal throttling, sudden shutdowns, and long-term solder degradation on high-performance CPUs and GPUs.',
      'Understanding thermal paste pump-out: After 18-24 months of rapid heating and cooling cycles, standard silicone paste dries out and migrates away from the silicon die.',
      'Diagnostic tools like HWiNFO64 track per-core Delta T to identify uneven heatsink mounting pressure.',
      'Never spin fans with compressed air without securing the blades, as back-EMF voltage spikes can damage the motherboard fan header controller.'
    ],
    keyTakeaways: [
      'Clean dust filters and heatsink fins every 6-12 months in tropical environments.',
      'Always immobilize cooling fan blades before using pressurized air.',
      'High-viscosity thermal paste or phase-change pads prevent the silicone pump-out effect.'
    ],
    body: `## Understanding Laptop Thermal Throttling

When laptops experience sustained high temperatures, modern processors automatically throttle their operational frequencies (reducing clock speeds from 4.5GHz down to 1.2GHz or lower) to prevent catastrophic silicon destruction. This thermal throttling manifests as sluggish user interfaces, audio crackling, frame drops in CAD and video editing software, and battery drainage.

### Anatomy of Laptop Heat Transfer

Unlike desktop PCs equipped with massive aluminum fin towers, a laptop relies on a compact thermal solution:
1. **Copper Vapor Chamber / Heat Pipes**: Sealed copper pipes containing a tiny volume of pure water under partial vacuum. Silicon heat vaporizes the liquid at the CPU die, which travels to the fin stack, condenses, and returns via capillary wick action.
2. **Micro-Fin Exhaust Radiators**: Copper or aluminum foil fins spaced less than 1mm apart.
3. **Radial Blower Fans**: High-RPM impellers drawing air from bottom vents and expelling heat through side and rear exhausts.

### Common Root Causes of Overheating

- **The Thermal Paste "Pump-Out" Effect**: Laptops operate with bare silicon dies without integrated heat spreaders (IHS). Due to the microscopic flexing of copper heatsinks during thermal cycling, low-viscosity thermal pastes are squeezed outward over 12-24 months, leaving the silicon core dry.
- **Lint & Pet Hair "Felt Blankets"**: Dust drawn into bottom intake vents gathers directly behind the exhaust fin stack, creating an insulating mat that blocks all airflow.
- **Uneven Heatsink Screw Torque**: Loose or stripped mounting spring-screws create an air gap between the heatsink contact plate and the processor.

### Step-by-Step Diagnostic Test

\`\`\`
1. Download and run HWiNFO64 (Sensors-only mode).
2. Note CPU Package Temperature at Idle: Healthy baseline is 42°C - 55°C.
3. Run a short multi-core stress test (e.g. Cinebench or 7-Zip benchmark).
4. Monitor "Thermal Throttling" status flags:
   - If cores hit 98°C - 105°C within 3 seconds of load: Thermal paste has completely pumped out.
   - If temps rise gradually over 4 minutes before reaching 95°C: Heatsink fins are clogged with dust.
   - If Core 1 is 98°C while Core 4 is 72°C: Uneven heatsink pressure or defective heat pipe wick.
\`\`\`

### Safe Cleaning & Repasting Precautions

> [!WARNING]
> **Do not allow cooling fans to spin freely under compressed air.** High-speed spinning acts as an electrical generator, producing back-EMF voltage spikes through the 4-pin PWM header that can blow the motherboard's Super I/O (EC) controller chip. Always hold fan blades stationary with an anti-static spudger while dusting.

For bare-die laptops, use high-viscosity non-conductive pastes (such as Noctua NT-H2, Thermal Grizzly Kryonaut Extreme) or modern phase-change pads (Honeywell PTM7950). Avoid liquid metal unless your chassis was factory-engineered with a sealed silicone gasket.`
  },
  {
    id: 'ssd-ram-upgrade-guide',
    title: 'SSD & RAM Upgrade Guide: Diagnosing Bottlenecks & Checking Hardware Compatibility',
    category: 'Hardware Upgrades',
    readTime: '7 Min Read',
    author: 'IT Kingdom Technical Team',
    authorRole: 'Hardware Diagnostics & Lab Staff',
    date: 'Oct 2026',
    image: 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?auto=format&fit=crop&w=1200&q=80',
    excerpt: 'Identify true hardware bottlenecks, verify SO-DIMM vs soldered RAM, and select the correct NVMe PCIe generation for your machine.',
    content: [
      'Sluggish performance is often caused by 100% disk usage on mechanical HDDs or memory paging onto slow virtual memory swap files.',
      'Checking soldered vs socketed RAM: Modern ultra-thin laptops frequently solder memory chips directly to the motherboard.',
      'NVMe M.2 form factors: Understanding 2280 vs 2242 sizes, B-Key vs M-Key, and PCIe Gen 3 vs Gen 4 vs Gen 5 bandwidth.',
      'Cloning vs clean install: Safe migration procedures using UEFI GPT partitioning without losing Windows activation.'
    ],
    keyTakeaways: [
      'Check Task Manager Commit Charge to confirm whether additional physical RAM is required.',
      'Confirm whether your laptop has SO-DIMM expandable slots or non-upgradeable soldered LPDDR.',
      'NVMe Gen 4 drives operate backwards-compatible on Gen 3 slots, but require thermal pads to prevent thermal throttling.'
    ],
    body: `## Diagnosing Your True Hardware Bottleneck

Before investing in upgrades, accurately identifying whether your system is constrained by memory capacity, disk I/O latency, or CPU compute limits prevents wasted expenditure.

### 1. Memory Starvation vs Storage Bottlenecks

Open **Windows Task Manager** (**Ctrl + Shift + Esc**) and navigate to the **Performance** tab during your regular heavy workload:

- **100% Active Disk Time with low transfer rates**: Typical symptom of an aging mechanical hard drive (HDD) or a cheap DRAM-less SATA SSD experiencing controller queue saturation. Upgrading to a fast NVMe M.2 SSD resolves this instantly.
- **Committed Memory Exceeding Physical RAM**: Look at "Committed" memory (e.g., \`22.4 / 15.8 GB\`). When committed memory exceeds physical RAM, Windows aggressively swaps memory pages onto the storage drive (paging file), degrading responsiveness. Upgrading from 8GB or 16GB to 32GB eliminates paging lag.

### RAM Compatibility: Soldered LPDDR vs Socketed SO-DIMM

| RAM Architecture | Physical Appearance | Upgrade Potential | Common Devices |
| :--- | :--- | :--- | :--- |
| **Soldered LPDDR4x / LPDDR5** | BGA chips soldered directly onto motherboard PCB | **Non-upgradeable** | MacBook Air/Pro (M-series), Dell XPS 13, ultra-thin portables |
| **Single SO-DIMM Slot** | 1 soldered bank + 1 removable SODIMM slot | **Semi-upgradeable** (e.g. 8GB fixed + 16GB stick) | Many budget Asus, Lenovo IdeaPad, Acer Aspire laptops |
| **Dual SO-DIMM Slots** | Two removable vertical/horizontal click-in sockets | **Fully upgradeable** (up to 64GB or 96GB DDR5) | ThinkPad T/P series, Dell Latitude, gaming laptops, workstations |

### Storage Form Factors & PCIe Generations

When selecting an SSD replacement, verify the physical form factor and bus interface:

- **M.2 2280 vs 2230/2242**: "2280" designates a module 22mm wide by 80mm long—the industry standard for 90% of business laptops. Compact handhelds (Steam Deck, Surface Pro) use short 2230 drives.
- **M-Key (PCIe NVMe) vs B+M Key (Legacy SATA M.2)**: An NVMe slot features a single physical notch on the right side.
- **PCIe Gen 3 vs Gen 4**: PCIe 3.0 delivers practical transfer speeds up to ~3,500 MB/s, while PCIe 4.0 reaches ~7,500 MB/s. While Gen 4 drives work seamlessly in Gen 3 slots due to backward compatibility, they generate more heat and benefit from a thermal interface pad.

### Safe Drive Migration Protocol

1. Connect the new SSD via an external NVMe USB enclosure.
2. Utilize reliable cloning tools (e.g. Macrium Reflect Free, Clonezilla) to duplicate the EFI System Partition, Windows OS partition, and Recovery partition with proportional sector expansion.
3. Swap the physical drives and confirm UEFI boot order in BIOS.`
  },
  {
    id: 'business-student-laptop-buying-guide',
    title: 'Laptop Buying Guide for Students & Small Businesses: Refurbished vs. New & Durability Checklist',
    category: 'Hardware Buying Guides',
    readTime: '8 Min Read',
    author: 'IT Kingdom Technical Team',
    authorRole: 'Hardware Diagnostics & Lab Staff',
    date: 'Oct 2026',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80',
    excerpt: 'Why corporate enterprise-grade laptops outlast retail consumer models, and how certified refurbished hardware saves up to 60%.',
    content: [
      'Consumer vs Commercial engineering: The structural differences between retail plastic chassis and magnesium alloy business laptops.',
      'The hinge failure trap: How brass threaded inserts pressed into thin ABS plastic cause premature chassis cracking in consumer laptops.',
      'The 2026 minimum hardware spec sheet for students, software engineers, and SMB office operations.',
      'Why certified refurbished commercial lease returns offer 3x the lifespan of new budget laptops with 18% GST input credit.'
    ],
    keyTakeaways: [
      'Prioritize business-class lines (ThinkPad T/X, Dell Latitude, HP EliteBook) over consumer budget retail models.',
      'Verify display specifications: Avoid dim 250-nit 45% NTSC panels in favor of 300+ nit 100% sRGB displays.',
      'Certified Grade-A+ refurbished laptops provide high durability and warranty coverage at half the cost.'
    ],
    body: `## The Hidden Engineering Divide: Consumer vs Commercial Laptops

When buying a laptop for college coursework, programming, or running a business in Bengaluru, retail showrooms typically display shiny consumer laptops with high headline specs (e.g., latest processor) at tempting price points.

However, repair bench statistics reveal a different story: over 70% of laptops arriving with broken hinges, cracked palmrests, and dead motherboards within 18 months are retail consumer-grade machines.

### Structural Comparison: Consumer vs Enterprise

| Engineering Factor | Consumer Retail Models (Inspiron, IdeaPad, Pavilion) | Enterprise Commercial Models (ThinkPad T/P, Latitude 7000, EliteBook) |
| :--- | :--- | :--- |
| **Chassis Framework** | ABS plastic with snap-tabs and exterior paint | Magnesium alloy internal roll cage or CNC machined aerospace aluminum |
| **Hinge Anchoring** | Brass nuts heated into 1.2mm thin plastic posts | Steel hinge brackets bolted through magnesium internal structural subframes |
| **Keyboard Drainage** | Liquid spills seep directly onto motherboard circuits | Sealed keyboard wells with dedicated under-chassis water drainage channels |
| **Spare Parts Availability** | Proprietary components discontinued after 12-18 months | Standardized enterprise parts catalog stocked for 5+ years |
| **Cooling & Longevity** | Single slim heat pipe shared across CPU and GPU | Dual copper heat pipes with easily serviceable modular fans |

### The 2026 Minimum Specification Baseline

To ensure your laptop remains productive for at least 4 to 5 years without frustrating slowdowns, adhere to this hardware checklist:

- **Processor**: At least 4 Performance Cores (8 threads). Intel Core 12th/13th Gen (Core i5-1240P / 1335U) or AMD Ryzen 5000/6000/7000 Zen 3+ series (Ryzen 5 5625U / 6600U or higher).
- **RAM**: Minimum 16GB dual-channel. 8GB is insufficient for running Windows 11 with 15 browser tabs, Zoom, and office productivity suites simultaneously.
- **Display Quality**: Insist on minimum **300 nits brightness** with an **IPS panel**. Inexpensive 220-nit 45% NTSC panels cause severe eye fatigue under office LED lighting.
- **Storage**: Minimum 512GB NVMe M.2 SSD with PCIe 3.0 or 4.0 transfer rates.

### The Value of Certified Refurbished Commercial Laptops

Fortune 500 tech companies in Bengaluru regularly retire enterprise fleets (Lenovo ThinkPad T14, Dell Latitude 7420, HP EliteBook 840) under 3-year corporate leasing cycles.

These machines were built to survive harsh travel, heavy typing, and daily commercial use. When certified, ultrasonic cleaned, fitted with fresh OEM batteries, and tested by technicians, a Grade-A+ refurbished commercial laptop delivers superior keyboard feel, robust hinge durability, and full official 18% GST invoice credit for less than the price of a fragile new budget plastic laptop.`
  },
  {
    id: 'office-wifi-networking-troubleshooting',
    title: 'Office Wi-Fi & Network Troubleshooting: Fixing Latency, Dead Zones, and Bandwidth Drops',
    category: 'Enterprise Networking',
    readTime: '7 Min Read',
    author: 'IT Kingdom Technical Team',
    authorRole: 'Hardware Diagnostics & Lab Staff',
    date: 'Sep 2026',
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&q=80',
    excerpt: 'Eliminate video call freezing, Wi-Fi dead spots, and channel congestion with structured Cat6 cabling and enterprise access points.',
    content: [
      'Why ISP-provided all-in-one router-modems collapse when connected to more than 25 office devices simultaneously.',
      'Understanding radio frequency channel overlap: Why 2.4GHz interference ruins video conferences in dense business parks.',
      'The advantages of dedicated PoE ceiling access points with 802.11k/v/r fast roaming over consumer wireless mesh pods.',
      'Cat6 structured cabling standards, patch panel termination, and VLAN segmentation for corporate and guest devices.'
    ],
    keyTakeaways: [
      'Separate the routing, switching, and Wi-Fi access point roles rather than relying on an ISP all-in-one box.',
      'Manually assign non-overlapping 20MHz channels on 2.4GHz (1, 6, 11) and 40/80MHz on 5GHz.',
      'Deploy hardwired Cat6 backhauls for access points; wireless mesh hops cut effective bandwidth by 50% per node.'
    ],
    body: `## The Root Causes of Office Wi-Fi Instability

When office staff complain that "the internet is down" or video calls freeze during conference presentations, the problem is rarely the fiber broadband provider. In over 85% of cases diagnosed across Bengaluru offices, the failure is due to **local network architecture overload**.

### Why Consumer All-in-One ISP Routers Fail

Internet Service Providers (ISPs) supply an all-in-one plastic box that functions as an optical network terminal (ONT), router, DHCP server, 4-port switch, and Wi-Fi radio.

These entry-level devices are equipped with basic 800MHz processors and 128MB of RAM. When an office team of 20 people connects 20 laptops, 20 smartphones, 4 smart TVs, and 6 printers (50+ active IP devices), the router's Network Address Translation (NAT) table overflows, causing packet loss and random device disconnections.

### The 2.4GHz vs 5GHz Congestion Dilemma

\`\`\`
2.4GHz Spectrum (Crowded):
[ Channel 1 ] ---overlaps--- [ Channel 6 ] ---overlaps--- [ Channel 11 ]
(Only 3 non-overlapping channels; heavily congested by Bluetooth, microwaves, and neighbor Wi-Fi)

5GHz Spectrum (Clean & Fast):
[ Ch 36 ] [ Ch 40 ] [ Ch 44 ] [ Ch 48 ] ... [ Ch 149 ] [ Ch 153 ] [ Ch 157 ] [ Ch 161 ]
(24+ non-overlapping channels; higher bandwidth, lower wall penetration)
\`\`\`

- **The 2.4GHz Band**: Travels further through concrete walls, but only possesses **three non-overlapping 20MHz channels (1, 6, and 11)**. In tech parks like Indiranagar, HSR Layout, or Whitefield, dozens of neighboring routers broadcast on the same channels, causing packet collisions.
- **The 5GHz Band**: Offers dozens of clean channels and wide 80MHz channel widths, delivering gigabit speeds with minimal interference.

### The Professional Enterprise Architecture

To support 20 to 200+ team members with zero dropouts, separate your network into dedicated hardware layers:

1. **Dedicated Gateway / Firewall**: A rack-mounted router (e.g. Ubiquiti UniFi Dream Machine, Mikrotik CCR, or pfSense appliance) dedicated solely to routing, NAT, and stateful firewall rules.
2. **Managed Gigabit PoE+ Switch**: Powers access points, IP phones, and security cameras over Cat6 cables while segmenting traffic into Virtual LANs.
3. **Ceiling-Mounted Enterprise Access Points (AP)**: Hardwired Wi-Fi 6 / 6E access points (such as Ubiquiti UniFi 6 Pro or Aruba Instant On) placed centrally in open office ceilings.
4. **802.11k/v/r Seamless Roaming**: Allows employees walking with laptops between meeting rooms to transition between access points in less than 50 milliseconds without dropping VoIP or video calls.`
  },
  {
    id: 'hardware-maintenance-data-backup-strategy',
    title: 'Hardware Preventative Maintenance & The 3-2-1 Data Backup Strategy for SMBs',
    category: 'Data Protection & Backup',
    readTime: '6 Min Read',
    author: 'IT Kingdom Technical Team',
    authorRole: 'Hardware Diagnostics & Lab Staff',
    date: 'Oct 2026',
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1200&q=80',
    excerpt: 'Safeguard critical business records against drive controller crashes, power surges, and ransomware with the universal 3-2-1 backup blueprint.',
    content: [
      'Hardware failures happen without warning: S.M.A.R.T. disk telemetry parameters that predict drive collapse before data loss occurs.',
      'The universal 3-2-1 backup rule: 3 total copies, 2 different storage media, 1 immutable offsite copy.',
      'Preventative electrical maintenance: Testing UPS battery health, cleanroom thermal blowouts, and anti-static ESD protocols.',
      'Why automated scheduled backups beat manual USB drives every single time.'
    ],
    keyTakeaways: [
      'Monitor S.M.A.R.T. Reallocated Sector Counts to replace degrading storage drives proactively.',
      'Maintain an immutable, air-gapped offsite or cloud backup copy to protect against ransomware.',
      'Conduct a full dry-run restore drill every quarter to verify backup file integrity.'
    ],
    body: `## Why Storage Drives Inevitably Fail

Every solid-state drive (SSD) and mechanical hard drive (HDD) has a finite operational lifespan. While magnetic HDDs suffer from mechanical bearing wear and read-write head degradation, modern NAND flash SSDs degrade through electronic wear on floating-gate or charge-trap cells.

When an SSD controller encounters uncorrectable ECC errors, it enters a protective read-only lock or fails to detect entirely on the PCIe bus. When this happens, traditional file recovery software is useless, requiring specialized cleanroom NAND chip-off extraction.

### S.M.A.R.T. Telemetry Metrics You Must Monitor

Utilize diagnostic tools such as CrystalDiskInfo or smartmontools to monitor these critical S.M.A.R.T. attributes:

| Metric Name | Critical Threshold | Engineering Meaning |
| :--- | :--- | :--- |
| **05: Reallocated Sectors Count** | &gt; 0 | Bad magnetic sectors swapped to reserve pool; drive is degrading |
| **C5: Current Pending Sector Count** | &gt; 0 | Sectors waiting to be remapped due to read errors; data corruption imminent |
| **SSD Percentage Used / Endurance** | &gt; 90% | NAND flash has exhausted written terabytes (TBW); controller failure risk rises |
| **Media and Data Integrity Errors** | &gt; 0 | NVMe controller unable to verify CRC data packets |

### The Universal 3-2-1 Backup Architecture

To protect accounting ledgers, source code repositories, and customer databases against fire, theft, hardware death, and ransomware, implement the **3-2-1 rule**:

\`\`\`
       [ Primary Working Data ]
           (Laptop / Server)
                 |
     +-----------+-----------+
     |                       |
[ Copy 1: Local NAS ]   [ Copy 2: Cloud / Offsite ]
(Synology Btrfs RAID)     (Encrypted S3 / Glacier)
\`\`\`

1. **3 Copies of Data**: Maintain your live production data plus at least two independent backup duplicates.
2. **2 Different Storage Media**: Do not store backups on identical devices. For example: maintain your live data on fast internal NVMe storage, and backup to an on-premise Network Attached Storage (NAS) running redundant ZFS or Btrfs RAID.
3. **1 Copy Located Offsite**: At least one duplicate must reside outside your physical office (such as an encrypted cloud storage repository or an air-gapped external drive kept in a safe off-site location). This guarantees survival even if physical office flooding, electrical fire, or theft occurs.

### Regular Physical Hardware Maintenance

- **Biannual Thermal & Dust Blowouts**: Clean internal heatsinks and fan impellers to keep operating temperatures below 75°C.
- **UPS Battery Runtime Tests**: Test office Uninterruptible Power Supplies under simulated load every 6 months to ensure lead-acid batteries have not dried out.`
  },
  {
    id: 'enterprise-it-maintenance-amc-guide',
    title: 'Enterprise IT Maintenance & AMC: How Scheduled Support Eliminates Costly Office Downtime',
    category: 'IT Operations & AMC',
    readTime: '6 Min Read',
    author: 'IT Kingdom Technical Team',
    authorRole: 'Hardware Diagnostics & Lab Staff',
    date: 'Oct 2026',
    image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80',
    excerpt: 'How structured Annual Maintenance Contracts (AMC) protect business productivity with guaranteed 2-hour SLAs and loaner hardware.',
    content: [
      'The real cost of unplanned IT downtime: Calculating lost hourly employee billing during hardware failures.',
      'Comprehensive vs Non-Comprehensive AMC contracts: Understanding parts coverage, labor warranties, and consumable exclusions.',
      'Key Service Level Agreement (SLA) benchmarks to demand from your Bengaluru IT maintenance partner.',
      'Quarterly preventative maintenance routines that keep commercial computer fleets running smoothly.'
    ],
    keyTakeaways: [
      'Demand written 2-hour doorstep response SLAs across Bengaluru tech corridors.',
      'Ensure your AMC provider stocks immediate hardware loaners to maintain zero employee downtime.',
      'Schedule quarterly preventative cleanings, thermal repasting, and security patch audits.'
    ],
    body: `## The Hidden Cost of Reactive IT Maintenance

For small businesses, legal practices, and software development agencies across Bengaluru, relying on reactive "break-fix" IT repairs (calling a local technician only after a workstation crashes or a network switch dies) is the single most expensive way to manage hardware.

When a developer, accountant, or designer is paralyzed by a dead laptop:
- Project deadlines and client billing hours slip.
- Ad-hoc repair shops take 3 to 7 days diagnosing logic boards without loaner devices.
- Unscheduled emergency repair expenses create volatile, unpredictable monthly IT costs.

### What is an Enterprise IT AMC?

An **Annual Maintenance Contract (AMC)** is a formalized service level agreement between your business and a dedicated hardware engineering provider. The provider assumes responsibility for maintaining your entire workstation, server, and networking inventory for a fixed, predictable quarterly or annual fee.

### Comprehensive vs Non-Comprehensive AMC

| Contract Feature | Comprehensive AMC | Non-Comprehensive AMC |
| :--- | :--- | :--- |
| **Labor & Diagnostic Fees** | 100% Included with zero bench charges | 100% Included with zero bench charges |
| **Component Replacement Costs** | Replaced hardware parts (fans, power supplies, logic boards) covered | Customer pays for raw wholesale cost of approved replacement parts |
| **Standby Loaner Hardware** | Immediate loaner laptop provided during lab rework | Subject to availability |
| **Preventative Maintenance** | Scheduled quarterly thermal audits and cleanouts | Scheduled quarterly thermal audits and cleanouts |
| **Best Suited For** | High-utilization teams where zero downtime is critical | Budget-conscious teams with modern hardware under OEM warranty |

### Key SLA Benchmarks to Demand

When contracting an IT partner in Bengaluru, ensure your contract specifies measurable Service Level Agreements (SLAs):

1. **Remote Triage SLA**: Dedicated helpdesk technician connected via encrypted remote support within 15 minutes of ticket creation.
2. **Doorstep On-Site Dispatch**: Field engineer on-site at your facility within **2 hours** across primary tech hubs (Indiranagar, Koramangala, HSR Layout, Whitefield, Chandra Layout).
3. **Standby Hardware Loaners**: If a device requires board-level ultrasonic cleaning or BGA rework exceeding 4 hours, a pre-configured workstation loaner is issued immediately so the employee remains productive.
4. **Preventative Quarterly Audits**: Every 90 days, technicians perform thermal repasting, fan cleaning, storage S.M.A.R.T. health scans, OS security update verification, and cable organization.`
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
  | 'Completed & Invoiced'
  | 'Completed & Closed'
  | 'Cancelled'
  | 'Rejected';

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

