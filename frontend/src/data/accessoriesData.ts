/**
 * IT Kingdom Bengaluru — IT Accessories E-Commerce Catalogue & Compatibility Engine
 *
 * All products contain realistic technical configurations, variant-specific SKUs,
 * verified INR pricing, stock levels, and strict hardware compatibility rules.
 */

export interface AccessoryOptionValue {
  label: string;
  value: string;
  skuSuffix?: string;
  priceDelta?: number;
  inStock?: boolean;
}

export interface AccessoryOptionGroup {
  id: string; // e.g. 'capacity', 'generation', 'formFactor', 'type', 'wattage', 'connector'
  name: string; // e.g. 'Capacity', 'Memory Generation', 'Form Factor'
  values: AccessoryOptionValue[];
}

export interface AccessoryVariant {
  sku: string;
  name: string;
  price: number;
  mrp: number;
  stock: number;
  inStock: boolean;
  options: Record<string, string>; // e.g. { capacity: '16GB', generation: 'DDR4', speed: '3200MHz', formFactor: 'SODIMM' }
  specsSnippet?: string;
}

export interface AccessoryProduct {
  id: string;
  code: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  brand: string;
  rating: number;
  reviewCount: number;
  basePrice: number;
  baseMrp: number;
  image: string;
  fallbackIcon: string;
  inStock: boolean;
  totalStock: number;
  warranty: string;
  description: string;
  specs: string[];
  compatibilityNotes: string[];
  optionGroups: AccessoryOptionGroup[];
  variants: AccessoryVariant[];
  featured?: boolean;
}

export interface AccessoryCategoryMeta {
  id: string;
  slug: string;
  name: string;
  shortLabel: string;
  description: string;
  image: string;
  fallbackIcon: string;
  highlights: string[];
}

export const ACCESSORY_CATEGORIES: AccessoryCategoryMeta[] = [
  {
    id: 'ram',
    slug: 'ram',
    name: 'RAM / Memory',
    shortLabel: 'RAM',
    description: 'High-speed DDR4 & DDR5 memory modules for laptops and workstations.',
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'ram',
    highlights: ['SODIMM for Laptops', 'DIMM for Desktops', 'DDR4 3200MHz & DDR5 4800/5600MHz', 'Dual-Channel Kits'],
  },
  {
    id: 'ssd',
    slug: 'ssd',
    name: 'SSD Storage',
    shortLabel: 'SSD Storage',
    description: 'Blazing-fast NVMe M.2 & 2.5-inch SATA internal SSD upgrades.',
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'ssd',
    highlights: ['PCIe Gen 3 & Gen 4 NVMe', '2.5" SATA III for legacy laptops', 'Speeds up to 7450 MB/s', '256GB to 2TB'],
  },
  {
    id: 'hard-drives',
    slug: 'hard-drives',
    name: 'Hard Drives',
    shortLabel: 'Hard Drives',
    description: 'High-capacity 2.5" laptop, 3.5" desktop SATA and external backup HDDs.',
    image: 'https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'hard_drive',
    highlights: ['1TB to 4TB Storage', '2.5" Laptop SATA', '3.5" Workstation 7200 RPM', 'Shock-Resistant External Drives'],
  },
  {
    id: 'keyboards',
    slug: 'keyboards',
    name: 'Keyboards',
    shortLabel: 'Keyboards',
    description: 'Mechanical, silent membrane, and wireless keyboards for coding and office workflows.',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'keyboard',
    highlights: ['Mechanical Red/Blue Switches', 'Quiet Membrane Office', '2.4GHz & Bluetooth Multi-Device', 'TKL & Full Size'],
  },
  {
    id: 'mice',
    slug: 'mice',
    name: 'Mice',
    shortLabel: 'Mice',
    description: 'Ergonomic vertical, silent optical, and high-precision wireless mice.',
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'keyboard',
    highlights: ['Silent Click Switches', 'Ergonomic Vertical Design', 'Multi-Surface Optical Sensor', 'Rechargeable Type-C'],
  },
  {
    id: 'chargers-adapters',
    slug: 'chargers-adapters',
    name: 'Laptop Chargers and Power Adapters',
    shortLabel: 'Chargers & Adapters',
    description: 'OEM-grade barrel pin, blue pin, and GaN USB-C fast charging adapters.',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'battery',
    highlights: ['Dell 4.5mm & 7.4mm', 'HP 4.5mm Blue Pin', 'Lenovo Slim Tip', '65W / 100W GaN USB-C PD'],
  },
  {
    id: 'usb-hubs-docks',
    slug: 'usb-hubs-docks',
    name: 'USB Hubs and Docking Stations',
    shortLabel: 'Hubs & Docks',
    description: 'Multi-port USB-C hubs with 4K HDMI, Gigabit LAN, and Power Delivery.',
    image: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'cable',
    highlights: ['4K 60Hz HDMI Display', '100W PD Pass-Through', 'Gigabit RJ45 Ethernet', 'Aluminum Heat-Dissipation'],
  },
  {
    id: 'cables-connectors',
    slug: 'cables-connectors',
    name: 'Cables and Connectors',
    shortLabel: 'Cables & Connectors',
    description: 'Heavy-duty braided HDMI 2.1, DisplayPort, Cat6 Ethernet, and USB-C cables.',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'cable',
    highlights: ['Braided 4K/8K HDMI 2.1', 'Cat6 Pure Copper Patch', '100W E-Marker Type-C', 'Heavy-Duty Power Cords'],
  },
  {
    id: 'wifi-bluetooth',
    slug: 'wifi-bluetooth',
    name: 'Wi-Fi and Bluetooth Adapters',
    shortLabel: 'Wi-Fi & Bluetooth',
    description: 'High-gain dual-band AC1200 USB dongles and PCIe Wi-Fi 6 desktop cards.',
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'router',
    highlights: ['Dual-Band 2.4GHz + 5GHz', 'Bluetooth 5.3 Nano Dongle', 'PCIe Wi-Fi 6 + BT 5.2 Card', 'Dual 5dBi Antennas'],
  },
  {
    id: 'cooling-thermal',
    slug: 'cooling-thermal',
    name: 'Cooling Fans and Thermal Accessories',
    shortLabel: 'Cooling & Thermal',
    description: 'Thermal Grizzly paste, silent laptop cooling pads, and internal CPU heatsinks.',
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'fan',
    highlights: ['Kryonaut & Arctic MX-4', 'Dual Silent Fan Laptop Stands', '120mm PWM Cabinet Fans', 'Copper Heatpipe Coolers'],
  },
  {
    id: 'laptop-batteries',
    slug: 'laptop-batteries',
    name: 'Laptop Batteries',
    shortLabel: 'Laptop Batteries',
    description: 'Tested Grade-A replacement battery packs for Dell, HP, Lenovo, and ASUS.',
    image: 'https://images.unsplash.com/photo-1609592806596-4d8b5b1e6267?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'battery',
    highlights: ['Original Grade Lithium Cells', 'Overcharge Protection IC', '1-Year Warranty Assurance', 'OEM Fit Guarantee'],
  },
  {
    id: 'laptop-screens-parts',
    slug: 'laptop-screens-parts',
    name: 'Laptop Screens and Replacement Parts',
    shortLabel: 'Screens & Parts',
    description: 'FHD IPS 30-pin & 40-pin display panels, DC jacks, and internal keyboards.',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'laptop',
    highlights: ['14.0" & 15.6" Full HD IPS', 'Slim 30-Pin eDP Connector', '144Hz Gaming Refresh Panels', 'Original Keyboards & Jacks'],
  },
  {
    id: 'cases-accessories',
    slug: 'cases-accessories',
    name: 'Computer Cases and Small Accessories',
    shortLabel: 'Cases & Small Spares',
    description: 'High-airflow cabinets, 2.5" SSD mounting brackets, and cleaning kits.',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'tools',
    highlights: ['Mesh Front ATX Cabinets', '2.5" to 3.5" Drive Caddies', 'Anti-Static Screen Cleaners', 'Cable Management Velcro'],
  },
  {
    id: 'monitors-peripherals',
    slug: 'monitors-peripherals',
    name: 'Monitors and Peripherals',
    shortLabel: 'Monitors & Peripherals',
    description: '24" & 27" IPS office and gaming displays, 1080p webcams, and headsets.',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'desktop',
    highlights: ['100Hz IPS Borderless 24"', '2K QHD 180Hz 27" Gaming', 'FHD Dual Mic Webcams', 'Noise-Canceling Headsets'],
  },
];

export const ACCESSORY_PRODUCTS: AccessoryProduct[] = [
  {
    id: 'itk-ram-transcend-ddr3',
    code: 'ITK-RAM-D3',
    name: 'Transcend DDR3L 1600MHz Memory Module',
    categorySlug: 'ram',
    categoryName: 'RAM / Memory',
    brand: 'Transcend',
    rating: 4.8,
    reviewCount: 56,
    basePrice: 799,
    baseMrp: 1600,
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'ram',
    inStock: true,
    totalStock: 28,
    warranty: '3 Years Limited Brand Warranty',
    description: 'Reliable DDR3L 1.35V low-voltage memory module for legacy 3rd to 5th Gen Intel/AMD laptops and desktop motherboards.',
    specs: [
      'Speed: 1600 MT/s (PC3L-12800)',
      'Voltage: 1.35V / 1.5V Dual-Voltage',
      'CAS Latency: CL11',
      'Form Factor: SODIMM (Laptop 204-Pin) or DIMM (Desktop 240-Pin)',
    ],
    compatibilityNotes: [
      'DDR3 is strictly for DDR3-socket motherboards. Not compatible with DDR4 or DDR5 systems.',
      'SODIMM variant is 204-pin for older laptops.',
      'DIMM variant is 240-pin for legacy desktops.',
    ],
    optionGroups: [
      {
        id: 'capacity',
        name: 'Capacity',
        values: [
          { label: '4GB Standard Module', value: '4GB' },
          { label: '8GB Dual-Rank Module', value: '8GB' },
        ],
      },
      {
        id: 'formFactor',
        name: 'Device Type (Form Factor)',
        values: [
          { label: 'Laptop (SODIMM 204-Pin)', value: 'SODIMM' },
          { label: 'Desktop PC (DIMM 240-Pin)', value: 'DIMM' },
        ],
      },
    ],
    variants: [
      {
        sku: 'TRA-DDR3-4GB-SODIMM',
        name: 'Transcend 4GB DDR3L 1600MHz Laptop SODIMM',
        price: 799,
        mrp: 1600,
        stock: 14,
        inStock: true,
        options: { capacity: '4GB', formFactor: 'SODIMM', generation: 'DDR3' },
        specsSnippet: '4GB · DDR3L · 1600MHz · Laptop SODIMM',
      },
      {
        sku: 'TRA-DDR3-8GB-SODIMM',
        name: 'Transcend 8GB DDR3L 1600MHz Laptop SODIMM',
        price: 1399,
        mrp: 2700,
        stock: 10,
        inStock: true,
        options: { capacity: '8GB', formFactor: 'SODIMM', generation: 'DDR3' },
        specsSnippet: '8GB · DDR3L · 1600MHz · Laptop SODIMM',
      },
      {
        sku: 'TRA-DDR3-4GB-DIMM',
        name: 'Transcend 4GB DDR3 1600MHz Desktop DIMM',
        price: 849,
        mrp: 1700,
        stock: 8,
        inStock: true,
        options: { capacity: '4GB', formFactor: 'DIMM', generation: 'DDR3' },
        specsSnippet: '4GB · DDR3 · 1600MHz · Desktop DIMM',
      },
      {
        sku: 'TRA-DDR3-8GB-DIMM',
        name: 'Transcend 8GB DDR3 1600MHz Desktop DIMM',
        price: 1449,
        mrp: 2800,
        stock: 6,
        inStock: true,
        options: { capacity: '8GB', formFactor: 'DIMM', generation: 'DDR3' },
        specsSnippet: '8GB · DDR3 · 1600MHz · Desktop DIMM',
      },
    ],
  },
  // ==========================================
  // 1. RAM / MEMORY
  // ==========================================
  {
    id: 'itk-ram-crucial-ddr4',
    code: 'ITK-RAM-C4',
    name: 'Crucial DDR4 3200MHz RAM Module',
    categorySlug: 'ram',
    categoryName: 'RAM / Memory',
    brand: 'Crucial by Micron',
    rating: 4.9,
    reviewCount: 84,
    basePrice: 1449,
    baseMrp: 2600,
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'ram',
    inStock: true,
    totalStock: 35,
    warranty: '3 Years Limited Brand Warranty',
    description: 'High-speed 3200MHz DDR4 CL22 memory module designed to eliminate lag and boost application responsiveness. Micron quality tested.',
    specs: [
      'Speed: 3200 MT/s (PC4-25600)',
      'Voltage: 1.2V Low Power Operation',
      'CAS Latency: CL22 (Standard JEDEC)',
      'Form Factor: SODIMM (Laptop) or DIMM (Desktop)',
    ],
    compatibilityNotes: [
      'SODIMM variant is strictly for Laptops and Mini-PCs.',
      'DIMM variant is strictly for Desktop Motherboards.',
      'Ensure your motherboard supports DDR4 memory (DDR4 and DDR5 are not interchangeable).',
    ],
    optionGroups: [
      {
        id: 'capacity',
        name: 'Capacity',
        values: [
          { label: '8GB Single Module', value: '8GB' },
          { label: '16GB High Density', value: '16GB' },
          { label: '32GB Professional', value: '32GB' },
        ],
      },
      {
        id: 'formFactor',
        name: 'Device Type (Form Factor)',
        values: [
          { label: 'Laptop (SODIMM 260-Pin)', value: 'SODIMM' },
          { label: 'Desktop PC (DIMM 288-Pin)', value: 'DIMM' },
        ],
      },
    ],
    variants: [
      {
        sku: 'CRU-DDR4-8GB-SODIMM',
        name: 'Crucial 8GB DDR4 3200MHz Laptop SODIMM',
        price: 1449,
        mrp: 2600,
        stock: 18,
        inStock: true,
        options: { capacity: '8GB', formFactor: 'SODIMM' },
        specsSnippet: '8GB · DDR4 · 3200MHz · Laptop SODIMM',
      },
      {
        sku: 'CRU-DDR4-16GB-SODIMM',
        name: 'Crucial 16GB DDR4 3200MHz Laptop SODIMM',
        price: 2699,
        mrp: 4800,
        stock: 12,
        inStock: true,
        options: { capacity: '16GB', formFactor: 'SODIMM' },
        specsSnippet: '16GB · DDR4 · 3200MHz · Laptop SODIMM',
      },
      {
        sku: 'CRU-DDR4-32GB-SODIMM',
        name: 'Crucial 32GB DDR4 3200MHz Laptop SODIMM',
        price: 5299,
        mrp: 9500,
        stock: 5,
        inStock: true,
        options: { capacity: '32GB', formFactor: 'SODIMM' },
        specsSnippet: '32GB · DDR4 · 3200MHz · Laptop SODIMM',
      },
      {
        sku: 'CRU-DDR4-8GB-DIMM',
        name: 'Crucial 8GB DDR4 3200MHz Desktop DIMM',
        price: 1499,
        mrp: 2700,
        stock: 15,
        inStock: true,
        options: { capacity: '8GB', formFactor: 'DIMM' },
        specsSnippet: '8GB · DDR4 · 3200MHz · Desktop DIMM',
      },
      {
        sku: 'CRU-DDR4-16GB-DIMM',
        name: 'Crucial 16GB DDR4 3200MHz Desktop DIMM',
        price: 2749,
        mrp: 4900,
        stock: 10,
        inStock: true,
        options: { capacity: '16GB', formFactor: 'DIMM' },
        specsSnippet: '16GB · DDR4 · 3200MHz · Desktop DIMM',
      },
      {
        sku: 'CRU-DDR4-32GB-DIMM',
        name: 'Crucial 32GB DDR4 3200MHz Desktop DIMM',
        price: 5399,
        mrp: 9800,
        stock: 4,
        inStock: true,
        options: { capacity: '32GB', formFactor: 'DIMM' },
        specsSnippet: '32GB · DDR4 · 3200MHz · Desktop DIMM',
      },
    ],
    featured: true,
  },
  {
    id: 'itk-ram-kingston-ddr5',
    code: 'ITK-RAM-D5',
    name: 'Kingston DDR5 5600MHz / 4800MHz Memory Module',
    categorySlug: 'ram',
    categoryName: 'RAM / Memory',
    brand: 'Kingston Technology',
    rating: 4.9,
    reviewCount: 42,
    basePrice: 2499,
    baseMrp: 4200,
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'ram',
    inStock: true,
    totalStock: 22,
    warranty: '3 Years Replacement Warranty',
    description: 'Next-generation DDR5 memory delivering double the bandwidth over DDR4 with on-die ECC (ODECC) for extreme data integrity.',
    specs: [
      'Speeds: 4800MT/s to 5600MT/s',
      'On-Die ECC for enhanced system stability',
      'Operating Voltage: 1.1V Ultra Efficient',
      'Dual 32-bit subchannels for boosted throughput',
    ],
    compatibilityNotes: [
      'Requires Intel 12th/13th/14th Gen or AMD Ryzen 7000/8000 series with DDR5 motherboard.',
      'DDR5 will NOT fit into DDR4 slots due to distinct physical key notch.',
    ],
    optionGroups: [
      {
        id: 'capacity',
        name: 'Capacity',
        values: [
          { label: '8GB DDR5 4800MHz', value: '8GB' },
          { label: '16GB DDR5 5600MHz', value: '16GB' },
          { label: '32GB DDR5 5600MHz', value: '32GB' },
        ],
      },
      {
        id: 'formFactor',
        name: 'Device Type',
        values: [
          { label: 'Laptop (SODIMM)', value: 'SODIMM' },
          { label: 'Desktop (DIMM)', value: 'DIMM' },
        ],
      },
    ],
    variants: [
      {
        sku: 'KNG-DDR5-8GB-SODIMM',
        name: 'Kingston 8GB DDR5 4800MHz Laptop SODIMM',
        price: 2499,
        mrp: 4200,
        stock: 8,
        inStock: true,
        options: { capacity: '8GB', formFactor: 'SODIMM' },
        specsSnippet: '8GB · DDR5 · 4800MHz · Laptop SODIMM',
      },
      {
        sku: 'KNG-DDR5-16GB-SODIMM',
        name: 'Kingston 16GB DDR5 5600MHz Laptop SODIMM',
        price: 4399,
        mrp: 7500,
        stock: 6,
        inStock: true,
        options: { capacity: '16GB', formFactor: 'SODIMM' },
        specsSnippet: '16GB · DDR5 · 5600MHz · Laptop SODIMM',
      },
      {
        sku: 'KNG-DDR5-16GB-DIMM',
        name: 'Kingston 16GB DDR5 5600MHz Desktop DIMM',
        price: 4499,
        mrp: 7600,
        stock: 5,
        inStock: true,
        options: { capacity: '16GB', formFactor: 'DIMM' },
        specsSnippet: '16GB · DDR5 · 5600MHz · Desktop DIMM',
      },
      {
        sku: 'KNG-DDR5-32GB-DIMM',
        name: 'Kingston 32GB DDR5 5600MHz Desktop DIMM',
        price: 8499,
        mrp: 14500,
        stock: 3,
        inStock: true,
        options: { capacity: '32GB', formFactor: 'DIMM' },
        specsSnippet: '32GB · DDR5 · 5600MHz · Desktop DIMM',
      },
    ],
  },

  // ==========================================
  // 2. SSD STORAGE
  // ==========================================
  {
    id: 'itk-ssd-samsung-980',
    code: 'ITK-SSD-NVME',
    name: 'Samsung 980 NVMe M.2 PCIe Gen 3 SSD',
    categorySlug: 'ssd',
    categoryName: 'SSD Storage',
    brand: 'Samsung',
    rating: 5.0,
    reviewCount: 96,
    basePrice: 2899,
    baseMrp: 4800,
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'ssd',
    inStock: true,
    totalStock: 28,
    warranty: '5 Years Manufacturer Warranty',
    description: 'Blazing read speeds up to 3500 MB/s powered by Samsung V-NAND technology and Intelligent TurboWrite technology.',
    specs: [
      'Interface: PCIe Gen 3.0 x4, NVMe 1.4',
      'Sequential Read: Up to 3500 MB/s',
      'Sequential Write: Up to 3000 MB/s',
      'Dynamic Thermal Guard with Nickel Controller Coating',
    ],
    compatibilityNotes: [
      'Requires M.2 2280 slot with NVMe PCIe support.',
      'Compatible with modern Windows 10/11 laptops and desktop motherboards.',
    ],
    optionGroups: [
      {
        id: 'capacity',
        name: 'Storage Capacity',
        values: [
          { label: '256GB NVMe', value: '256GB' },
          { label: '512GB NVMe (Recommended)', value: '512GB' },
          { label: '1TB Pro NVMe', value: '1TB' },
          { label: '2TB Heavy Workload', value: '2TB' },
        ],
      },
    ],
    variants: [
      {
        sku: 'SAM-980-256GB',
        name: 'Samsung 980 256GB NVMe M.2 SSD',
        price: 2899,
        mrp: 4800,
        stock: 10,
        inStock: true,
        options: { capacity: '256GB' },
        specsSnippet: '256GB · 3100 MB/s Read · M.2 NVMe',
      },
      {
        sku: 'SAM-980-512GB',
        name: 'Samsung 980 512GB NVMe M.2 SSD',
        price: 4399,
        mrp: 7200,
        stock: 12,
        inStock: true,
        options: { capacity: '512GB' },
        specsSnippet: '512GB · 3500 MB/s Read · M.2 NVMe',
      },
      {
        sku: 'SAM-980-1TB',
        name: 'Samsung 980 1TB NVMe M.2 SSD',
        price: 7499,
        mrp: 11900,
        stock: 4,
        inStock: true,
        options: { capacity: '1TB' },
        specsSnippet: '1TB · 3500 MB/s Read · M.2 NVMe',
      },
      {
        sku: 'SAM-980-2TB',
        name: 'Samsung 980 2TB NVMe M.2 SSD',
        price: 13999,
        mrp: 21500,
        stock: 2,
        inStock: true,
        options: { capacity: '2TB' },
        specsSnippet: '2TB · 3500 MB/s Read · M.2 NVMe',
      },
    ],
    featured: true,
  },
  {
    id: 'itk-ssd-crucial-bx500',
    code: 'ITK-SSD-SATA',
    name: 'Crucial BX500 2.5-Inch SATA III Internal SSD',
    categorySlug: 'ssd',
    categoryName: 'SSD Storage',
    brand: 'Crucial',
    rating: 4.8,
    reviewCount: 65,
    basePrice: 1999,
    baseMrp: 3500,
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'ssd',
    inStock: true,
    totalStock: 30,
    warranty: '3 Years Limited Warranty',
    description: '300% faster boot speeds and application launches than standard laptop hard drives. Perfect upgrade for older laptops with 2.5" bays.',
    specs: [
      'Interface: SATA 6.0Gb/s (2.5-inch 7mm)',
      'Sequential Read: Up to 540 MB/s',
      'Sequential Write: Up to 500 MB/s',
      'Shock and vibration resistant casing',
    ],
    compatibilityNotes: [
      'Direct replacement for any standard 2.5" laptop or desktop spinning hard drive.',
      'Uses standard SATA power and data cables.',
    ],
    optionGroups: [
      {
        id: 'capacity',
        name: 'Capacity',
        values: [
          { label: '240GB / 256GB SATA', value: '256GB' },
          { label: '480GB / 512GB SATA', value: '512GB' },
          { label: '1TB High Capacity SATA', value: '1TB' },
          { label: '2TB Archive SATA', value: '2TB' },
        ],
      },
    ],
    variants: [
      {
        sku: 'CRU-BX500-240GB',
        name: 'Crucial BX500 240GB 2.5" SATA SSD',
        price: 1999,
        mrp: 3500,
        stock: 14,
        inStock: true,
        options: { capacity: '256GB' },
        specsSnippet: '240GB · 540 MB/s Read · 2.5" 7mm SATA',
      },
      {
        sku: 'CRU-BX500-480GB',
        name: 'Crucial BX500 480GB 2.5" SATA SSD',
        price: 3199,
        mrp: 5200,
        stock: 10,
        inStock: true,
        options: { capacity: '512GB' },
        specsSnippet: '480GB · 540 MB/s Read · 2.5" 7mm SATA',
      },
      {
        sku: 'CRU-BX500-1TB',
        name: 'Crucial BX500 1TB 2.5" SATA SSD',
        price: 5799,
        mrp: 9200,
        stock: 4,
        inStock: true,
        options: { capacity: '1TB' },
        specsSnippet: '1TB · 540 MB/s Read · 2.5" 7mm SATA',
      },
      {
        sku: 'CRU-BX500-2TB',
        name: 'Crucial BX500 2TB 2.5" SATA SSD',
        price: 10999,
        mrp: 17500,
        stock: 2,
        inStock: true,
        options: { capacity: '2TB' },
        specsSnippet: '2TB · 540 MB/s Read · 2.5" 7mm SATA',
      },
    ],
  },

  // ==========================================
  // 3. HARD DRIVES
  // ==========================================
  {
    id: 'itk-hdd-seagate-barracuda',
    code: 'ITK-HDD-SEAGATE',
    name: 'Seagate Barracuda Internal SATA Hard Drive',
    categorySlug: 'hard-drives',
    categoryName: 'Hard Drives',
    brand: 'Seagate',
    rating: 4.7,
    reviewCount: 38,
    basePrice: 2799,
    baseMrp: 4500,
    image: 'https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'hard_drive',
    inStock: true,
    totalStock: 18,
    warranty: '2 Years Manufacturer Warranty',
    description: 'Proven reliability and massive capacity for desktop workstations, secondary backup arrays, and home PC media storage.',
    specs: [
      'Spindle Speed: 5400 / 7200 RPM',
      'Interface: SATA 6Gb/s',
      'Multi-Tier Caching Technology (MTC)',
      'Form Factor: 2.5" Laptop or 3.5" Desktop',
    ],
    compatibilityNotes: [
      '2.5-inch drives fit laptop drive bays and compact enclosures.',
      '3.5-inch drives require a desktop cabinet bay and 12V SATA power.',
    ],
    optionGroups: [
      {
        id: 'capacity',
        name: 'Capacity',
        values: [
          { label: '1TB Storage', value: '1TB' },
          { label: '2TB Storage', value: '2TB' },
        ],
      },
      {
        id: 'formFactor',
        name: 'Drive Size & System Type',
        values: [
          { label: '2.5" Laptop Drive (5400 RPM)', value: '2.5"' },
          { label: '3.5" Desktop Drive (7200 RPM)', value: '3.5"' },
        ],
      },
    ],
    variants: [
      {
        sku: 'ST-1TB-2.5-HDD',
        name: 'Seagate 1TB 2.5" Laptop SATA HDD',
        price: 2799,
        mrp: 4500,
        stock: 8,
        inStock: true,
        options: { capacity: '1TB', formFactor: '2.5"' },
        specsSnippet: '1TB · 2.5" Laptop · 5400 RPM · 128MB Cache',
      },
      {
        sku: 'ST-1TB-3.5-HDD',
        name: 'Seagate Barracuda 1TB 3.5" Desktop HDD',
        price: 2999,
        mrp: 4700,
        stock: 6,
        inStock: true,
        options: { capacity: '1TB', formFactor: '3.5"' },
        specsSnippet: '1TB · 3.5" Desktop · 7200 RPM · 64MB Cache',
      },
      {
        sku: 'ST-2TB-3.5-HDD',
        name: 'Seagate Barracuda 2TB 3.5" Desktop HDD',
        price: 4699,
        mrp: 7200,
        stock: 4,
        inStock: true,
        options: { capacity: '2TB', formFactor: '3.5"' },
        specsSnippet: '2TB · 3.5" Desktop · 7200 RPM · 256MB Cache',
      },
    ],
  },

  // ==========================================
  // 4. KEYBOARDS
  // ==========================================
  {
    id: 'itk-kb-logitech-mk270',
    code: 'ITK-KB-LOGI',
    name: 'Logitech Wireless Typing Keyboard',
    categorySlug: 'keyboards',
    categoryName: 'Keyboards',
    brand: 'Logitech',
    rating: 4.8,
    reviewCount: 76,
    basePrice: 1399,
    baseMrp: 2195,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'keyboard',
    inStock: true,
    totalStock: 25,
    warranty: '1 Year Brand Replacement Warranty',
    description: 'Long-range 2.4GHz wireless connection with up to 36-month battery life. Spill-resistant design with 8 multimedia shortcut keys.',
    specs: [
      'Connectivity: 2.4 GHz USB Nano Receiver (up to 10m range)',
      'Layout: Full-size 104-key with integrated number pad',
      'Battery: Up to 36 months keyboard battery life',
      'Spill-resistant durable build',
    ],
    compatibilityNotes: ['Compatible with Windows 10/11, macOS, Linux, and ChromeOS via standard USB port.'],
    optionGroups: [
      {
        id: 'connectivity',
        name: 'Connectivity Mode',
        values: [
          { label: 'Wired USB (Lag-Free Office)', value: 'wired' },
          { label: '2.4GHz Wireless Nano USB', value: 'wireless' },
        ],
      },
    ],
    variants: [
      {
        sku: 'LOG-K120-WIRED',
        name: 'Logitech K120 Wired USB Keyboard (Spill Resistant)',
        price: 649,
        mrp: 995,
        stock: 15,
        inStock: true,
        options: { connectivity: 'wired' },
        specsSnippet: 'Wired USB · Full-size 104-Key · Spill Resistant',
      },
      {
        sku: 'LOG-K270-WIRELESS',
        name: 'Logitech K270 Wireless USB Keyboard',
        price: 1399,
        mrp: 2195,
        stock: 10,
        inStock: true,
        options: { connectivity: 'wireless' },
        specsSnippet: '2.4GHz Wireless · Nano USB Receiver · 36-Mo Battery',
      },
    ],
  },
  {
    id: 'itk-kb-mechanical-pro',
    code: 'ITK-KB-MECH',
    name: 'Redragon Mechanical Gaming & Typing Keyboard',
    categorySlug: 'keyboards',
    categoryName: 'Keyboards',
    brand: 'Redragon',
    rating: 4.8,
    reviewCount: 51,
    basePrice: 2299,
    baseMrp: 3999,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'keyboard',
    inStock: true,
    totalStock: 14,
    warranty: '1 Year Manufacturer Warranty',
    description: 'Crisp mechanical switches with anti-ghosting N-key rollover and vibrant backlighting for developers and gamers.',
    specs: [
      'Switch Type: Dust-proof Outemu Red / Blue Mechanical Switches',
      'Double-shot injection molded keycaps',
      'Full N-Key Rollover Anti-Ghosting',
      'Braided Type-C detachable gold-plated cable',
    ],
    compatibilityNotes: ['Standard USB-A plug and play across Windows PC, Mac, and Linux.'],
    optionGroups: [
      {
        id: 'switchType',
        name: 'Mechanical Switch Feel',
        values: [
          { label: 'Red Switches (Smooth, Linear & Quiet)', value: 'red' },
          { label: 'Blue Switches (Clicky, Tactile Feedback)', value: 'blue' },
        ],
      },
    ],
    variants: [
      {
        sku: 'RED-MECH-RED-SWITCH',
        name: 'Redragon Mechanical Keyboard (Smooth Red Switch)',
        price: 2299,
        mrp: 3999,
        stock: 8,
        inStock: true,
        options: { switchType: 'red' },
        specsSnippet: 'Linear Red Switches · Anti-Ghosting · LED Backlit',
      },
      {
        sku: 'RED-MECH-BLUE-SWITCH',
        name: 'Redragon Mechanical Keyboard (Tactile Blue Switch)',
        price: 2299,
        mrp: 3999,
        stock: 6,
        inStock: true,
        options: { switchType: 'blue' },
        specsSnippet: 'Clicky Blue Switches · Tactile Response · Double-Shot Keycaps',
      },
    ],
  },

  // ==========================================
  // 5. MICE
  // ==========================================
  {
    id: 'itk-mouse-logitech-b170',
    code: 'ITK-MOU-B170',
    name: 'Logitech Wireless & Ergonomic Optical Mouse',
    categorySlug: 'mice',
    categoryName: 'Mice',
    brand: 'Logitech',
    rating: 4.8,
    reviewCount: 92,
    basePrice: 599,
    baseMrp: 995,
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'keyboard',
    inStock: true,
    totalStock: 40,
    warranty: '1 Year Brand Replacement Warranty',
    description: 'Smooth optical tracking with reliable 2.4GHz wireless connection and up to 12-month single AA battery life.',
    specs: [
      'Sensor: 1000 DPI Smooth Optical Tracking',
      'Range: Up to 10 meters wireless freedom',
      'Ambidextrous contoured shape fits left and right hands',
      'Battery: 12-month life on single AA (included)',
    ],
    compatibilityNotes: ['Works with USB-A port on Windows, macOS, Linux, and Smart TVs.'],
    optionGroups: [
      {
        id: 'model',
        name: 'Mouse Model & Noise Level',
        values: [
          { label: 'B170 Standard Wireless Optical', value: 'b170' },
          { label: 'M221 Silent Wireless (90% Noise Reduction)', value: 'm221' },
        ],
      },
    ],
    variants: [
      {
        sku: 'LOG-B170-BLACK',
        name: 'Logitech B170 Wireless Optical Mouse (Black)',
        price: 599,
        mrp: 995,
        stock: 25,
        inStock: true,
        options: { model: 'b170' },
        specsSnippet: '2.4GHz Wireless · 1000 DPI · 12-Mo Battery',
      },
      {
        sku: 'LOG-M221-SILENT',
        name: 'Logitech M221 Silent Click Wireless Mouse (Charcoal)',
        price: 899,
        mrp: 1495,
        stock: 15,
        inStock: true,
        options: { model: 'm221' },
        specsSnippet: 'Silent Clicks (90% Quieter) · 1000 DPI · 18-Mo Battery',
      },
    ],
  },

  // ==========================================
  // 6. LAPTOP CHARGERS & POWER ADAPTERS
  // ==========================================
  {
    id: 'itk-charger-oem-brands',
    code: 'ITK-CHG-OEM',
    name: 'Genuine Grade Laptop Power Adapter (65W)',
    categorySlug: 'chargers-adapters',
    categoryName: 'Laptop Chargers and Power Adapters',
    brand: 'OEM Certified',
    rating: 4.9,
    reviewCount: 110,
    basePrice: 1199,
    baseMrp: 2200,
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'battery',
    inStock: true,
    totalStock: 45,
    warranty: '1 Year Full Replacement Warranty',
    description: 'Precision voltage regulated power adapter with surge suppression and overload protection. Includes 3-pin heavy-duty Indian power cord.',
    specs: [
      'Power Output: 65W (19.5V 3.34A / 19.5V 3.33A / 20V 3.25A)',
      'Input: 100-240V ~ 50/60Hz AC Universal',
      'Over-voltage, short-circuit, and thermal cutoff protection',
      'Includes Indian BIS certified 3-pin cloverleaf power cable',
    ],
    compatibilityNotes: [
      'Select the exact pin diameter and brand for your laptop model.',
      'Never connect an adapter with incompatible voltage or pin shape.',
    ],
    optionGroups: [
      {
        id: 'brandModel',
        name: 'Compatible Laptop Brand & Connector Pin',
        values: [
          { label: 'Dell 65W (4.5mm Small Blue Pin)', value: 'dell-small' },
          { label: 'Dell 65W (7.4mm Big Barrel Pin)', value: 'dell-big' },
          { label: 'HP 65W (4.5mm Blue Tip Pin)', value: 'hp-blue' },
          { label: 'HP 65W (7.4mm Round Barrel)', value: 'hp-barrel' },
          { label: 'Lenovo 65W (Yellow Slim Tip Rectangle)', value: 'lenovo-slim' },
          { label: 'Universal 65W USB Type-C Power Delivery', value: 'type-c-65w' },
        ],
      },
    ],
    variants: [
      {
        sku: 'CHG-DELL-4.5MM-65W',
        name: 'Dell 65W Laptop Adapter (4.5mm Small Pin with Cord)',
        price: 1199,
        mrp: 2200,
        stock: 12,
        inStock: true,
        options: { brandModel: 'dell-small' },
        specsSnippet: '19.5V 3.34A · 4.5mm Small Pin · Inspiron / Latitude / Vostro',
      },
      {
        sku: 'CHG-DELL-7.4MM-65W',
        name: 'Dell 65W Laptop Adapter (7.4mm Big Barrel with Cord)',
        price: 1199,
        mrp: 2200,
        stock: 8,
        inStock: true,
        options: { brandModel: 'dell-big' },
        specsSnippet: '19.5V 3.34A · 7.4mm Big Pin · Legacy Latitude / Precision',
      },
      {
        sku: 'CHG-HP-4.5MM-65W',
        name: 'HP 65W Laptop Adapter (4.5mm Blue Tip with Cord)',
        price: 1199,
        mrp: 2200,
        stock: 10,
        inStock: true,
        options: { brandModel: 'hp-blue' },
        specsSnippet: '19.5V 3.33A · 4.5mm Blue Tip · Pavilion / Envy / ProBook',
      },
      {
        sku: 'CHG-HP-7.4MM-65W',
        name: 'HP 65W Laptop Adapter (7.4mm Black Tip with Cord)',
        price: 1199,
        mrp: 2200,
        stock: 6,
        inStock: true,
        options: { brandModel: 'hp-barrel' },
        specsSnippet: '18.5V 3.5A · 7.4mm Tip · EliteBook / Compaq',
      },
      {
        sku: 'CHG-LEN-SLIM-65W',
        name: 'Lenovo 65W Laptop Adapter (Yellow Slim Tip Rectangle)',
        price: 1249,
        mrp: 2300,
        stock: 9,
        inStock: true,
        options: { brandModel: 'lenovo-slim' },
        specsSnippet: '20V 3.25A · Yellow Rectangle · ThinkPad / IdeaPad',
      },
      {
        sku: 'CHG-TYPEC-65W-PD',
        name: 'Universal 65W USB-C GaN Laptop Fast Charger',
        price: 1699,
        mrp: 2800,
        stock: 8,
        inStock: true,
        options: { brandModel: 'type-c-65w' },
        specsSnippet: 'Type-C PD 3.0 · 5V/9V/15V/20V 3.25A · Dell / HP / Lenovo / Mac',
      },
    ],
    featured: true,
  },

  // ==========================================
  // 7. USB HUBS & DOCKING STATIONS
  // ==========================================
  {
    id: 'itk-hub-typec-multiport',
    code: 'ITK-HUB-TYPEC',
    name: 'Aluminum Multiport USB-C Hub & Docking Station',
    categorySlug: 'usb-hubs-docks',
    categoryName: 'USB Hubs and Docking Stations',
    brand: 'Portronics / Orico',
    rating: 4.8,
    reviewCount: 37,
    basePrice: 1299,
    baseMrp: 2499,
    image: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'cable',
    inStock: true,
    totalStock: 20,
    warranty: '1 Year Brand Replacement Warranty',
    description: 'Transform a single USB-C port into a workstation hub with 4K HDMI, ultra-fast USB 3.0 data transfer, and 100W PD charging.',
    specs: [
      'HDMI 4K UHD @ 30Hz / 60Hz Display Output',
      '100W USB-C Power Delivery Fast Pass-Through',
      '5Gbps High-Speed USB 3.0 Ports',
      'Solid Aluminum Alloy Casing for Active Heat Dissipation',
    ],
    compatibilityNotes: ['Requires laptop USB-C port supporting DisplayPort Alternate Mode and Power Delivery.'],
    optionGroups: [
      {
        id: 'portCount',
        name: 'Hub Configuration',
        values: [
          { label: '4-in-1 Compact Hub (4x USB 3.0)', value: '4in1' },
          { label: '6-in-1 Multiport (4K HDMI + 3x USB + 100W PD + SD)', value: '6in1' },
          { label: '8-in-1 Gigabit Pro (+ Gigabit LAN + Dual Card)', value: '8in1' },
        ],
      },
    ],
    variants: [
      {
        sku: 'HUB-4IN1-USB3',
        name: '4-Port USB 3.0 Slim Hub with Braided Cable',
        price: 699,
        mrp: 1299,
        stock: 10,
        inStock: true,
        options: { portCount: '4in1' },
        specsSnippet: '4x USB 3.0 5Gbps Ports · LED Status Indicator',
      },
      {
        sku: 'HUB-6IN1-TYPEC',
        name: '6-in-1 Type-C Hub (4K HDMI + 100W PD + USB 3.0 + SD)',
        price: 1499,
        mrp: 2799,
        stock: 6,
        inStock: true,
        options: { portCount: '6in1' },
        specsSnippet: '4K HDMI · 100W PD Pass-through · 3x USB 3.0 · SD/TF Reader',
      },
      {
        sku: 'HUB-8IN1-GIGABIT',
        name: '8-in-1 Pro Dock with Gigabit RJ45 Ethernet & 4K HDMI',
        price: 2199,
        mrp: 3999,
        stock: 4,
        inStock: true,
        options: { portCount: '8in1' },
        specsSnippet: 'Gigabit LAN (1000Mbps) · 4K HDMI · 100W PD · 3x USB 3.0 · SD/TF',
      },
    ],
  },

  // ==========================================
  // 8. CABLES & CONNECTORS
  // ==========================================
  {
    id: 'itk-cable-hdmi-braided',
    code: 'ITK-CAB-HDMI',
    name: 'High-Speed 4K/8K Braided HDMI 2.1 Cable',
    categorySlug: 'cables-connectors',
    categoryName: 'Cables and Connectors',
    brand: 'BlueRigger / AmazonBasics',
    rating: 4.9,
    reviewCount: 68,
    basePrice: 349,
    baseMrp: 699,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'cable',
    inStock: true,
    totalStock: 50,
    warranty: '2 Years Manufacturer Replacement Warranty',
    description: 'Gold-plated connectors with nylon braided jacket supporting 48Gbps bandwidth, 4K@120Hz, and 8K@60Hz video pass-through.',
    specs: [
      'Bandwidth: 48 Gbps Ultra High Speed (HDMI 2.1)',
      'Resolution Support: 8K@60Hz, 4K@120Hz, 1440p@144Hz, 1080p@240Hz',
      'Supports eARC, HDR10+, Dolby Vision and HDCP 2.3',
      '24K Gold-Plated Corrosion-Resistant Connectors',
    ],
    compatibilityNotes: ['Backwards compatible with HDMI 2.0b/2.0a/1.4 devices, TVs, monitors and projectors.'],
    optionGroups: [
      {
        id: 'length',
        name: 'Cable Length',
        values: [
          { label: '1.5 Meter (Desk Setup)', value: '1.5m' },
          { label: '3.0 Meter (Extended Reach)', value: '3m' },
        ],
      },
    ],
    variants: [
      {
        sku: 'CAB-HDMI-1.5M',
        name: 'Braided HDMI 2.1 Cable (1.5m, 4K/8K Gold-Plated)',
        price: 349,
        mrp: 699,
        stock: 32,
        inStock: true,
        options: { length: '1.5m' },
        specsSnippet: '1.5m · HDMI 2.1 48Gbps · 4K@120Hz / 8K@60Hz · Braided',
      },
      {
        sku: 'CAB-HDMI-3M',
        name: 'Braided HDMI 2.1 Cable (3.0m, 4K/8K Gold-Plated)',
        price: 549,
        mrp: 999,
        stock: 18,
        inStock: true,
        options: { length: '3m' },
        specsSnippet: '3.0m · HDMI 2.1 48Gbps · 4K@120Hz / 8K@60Hz · Braided',
      },
    ],
  },
  {
    id: 'itk-cable-cat6-ethernet',
    code: 'ITK-CAB-CAT6',
    name: 'D-Link Cat6 Gigabit Ethernet Patch Cable',
    categorySlug: 'cables-connectors',
    categoryName: 'Cables and Connectors',
    brand: 'D-Link',
    rating: 4.8,
    reviewCount: 45,
    basePrice: 199,
    baseMrp: 399,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'cable',
    inStock: true,
    totalStock: 60,
    warranty: '1 Year Warranty',
    description: 'Pure copper 4-pair unshielded twisted pair (UTP) cable with molded snagless boots for Gigabit networking.',
    specs: [
      'Gigabit Transfer Speeds up to 1000 Mbps (1 Gbps)',
      'Bandwidth: 250 MHz Rated Performance',
      '50-micron gold-plated RJ45 contact pins',
    ],
    compatibilityNotes: ['Connects routers, switches, PC, laptops and NAS devices.'],
    optionGroups: [
      {
        id: 'length',
        name: 'Cable Length',
        values: [
          { label: '2 Meters Patch Cord', value: '2m' },
          { label: '5 Meters Long Reach', value: '5m' },
          { label: '10 Meters Office Wiring', value: '10m' },
        ],
      },
    ],
    variants: [
      {
        sku: 'DL-CAT6-2M',
        name: 'D-Link Cat6 Gigabit Cable (2m)',
        price: 199,
        mrp: 399,
        stock: 30,
        inStock: true,
        options: { length: '2m' },
        specsSnippet: '2m · Cat6 1000Mbps · Gold-Plated RJ45',
      },
      {
        sku: 'DL-CAT6-5M',
        name: 'D-Link Cat6 Gigabit Cable (5m)',
        price: 349,
        mrp: 599,
        stock: 20,
        inStock: true,
        options: { length: '5m' },
        specsSnippet: '5m · Cat6 1000Mbps · Gold-Plated RJ45',
      },
      {
        sku: 'DL-CAT6-10M',
        name: 'D-Link Cat6 Gigabit Cable (10m)',
        price: 549,
        mrp: 899,
        stock: 10,
        inStock: true,
        options: { length: '10m' },
        specsSnippet: '10m · Cat6 1000Mbps · Gold-Plated RJ45',
      },
    ],
  },

  // ==========================================
  // 9. WI-FI & BLUETOOTH ADAPTERS
  // ==========================================
  {
    id: 'itk-wifi-tp-link-ac1300',
    code: 'ITK-WIFI-TPL',
    name: 'TP-Link High-Gain Dual Band Wi-Fi USB Adapter',
    categorySlug: 'wifi-bluetooth',
    categoryName: 'Wi-Fi and Bluetooth Adapters',
    brand: 'TP-Link',
    rating: 4.8,
    reviewCount: 54,
    basePrice: 899,
    baseMrp: 1599,
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'router',
    inStock: true,
    totalStock: 25,
    warranty: '3 Years Brand Warranty',
    description: 'Instant wireless upgrade for laptops and desktops with dead internal Wi-Fi cards. Dual band AC1300 throughput with 5dBi antenna.',
    specs: [
      'Dual Band: 400 Mbps on 2.4GHz + 867 Mbps on 5GHz',
      'MU-MIMO technology for efficient connection with modern routers',
      'High-gain 5dBi external omni-directional antenna',
      'USB 3.0 interface (10x faster than USB 2.0)',
    ],
    compatibilityNotes: ['Plug and play on Windows 11/10/8.1/7.'],
    optionGroups: [
      {
        id: 'model',
        name: 'Adapter Tier',
        values: [
          { label: 'Archer T2U Plus (AC600 High-Gain)', value: 'ac600' },
          { label: 'Archer T3U Plus (AC1300 High-Gain USB 3.0)', value: 'ac1300' },
        ],
      },
    ],
    variants: [
      {
        sku: 'TPL-T2U-AC600',
        name: 'TP-Link Archer T2U Plus AC600 Wi-Fi Antenna Adapter',
        price: 899,
        mrp: 1599,
        stock: 15,
        inStock: true,
        options: { model: 'ac600' },
        specsSnippet: 'AC600 Dual Band · 5dBi Antenna · USB 2.0',
      },
      {
        sku: 'TPL-T3U-AC1300',
        name: 'TP-Link Archer T3U Plus AC1300 Wi-Fi Antenna Adapter (USB 3.0)',
        price: 1399,
        mrp: 2399,
        stock: 10,
        inStock: true,
        options: { model: 'ac1300' },
        specsSnippet: 'AC1300 Dual Band (867+400 Mbps) · 5dBi Antenna · USB 3.0',
      },
    ],
  },

  // ==========================================
  // 10. COOLING FANS & THERMAL ACCESSORIES
  // ==========================================
  {
    id: 'itk-cool-thermal-paste',
    code: 'ITK-COOL-PASTE',
    name: 'High-Performance CPU / GPU Thermal Compound Paste',
    categorySlug: 'cooling-thermal',
    categoryName: 'Cooling Fans and Thermal Accessories',
    brand: 'Arctic / Thermal Grizzly',
    rating: 4.9,
    reviewCount: 71,
    basePrice: 449,
    baseMrp: 850,
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'fan',
    inStock: true,
    totalStock: 35,
    warranty: 'Authentic Batch Guaranteed',
    description: 'Non-conductive, non-capacitive thermal interface material engineered to drop laptop and CPU temperatures by up to 10°C to 18°C.',
    specs: [
      'Thermal Conductivity: 8.5 W/mK (Arctic MX-4) / 12.5 W/mK (Kryonaut)',
      'Completely non-curing, non-corrosive, non-bleeding',
      'Zero electrical conductivity eliminates risk of motherboard short-circuits',
      'Includes precision application spatula and surface cleaning wipe',
    ],
    compatibilityNotes: ['Safe for direct CPU bare die, laptop heatsinks, desktop IHS, and GPU cores.'],
    optionGroups: [
      {
        id: 'pasteGrade',
        name: 'Paste Grade & Quantity',
        values: [
          { label: 'Arctic MX-4 (4g Syringe with Spatula)', value: 'mx4-4g' },
          { label: 'Thermal Grizzly Kryonaut (1g Enthusiast Grade)', value: 'kryo-1g' },
        ],
      },
    ],
    variants: [
      {
        sku: 'ARC-MX4-4G',
        name: 'Arctic MX-4 High-Performance Thermal Paste (4g Syringe)',
        price: 449,
        mrp: 850,
        stock: 22,
        inStock: true,
        options: { pasteGrade: 'mx4-4g' },
        specsSnippet: '4g Syringe · 8.5 W/mK · Non-Conductive · Easy Spread',
      },
      {
        sku: 'TG-KRYO-1G',
        name: 'Thermal Grizzly Kryonaut Extreme Thermal Paste (1g Syringe)',
        price: 749,
        mrp: 1200,
        stock: 13,
        inStock: true,
        options: { pasteGrade: 'kryo-1g' },
        specsSnippet: '1g Syringe · 12.5 W/mK · Enthusiast Grade · Spatula Included',
      },
    ],
    featured: true,
  },
  {
    id: 'itk-cool-cooling-pad',
    code: 'ITK-COOL-PAD',
    name: 'Ergonomic Laptop Cooling Stand with Dual Silent Fans',
    categorySlug: 'cooling-thermal',
    categoryName: 'Cooling Fans and Thermal Accessories',
    brand: 'DeepCool',
    rating: 4.7,
    reviewCount: 39,
    basePrice: 999,
    baseMrp: 1899,
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'fan',
    inStock: true,
    totalStock: 16,
    warranty: '1 Year Warranty',
    description: 'Dual 140mm silent fans with metal mesh panel deliver high airflow directly into intake vents, with 5 ergonomic viewing angle adjustments.',
    specs: [
      'Fans: Dual 140mm Silent LED Fans (1000 RPM ±10%)',
      'Supports laptops from 13.3" to 17.3" screen sizes',
      '5-level adjustable height angle reduces neck strain',
      'USB pass-through port preserves laptop USB slot',
    ],
    compatibilityNotes: ['Universal fit for Dell, HP, Lenovo, ASUS, Acer, and Apple MacBook.'],
    optionGroups: [
      {
        id: 'fanLayout',
        name: 'Fan Configuration',
        values: [
          { label: 'Dual Silent 140mm Fans (Office & Coding)', value: 'dual-140' },
        ],
      },
    ],
    variants: [
      {
        sku: 'DC-COOL-N8-DUAL',
        name: 'DeepCool Dual 140mm Ergonomic Laptop Cooling Pad',
        price: 999,
        mrp: 1899,
        stock: 16,
        inStock: true,
        options: { fanLayout: 'dual-140' },
        specsSnippet: 'Dual 140mm Silent Fans · 5-Level Elevation · Metal Mesh',
      },
    ],
  },

  // ==========================================
  // 11. LAPTOP BATTERIES
  // ==========================================
  {
    id: 'itk-bat-dell-oem',
    code: 'ITK-BAT-DELL',
    name: 'Dell Inspiron & Latitude Replacement Battery Pack',
    categorySlug: 'laptop-batteries',
    categoryName: 'Laptop Batteries',
    brand: 'OEM Certified',
    rating: 4.8,
    reviewCount: 63,
    basePrice: 1699,
    baseMrp: 3200,
    image: 'https://images.unsplash.com/photo-1609592806596-4d8b5b1e6267?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'battery',
    inStock: true,
    totalStock: 25,
    warranty: '1 Year Direct Replacement Warranty',
    description: 'High-density lithium-ion cells with integrated battery management system (BMS) for overcharge, deep discharge, and short-circuit protection.',
    specs: [
      'Cell Type: Grade-A Lithium Polymer / Ion',
      'Voltage: 11.4V / 15.2V Factory Calibrated',
      'Capacity: 42Wh to 56Wh',
      'Tested to retain >80% capacity after 500 charge cycles',
    ],
    compatibilityNotes: [
      'Verify the part number printed on your existing battery (e.g. WDX0R, 33YDH, 42Wh).',
      'Contact our technicians on WhatsApp if unsure of model code.',
    ],
    optionGroups: [
      {
        id: 'batteryModel',
        name: 'Battery Model Code',
        values: [
          { label: 'WDX0R (42Wh · Dell Inspiron 15 5000/7000 / Latitude 3480)', value: 'wdx0r' },
          { label: '33YDH (56Wh · Dell Inspiron 17 7000 / G3 3579 / G5 5587)', value: '33ydh' },
          { label: 'HT03XL (41.9Wh · HP Pavilion 14/15 / 240 G7 / 250 G7)', value: 'ht03xl' },
          { label: 'L16M2PB1 (30Wh · Lenovo IdeaPad 320/330/520 Series)', value: 'l16m2pb1' },
        ],
      },
    ],
    variants: [
      {
        sku: 'BAT-DELL-WDX0R',
        name: 'Dell WDX0R 42Wh Replacement Laptop Battery',
        price: 1699,
        mrp: 3200,
        stock: 10,
        inStock: true,
        options: { batteryModel: 'wdx0r' },
        specsSnippet: '11.4V · 42Wh · Dell Inspiron 5567 / 5570 / 5378 / 5379',
      },
      {
        sku: 'BAT-DELL-33YDH',
        name: 'Dell 33YDH 56Wh Replacement Laptop Battery',
        price: 1999,
        mrp: 3800,
        stock: 5,
        inStock: true,
        options: { batteryModel: '33ydh' },
        specsSnippet: '15.2V · 56Wh · Dell G3 3579 / G5 5587 / Inspiron 7577',
      },
      {
        sku: 'BAT-HP-HT03XL',
        name: 'HP HT03XL 41.9Wh Replacement Laptop Battery',
        price: 1749,
        mrp: 3300,
        stock: 6,
        inStock: true,
        options: { batteryModel: 'ht03xl' },
        specsSnippet: '11.55V · 41.9Wh · HP 15-da / 15-db / 240 G7 / 250 G7',
      },
      {
        sku: 'BAT-LEN-L16M2',
        name: 'Lenovo L16M2PB1 30Wh Replacement Laptop Battery',
        price: 1649,
        mrp: 3100,
        stock: 4,
        inStock: true,
        options: { batteryModel: 'l16m2pb1' },
        specsSnippet: '7.6V · 30Wh · Lenovo IdeaPad 320 / 330 / 520',
      },
    ],
  },

  // ==========================================
  // 12. LAPTOP SCREENS & REPLACEMENT PARTS
  // ==========================================
  {
    id: 'itk-screen-ips-fhd',
    code: 'ITK-SCR-FHD',
    name: 'Full HD IPS Slim Matte Laptop Replacement Screen',
    categorySlug: 'laptop-screens-parts',
    categoryName: 'Laptop Screens and Replacement Parts',
    brand: 'Innolux / BOE OEM Grade',
    rating: 4.9,
    reviewCount: 47,
    basePrice: 3899,
    baseMrp: 6500,
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'laptop',
    inStock: true,
    totalStock: 15,
    warranty: '6 Months Replacement Warranty (Zero Dead Pixel Check)',
    description: 'Grade-A+ replacement LCD/LED display panel with 178° IPS viewing angles, anti-glare matte finish, and vivid color reproduction.',
    specs: [
      'Resolution: 1920 x 1080 Full HD IPS',
      'Interface Connector: 30-Pin eDP Bottom Right',
      'Surface: Anti-Glare Matte Coating',
      'Bracket: Slim Non-Touch Micro-Edge Top/Bottom Mounts',
    ],
    compatibilityNotes: [
      'Verify screen size (14.0" or 15.6") and pin count (30-pin) before ordering.',
      'Does not fit touchscreen or 40-pin 4K display assemblies.',
    ],
    optionGroups: [
      {
        id: 'screenSize',
        name: 'Screen Diagonal Size',
        values: [
          { label: '14.0" Full HD IPS Slim (30-Pin eDP)', value: '14.0-fhd' },
          { label: '15.6" Full HD IPS Slim (30-Pin eDP)', value: '15.6-fhd' },
          { label: '15.6" Full HD 144Hz Gaming Panel (40-Pin eDP)', value: '15.6-144hz' },
        ],
      },
    ],
    variants: [
      {
        sku: 'SCR-140-FHD-30P',
        name: '14.0" Full HD IPS 30-Pin Slim Laptop Screen',
        price: 3899,
        mrp: 6500,
        stock: 7,
        inStock: true,
        options: { screenSize: '14.0-fhd' },
        specsSnippet: '14.0" · 1920x1080 FHD IPS · 30-Pin eDP · Slim Matte',
      },
      {
        sku: 'SCR-156-FHD-30P',
        name: '15.6" Full HD IPS 30-Pin Slim Laptop Screen',
        price: 3999,
        mrp: 6800,
        stock: 6,
        inStock: true,
        options: { screenSize: '15.6-fhd' },
        specsSnippet: '15.6" · 1920x1080 FHD IPS · 30-Pin eDP · Slim Matte',
      },
      {
        sku: 'SCR-156-144HZ-40P',
        name: '15.6" Full HD 144Hz IPS Gaming Screen (40-Pin eDP)',
        price: 5499,
        mrp: 8900,
        stock: 2,
        inStock: true,
        options: { screenSize: '15.6-144hz' },
        specsSnippet: '15.6" · 144Hz Fast Refresh · 40-Pin eDP · Gaming Grade',
      },
    ],
  },

  // ==========================================
  // 13. COMPUTER CASES & SMALL ACCESSORIES
  // ==========================================
  {
    id: 'itk-case-ant-esports',
    code: 'ITK-CASE-ICE',
    name: 'Ant Esports High-Airflow Mesh Mid-Tower Cabinet',
    categorySlug: 'cases-accessories',
    categoryName: 'Computer Cases and Small Accessories',
    brand: 'Ant Esports',
    rating: 4.8,
    reviewCount: 34,
    basePrice: 2899,
    baseMrp: 4999,
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'desktop',
    inStock: true,
    totalStock: 12,
    warranty: '1 Year Manufacturer Warranty',
    description: 'High-performance diamond mesh front panel with 4 pre-installed 120mm ARGB fans and tempered glass side panel for optimal airflow.',
    specs: [
      'Motherboard Support: ATX, Micro-ATX, Mini-ITX',
      'Fans Included: 4x 120mm Auto-RGB Fans Pre-Installed',
      'Front I/O: 1x USB 3.0, 2x USB 2.0, HD Audio Jack',
      'Side Panel: Edge-to-Edge 4mm Tinted Tempered Glass',
    ],
    compatibilityNotes: ['Supports GPU up to 310mm length and CPU cooler height up to 160mm.'],
    optionGroups: [
      {
        id: 'color',
        name: 'Cabinet Finish',
        values: [
          { label: 'Matte Black High-Airflow Mesh', value: 'black' },
          { label: 'Arctic White High-Airflow Mesh', value: 'white' },
        ],
      },
    ],
    variants: [
      {
        sku: 'ANT-ICE-200TG-BLK',
        name: 'Ant Esports Mid-Tower Cabinet (Black, 4x ARGB Fans)',
        price: 2899,
        mrp: 4999,
        stock: 8,
        inStock: true,
        options: { color: 'black' },
        specsSnippet: 'ATX Mid-Tower · Black · 4x ARGB Fans · Mesh Front',
      },
      {
        sku: 'ANT-ICE-200TG-WHT',
        name: 'Ant Esports Mid-Tower Cabinet (White, 4x ARGB Fans)',
        price: 3099,
        mrp: 5299,
        stock: 4,
        inStock: true,
        options: { color: 'white' },
        specsSnippet: 'ATX Mid-Tower · White · 4x ARGB Fans · Tempered Glass',
      },
    ],
  },
  {
    id: 'itk-acc-clean-kit',
    code: 'ITK-ACC-CLEAN',
    name: 'Professional Screen Cleaning Spray & Microfiber Kit (250ml)',
    categorySlug: 'cases-accessories',
    categoryName: 'Computer Cases and Small Accessories',
    brand: 'Gizga Essentials',
    rating: 4.9,
    reviewCount: 88,
    basePrice: 249,
    baseMrp: 499,
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'tools',
    inStock: true,
    totalStock: 50,
    warranty: 'Quality Assured Non-Alcohol Formula',
    description: 'Anti-static, alcohol-free, and ammonia-free screen cleaner formulated safe for OLED, IPS, MacBook Retina, and smartphone screens.',
    specs: [
      'Volume: 250ml spray bottle with fine mist pump',
      'Includes large 30cm x 30cm lint-free microfiber cloth',
      'Removes fingerprints, dust, oil, and smudges without streaks',
    ],
    compatibilityNotes: ['Safe on all laptop displays, televisions, tablets, lenses and camera sensors.'],
    optionGroups: [
      {
        id: 'packSize',
        name: 'Kit Contents',
        values: [
          { label: '250ml Spray + Large Microfiber Cloth', value: '250ml-cloth' },
        ],
      },
    ],
    variants: [
      {
        sku: 'GZ-CLN-250ML',
        name: 'Screen Cleaner Kit (250ml + Anti-Static Cloth)',
        price: 249,
        mrp: 499,
        stock: 50,
        inStock: true,
        options: { packSize: '250ml-cloth' },
        specsSnippet: '250ml Fine Spray · 30x30cm Cloth · Alcohol-Free',
      },
    ],
  },

  // ==========================================
  // 14. MONITORS & PERIPHERALS
  // ==========================================
  {
    id: 'itk-mon-acer-24-ips',
    code: 'ITK-MON-24',
    name: 'Acer 24-Inch Full HD IPS 100Hz Borderless Monitor',
    categorySlug: 'monitors-peripherals',
    categoryName: 'Monitors and Peripherals',
    brand: 'Acer',
    rating: 4.8,
    reviewCount: 41,
    basePrice: 6999,
    baseMrp: 11999,
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'desktop',
    inStock: true,
    totalStock: 10,
    warranty: '3 Years Onsite Manufacturer Warranty',
    description: 'Crisp 100Hz refresh rate IPS display with ultra-thin zero-frame bezels and Acer VisionCare eye protection technology.',
    specs: [
      'Screen Size: 23.8 Inch (60.5 cm) Full HD (1920 x 1080)',
      'Panel: IPS with 178° Wide Viewing Angle',
      'Refresh Rate: 100Hz with AMD FreeSync support',
      'Connectivity: 1x HDMI 1.4, 1x VGA, Audio Out',
    ],
    compatibilityNotes: ['HDMI cable included. Compatible with all laptops, desktops, and consoles.'],
    optionGroups: [
      {
        id: 'resolution',
        name: 'Screen Size & Spec',
        values: [
          { label: '24" Full HD (1920x1080) 100Hz IPS', value: '24-100hz' },
          { label: '27" QHD (2560x1440) 180Hz Fast-IPS Gaming', value: '27-180hz' },
        ],
      },
    ],
    variants: [
      {
        sku: 'ACR-EK240Y-100HZ',
        name: 'Acer 23.8" Full HD 100Hz IPS Borderless Monitor',
        price: 6999,
        mrp: 11999,
        stock: 7,
        inStock: true,
        options: { resolution: '24-100hz' },
        specsSnippet: '23.8" · 1920x1080 FHD IPS · 100Hz · HDMI/VGA · ZeroFrame',
      },
      {
        sku: 'ACR-XV272U-180HZ',
        name: 'Acer Nitro 27" 2K QHD 180Hz 0.5ms Fast-IPS Gaming Monitor',
        price: 16999,
        mrp: 27999,
        stock: 3,
        inStock: true,
        options: { resolution: '27-180hz' },
        specsSnippet: '27" · 2560x1440 2K QHD IPS · 180Hz 0.5ms · HDR400 · Height Pivot',
      },
    ],
    featured: true,
  },
  {
    id: 'itk-webcam-1080p-fhd',
    code: 'ITK-CAM-1080P',
    name: 'Full HD 1080p Webcam with Dual Noise-Canceling Mic',
    categorySlug: 'monitors-peripherals',
    categoryName: 'Monitors and Peripherals',
    brand: 'Logitech / Zebronics',
    rating: 4.7,
    reviewCount: 36,
    basePrice: 1299,
    baseMrp: 2499,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
    fallbackIcon: 'cctv',
    inStock: true,
    totalStock: 20,
    warranty: '1 Year Warranty',
    description: 'Crisp 1080p 30fps streaming camera with wide 90° FOV, automatic light correction, and integrated privacy shutter.',
    specs: [
      'Resolution: 1920 x 1080 @ 30 FPS Full HD',
      'Dual stereo microphones with background noise suppression',
      'Integrated physical privacy shutter slide',
      'Universal mounting clip for laptop screens, monitors, and tripods',
    ],
    compatibilityNotes: ['USB Plug-and-Play across Zoom, MS Teams, Google Meet, and OBS.'],
    optionGroups: [
      {
        id: 'shutter',
        name: 'Model Configuration',
        values: [
          { label: '1080p Full HD with Privacy Shutter', value: 'fhd-shutter' },
        ],
      },
    ],
    variants: [
      {
        sku: 'CAM-1080P-PRIVACY',
        name: '1080p FHD USB Conference Webcam with Privacy Cover',
        price: 1299,
        mrp: 2499,
        stock: 20,
        inStock: true,
        options: { shutter: 'fhd-shutter' },
        specsSnippet: '1080p FHD 30fps · Dual Noise-Canceling Mic · Privacy Cover',
      },
    ],
  },
];

// Helper functions for lookup & inventory query
export function getCategoryBySlug(slug: string): AccessoryCategoryMeta | undefined {
  if (!slug) return undefined;
  const s = slug.toLowerCase().trim();
  return ACCESSORY_CATEGORIES.find((c) => c.slug === s || c.id === s);
}

export function getProductsByCategory(categorySlug: string): AccessoryProduct[] {
  if (!categorySlug || categorySlug === 'all') return ACCESSORY_PRODUCTS;
  const s = categorySlug.toLowerCase().trim();
  return ACCESSORY_PRODUCTS.filter((p) => p.categorySlug.toLowerCase() === s);
}

export function getProductById(idOrCode: string): AccessoryProduct | undefined {
  if (!idOrCode) return undefined;
  const target = idOrCode.toLowerCase().trim();
  return ACCESSORY_PRODUCTS.find((p) => p.id.toLowerCase() === target || p.code.toLowerCase() === target);
}

export function getCategoryProductCount(categorySlug: string): number {
  return getProductsByCategory(categorySlug).length;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
