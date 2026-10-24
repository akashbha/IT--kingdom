/**
 * IT Kingdom Bengaluru — IT Accessories E-Commerce Catalogue & Compatibility Engine
 *
 * All products contain realistic technical configurations, variant-specific SKUs,
 * verified INR pricing, stock availability, and strict hardware compatibility rules.
 */

export interface AccessoryOptionValue {
  label: string;
  value: string;
  skuSuffix?: string;
  priceDelta?: number;
  inStock?: boolean;
}

export interface AccessoryOptionGroup {
  id: string;
  name: string;
  values: AccessoryOptionValue[];
}

export interface AccessoryVariant {
  sku: string;
  name: string;
  price: number;
  mrp: number;
  salePrice?: number;
  discountPercent?: number;
  isSaleActive?: boolean;
  saleBadge?: string;
  stock: number;
  inStock: boolean;
  options: Record<string, string>;
  specsSnippet?: string;
}

export interface AccessoryProduct {
  id: string;
  code: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  secondaryCategories?: string[];
  brand: string;
  rating: number;
  reviewCount: number;
  basePrice: number;
  baseMrp: number;
  salePrice?: number;
  discountPercent?: number;
  isSaleActive?: boolean;
  saleBadge?: string;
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
    "id": "ram-memory",
    "slug": "ram-memory",
    "name": "RAM & Memory",
    "shortLabel": "RAM & Memory",
    "description": "Laptop & desktop high-performance DDR3L, DDR4 & DDR5 RAM modules (8GB, 16GB, 32GB) with verified speeds.",
    "image": "https://images.unsplash.com/photo-1562976540-6aef56e55013?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "ram",
    "highlights": [
      "SODIMM for Laptops",
      "DIMM for Desktops",
      "DDR4 3200MHz & DDR5 5600MHz",
      "Dual-Channel Kits"
    ]
  },
  {
    "id": "ssds-storage",
    "slug": "ssds-storage",
    "name": "SSDs & Storage",
    "shortLabel": "SSDs & Storage",
    "description": "Blazing-fast M.2 NVMe SSDs, SATA III internal drives, and high-capacity backup HDDs.",
    "image": "https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "ssd",
    "highlights": [
      "PCIe Gen 3 & Gen 4 NVMe",
      "2.5\" SATA III Internal",
      "External Backup Hard Drives",
      "Speeds up to 7,000 MB/s"
    ]
  },
  {
    "id": "keyboards-mice",
    "slug": "keyboards-mice",
    "name": "Keyboards & Mice",
    "shortLabel": "Keyboards & Mice",
    "description": "Wired, wireless, and mechanical gaming keyboards, ergonomic silent mice, and productivity desktop combos.",
    "image": "https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "keyboard",
    "highlights": [
      "Mechanical Gaming Keyboards",
      "Silent Optical Mice",
      "2.4GHz & Bluetooth Wireless Combos",
      "Ergonomic Grips"
    ]
  },
  {
    "id": "cables-adapters",
    "slug": "cables-adapters",
    "name": "Cables & Adapters",
    "shortLabel": "Cables & Adapters",
    "description": "Ultra-durable 4K/8K HDMI cables, DisplayPort cords, Cat6 pure copper LAN cables, and OTG card readers.",
    "image": "https://plus.unsplash.com/premium_photo-1759760985060-c70501a22f33?fm=jpg&q=80&w=600&auto=format&fit=crop",
    "fallbackIcon": "cable",
    "highlights": [
      "HDMI 2.1 8K Braided",
      "DisplayPort 1.4 Converters",
      "Cat6 Pure Copper Patch",
      "Dual OTG Card Readers"
    ]
  },
  {
    "id": "chargers-power",
    "slug": "chargers-power",
    "name": "Chargers & Power",
    "shortLabel": "Chargers & Power",
    "description": "OEM-grade laptop chargers (Dell, HP, Lenovo, ASUS), GaN USB-C fast adapters, and surge-protected power strips.",
    "image": "https://images.unsplash.com/photo-1571567493162-40df274720cf?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "battery",
    "highlights": [
      "Dell 4.5mm & 7.4mm Pins",
      "HP 4.5mm Blue Pin",
      "Lenovo Slim Tip & USB-C",
      "Surge Protectors & Extensions"
    ]
  },
  {
    "id": "computer-spare-parts",
    "slug": "computer-spare-parts",
    "name": "Computer Spare Parts",
    "shortLabel": "Computer Spare Parts",
    "description": "Tested laptop batteries, CPU cooling fans, replacement keyboards, and internal component spares.",
    "image": "/assets/carousel/laptop-motherboard-service.webp",
    "fallbackIcon": "tools",
    "highlights": [
      "Original Grade Laptop Batteries",
      "Laptop Cooling Fans & Heatsinks",
      "Internal Replacement Keyboards",
      "FHD IPS Replacement Screens"
    ]
  },
  {
    "id": "audio-video",
    "slug": "audio-video",
    "name": "Audio & Video",
    "shortLabel": "Audio & Video",
    "description": "1080p full HD webcams with privacy shutters, noise-canceling headsets, studio USB mics, and desktop stereo speakers.",
    "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "desktop",
    "highlights": [
      "1080p FHD Dual-Mic Webcams",
      "Noise-Canceling USB Headsets",
      "USB Cardioid Microphones",
      "Stereo Desktop Speakers"
    ]
  },
  {
    "id": "laptop-essentials",
    "slug": "laptop-essentials",
    "name": "Laptop Essentials",
    "shortLabel": "Laptop Essentials",
    "description": "Ergonomic aluminum laptop stands, dual-fan cooling pads, spill-resistant padded sleeves, and gaming mouse pads.",
    "image": "https://images.unsplash.com/photo-1641247456497-a0f3bde00e45?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "laptop",
    "highlights": [
      "Foldable Aluminum Stands",
      "Dual Silent Fan Cooling Pads",
      "Water-Resistant Laptop Sleeves",
      "Extended XL Mouse Pads"
    ]
  },
  {
    "id": "usb-connectivity",
    "slug": "usb-connectivity",
    "name": "USB & Connectivity",
    "shortLabel": "USB & Connectivity",
    "description": "High-speed USB 3.2 flash drives, powered USB hubs, and Bluetooth 5.3 nano adapters.",
    "image": "https://images.unsplash.com/photo-1782483645462-ded924f6dcd1?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "cable",
    "highlights": [
      "USB 3.2 Gen 1 Flash Drives",
      "4-Port Desktop USB Hubs",
      "Bluetooth 5.3 Nano Dongles",
      "All-Metal Casing Drives"
    ]
  },
  {
    "id": "networking",
    "slug": "networking",
    "name": "Networking",
    "shortLabel": "Networking",
    "description": "Gigabit dual-band Wi-Fi routers, 8-port desktop switches, Wi-Fi range extenders, and high-gain USB dongles.",
    "image": "https://images.unsplash.com/photo-1750712263185-edde9f359e33?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "router",
    "highlights": [
      "AC1200 Dual-Band Routers",
      "Gigabit Unmanaged Switches",
      "High-Gain 5dBi Wi-Fi Antennas",
      "Wi-Fi Range Extenders"
    ]
  },
  {
    "id": "printers-supplies",
    "slug": "printers-supplies",
    "name": "Printers & Printing Supplies",
    "shortLabel": "Printers & Supplies",
    "description": "Certified printer USB cables, premium compatible ink bottles, and laser toner cartridges.",
    "image": "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "tools",
    "highlights": [
      "Shielded USB 2.0 A-to-B Cables",
      "Canon GI-790 Refill Inks",
      "Epson 003 EcoTank Inks",
      "HP 88A LaserJet Toner"
    ]
  },
  {
    "id": "computer-components",
    "slug": "computer-components",
    "name": "Computer Components",
    "shortLabel": "Computer Components",
    "description": "80-Plus certified SMPS desktop power supplies, high-airflow cabinets, 4-heatpipe CPU coolers, and thermal paste.",
    "image": "https://images.unsplash.com/photo-1727434032773-af3cd98375ba?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "inventory_2",
    "highlights": [
      "80 Plus Bronze SMPS",
      "High-Airflow Mesh PC Cases",
      "4-Heatpipe CPU Air Coolers",
      "Thermal Grizzly Kryonaut"
    ]
  }
];

export const CATEGORY_ALIASES: Record<string, string> = {
  "ram": "ram-memory",
  "memory": "ram-memory",
  "ram-memory": "ram-memory",
  "ssd": "ssds-storage",
  "ssds": "ssds-storage",
  "hard-drives": "ssds-storage",
  "storage": "ssds-storage",
  "ssds-storage": "ssds-storage",
  "keyboards": "keyboards-mice",
  "mice": "keyboards-mice",
  "keyboard-mouse": "keyboards-mice",
  "keyboards-mice": "keyboards-mice",
  "cables": "cables-adapters",
  "cables-connectors": "cables-adapters",
  "cables-adapters": "cables-adapters",
  "adapters": "cables-adapters",
  "chargers": "chargers-power",
  "chargers-adapters": "chargers-power",
  "power": "chargers-power",
  "chargers-power": "chargers-power",
  "spare-parts": "computer-spare-parts",
  "spares": "computer-spare-parts",
  "laptop-screens-parts": "computer-spare-parts",
  "laptop-batteries": "computer-spare-parts",
  "computer-spare-parts": "computer-spare-parts",
  "audio": "audio-video",
  "video": "audio-video",
  "audio-video": "audio-video",
  "monitors-peripherals": "audio-video",
  "laptop-essentials": "laptop-essentials",
  "essentials": "laptop-essentials",
  "usb": "usb-connectivity",
  "usb-hubs-docks": "usb-connectivity",
  "usb-connectivity": "usb-connectivity",
  "connectivity": "usb-connectivity",
  "networking": "networking",
  "wifi-bluetooth": "networking",
  "printers": "printers-supplies",
  "printers-supplies": "printers-supplies",
  "printing": "printers-supplies",
  "components": "computer-components",
  "computer-components": "computer-components",
  "cases-accessories": "computer-components",
  "cooling-thermal": "computer-components"
};

export function resolveCategorySlug(slug: string): string {
  if (!slug) return '';
  const s = slug.toLowerCase().trim();
  return CATEGORY_ALIASES[s] || s;
}

export const ACCESSORY_PRODUCTS: AccessoryProduct[] = [
  {
    "id": "itk-ram-transcend-ddr3",
    "code": "ITK-RAM-D3",
    "name": "Transcend DDR3L 1600MHz Memory Module",
    "categorySlug": "ram-memory",
    "categoryName": "RAM & Memory",
    "brand": "Transcend",
    "rating": 4.8,
    "reviewCount": 56,
    "basePrice": 799,
    "baseMrp": 799,
    "image": "https://images.unsplash.com/photo-1562976540-6aef56e55013?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "ram",
    "inStock": true,
    "totalStock": 28,
    "warranty": "3 Years Limited Brand Warranty",
    "description": "Reliable DDR3L 1.35V low-voltage memory module for legacy 3rd to 5th Gen Intel/AMD laptops and desktop motherboards.",
    "specs": [
      "Speed: 1600 MT/s (PC3L-12800)",
      "Voltage: 1.35V / 1.5V Dual-Voltage",
      "CAS Latency: CL11",
      "Form Factor: SODIMM (Laptop 204-Pin) or DIMM (Desktop 240-Pin)"
    ],
    "compatibilityNotes": [
      "DDR3 is strictly for DDR3-socket motherboards. Not compatible with DDR4 or DDR5 systems.",
      "SODIMM variant is 204-pin for older laptops.",
      "DIMM variant is 240-pin for legacy desktops."
    ],
    "optionGroups": [
      {
        "id": "capacity",
        "name": "Capacity",
        "values": [
          {
            "label": "4GB Standard Module",
            "value": "4GB"
          },
          {
            "label": "8GB Dual-Rank Module",
            "value": "8GB"
          }
        ]
      },
      {
        "id": "formFactor",
        "name": "Device Type (Form Factor)",
        "values": [
          {
            "label": "Laptop (SODIMM 204-Pin)",
            "value": "SODIMM"
          },
          {
            "label": "Desktop PC (DIMM 240-Pin)",
            "value": "DIMM"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "TRA-DDR3-4GB-SODIMM",
        "name": "Transcend 4GB DDR3L 1600MHz Laptop SODIMM",
        "price": 799,
        "mrp": 799,
        "stock": 14,
        "inStock": true,
        "options": {
          "capacity": "4GB",
          "formFactor": "SODIMM"
        },
        "specsSnippet": "4GB · DDR3L · 1600MHz · Laptop SODIMM"
      },
      {
        "sku": "TRA-DDR3-8GB-SODIMM",
        "name": "Transcend 8GB DDR3L 1600MHz Laptop SODIMM",
        "price": 1399,
        "mrp": 1399,
        "stock": 10,
        "inStock": true,
        "options": {
          "capacity": "8GB",
          "formFactor": "SODIMM"
        },
        "specsSnippet": "8GB · DDR3L · 1600MHz · Laptop SODIMM"
      },
      {
        "sku": "TRA-DDR3-4GB-DIMM",
        "name": "Transcend 4GB DDR3 1600MHz Desktop DIMM",
        "price": 849,
        "mrp": 849,
        "stock": 8,
        "inStock": true,
        "options": {
          "capacity": "4GB",
          "formFactor": "DIMM"
        },
        "specsSnippet": "4GB · DDR3 · 1600MHz · Desktop DIMM"
      },
      {
        "sku": "TRA-DDR3-8GB-DIMM",
        "name": "Transcend 8GB DDR3 1600MHz Desktop DIMM",
        "price": 1449,
        "mrp": 1449,
        "stock": 6,
        "inStock": true,
        "options": {
          "capacity": "8GB",
          "formFactor": "DIMM"
        },
        "specsSnippet": "8GB · DDR3 · 1600MHz · Desktop DIMM"
      }
    ]
  },
  {
    "id": "itk-ram-crucial-ddr4",
    "code": "ITK-RAM-D4",
    "name": "Crucial DDR4 3200MHz Memory Module",
    "categorySlug": "ram-memory",
    "categoryName": "RAM & Memory",
    "brand": "Crucial (Micron)",
    "rating": 4.9,
    "reviewCount": 142,
    "basePrice": 1449,
    "baseMrp": 1449,
    "image": "https://images.unsplash.com/photo-1615309662472-4ca77a77a189?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "ram",
    "inStock": true,
    "totalStock": 45,
    "warranty": "10 Years Limited Brand Warranty",
    "description": "High-density Micron die memory modules engineered for 8th to 14th Gen Intel Core and AMD Ryzen 3000/5000/7000 systems.",
    "specs": [
      "Speed: 3200 MT/s (PC4-25600)",
      "Voltage: 1.2V JEDEC Standard",
      "CAS Latency: CL22",
      "Form Factor: SODIMM (Laptop 260-Pin) or DIMM (Desktop 288-Pin)"
    ],
    "compatibilityNotes": [
      "DDR4 is standard for modern Intel 8th-13th Gen and AMD Ryzen AM4 laptops and desktops.",
      "Check if your system requires SODIMM (laptop) or DIMM (desktop)."
    ],
    "optionGroups": [
      {
        "id": "capacity",
        "name": "Capacity",
        "values": [
          {
            "label": "8GB Standard Module",
            "value": "8GB"
          },
          {
            "label": "16GB High-Capacity",
            "value": "16GB"
          },
          {
            "label": "32GB Maximum Module",
            "value": "32GB"
          }
        ]
      },
      {
        "id": "formFactor",
        "name": "Device Type",
        "values": [
          {
            "label": "Laptop (SODIMM 260-Pin)",
            "value": "SODIMM"
          },
          {
            "label": "Desktop PC (DIMM 288-Pin)",
            "value": "DIMM"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "CRU-DDR4-8GB-SODIMM",
        "name": "Crucial 8GB DDR4 3200MHz Laptop SODIMM",
        "price": 1449,
        "mrp": 1449,
        "stock": 18,
        "inStock": true,
        "options": {
          "capacity": "8GB",
          "formFactor": "SODIMM"
        },
        "specsSnippet": "8GB · DDR4 · 3200MHz · Laptop SODIMM"
      },
      {
        "sku": "CRU-DDR4-16GB-SODIMM",
        "name": "Crucial 16GB DDR4 3200MHz Laptop SODIMM",
        "price": 2699,
        "mrp": 2699,
        "stock": 12,
        "inStock": true,
        "options": {
          "capacity": "16GB",
          "formFactor": "SODIMM"
        },
        "specsSnippet": "16GB · DDR4 · 3200MHz · Laptop SODIMM"
      },
      {
        "sku": "CRU-DDR4-32GB-SODIMM",
        "name": "Crucial 32GB DDR4 3200MHz Laptop SODIMM",
        "price": 5499,
        "mrp": 5499,
        "stock": 5,
        "inStock": true,
        "options": {
          "capacity": "32GB",
          "formFactor": "SODIMM"
        },
        "specsSnippet": "32GB · DDR4 · 3200MHz · High Density SODIMM"
      },
      {
        "sku": "CRU-DDR4-8GB-DIMM",
        "name": "Crucial 8GB DDR4 3200MHz Desktop DIMM",
        "price": 1499,
        "mrp": 1499,
        "stock": 12,
        "inStock": true,
        "options": {
          "capacity": "8GB",
          "formFactor": "DIMM"
        },
        "specsSnippet": "8GB · DDR4 · 3200MHz · Desktop DIMM"
      },
      {
        "sku": "CRU-DDR4-16GB-DIMM",
        "name": "Crucial 16GB DDR4 3200MHz Desktop DIMM",
        "price": 2799,
        "mrp": 2799,
        "stock": 8,
        "inStock": true,
        "options": {
          "capacity": "16GB",
          "formFactor": "DIMM"
        },
        "specsSnippet": "16GB · DDR4 · 3200MHz · Desktop DIMM"
      }
    ],
    "featured": true
  },
  {
    "id": "itk-ram-kingston-ddr5",
    "code": "ITK-RAM-D5",
    "name": "Kingston Fury Impact DDR5 5600MHz High-Speed Module",
    "categorySlug": "ram-memory",
    "categoryName": "RAM & Memory",
    "brand": "Kingston",
    "rating": 4.9,
    "reviewCount": 38,
    "basePrice": 3899,
    "baseMrp": 3899,
    "image": "https://images.unsplash.com/photo-1604590003050-14c5b8521015?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "ram",
    "inStock": true,
    "totalStock": 25,
    "warranty": "Lifetime Limited Brand Warranty",
    "description": "Cutting-edge DDR5 memory delivering up to 5600 MT/s bandwidth with on-die ECC for 12th to 14th Gen Intel and AMD Ryzen 7000/8000 systems.",
    "specs": [
      "Speed: 5600 MT/s (PC5-44800)",
      "Voltage: 1.1V Ultra Low Power",
      "On-Die ECC: Built-in Error Correction Code stability",
      "Plug-and-Play: Auto-overclocking at 4800 / 5200 / 5600 MT/s"
    ],
    "compatibilityNotes": [
      "DDR5 is strictly for DDR5-socket motherboards. Not backwards compatible with DDR4.",
      "Check motherboard specifications to verify maximum supported frequency."
    ],
    "optionGroups": [
      {
        "id": "capacity",
        "name": "Capacity",
        "values": [
          {
            "label": "16GB Single Module (5600MHz)",
            "value": "16GB"
          },
          {
            "label": "32GB High Density (5600MHz)",
            "value": "32GB"
          }
        ]
      },
      {
        "id": "formFactor",
        "name": "Device Type",
        "values": [
          {
            "label": "Laptop (SODIMM 262-Pin)",
            "value": "SODIMM"
          },
          {
            "label": "Desktop PC (DIMM 288-Pin)",
            "value": "DIMM"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "KIN-DDR5-16GB-SODIMM",
        "name": "Kingston Fury Impact 16GB DDR5 5600MHz Laptop SODIMM",
        "price": 3899,
        "mrp": 3899,
        "stock": 10,
        "inStock": true,
        "options": {
          "capacity": "16GB",
          "formFactor": "SODIMM"
        },
        "specsSnippet": "16GB · DDR5 5600MHz · On-Die ECC · Laptop SODIMM"
      },
      {
        "sku": "KIN-DDR5-32GB-SODIMM",
        "name": "Kingston Fury Impact 32GB DDR5 5600MHz Laptop SODIMM",
        "price": 7499,
        "mrp": 7499,
        "stock": 6,
        "inStock": true,
        "options": {
          "capacity": "32GB",
          "formFactor": "SODIMM"
        },
        "specsSnippet": "32GB · DDR5 5600MHz · On-Die ECC · Workstation Laptop"
      },
      {
        "sku": "KIN-DDR5-16GB-DIMM",
        "name": "Kingston Fury Beast 16GB DDR5 5600MHz Desktop DIMM",
        "price": 4199,
        "mrp": 4199,
        "stock": 8,
        "inStock": true,
        "options": {
          "capacity": "16GB",
          "formFactor": "DIMM"
        },
        "specsSnippet": "16GB · DDR5 5600MHz · Desktop DIMM · Heatsink"
      }
    ]
  },
  {
    "id": "itk-ram-corsair-vengeance",
    "code": "ITK-RAM-COR-LPX",
    "name": "Corsair Vengeance LPX DDR4 3200MHz Desktop Memory",
    "categorySlug": "ram-memory",
    "categoryName": "RAM & Memory",
    "brand": "Corsair",
    "rating": 4.9,
    "reviewCount": 92,
    "basePrice": 1899,
    "baseMrp": 1899,
    "image": "https://images.unsplash.com/photo-1615309662472-4ca77a77a189?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "ram",
    "inStock": true,
    "totalStock": 35,
    "warranty": "10 Years Limited Brand Warranty",
    "description": "Pure aluminum heat spreader for faster heat dissipation and cooler operation; custom performance PCB helps manage heat and provides superior overclocking headroom.",
    "specs": [
      "Speed: 3200 MT/s (PC4-25600)",
      "Tested Latency: 16-20-20-38",
      "Voltage: 1.35V with Intel XMP 2.0 Support",
      "Form Factor: 288-Pin Desktop DIMM"
    ],
    "compatibilityNotes": [
      "Engineered specifically for Intel and AMD DDR4 motherboards.",
      "Desktop DIMM form factor only (not for laptops)."
    ],
    "optionGroups": [
      {
        "id": "capacity",
        "name": "Capacity",
        "values": [
          {
            "label": "8GB Module (3200MHz)",
            "value": "8GB"
          },
          {
            "label": "16GB Module (3200MHz)",
            "value": "16GB"
          },
          {
            "label": "32GB High-Density (3200MHz)",
            "value": "32GB"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "COR-LPX-DDR4-8GB",
        "name": "Corsair Vengeance LPX 8GB DDR4 3200MHz Desktop DIMM",
        "price": 1899,
        "mrp": 1899,
        "stock": 18,
        "inStock": true,
        "options": {
          "capacity": "8GB"
        },
        "specsSnippet": "8GB · DDR4 3200MHz · CL16 · Aluminum Heatspreader"
      },
      {
        "sku": "COR-LPX-DDR4-16GB",
        "name": "Corsair Vengeance LPX 16GB DDR4 3200MHz Desktop DIMM",
        "price": 3399,
        "mrp": 3399,
        "stock": 12,
        "inStock": true,
        "options": {
          "capacity": "16GB"
        },
        "specsSnippet": "16GB · DDR4 3200MHz · CL16 · XMP 2.0 Ready"
      },
      {
        "sku": "COR-LPX-DDR4-32GB",
        "name": "Corsair Vengeance LPX 32GB DDR4 3200MHz Desktop DIMM",
        "price": 6499,
        "mrp": 6499,
        "stock": 5,
        "inStock": true,
        "options": {
          "capacity": "32GB"
        },
        "specsSnippet": "32GB · DDR4 3200MHz · High Capacity Workstation DIMM"
      }
    ],
    "featured": true
  },
  {
    "id": "itk-ssd-samsung-980",
    "code": "ITK-SSD-SAM-980",
    "name": "Samsung 980 NVMe M.2 Solid State Drive",
    "categorySlug": "ssds-storage",
    "categoryName": "SSDs & Storage",
    "brand": "Samsung",
    "rating": 4.9,
    "reviewCount": 168,
    "basePrice": 3299,
    "baseMrp": 3299,
    "image": "https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "ssd",
    "inStock": true,
    "totalStock": 40,
    "warranty": "5 Years Limited Brand Warranty",
    "description": "Harness the full potential of PCIe 3.0 NVMe with speeds up to 3500 MB/s read. Nickel-coated controller ensures efficient thermal control.",
    "specs": [
      "Interface: PCIe Gen 3.0 x4, NVMe 1.4",
      "Sequential Read: Up to 3,500 MB/s",
      "Sequential Write: Up to 3,000 MB/s",
      "Form Factor: M.2 2280 Single-Sided"
    ],
    "compatibilityNotes": [
      "Requires M.2 slot supporting M-Key and PCIe NVMe.",
      "Backward compatible with PCIe 2.0 at reduced bandwidth."
    ],
    "optionGroups": [
      {
        "id": "capacity",
        "name": "Capacity",
        "values": [
          {
            "label": "500GB NVMe M.2",
            "value": "500GB"
          },
          {
            "label": "1TB High-Speed NVMe",
            "value": "1TB"
          },
          {
            "label": "2TB Professional NVMe",
            "value": "2TB"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "SAM-980-500GB",
        "name": "Samsung 980 500GB PCIe 3.0 NVMe M.2 SSD",
        "price": 3299,
        "mrp": 3299,
        "stock": 18,
        "inStock": true,
        "options": {
          "capacity": "500GB"
        },
        "specsSnippet": "500GB · PCIe 3.0 NVMe · Up to 3,100 MB/s"
      },
      {
        "sku": "SAM-980-1TB",
        "name": "Samsung 980 1TB PCIe 3.0 NVMe M.2 SSD",
        "price": 5999,
        "mrp": 5999,
        "stock": 14,
        "inStock": true,
        "options": {
          "capacity": "1TB"
        },
        "specsSnippet": "1TB · PCIe 3.0 NVMe · Up to 3,500 MB/s"
      },
      {
        "sku": "SAM-980-2TB",
        "name": "Samsung 980 2TB PCIe 3.0 NVMe M.2 SSD",
        "price": 11499,
        "mrp": 11499,
        "stock": 8,
        "inStock": true,
        "options": {
          "capacity": "2TB"
        },
        "specsSnippet": "2TB · PCIe 3.0 NVMe · Up to 3,500 MB/s"
      }
    ],
    "featured": true
  },
  {
    "id": "itk-ssd-crucial-bx500",
    "code": "ITK-SSD-CRU-BX",
    "name": "Crucial BX500 2.5-Inch SATA III Internal SSD",
    "categorySlug": "ssds-storage",
    "categoryName": "SSDs & Storage",
    "brand": "Crucial",
    "rating": 4.8,
    "reviewCount": 94,
    "basePrice": 1699,
    "baseMrp": 1699,
    "image": "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "ssd",
    "inStock": true,
    "totalStock": 35,
    "warranty": "3 Years Limited Brand Warranty",
    "description": "The easiest way to revitalize older laptops and desktops. Boots in seconds, loads files almost instantly, and accelerates demanding apps.",
    "specs": [
      "Interface: SATA 6.0Gb/s (SATA III)",
      "Sequential Read: Up to 540 MB/s",
      "Sequential Write: Up to 500 MB/s",
      "Form Factor: 2.5\" 7mm Ultra-Slim"
    ],
    "compatibilityNotes": [
      "Fits any laptop or desktop with a standard 2.5-inch SATA bay.",
      "Perfect 300% speed upgrade for older mechanical hard drive systems."
    ],
    "optionGroups": [
      {
        "id": "capacity",
        "name": "Capacity",
        "values": [
          {
            "label": "240GB Everyday Boot Drive",
            "value": "240GB"
          },
          {
            "label": "480GB Balanced Storage",
            "value": "480GB"
          },
          {
            "label": "1TB High Capacity SATA",
            "value": "1TB"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "CRU-BX500-240GB",
        "name": "Crucial BX500 240GB 2.5\" SATA III Internal SSD",
        "price": 1699,
        "mrp": 1699,
        "stock": 15,
        "inStock": true,
        "options": {
          "capacity": "240GB"
        },
        "specsSnippet": "240GB · SATA III 6Gb/s · Up to 540 MB/s"
      },
      {
        "sku": "CRU-BX500-480GB",
        "name": "Crucial BX500 480GB 2.5\" SATA III Internal SSD",
        "price": 2699,
        "mrp": 2699,
        "stock": 12,
        "inStock": true,
        "options": {
          "capacity": "480GB"
        },
        "specsSnippet": "480GB · SATA III 6Gb/s · Up to 540 MB/s"
      },
      {
        "sku": "CRU-BX500-1TB",
        "name": "Crucial BX500 1TB 2.5\" SATA III Internal SSD",
        "price": 4999,
        "mrp": 4999,
        "stock": 8,
        "inStock": true,
        "options": {
          "capacity": "1TB"
        },
        "specsSnippet": "1TB · SATA III 6Gb/s · Large Storage Upgrade"
      }
    ]
  },
  {
    "id": "itk-hdd-seagate-barracuda",
    "code": "ITK-HDD-SEA-BAR",
    "name": "Seagate Barracuda Internal SATA Hard Drive",
    "categorySlug": "ssds-storage",
    "categoryName": "SSDs & Storage",
    "brand": "Seagate",
    "rating": 4.7,
    "reviewCount": 78,
    "basePrice": 3499,
    "baseMrp": 3499,
    "image": "https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "hard_drive",
    "inStock": true,
    "totalStock": 30,
    "warranty": "2 Years Manufacturer Warranty",
    "description": "Cost-effective high-capacity storage for backups, video libraries, and workstation archives.",
    "specs": [
      "Interface: SATA 6.0Gb/s",
      "Rotational Speed: 5400 RPM (Laptop 2.5\") / 7200 RPM (Desktop 3.5\")",
      "Cache: 128MB / 256MB Multi-Tier Caching Technology"
    ],
    "compatibilityNotes": [
      "Select 2.5-inch for laptop internal upgrades or external drive enclosures.",
      "Select 3.5-inch for desktop tower chassis and network attached storage."
    ],
    "optionGroups": [
      {
        "id": "capacity",
        "name": "Capacity",
        "values": [
          {
            "label": "1TB Storage Drive",
            "value": "1TB"
          },
          {
            "label": "2TB High-Capacity Drive",
            "value": "2TB"
          }
        ]
      },
      {
        "id": "formFactor",
        "name": "Drive Size",
        "values": [
          {
            "label": "2.5\" Laptop SATA (7mm)",
            "value": "2.5"
          },
          {
            "label": "3.5\" Desktop SATA (7200 RPM)",
            "value": "3.5"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "SEA-BAR-1TB-25",
        "name": "Seagate 1TB 2.5\" Laptop SATA Internal HDD",
        "price": 3499,
        "mrp": 3499,
        "stock": 12,
        "inStock": true,
        "options": {
          "capacity": "1TB",
          "formFactor": "2.5"
        },
        "specsSnippet": "1TB · 2.5\" Laptop · 5400 RPM · SATA 6Gb/s"
      },
      {
        "sku": "SEA-BAR-2TB-25",
        "name": "Seagate 2TB 2.5\" Laptop SATA Internal HDD",
        "price": 5299,
        "mrp": 5299,
        "stock": 8,
        "inStock": true,
        "options": {
          "capacity": "2TB",
          "formFactor": "2.5"
        },
        "specsSnippet": "2TB · 2.5\" Laptop · 5400 RPM · 128MB Cache"
      },
      {
        "sku": "SEA-BAR-1TB-35",
        "name": "Seagate 1TB 3.5\" Desktop SATA 7200 RPM HDD",
        "price": 3599,
        "mrp": 3599,
        "stock": 6,
        "inStock": true,
        "options": {
          "capacity": "1TB",
          "formFactor": "3.5"
        },
        "specsSnippet": "1TB · 3.5\" Desktop · 7200 RPM · SATA 6Gb/s"
      },
      {
        "sku": "SEA-BAR-2TB-35",
        "name": "Seagate 2TB 3.5\" Desktop SATA 7200 RPM HDD",
        "price": 5399,
        "mrp": 5399,
        "stock": 4,
        "inStock": true,
        "options": {
          "capacity": "2TB",
          "formFactor": "3.5"
        },
        "specsSnippet": "2TB · 3.5\" Desktop · 7200 RPM · 256MB Cache"
      }
    ]
  },
  {
    "id": "itk-usb-sandisk-ultra-luxe",
    "code": "ITK-USB-SD-LUXE",
    "name": "SanDisk Ultra Luxe USB 3.1 Gen 1 All-Metal Flash Drive",
    "categorySlug": "ssds-storage",
    "categoryName": "SSDs & Storage",
    "brand": "SanDisk",
    "rating": 4.8,
    "reviewCount": 145,
    "basePrice": 499,
    "baseMrp": 499,
    "image": "https://images.unsplash.com/photo-1782483645462-ded924f6dcd1?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "hard_drive",
    "inStock": true,
    "totalStock": 50,
    "warranty": "5 Years SanDisk Limited Warranty",
    "description": "High-speed USB 3.1 Gen 1 transfer speeds up to 150MB/s in a sleek, durable cast metal design with built-in SanDisk SecureAccess password protection.",
    "specs": [
      "Read Speed: Up to 150 MB/s",
      "Interface: USB 3.1 Gen 1 (Backwards compatible with USB 2.0/3.0)",
      "Casing: Premium Die-Cast All-Metal Body with Keyring Loop",
      "Security: 128-bit AES Encryption Software Included"
    ],
    "compatibilityNotes": [
      "Compatible with Windows 10/11, macOS, Linux, and Android OTG devices.",
      "USB Type-A connector. Standard port required."
    ],
    "optionGroups": [
      {
        "id": "capacity",
        "name": "Capacity",
        "values": [
          {
            "label": "32GB USB 3.1",
            "value": "32GB"
          },
          {
            "label": "64GB USB 3.1",
            "value": "64GB"
          },
          {
            "label": "128GB USB 3.1",
            "value": "128GB"
          },
          {
            "label": "256GB USB 3.1",
            "value": "256GB"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "SD-LUXE-32GB",
        "name": "SanDisk Ultra Luxe 32GB USB 3.1 Metal Pen Drive",
        "price": 499,
        "mrp": 499,
        "stock": 20,
        "inStock": true,
        "options": {
          "capacity": "32GB"
        },
        "specsSnippet": "32GB · Up to 150 MB/s · Full Metal Design"
      },
      {
        "sku": "SD-LUXE-64GB",
        "name": "SanDisk Ultra Luxe 64GB USB 3.1 Metal Pen Drive",
        "price": 699,
        "mrp": 699,
        "stock": 18,
        "inStock": true,
        "options": {
          "capacity": "64GB"
        },
        "specsSnippet": "64GB · Up to 150 MB/s · Password Protection"
      },
      {
        "sku": "SD-LUXE-128GB",
        "name": "SanDisk Ultra Luxe 128GB USB 3.1 Metal Pen Drive",
        "price": 1199,
        "mrp": 1199,
        "stock": 8,
        "inStock": true,
        "options": {
          "capacity": "128GB"
        },
        "specsSnippet": "128GB · Up to 150 MB/s · High Capacity USB 3.1"
      },
      {
        "sku": "SD-LUXE-256GB",
        "name": "SanDisk Ultra Luxe 256GB USB 3.1 Metal Pen Drive",
        "price": 2199,
        "mrp": 2199,
        "stock": 4,
        "inStock": true,
        "options": {
          "capacity": "256GB"
        },
        "specsSnippet": "256GB · Up to 150 MB/s · Heavy Storage Flash Drive"
      }
    ]
  },
  {
    "id": "itk-kb-logitech-mk270",
    "code": "ITK-KB-LOG-MK270",
    "name": "Logitech MK270r Wireless Keyboard & Mouse Combo",
    "categorySlug": "keyboards-mice",
    "categoryName": "Keyboards & Mice",
    "brand": "Logitech",
    "rating": 4.8,
    "reviewCount": 210,
    "basePrice": 1549,
    "baseMrp": 1549,
    "image": "https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "keyboard",
    "inStock": true,
    "totalStock": 35,
    "warranty": "3 Years Limited Hardware Warranty",
    "description": "The industry-standard wireless desktop combo. Reliable 2.4GHz USB nano receiver provides up to 10 metres range with zero dropouts.",
    "specs": [
      "Connectivity: 2.4GHz Wireless with USB Nano Receiver",
      "Battery Life: Up to 36-Month Keyboard / 12-Month Mouse Life",
      "Keyboard: Full-size with numeric keypad and 8 dedicated media hotkeys",
      "Mouse: Contoured ambidextrous compact optical mouse"
    ],
    "compatibilityNotes": [
      "Plug-and-play with Windows 10/11, ChromeOS, and Linux desktops and laptops.",
      "Requires one available USB Type-A port for the shared nano receiver."
    ],
    "optionGroups": [
      {
        "id": "layout",
        "name": "Keyboard Layout",
        "values": [
          {
            "label": "Full Size Desktop Combo (US Layout)",
            "value": "full"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "LOG-MK270-US",
        "name": "Logitech MK270r Wireless Desktop Combo",
        "price": 1549,
        "mrp": 1549,
        "stock": 35,
        "inStock": true,
        "options": {
          "layout": "full"
        },
        "specsSnippet": "Full Size Keyboard + Optical Mouse · 2.4GHz USB Receiver"
      }
    ],
    "featured": true
  },
  {
    "id": "itk-kb-mechanical-pro",
    "code": "ITK-KB-ANT-MECH",
    "name": "Ant Esports KM500W Mechanical Gaming Keyboard",
    "categorySlug": "keyboards-mice",
    "categoryName": "Keyboards & Mice",
    "brand": "Ant Esports",
    "rating": 4.7,
    "reviewCount": 64,
    "basePrice": 1899,
    "baseMrp": 1899,
    "image": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "keyboard",
    "inStock": true,
    "totalStock": 20,
    "warranty": "1 Year Manufacturer Warranty",
    "description": "Tactile mechanical switches with 50-million keystroke lifespan, full RGB backlighting, and 100% anti-ghosting rollover.",
    "specs": [
      "Switch Type: Outemu Blue (Clicky & Tactile) / Red (Smooth & Linear)",
      "Key Rollover: 100% Full N-Key Anti-Ghosting",
      "Backlighting: Multi-Zone Dynamic RGB Backlight with 9 Lighting Presets",
      "Cable: Braided 1.8m Heavy-Duty USB Cable"
    ],
    "compatibilityNotes": [
      "Compatible with PC, Mac, Linux, and gaming consoles supporting USB keyboard input."
    ],
    "optionGroups": [
      {
        "id": "switchType",
        "name": "Mechanical Switch Feel",
        "values": [
          {
            "label": "Blue Switches (Clicky Audible Tactile)",
            "value": "blue"
          },
          {
            "label": "Red Switches (Smooth Quiet Linear)",
            "value": "red"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "ANT-MECH-BLUE",
        "name": "Ant Esports Mechanical Keyboard (Blue Switches)",
        "price": 1899,
        "mrp": 1899,
        "stock": 12,
        "inStock": true,
        "options": {
          "switchType": "blue"
        },
        "specsSnippet": "Blue Clicky Switches · RGB Backlight · Anti-Ghosting"
      },
      {
        "sku": "ANT-MECH-RED",
        "name": "Ant Esports Mechanical Keyboard (Red Switches)",
        "price": 1899,
        "mrp": 1899,
        "stock": 8,
        "inStock": true,
        "options": {
          "switchType": "red"
        },
        "specsSnippet": "Red Linear Switches · Smooth & Silent · Gaming Grade"
      }
    ]
  },
  {
    "id": "itk-mouse-logitech-b170",
    "code": "ITK-MS-LOG-B170",
    "name": "Logitech Wireless & Ergonomic Optical Mouse",
    "categorySlug": "keyboards-mice",
    "categoryName": "Keyboards & Mice",
    "brand": "Logitech",
    "rating": 4.8,
    "reviewCount": 180,
    "basePrice": 599,
    "baseMrp": 599,
    "image": "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "keyboard",
    "inStock": true,
    "totalStock": 50,
    "warranty": "1 Year Brand Warranty",
    "description": "Smooth optical tracking with universal shape that fits comfortably in left or right hand. Connects via 2.4GHz wireless receiver with up to 12-month battery life.",
    "specs": [
      "Sensor: High-Precision 1000 DPI Optical Tracking",
      "Connectivity: 2.4GHz Wireless USB Nano Dongle (10m range)",
      "Battery: Single AA Battery included (Up to 12 Months life)",
      "Design: Ambidextrous ergonomic grip with textured rubber scroll wheel"
    ],
    "compatibilityNotes": [
      "Plug and play on Windows 10/11, macOS, Linux, and ChromeOS."
    ],
    "optionGroups": [
      {
        "id": "model",
        "name": "Mouse Model",
        "values": [
          {
            "label": "B170 Compact Wireless (1000 DPI)",
            "value": "b170"
          },
          {
            "label": "M331 Silent Plus (90% Noise Reduction)",
            "value": "m331"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "LOG-B170-BLK",
        "name": "Logitech B170 Wireless Optical Mouse",
        "price": 599,
        "mrp": 599,
        "stock": 35,
        "inStock": true,
        "options": {
          "model": "b170"
        },
        "specsSnippet": "1000 DPI · 2.4GHz Wireless · 12-Month Battery"
      },
      {
        "sku": "LOG-M331-SILENT",
        "name": "Logitech M331 Silent Plus Wireless Mouse",
        "price": 1199,
        "mrp": 1199,
        "stock": 15,
        "inStock": true,
        "options": {
          "model": "m331"
        },
        "specsSnippet": "Silent Clicks · 24-Month Battery · Ergonomic Right-Hand Grip"
      }
    ]
  },
  {
    "id": "itk-kb-logitech-k380",
    "code": "ITK-KB-LOG-K380",
    "name": "Logitech K380 Multi-Device Bluetooth Wireless Keyboard",
    "categorySlug": "keyboards-mice",
    "categoryName": "Keyboards & Mice",
    "brand": "Logitech",
    "rating": 4.8,
    "reviewCount": 110,
    "basePrice": 2495,
    "baseMrp": 2495,
    "image": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "keyboard",
    "inStock": true,
    "totalStock": 22,
    "warranty": "1 Year Logitech Limited Hardware Warranty",
    "description": "Connect up to 3 Bluetooth devices simultaneously with Easy-Switch button. Minimalist, lightweight design with quiet scooping keys and up to 2-year battery life.",
    "specs": [
      "Connectivity: Bluetooth Low Energy 4.2 / 5.0 (up to 10m range)",
      "Multi-Device: Easy-Switch between 3 paired devices (PC, Mac, iPad, Android)",
      "Battery Life: 24 Months on 2x AAA batteries (pre-installed)",
      "Key Type: Low-profile scissor keys with scooped circular caps"
    ],
    "compatibilityNotes": [
      "Works with Windows, macOS, iPadOS, iOS, Android, and ChromeOS.",
      "Requires Bluetooth-enabled computer or separate Bluetooth USB dongle."
    ],
    "optionGroups": [
      {
        "id": "color",
        "name": "Color Finish",
        "values": [
          {
            "label": "Dark Charcoal Grey",
            "value": "charcoal"
          },
          {
            "label": "Off-White Ivory",
            "value": "ivory"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "LOG-K380-GREY",
        "name": "Logitech K380 Multi-Device Bluetooth Keyboard (Charcoal)",
        "price": 2495,
        "mrp": 2495,
        "stock": 14,
        "inStock": true,
        "options": {
          "color": "charcoal"
        },
        "specsSnippet": "Bluetooth 3-Device Switch · Quiet Scissor Keys · Charcoal"
      },
      {
        "sku": "LOG-K380-IVORY",
        "name": "Logitech K380 Multi-Device Bluetooth Keyboard (Ivory)",
        "price": 2495,
        "mrp": 2495,
        "stock": 8,
        "inStock": true,
        "options": {
          "color": "ivory"
        },
        "specsSnippet": "Bluetooth 3-Device Switch · Quiet Scissor Keys · Off-White"
      }
    ]
  },
  {
    "id": "itk-cable-hdmi-braided",
    "code": "ITK-CBL-HDMI",
    "name": "High-Speed 4K/8K Braided HDMI 2.1 Cable",
    "categorySlug": "cables-adapters",
    "categoryName": "Cables & Adapters",
    "brand": "UGREEN",
    "rating": 4.8,
    "reviewCount": 95,
    "basePrice": 349,
    "baseMrp": 349,
    "image": "https://plus.unsplash.com/premium_photo-1759760985060-c70501a22f33?fm=jpg&q=80&w=600&auto=format&fit=crop",
    "fallbackIcon": "cable",
    "inStock": true,
    "totalStock": 50,
    "warranty": "1 Year Brand Replacement Warranty",
    "description": "Double nylon-braided jacket with gold-plated connectors. Supports 8K @ 60Hz and 4K @ 120Hz with eARC audio return.",
    "specs": [
      "Standard: HDMI 2.1 Ultra High Speed 48Gbps Bandwidth",
      "Resolution: 8K @ 60Hz, 4K @ 120Hz, 2K @ 144Hz HDR",
      "Audio: Enhanced Audio Return Channel (eARC), Dolby Atmos",
      "Construction: Pure Oxygen-Free Copper + Aluminum Shielding"
    ],
    "compatibilityNotes": [
      "Connects laptops, PCs, PS5, Xbox Series X to 4K/8K monitors and TVs.",
      "Backwards compatible with HDMI 2.0 and 1.4 ports."
    ],
    "optionGroups": [
      {
        "id": "length",
        "name": "Cable Length",
        "values": [
          {
            "label": "1.5 Metres (Desktop Monitor)",
            "value": "1.5m"
          },
          {
            "label": "3.0 Metres (TV & Projector)",
            "value": "3m"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "HDMI-21-15M",
        "name": "UGREEN 1.5m Braided HDMI 2.1 8K Cable",
        "price": 349,
        "mrp": 349,
        "stock": 30,
        "inStock": true,
        "options": {
          "length": "1.5m"
        },
        "specsSnippet": "1.5m · 8K 60Hz / 4K 120Hz · Braided Gold Plated"
      },
      {
        "sku": "HDMI-21-30M",
        "name": "UGREEN 3.0m Braided HDMI 2.1 8K Cable",
        "price": 549,
        "mrp": 549,
        "stock": 20,
        "inStock": true,
        "options": {
          "length": "3m"
        },
        "specsSnippet": "3.0m · 8K 60Hz / 4K 120Hz · Heavy Duty Shielding"
      }
    ]
  },
  {
    "id": "itk-cable-cat6-ethernet",
    "code": "ITK-CBL-CAT6",
    "name": "D-Link Cat6 Gigabit Ethernet Patch Cable",
    "categorySlug": "cables-adapters",
    "categoryName": "Cables & Adapters",
    "brand": "D-Link",
    "rating": 4.8,
    "reviewCount": 72,
    "basePrice": 199,
    "baseMrp": 199,
    "image": "https://plus.unsplash.com/premium_photo-1675024368160-5bacaa752300?fm=jpg&q=80&w=600&auto=format&fit=crop",
    "fallbackIcon": "cable",
    "inStock": true,
    "totalStock": 60,
    "warranty": "1 Year Warranty",
    "description": "High-purity 24AWG pure copper twisted pairs with 50-micron gold-plated RJ45 plugs. Eliminates packet loss on gigabit broadband.",
    "specs": [
      "Category: Cat6 UTP 250MHz Gigabit Bandwidth",
      "Conductor: 100% Bare Pure Copper (Not inferior CCA)",
      "Plugs: Snagless RJ45 8P8C Gold-Plated Contacts",
      "Transfer Speed: 1000 Mbps Gigabit Full-Duplex"
    ],
    "compatibilityNotes": [
      "Works with all routers, switches, PC motherboards, gaming consoles, and smart TVs."
    ],
    "optionGroups": [
      {
        "id": "length",
        "name": "Cable Length",
        "values": [
          {
            "label": "2 Metres (Desktop Patch)",
            "value": "2m"
          },
          {
            "label": "5 Metres (Room Extension)",
            "value": "5m"
          },
          {
            "label": "10 Metres (Office Routing)",
            "value": "10m"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "CAT6-PATCH-2M",
        "name": "D-Link Cat6 Pure Copper Gigabit Cable 2m",
        "price": 199,
        "mrp": 199,
        "stock": 25,
        "inStock": true,
        "options": {
          "length": "2m"
        },
        "specsSnippet": "2m · 1000Mbps Gigabit · Snagless Boots"
      },
      {
        "sku": "CAT6-PATCH-5M",
        "name": "D-Link Cat6 Pure Copper Gigabit Cable 5m",
        "price": 349,
        "mrp": 349,
        "stock": 20,
        "inStock": true,
        "options": {
          "length": "5m"
        },
        "specsSnippet": "5m · 1000Mbps Gigabit · 24AWG Pure Copper"
      },
      {
        "sku": "CAT6-PATCH-10M",
        "name": "D-Link Cat6 Pure Copper Gigabit Cable 10m",
        "price": 599,
        "mrp": 599,
        "stock": 15,
        "inStock": true,
        "options": {
          "length": "10m"
        },
        "specsSnippet": "10m · 1000Mbps Gigabit · Commercial Grade Patch"
      }
    ]
  },
  {
    "id": "itk-adapter-ugreen-dp-hdmi",
    "code": "ITK-ADP-DP-HDMI",
    "name": "UGREEN 4K DisplayPort to HDMI Gold-Plated Male-to-Female Adapter",
    "categorySlug": "cables-adapters",
    "categoryName": "Cables & Adapters",
    "brand": "UGREEN",
    "rating": 4.7,
    "reviewCount": 64,
    "basePrice": 549,
    "baseMrp": 549,
    "image": "https://plus.unsplash.com/premium_photo-1759820276583-444c3e501179?fm=jpg&q=80&w=600&auto=format&fit=crop",
    "fallbackIcon": "cable",
    "inStock": true,
    "totalStock": 30,
    "warranty": "1 Year Brand Replacement Warranty",
    "description": "Uni-directional DisplayPort (source) to HDMI (monitor/TV) converter adapter supporting 4K @ 30Hz and 1080p @ 120Hz with audio pass-through.",
    "specs": [
      "Resolution: 4K (3840x2160) @ 30Hz, 1080p Full HD @ 120Hz",
      "Connectors: Gold-plated DisplayPort 1.2 Male to HDMI Type-A Female",
      "Shielding: Aluminum Foil + Mylar Double Shielding",
      "Latch Mechanism: Secure DP latch prevents accidental disconnection"
    ],
    "compatibilityNotes": [
      "Uni-directional ONLY: Connects PC graphics card DisplayPort output to HDMI monitor/projector.",
      "Cannot convert HDMI graphics card to DisplayPort monitor."
    ],
    "optionGroups": [
      {
        "id": "spec",
        "name": "Adapter Model",
        "values": [
          {
            "label": "DisplayPort Male to HDMI Female Adapter",
            "value": "standard"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "UGR-DP-HDMI-ADP",
        "name": "UGREEN DisplayPort Male to HDMI Female 4K Adapter",
        "price": 549,
        "mrp": 549,
        "stock": 30,
        "inStock": true,
        "options": {
          "spec": "standard"
        },
        "specsSnippet": "DP to HDMI · 4K Supported · Gold-Plated Pins"
      }
    ]
  },
  {
    "id": "itk-cardreader-transcend-otg",
    "code": "ITK-CR-TRA-OTG",
    "name": "Transcend USB 3.0 & USB-C Dual High-Speed Multi-Card Reader",
    "categorySlug": "cables-adapters",
    "categoryName": "Cables & Adapters",
    "brand": "Transcend",
    "rating": 4.8,
    "reviewCount": 42,
    "basePrice": 899,
    "baseMrp": 899,
    "image": "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "cable",
    "inStock": true,
    "totalStock": 25,
    "warranty": "2 Years Manufacturer Warranty",
    "description": "Dual-connector card reader equipped with both standard USB Type-A and USB Type-C plugs. Supports UHS-I SDXC/SDHC and microSD cards simultaneously.",
    "specs": [
      "Interface: USB 3.1 Gen 1 Type-A and Type-C Dual Connectors",
      "Card Slots: SD Slot (SD / SDHC / SDXC) + MicroSD / TF Slot",
      "Speeds: SuperSpeed USB 3.0 transfer rates up to 5Gbps",
      "Housing: Compact aluminum alloy housing with protective caps"
    ],
    "compatibilityNotes": [
      "Plug-and-play across Windows, Mac, iPad Pro, Android phones with OTG.",
      "Supports simultaneous reading and writing to both cards."
    ],
    "optionGroups": [
      {
        "id": "interface",
        "name": "Interface Type",
        "values": [
          {
            "label": "Dual USB 3.0 Type-A + Type-C OTG",
            "value": "dual-otg"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "TRA-CR-DUAL-OTG",
        "name": "Transcend USB-A + USB-C OTG SD/MicroSD Card Reader",
        "price": 899,
        "mrp": 899,
        "stock": 25,
        "inStock": true,
        "options": {
          "interface": "dual-otg"
        },
        "specsSnippet": "USB 3.0 + Type-C · SD & MicroSD Dual Slots · OTG Supported"
      }
    ]
  },
  {
    "id": "itk-charger-oem-brands",
    "code": "ITK-CHG-OEM",
    "name": "Original Grade Laptop Power Adapter (65W / 90W)",
    "categorySlug": "chargers-power",
    "categoryName": "Chargers & Power",
    "brand": "OEM Certified",
    "rating": 4.8,
    "reviewCount": 110,
    "basePrice": 1299,
    "baseMrp": 1299,
    "image": "https://images.unsplash.com/photo-1571567493162-40df274720cf?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "battery",
    "inStock": true,
    "totalStock": 35,
    "warranty": "1 Year Brand Replacement Warranty",
    "description": "OEM grade laptop replacement chargers with built-in surge suppressor, over-temperature protection, and BIS certified Indian 3-pin power cord.",
    "specs": [
      "Output Voltage: 19.5V / 20V regulated DC",
      "Safety Protections: OVP, OCP, SCP short circuit protection",
      "Cable: 1.8m Heavy-Duty DC output cable with strain-relief grommet"
    ],
    "compatibilityNotes": [
      "Dell 4.5mm Small Pin: Inspiron 3511, 5502, Vostro 3400, XPS 13.",
      "HP 4.5mm Blue Pin: Pavilion 14/15, Envy 13, 240/250 G7/G8.",
      "Lenovo 65W Slim Tip: ThinkPad T480, X1 Carbon, IdeaPad 320/330."
    ],
    "optionGroups": [
      {
        "id": "brandModel",
        "name": "Select Brand & Pin Type",
        "values": [
          {
            "label": "Dell 65W (19.5V 3.34A) 4.5mm Small Pin",
            "value": "dell-45"
          },
          {
            "label": "Dell 65W (19.5V 3.34A) 7.4mm Big Pin",
            "value": "dell-74"
          },
          {
            "label": "Lenovo 65W (20V 3.25A) Rectangular Slim Tip",
            "value": "lenovo-slim"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "CHG-DELL-45MM-65W",
        "name": "Dell 65W 4.5mm Small Pin Laptop Adapter",
        "price": 1299,
        "mrp": 1299,
        "stock": 15,
        "inStock": true,
        "options": {
          "brandModel": "dell-45"
        },
        "specsSnippet": "65W · 19.5V 3.34A · 4.5mm Small Barrel Pin"
      },
      {
        "sku": "CHG-DELL-74MM-65W",
        "name": "Dell 65W 7.4mm Big Pin Laptop Adapter",
        "price": 1299,
        "mrp": 1299,
        "stock": 10,
        "inStock": true,
        "options": {
          "brandModel": "dell-74"
        },
        "specsSnippet": "65W · 19.5V 3.34A · 7.4mm Big Barrel Pin"
      },
      {
        "sku": "CHG-LEN-SLIM-65W",
        "name": "Lenovo 65W Rectangular Slim Tip Laptop Adapter",
        "price": 1399,
        "mrp": 1399,
        "stock": 10,
        "inStock": true,
        "options": {
          "brandModel": "lenovo-slim"
        },
        "specsSnippet": "65W · 20V 3.25A · Rectangular Slim Yellow Tip"
      }
    ],
    "featured": true
  },
  {
    "id": "itk-chg-hp-bluepin",
    "code": "ITK-CHG-HP-45",
    "name": "Original HP 65W 4.5mm Blue Pin Smart Laptop Power Adapter",
    "categorySlug": "chargers-power",
    "categoryName": "Chargers & Power",
    "brand": "HP",
    "rating": 4.9,
    "reviewCount": 78,
    "basePrice": 1399,
    "baseMrp": 1399,
    "image": "https://images.unsplash.com/photo-1571567493162-40df274720cf?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "battery",
    "inStock": true,
    "totalStock": 28,
    "warranty": "1 Year Brand Replacement Warranty",
    "description": "Genuine OEM specification 65W 19.5V 3.33A smart laptop power adapter with 4.5mm x 3.0mm blue barrel pin and Indian 3-pin power cord.",
    "specs": [
      "Output: 19.5V == 3.33A (65W Max)",
      "Connector Tip: 4.5mm Outer Diameter x 3.0mm Inner Pin (HP Blue Tip)",
      "Safety IC: Built-in Over-voltage, Over-current, Short-circuit protection",
      "Cable: Heavy duty pure copper 1.8m DC cable + ISI power cord"
    ],
    "compatibilityNotes": [
      "Strictly for HP laptops utilizing the 4.5mm Blue Pin (HP Pavilion 14/15, HP Envy, HP 240/250 G6/G7/G8, ProBook 430/440/450).",
      "Not compatible with legacy 7.4mm black big-pin HP laptops."
    ],
    "optionGroups": [
      {
        "id": "wattage",
        "name": "Adapter Output",
        "values": [
          {
            "label": "65W (19.5V 3.33A) 4.5mm Blue Pin",
            "value": "65w"
          },
          {
            "label": "90W (19.5V 4.62A) 4.5mm Blue Pin",
            "value": "90w"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "HP-CHG-45MM-65W",
        "name": "HP Original Grade 65W 4.5mm Blue Pin Laptop Charger",
        "price": 1399,
        "mrp": 1399,
        "stock": 20,
        "inStock": true,
        "options": {
          "wattage": "65w"
        },
        "specsSnippet": "65W · 19.5V 3.33A · 4.5mm Blue Pin · Genuine OEM"
      },
      {
        "sku": "HP-CHG-45MM-90W",
        "name": "HP Original Grade 90W 4.5mm Blue Pin Laptop Charger",
        "price": 1699,
        "mrp": 1699,
        "stock": 8,
        "inStock": true,
        "options": {
          "wattage": "90w"
        },
        "specsSnippet": "90W · 19.5V 4.62A · 4.5mm Blue Pin for Gaming/Workstations"
      }
    ]
  },
  {
    "id": "itk-chg-gan-65w-usbc",
    "code": "ITK-CHG-GAN-65",
    "name": "Portronics 65W GaN Dual USB-C + USB-A Fast Laptop & Phone Adapter",
    "categorySlug": "chargers-power",
    "categoryName": "Chargers & Power",
    "brand": "Portronics",
    "rating": 4.8,
    "reviewCount": 88,
    "basePrice": 1799,
    "baseMrp": 1799,
    "image": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "battery",
    "inStock": true,
    "totalStock": 30,
    "warranty": "1 Year Manufacturer Warranty",
    "description": "Next-generation Gallium Nitride (GaN) fast charger. Delivers 65W Power Delivery 3.0 to laptops while charging smartphones and tablets at maximum speed.",
    "specs": [
      "Technology: Gallium Nitride (GaN III) Ultra-Cool Efficiency",
      "Total Output: 65W Max across 2x USB-C + 1x USB-A ports",
      "Protocols: PD 3.0, QC 4.0+, PPS 45W Samsung Fast Charging",
      "Safety: Temperature monitoring, surge protection, smart power allocation"
    ],
    "compatibilityNotes": [
      "Charges all USB-C PD laptops: MacBook Air/Pro, Dell XPS, Lenovo ThinkPad, HP Spectre, ASUS ZenBook.",
      "Also fast charges iPhone, Samsung Galaxy (up to 45W PPS), iPads."
    ],
    "optionGroups": [
      {
        "id": "ports",
        "name": "Port Configuration",
        "values": [
          {
            "label": "65W 3-Port (2x USB-C + 1x USB-A)",
            "value": "3-port"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "PORT-GAN-65W-3P",
        "name": "Portronics 65W GaN Fast Charger (2x USB-C + 1x USB-A)",
        "price": 1799,
        "mrp": 1799,
        "stock": 30,
        "inStock": true,
        "options": {
          "ports": "3-port"
        },
        "specsSnippet": "65W GaN · 2x USB-C + 1x USB-A · PD 3.0 & PPS · Ultra Compact"
      }
    ]
  },
  {
    "id": "itk-pwr-belkin-surge",
    "code": "ITK-PWR-BELKIN-4",
    "name": "Belkin 4-Socket Essential Surge Protector Extension Strip (2m)",
    "categorySlug": "chargers-power",
    "categoryName": "Chargers & Power",
    "brand": "Belkin",
    "rating": 4.9,
    "reviewCount": 112,
    "basePrice": 1199,
    "baseMrp": 1199,
    "image": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "battery",
    "inStock": true,
    "totalStock": 35,
    "warranty": "5 Years Belkin Connected Equipment Warranty",
    "description": "Heavy-duty 4-outlet surge protector with metal oxide varistors (MOVs) absorbing up to 525 Joules of excess electrical energy to safeguard sensitive PC workstations.",
    "specs": [
      "Surge Energy Rating: 525 Joules Maximum Dissipation",
      "Outlets: 4 Universal Three-Pin Grounded Sockets",
      "Cable Length: 2 Metres (6.5 ft) Heavy-Gauge Copper Cord",
      "Indicator: Earth & Surge Protection Status LEDs"
    ],
    "compatibilityNotes": [
      "Safeguards desktop PCs, monitors, laser printers, laptops, and audio gear against voltage spikes.",
      "Supports up to 10 Amps / 2400 Watts total load."
    ],
    "optionGroups": [
      {
        "id": "outlets",
        "name": "Socket Layout",
        "values": [
          {
            "label": "4 Sockets with 2m Heavy Duty Cable",
            "value": "4-socket"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "BELKIN-SURGE-4WAY-2M",
        "name": "Belkin 4-Outlet Surge Protector Extension Strip 2m",
        "price": 1199,
        "mrp": 1199,
        "stock": 35,
        "inStock": true,
        "options": {
          "outlets": "4-socket"
        },
        "specsSnippet": "4 Sockets · 525 Joules Surge Shield · 2m Cord · Belkin Safe"
      }
    ]
  },
  {
    "id": "itk-bat-dell-oem",
    "code": "ITK-BAT-DELL-OEM",
    "name": "Dell Inspiron & Latitude Replacement Battery Pack",
    "categorySlug": "computer-spare-parts",
    "categoryName": "Computer Spare Parts",
    "brand": "OEM Grade-A",
    "rating": 4.8,
    "reviewCount": 86,
    "basePrice": 1899,
    "baseMrp": 1899,
    "image": "/assets/carousel/laptop-motherboard-service.webp",
    "fallbackIcon": "battery",
    "inStock": true,
    "totalStock": 25,
    "warranty": "1 Year Direct Replacement Warranty",
    "description": "Tested Grade-A lithium-ion replacement battery modules equipped with high-durability Japanese cells and an intelligent TI charge-controller chip.",
    "specs": [
      "Cell Type: Grade-A Lithium-Ion Polymer",
      "Protection: Integrated Texas Instruments Fuel Gauge IC & Thermal Cutoff",
      "Cycles: Rated for 500+ charge cycles at >80% capacity retention"
    ],
    "compatibilityNotes": [
      "Dell WDX0R (42Wh, 3-Cell): Fits Inspiron 13 5368, 15 5567, 15 5568, Inspiron 7560.",
      "Dell 33YDH (56Wh, 4-Cell): Fits Inspiron 17 7773, 7577, G3 3579, G5 5587, Latitude 3590."
    ],
    "optionGroups": [
      {
        "id": "batteryModel",
        "name": "Battery Model & Capacity",
        "values": [
          {
            "label": "Dell WDX0R 42Wh 3-Cell (Inspiron 5567/5378/7560)",
            "value": "wdx0r"
          },
          {
            "label": "Dell 33YDH 56Wh 4-Cell (G3 3579/G5 5587/Latitude)",
            "value": "33ydh"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "BAT-DELL-WDX0R-42WH",
        "name": "Dell WDX0R 42Wh Replacement Laptop Battery",
        "price": 1899,
        "mrp": 1899,
        "stock": 15,
        "inStock": true,
        "options": {
          "batteryModel": "wdx0r"
        },
        "specsSnippet": "42Wh · 11.4V · 3-Cell · Dell Inspiron 5000/7000 Series"
      },
      {
        "sku": "BAT-DELL-33YDH-56WH",
        "name": "Dell 33YDH 56Wh Replacement Laptop Battery",
        "price": 2499,
        "mrp": 2499,
        "stock": 10,
        "inStock": true,
        "options": {
          "batteryModel": "33ydh"
        },
        "specsSnippet": "56Wh · 15.2V · 4-Cell · Dell G3/G5 Gaming & Latitude"
      }
    ],
    "featured": true
  },
  {
    "id": "itk-screen-ips-fhd",
    "code": "ITK-DSP-IPS-FHD",
    "name": "Full HD IPS Slim Matte Laptop Replacement Screen",
    "categorySlug": "computer-spare-parts",
    "categoryName": "Computer Spare Parts",
    "brand": "BOE / LG Display",
    "rating": 4.9,
    "reviewCount": 52,
    "basePrice": 3499,
    "baseMrp": 3499,
    "image": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "laptop",
    "inStock": true,
    "totalStock": 20,
    "warranty": "6 Months Replacement Warranty",
    "description": "A-Grade anti-glare IPS display panel with 178-degree wide viewing angles, 1920x1080 resolution, and 30-pin eDP connector.",
    "specs": [
      "Resolution: 1920 x 1080 Full HD (16:9 Aspect Ratio)",
      "Panel Technology: IPS Wide Viewing Angle (Anti-Glare Matte Finish)",
      "Interface: 30-Pin eDP (Embedded DisplayPort) Bottom-Right Connector",
      "Refresh Rate: 60Hz standard office & multimedia"
    ],
    "compatibilityNotes": [
      "Confirm your laptop takes a 30-pin connector. Not compatible with 40-pin touch screens.",
      "Select 14.0\" or 15.6\" matching your current laptop screen dimensions."
    ],
    "optionGroups": [
      {
        "id": "screenSize",
        "name": "Display Panel Size",
        "values": [
          {
            "label": "14.0-Inch Slim Full HD IPS (30-Pin)",
            "value": "14.0"
          },
          {
            "label": "15.6-Inch Slim Full HD IPS (30-Pin)",
            "value": "15.6"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "DSP-IPS-140-FHD",
        "name": "14.0\" Full HD IPS Matte Laptop Screen (30-Pin)",
        "price": 3499,
        "mrp": 3499,
        "stock": 10,
        "inStock": true,
        "options": {
          "screenSize": "14.0"
        },
        "specsSnippet": "14.0\" · 1920x1080 IPS · 30-Pin eDP · Anti-Glare Matte"
      },
      {
        "sku": "DSP-IPS-156-FHD",
        "name": "15.6\" Full HD IPS Matte Laptop Screen (30-Pin)",
        "price": 3799,
        "mrp": 3799,
        "stock": 10,
        "inStock": true,
        "options": {
          "screenSize": "15.6"
        },
        "specsSnippet": "15.6\" · 1920x1080 IPS · 30-Pin eDP · Vivid Colors"
      }
    ]
  },
  {
    "id": "itk-fan-laptop-cpu",
    "code": "ITK-SP-FAN-CPU",
    "name": "OEM Replacement Laptop CPU Cooling Fan Assembly",
    "categorySlug": "computer-spare-parts",
    "categoryName": "Computer Spare Parts",
    "brand": "OEM Parts",
    "rating": 4.8,
    "reviewCount": 38,
    "basePrice": 699,
    "baseMrp": 699,
    "image": "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "fan",
    "inStock": true,
    "totalStock": 30,
    "warranty": "6 Months Replacement Warranty",
    "description": "Precision hydraulic bearing 5V 4-pin PWM laptop internal cooling fan. Eliminates overheating, noisy rattling, and system thermal throttling.",
    "specs": [
      "Bearing Type: Fluid Dynamic Hydraulic Bearing (Long Lifespan)",
      "Voltage: DC 5V 0.5A 4-Pin PWM Speed Controlled",
      "Airflow: Silent curved micro-blades for maximum heat dissipation",
      "Testing: 100% pre-tested for RPM accuracy and zero vibration"
    ],
    "compatibilityNotes": [
      "Select your exact laptop brand and model series to ensure mounting screw and pin compatibility.",
      "Dell Inspiron 3520/5502, HP 15-da/15-db/15-du, Lenovo Ideapad 320/330/3 series."
    ],
    "optionGroups": [
      {
        "id": "model",
        "name": "Laptop Brand / Series",
        "values": [
          {
            "label": "Dell Inspiron 14 / 15 Series (4-Pin)",
            "value": "dell-inspiron"
          },
          {
            "label": "HP 15-DA / 15-DU / 250 G7 Series (4-Pin)",
            "value": "hp-15"
          },
          {
            "label": "Lenovo IdeaPad 320 / 330 / V130 (4-Pin)",
            "value": "lenovo-ideapad"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "FAN-DELL-INSP-5V",
        "name": "Dell Inspiron 14/15 Replacement CPU Cooling Fan (4-Pin)",
        "price": 699,
        "mrp": 699,
        "stock": 12,
        "inStock": true,
        "options": {
          "model": "dell-inspiron"
        },
        "specsSnippet": "Dell Compatible · 5V 4-Pin PWM · Silent Hydraulic Bearing"
      },
      {
        "sku": "FAN-HP-15-5V",
        "name": "HP 15-DA / 15-DU Replacement CPU Cooling Fan (4-Pin)",
        "price": 699,
        "mrp": 699,
        "stock": 10,
        "inStock": true,
        "options": {
          "model": "hp-15"
        },
        "specsSnippet": "HP Compatible · 5V 4-Pin PWM · Precise Screw Mounting"
      },
      {
        "sku": "FAN-LEN-IDEAPAD-5V",
        "name": "Lenovo IdeaPad 320/330 Replacement CPU Cooling Fan (4-Pin)",
        "price": 699,
        "mrp": 699,
        "stock": 8,
        "inStock": true,
        "options": {
          "model": "lenovo-ideapad"
        },
        "specsSnippet": "Lenovo Compatible · 5V 4-Pin PWM · High CFM Airflow"
      }
    ]
  },
  {
    "id": "itk-kb-spare-laptop",
    "code": "ITK-SP-KB-LAP",
    "name": "Original Replacement Internal Laptop Keyboard",
    "categorySlug": "computer-spare-parts",
    "categoryName": "Computer Spare Parts",
    "brand": "OEM Parts",
    "rating": 4.8,
    "reviewCount": 46,
    "basePrice": 899,
    "baseMrp": 899,
    "image": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "keyboard",
    "inStock": true,
    "totalStock": 25,
    "warranty": "6 Months Replacement Warranty",
    "description": "Factory-tested internal laptop keyboard with US English QWERTY layout and genuine ribbon cable connector for Dell, HP, and Lenovo laptops.",
    "specs": [
      "Layout: US English Standard QWERTY Layout",
      "Key Mechanism: Scissor-Switch Membrane with tactile feedback",
      "Connector: Flat Flexible Ribbon Cable (OEM Gold Pin contact)",
      "Quality: 100% key stroke tested prior to dispatch"
    ],
    "compatibilityNotes": [
      "Verify your laptop model and ribbon cable position prior to purchase.",
      "Supports Dell Vostro/Inspiron 3000 series, HP 15-bs/15-bw, Lenovo IdeaPad 3."
    ],
    "optionGroups": [
      {
        "id": "model",
        "name": "Laptop Model Series",
        "values": [
          {
            "label": "Dell Inspiron 3542 / 3552 / 3567 Series",
            "value": "dell-3542"
          },
          {
            "label": "HP 15-BS / 15-BW / 250 G6 Series",
            "value": "hp-15bs"
          },
          {
            "label": "Lenovo IdeaPad 3 15-inch Series",
            "value": "lenovo-ip3"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "KB-DELL-3542-US",
        "name": "Dell Inspiron 3542/3552/3567 Internal Laptop Keyboard",
        "price": 899,
        "mrp": 899,
        "stock": 10,
        "inStock": true,
        "options": {
          "model": "dell-3542"
        },
        "specsSnippet": "Dell US QWERTY · OEM Ribbon Connector · Tested Keys"
      },
      {
        "sku": "KB-HP-15BS-US",
        "name": "HP 15-BS/15-BW Internal Laptop Keyboard",
        "price": 949,
        "mrp": 949,
        "stock": 8,
        "inStock": true,
        "options": {
          "model": "hp-15bs"
        },
        "specsSnippet": "HP US QWERTY · Black Textured Keycaps · Perfect Fit"
      },
      {
        "sku": "KB-LEN-IP3-US",
        "name": "Lenovo IdeaPad 3 15-Inch Internal Laptop Keyboard",
        "price": 999,
        "mrp": 999,
        "stock": 7,
        "inStock": true,
        "options": {
          "model": "lenovo-ip3"
        },
        "specsSnippet": "Lenovo US QWERTY · Soft-Touch Scissor Switches"
      }
    ]
  },
  {
    "id": "itk-webcam-1080p-fhd",
    "code": "ITK-CAM-1080P",
    "name": "Full HD 1080p Webcam with Dual Noise-Canceling Mic",
    "categorySlug": "audio-video",
    "categoryName": "Audio & Video",
    "brand": "IT Kingdom Pro",
    "rating": 4.8,
    "reviewCount": 64,
    "basePrice": 1299,
    "baseMrp": 1299,
    "image": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "desktop",
    "inStock": true,
    "totalStock": 20,
    "warranty": "1 Year Brand Replacement Warranty",
    "description": "Crisp 1080p 30fps streaming webcam with physical privacy shutter slide, autofocus glass lens, and automatic low-light correction.",
    "specs": [
      "Resolution: 1920 x 1080 Full HD @ 30fps",
      "Microphone: Dual Stereo Omni-directional with Noise Suppression",
      "Field of View: 90-degree wide angle with minimal edge distortion",
      "Privacy: Slide-over mechanical shutter cover included"
    ],
    "compatibilityNotes": [
      "USB Plug-and-Play across Zoom, MS Teams, Google Meet, and OBS."
    ],
    "optionGroups": [
      {
        "id": "shutter",
        "name": "Model Configuration",
        "values": [
          {
            "label": "1080p Full HD with Privacy Shutter",
            "value": "fhd-shutter"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "CAM-1080P-PRIVACY",
        "name": "1080p FHD USB Conference Webcam with Privacy Cover",
        "price": 1299,
        "mrp": 1299,
        "stock": 20,
        "inStock": true,
        "options": {
          "shutter": "fhd-shutter"
        },
        "specsSnippet": "1080p FHD 30fps · Dual Noise-Canceling Mic · Privacy Cover"
      }
    ]
  },
  {
    "id": "itk-headset-jabra-evolve",
    "code": "ITK-AV-JABRA-20",
    "name": "Jabra Evolve 20 Professional UC Stereo USB Noise-Canceling Headset",
    "categorySlug": "audio-video",
    "categoryName": "Audio & Video",
    "brand": "Jabra",
    "rating": 4.8,
    "reviewCount": 65,
    "basePrice": 2299,
    "baseMrp": 2299,
    "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "desktop",
    "inStock": true,
    "totalStock": 20,
    "warranty": "2 Years Jabra Brand Warranty",
    "description": "Designed for crystal clear calls with state-of-the-art noise-canceling microphone that eliminates background office chatter. In-line call control unit with volume and mute.",
    "specs": [
      "Microphone: Noise-Canceling Electret Condenser (Peak Speech Clarity)",
      "Headphones: 28mm Hi-Fi Stereo Audio Drivers with Leatherette Cushions",
      "In-Line Controls: Volume + / -, Mic Mute, Call Answer / End Button",
      "Connectivity: USB Type-A Plug-and-Play with 2.15m Flexible Cable"
    ],
    "compatibilityNotes": [
      "Certified for Microsoft Teams, Zoom, Google Meet, Skype, and Cisco Webex.",
      "Plug-and-play across Windows 10/11, macOS, and ChromeOS."
    ],
    "optionGroups": [
      {
        "id": "edition",
        "name": "Headset Configuration",
        "values": [
          {
            "label": "UC Stereo Dual-Ear USB Headset",
            "value": "stereo-usb"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "JABRA-EVOLVE-20-STEREO",
        "name": "Jabra Evolve 20 Stereo USB Professional Office Headset",
        "price": 2299,
        "mrp": 2299,
        "stock": 20,
        "inStock": true,
        "options": {
          "edition": "stereo-usb"
        },
        "specsSnippet": "Noise-Canceling Mic · In-Line Controller · MS Teams & Zoom Certified"
      }
    ]
  },
  {
    "id": "itk-mic-fifine-k669",
    "code": "ITK-AV-FIFINE-669",
    "name": "FIFINE K669B Studio USB Cardioid Condenser Microphone",
    "categorySlug": "audio-video",
    "categoryName": "Audio & Video",
    "brand": "FIFINE",
    "rating": 4.9,
    "reviewCount": 82,
    "basePrice": 2699,
    "baseMrp": 2699,
    "image": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "desktop",
    "inStock": true,
    "totalStock": 16,
    "warranty": "1 Year Brand Warranty",
    "description": "All-metal studio USB condenser microphone featuring a cardioid polar pattern that captures rich, natural voice while rejecting background noise. Built-in gain knob on body.",
    "specs": [
      "Polar Pattern: Cardioid (Front-focused voice pickup)",
      "Capsule: 16mm Large Diaphragm Condenser",
      "Frequency Response: 20Hz - 20kHz Studio Range",
      "Controls: Hardware Mic Gain Volume Knob + Tripod Stand Included"
    ],
    "compatibilityNotes": [
      "Direct USB plug-and-play. No extra phantom power or audio interface required.",
      "Works with Windows, Mac, PS4/PS5, and OBS Studio."
    ],
    "optionGroups": [
      {
        "id": "color",
        "name": "Finish",
        "values": [
          {
            "label": "Matte Studio Black with Metal Tripod",
            "value": "black"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "FIFINE-K669B-BLK",
        "name": "FIFINE K669B Studio USB Condenser Microphone (Black)",
        "price": 2699,
        "mrp": 2699,
        "stock": 16,
        "inStock": true,
        "options": {
          "color": "black"
        },
        "specsSnippet": "Cardioid Condenser · On-Body Gain Knob · Metal Tripod Stand"
      }
    ]
  },
  {
    "id": "itk-spk-creative-pebble",
    "code": "ITK-AV-PEBBLE-V3",
    "name": "Creative Pebble V3 Minimalist 2.0 Desktop USB-C Powered Speakers",
    "categorySlug": "audio-video",
    "categoryName": "Audio & Video",
    "brand": "Creative",
    "rating": 4.8,
    "reviewCount": 94,
    "basePrice": 3499,
    "baseMrp": 3499,
    "image": "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "desktop",
    "inStock": true,
    "totalStock": 15,
    "warranty": "1 Year Brand Warranty",
    "description": "Elevated 45-degree custom-tuned far-field drivers deliver immersive personal audio. Features Bluetooth 5.0 wireless streaming and single USB-C cable for power and digital audio.",
    "specs": [
      "Drivers: 2.25\" Custom-Tuned Full-Range Drivers angled at 45°",
      "Power: Up to 8W RMS / 16W Peak with built-in Gain switch",
      "Connectivity: USB-C Digital Audio + Bluetooth 5.0 + 3.5mm AUX",
      "Controls: Convenient front-facing analog volume knob"
    ],
    "compatibilityNotes": [
      "Connects via single USB-C port for both power and pure digital audio.",
      "USB-A adapter included in box for legacy PCs."
    ],
    "optionGroups": [
      {
        "id": "color",
        "name": "Speaker Finish",
        "values": [
          {
            "label": "Matte Black",
            "value": "black"
          },
          {
            "label": "Arctic White",
            "value": "white"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "CREAT-PEBBLE-V3-BLK",
        "name": "Creative Pebble V3 USB-C Desktop Speakers (Black)",
        "price": 3499,
        "mrp": 3499,
        "stock": 9,
        "inStock": true,
        "options": {
          "color": "black"
        },
        "specsSnippet": "USB-C Audio & Power · Bluetooth 5.0 · 45° Angled Sound Stage"
      },
      {
        "sku": "CREAT-PEBBLE-V3-WHT",
        "name": "Creative Pebble V3 USB-C Desktop Speakers (White)",
        "price": 3499,
        "mrp": 3499,
        "stock": 6,
        "inStock": true,
        "options": {
          "color": "white"
        },
        "specsSnippet": "USB-C Audio & Power · Bluetooth 5.0 · Crisp Voice Clarity"
      }
    ]
  },
  {
    "id": "itk-mon-acer-24-ips",
    "code": "ITK-MON-ACER-24",
    "name": "Acer 23.8-Inch Full HD IPS 100Hz Borderless Monitor",
    "categorySlug": "audio-video",
    "categoryName": "Audio & Video",
    "brand": "Acer",
    "rating": 4.8,
    "reviewCount": 42,
    "basePrice": 6899,
    "baseMrp": 6899,
    "image": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "desktop",
    "inStock": true,
    "totalStock": 12,
    "warranty": "3 Years On-Site Brand Warranty",
    "description": "Ultra-thin zero-frame IPS display panel with 100Hz smooth refresh rate, 1ms VRB response, AMD FreeSync, and eye-care VisionCare technology.",
    "specs": [
      "Screen: 23.8\" Full HD (1920 x 1080) Borderless IPS Panel",
      "Refresh Rate: 100Hz with AMD FreeSync Technology",
      "Ports: 1x HDMI 1.4 + 1x VGA (Cables Included)",
      "Eye Care: Acer BlueLightShield & Flicker-Less Technology"
    ],
    "compatibilityNotes": [
      "Connects directly to any laptop or desktop with HDMI or VGA.",
      "VESA wall mount 100x100mm compatible."
    ],
    "optionGroups": [
      {
        "id": "resolution",
        "name": "Display Size & Refresh",
        "values": [
          {
            "label": "23.8\" FHD 100Hz ZeroFrame IPS",
            "value": "24-100hz"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "ACER-EK240Y-100HZ",
        "name": "Acer EK240Y 23.8\" 100Hz IPS Monitor",
        "price": 6899,
        "mrp": 6899,
        "stock": 12,
        "inStock": true,
        "options": {
          "resolution": "24-100hz"
        },
        "specsSnippet": "23.8\" · 100Hz IPS · 1ms VRB · HDMI + VGA"
      }
    ]
  },
  {
    "id": "itk-stand-aluminum-ergonomic",
    "code": "ITK-LE-STAND-ALU",
    "name": "Foldable Aluminum Ergonomic Laptop Riser Stand (6-Level)",
    "categorySlug": "laptop-essentials",
    "categoryName": "Laptop Essentials",
    "brand": "IT Kingdom Essentials",
    "rating": 4.9,
    "reviewCount": 136,
    "basePrice": 699,
    "baseMrp": 699,
    "image": "https://images.unsplash.com/photo-1641247456497-a0f3bde00e45?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "laptop",
    "inStock": true,
    "totalStock": 60,
    "warranty": "1 Year Replacement Guarantee",
    "description": "Precision CNC-machined aviation aluminum alloy riser. Provides 6 adjustable angles from 15° to 45° to reduce neck strain while facilitating open-bottom airflow for cooler laptop operation.",
    "specs": [
      "Material: 4mm Thick Sandblasted Anodized Aluminum Alloy",
      "Adjustability: 6 Ergonomic Elevation Levels (5.5cm to 15.5cm)",
      "Protection: Non-slip silicone pads on top, hooks, and base",
      "Portability: Folds completely flat to 240x45mm; travel velvet pouch included"
    ],
    "compatibilityNotes": [
      "Universally supports laptops from 10 inches up to 17.3 inches (MacBook, Dell, HP, ThinkPad, Asus, Acer).",
      "Supports up to 20kg weight capacity without wobbling."
    ],
    "optionGroups": [
      {
        "id": "finish",
        "name": "Color Finish",
        "values": [
          {
            "label": "Space Silver Anodized Aluminum",
            "value": "silver"
          },
          {
            "label": "Space Grey Anodized Aluminum",
            "value": "grey"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "ALU-STAND-SLV",
        "name": "Ergonomic Foldable Aluminum Laptop Stand (Space Silver)",
        "price": 699,
        "mrp": 699,
        "stock": 35,
        "inStock": true,
        "options": {
          "finish": "silver"
        },
        "specsSnippet": "6-Angle Height Adjust · Pure Aluminum · Velvet Pouch"
      },
      {
        "sku": "ALU-STAND-GRY",
        "name": "Ergonomic Foldable Aluminum Laptop Stand (Space Grey)",
        "price": 699,
        "mrp": 699,
        "stock": 25,
        "inStock": true,
        "options": {
          "finish": "grey"
        },
        "specsSnippet": "6-Angle Height Adjust · Space Grey Finish · Silicone Grips"
      }
    ],
    "featured": true
  },
  {
    "id": "itk-cool-cooling-pad",
    "code": "ITK-COL-PAD-DUAL",
    "name": "Ergonomic Laptop Cooling Stand with Dual Silent Fans",
    "categorySlug": "laptop-essentials",
    "categoryName": "Laptop Essentials",
    "brand": "DeepCool OEM",
    "rating": 4.8,
    "reviewCount": 88,
    "basePrice": 899,
    "baseMrp": 899,
    "image": "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "fan",
    "inStock": true,
    "totalStock": 30,
    "warranty": "1 Year Warranty",
    "description": "High-airflow metal mesh cooling base with dual 140mm silent fans operating at under 21 dB(A). Includes dual USB pass-through ports and 4 ergonomic incline angles.",
    "specs": [
      "Fans: Dual 140mm High-Airflow Silent Fans (1200 RPM ±10%)",
      "Noise Level: Ultra-quiet ≤21 dB(A) operation",
      "Elevation: 4 adjustable viewing angles to prevent neck fatigue",
      "Connectivity: 2x USB 2.0 pass-through ports (no port lost on laptop)"
    ],
    "compatibilityNotes": [
      "Supports all ultrabooks and gaming laptops from 11.6-inch up to 17.3-inch.",
      "Powers directly from any standard laptop USB Type-A port."
    ],
    "optionGroups": [
      {
        "id": "fanLayout",
        "name": "Cooling Pad Configuration",
        "values": [
          {
            "label": "Dual 140mm Fan High-Airflow Pad with Blue LED",
            "value": "dual-140"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "PAD-DUAL-140-LED",
        "name": "Dual 140mm Silent Laptop Cooling Pad with LED",
        "price": 899,
        "mrp": 899,
        "stock": 30,
        "inStock": true,
        "options": {
          "fanLayout": "dual-140"
        },
        "specsSnippet": "Dual 140mm Silent Fans · 4 Incline Angles · 2x USB Ports"
      }
    ]
  },
  {
    "id": "itk-sleeve-waterproof-15",
    "code": "ITK-LE-SLEEVE-15",
    "name": "Shockproof Water-Resistant Padded Laptop Sleeve Case",
    "categorySlug": "laptop-essentials",
    "categoryName": "Laptop Essentials",
    "brand": "IT Kingdom Essentials",
    "rating": 4.8,
    "reviewCount": 75,
    "basePrice": 599,
    "baseMrp": 599,
    "image": "https://images.unsplash.com/photo-1525971977907-20d22da82d6f?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "laptop",
    "inStock": true,
    "totalStock": 40,
    "warranty": "1 Year Warranty",
    "description": "3-layer protective sleeve featuring a water-repellent polyester outer shell, high-density shock-absorbing foam middle layer, and ultra-soft fleece interior lining.",
    "specs": [
      "Outer Layer: Water-Repellent 600D Splash-Proof Polyester",
      "Protection: 360° Shock-Absorbing Edge Padding & Corner Guards",
      "Extra Storage: Front zippered pocket for charger, mouse, and flash drives",
      "Zipper: Heavy-duty dual metal zippers with scratch-guard seam"
    ],
    "compatibilityNotes": [
      "Select 14.0-inch for 13.3\" to 14.0\" ultrabooks (MacBook Air/Pro 13/14, ThinkPad T14).",
      "Select 15.6-inch for standard 15.6\" office and student laptops."
    ],
    "optionGroups": [
      {
        "id": "size",
        "name": "Laptop Screen Size",
        "values": [
          {
            "label": "14.0-Inch Ultrabook Sleeve (Up to 14\")",
            "value": "14-inch"
          },
          {
            "label": "15.6-Inch Standard Laptop Sleeve (Up to 15.6\")",
            "value": "15-inch"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "SLV-14-CHARCOAL",
        "name": "Waterproof Padded Laptop Sleeve Case 14.0-Inch (Charcoal)",
        "price": 599,
        "mrp": 599,
        "stock": 22,
        "inStock": true,
        "options": {
          "size": "14-inch"
        },
        "specsSnippet": "14\" Fit · Water-Repellent · Soft Fleece Lining · Front Pocket"
      },
      {
        "sku": "SLV-15-CHARCOAL",
        "name": "Waterproof Padded Laptop Sleeve Case 15.6-Inch (Charcoal)",
        "price": 649,
        "mrp": 649,
        "stock": 18,
        "inStock": true,
        "options": {
          "size": "15-inch"
        },
        "specsSnippet": "15.6\" Fit · 360° Corner Protection · Heavy-Duty Zippers"
      }
    ]
  },
  {
    "id": "itk-mousepad-extended-xl",
    "code": "ITK-LE-PAD-XL",
    "name": "Speed Edition Anti-Fray Stitched Extended XL Desk Mouse Pad",
    "categorySlug": "laptop-essentials",
    "categoryName": "Laptop Essentials",
    "brand": "IT Kingdom Essentials",
    "rating": 4.8,
    "reviewCount": 114,
    "basePrice": 449,
    "baseMrp": 449,
    "image": "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "keyboard",
    "inStock": true,
    "totalStock": 55,
    "warranty": "6 Months Replacement Warranty",
    "description": "Generous 800 x 300 mm desk mat accommodates both keyboard and mouse. Micro-textured speed weave cloth surface ensures pixel-precise mouse tracking with non-slip natural rubber base.",
    "specs": [
      "Dimensions: 800mm x 300mm x 3mm (Extended Full Desk Coverage)",
      "Surface: Ultra-Smooth Micro-Textured Spill-Resistant Speed Fabric",
      "Base: Non-Slip Natural Textured Rubber Grip",
      "Edges: 360° Precision Anti-Fray Stitching eliminates peeling"
    ],
    "compatibilityNotes": [
      "Accommodates full-size mechanical keyboard and mouse with ample tracking space.",
      "Waterproof coating allows liquid spills to bead up and wipe away with ease."
    ],
    "optionGroups": [
      {
        "id": "theme",
        "name": "Design Style",
        "values": [
          {
            "label": "Stealth Minimalist Black with Grey Stitched Edges",
            "value": "stealth-black"
          },
          {
            "label": "Topographic Contour Cyber Pattern",
            "value": "topo-contour"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "MPAD-XL-STEALTH",
        "name": "Extended XL Desk Mouse Pad 800x300mm (Stealth Black)",
        "price": 449,
        "mrp": 449,
        "stock": 30,
        "inStock": true,
        "options": {
          "theme": "stealth-black"
        },
        "specsSnippet": "800x300x3mm · Anti-Fray Stitching · Spill-Resistant · Stealth Black"
      },
      {
        "sku": "MPAD-XL-TOPO",
        "name": "Extended XL Desk Mouse Pad 800x300mm (Topographic Edition)",
        "price": 499,
        "mrp": 499,
        "stock": 25,
        "inStock": true,
        "options": {
          "theme": "topo-contour"
        },
        "specsSnippet": "800x300x3mm · Topo Graphic Art · Pixel-Precise Tracking"
      }
    ]
  },
  {
    "id": "itk-acc-clean-kit",
    "code": "ITK-ACC-CLEAN",
    "name": "Professional Screen Cleaning Spray & Microfiber Kit (250ml)",
    "categorySlug": "laptop-essentials",
    "categoryName": "Laptop Essentials",
    "brand": "IT Kingdom Care",
    "rating": 4.8,
    "reviewCount": 120,
    "basePrice": 249,
    "baseMrp": 249,
    "image": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "tools",
    "inStock": true,
    "totalStock": 60,
    "warranty": "Product Quality Assurance",
    "description": "Alcohol-free, ammonia-free non-drip screen cleaner solution safe for anti-glare laptop screens, MacBook Retina displays, smartphones, and keyboards.",
    "specs": [
      "Formula: Anti-static, alcohol-free, non-streaking gentle spray",
      "Volume: 250ml spray bottle with precision mist nozzle",
      "Cloth: 2x Extra-large 20x20cm ultra-soft washable microfiber cloths",
      "Brush: Anti-static keyboard crumb & dust cleaning brush included"
    ],
    "compatibilityNotes": [
      "100% safe for all laptop screens, TV monitors, tablets, and coated optics."
    ],
    "optionGroups": [
      {
        "id": "packSize",
        "name": "Kit Package",
        "values": [
          {
            "label": "Complete 3-in-1 Care Kit (250ml Spray + 2x Cloths + Brush)",
            "value": "kit"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "CLN-KIT-250ML",
        "name": "Screen Cleaning 250ml Spray + Microfiber Cloths Kit",
        "price": 249,
        "mrp": 249,
        "stock": 60,
        "inStock": true,
        "options": {
          "packSize": "kit"
        },
        "specsSnippet": "250ml Mist Spray · Anti-Static · 2x Microfiber Cloths"
      }
    ]
  },
  {
    "id": "itk-hub-typec-multiport",
    "code": "ITK-HUB-7IN1",
    "name": "Aluminum Multiport USB-C Hub & Docking Station",
    "categorySlug": "usb-connectivity",
    "categoryName": "USB & Connectivity",
    "brand": "UGREEN OEM",
    "rating": 4.8,
    "reviewCount": 78,
    "basePrice": 2199,
    "baseMrp": 2199,
    "image": "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "cable",
    "inStock": true,
    "totalStock": 30,
    "warranty": "1 Year Brand Replacement Warranty",
    "description": "Space-grey anodized aluminum multiport hub with 4K HDMI, 100W USB-C Power Delivery pass-through, SD/TF card reader, and 3x SuperSpeed USB 3.0 ports.",
    "specs": [
      "Video Output: 4K @ 30Hz HDMI Port (Supports Extended & Mirror Displays)",
      "Power Delivery: 100W USB-C PD 3.0 Pass-Through Fast Charging",
      "Data Ports: 3x SuperSpeed USB 3.0 Type-A Ports (Up to 5 Gbps)",
      "Card Slots: SD & MicroSD (TF) Simultaneous Read/Write",
      "Enclosure: Space-Grey Anodized Aluminum with thermal dissipating body"
    ],
    "compatibilityNotes": [
      "Fully compatible with MacBook Pro/Air, Dell XPS, HP Spectre, Lenovo ThinkPad, ASUS ZenBook.",
      "Requires host USB-C port supporting DisplayPort Alternate Mode for HDMI output."
    ],
    "optionGroups": [
      {
        "id": "portCount",
        "name": "Hub Model",
        "values": [
          {
            "label": "7-in-1 Aluminium Multiport Dock (4K HDMI + 100W PD)",
            "value": "7in1"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "HUB-7IN1-SPACEGREY",
        "name": "7-in-1 USB-C Hub (4K HDMI + 100W PD + SD/TF)",
        "price": 2199,
        "mrp": 2199,
        "stock": 30,
        "inStock": true,
        "options": {
          "portCount": "7in1"
        },
        "specsSnippet": "7-in-1 · 4K HDMI · 100W PD · 3x USB 3.0 · SD/TF Slots"
      }
    ],
    "featured": true
  },
  {
    "id": "itk-usb-kingston-datatraveler",
    "code": "ITK-USB-KING-KYS",
    "name": "Kingston DataTraveler Kyson High-Speed USB 3.2 Gen 1 Metal Drive",
    "categorySlug": "usb-connectivity",
    "categoryName": "USB & Connectivity",
    "brand": "Kingston",
    "rating": 4.8,
    "reviewCount": 98,
    "basePrice": 529,
    "baseMrp": 529,
    "image": "https://images.unsplash.com/photo-1782483645462-ded924f6dcd1?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "hard_drive",
    "inStock": true,
    "totalStock": 45,
    "warranty": "5 Years Kingston Warranty with Free Tech Support",
    "description": "Capless, all-metal casing with functional loop for attaching to keyrings. Blazing read speeds up to 200MB/s make file transfers fast and convenient.",
    "specs": [
      "Read Speeds: Up to 200 MB/s Read",
      "Interface: USB 3.2 Gen 1 (USB 3.0 / 2.0 Backward Compatible)",
      "Body: Capless Brushed Metal Casing with Integrated Keyring Loop",
      "Dimensions: 39mm x 12.6mm x 4.9mm (Ultra Compact)"
    ],
    "compatibilityNotes": [
      "Works with Windows 11/10/8, macOS, Linux, ChromeOS.",
      "Formatted to FAT32/exFAT for cross-platform compatibility."
    ],
    "optionGroups": [
      {
        "id": "capacity",
        "name": "Storage Capacity",
        "values": [
          {
            "label": "64GB High-Speed (200MB/s)",
            "value": "64gb"
          },
          {
            "label": "128GB High-Speed (200MB/s)",
            "value": "128gb"
          },
          {
            "label": "256GB High-Speed (200MB/s)",
            "value": "256gb"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "KING-KYS-64GB",
        "name": "Kingston DataTraveler Kyson 64GB USB 3.2 Metal Drive",
        "price": 529,
        "mrp": 529,
        "stock": 20,
        "inStock": true,
        "options": {
          "capacity": "64gb"
        },
        "specsSnippet": "64GB · Up to 200MB/s · Capless Metal Body"
      },
      {
        "sku": "KING-KYS-128GB",
        "name": "Kingston DataTraveler Kyson 128GB USB 3.2 Metal Drive",
        "price": 949,
        "mrp": 949,
        "stock": 15,
        "inStock": true,
        "options": {
          "capacity": "128gb"
        },
        "specsSnippet": "128GB · Up to 200MB/s · Keyring Loop"
      },
      {
        "sku": "KING-KYS-256GB",
        "name": "Kingston DataTraveler Kyson 256GB USB 3.2 Metal Drive",
        "price": 1849,
        "mrp": 1849,
        "stock": 10,
        "inStock": true,
        "options": {
          "capacity": "256gb"
        },
        "specsSnippet": "256GB · 200MB/s · Massive Storage Flash Drive"
      }
    ]
  },
  {
    "id": "itk-bt-tp-link-ub500",
    "code": "ITK-USB-BT-UB500",
    "name": "TP-Link UB500 Bluetooth 5.3 Nano USB Adapter for PC & Laptop",
    "categorySlug": "usb-connectivity",
    "categoryName": "USB & Connectivity",
    "brand": "TP-Link",
    "rating": 4.8,
    "reviewCount": 120,
    "basePrice": 599,
    "baseMrp": 599,
    "image": "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "router",
    "inStock": true,
    "totalStock": 35,
    "warranty": "3 Years Manufacturer Warranty",
    "description": "Equipped with the latest Bluetooth 5.3 technology, providing faster speeds and broader coverage. Connects up to 7 Bluetooth devices simultaneously (headphones, controllers, mice, keyboards).",
    "specs": [
      "Standard: Bluetooth 5.3 + EDR (Enhanced Data Rate)",
      "Form Factor: Nano Sleek Design (Leaves adjacent USB ports free)",
      "Multi-Device: Supports simultaneous pairing of up to 7 devices",
      "Range: Up to 20 metres line-of-sight signal transmission"
    ],
    "compatibilityNotes": [
      "Plug-and-play for Windows 11/10/8.1.",
      "Supports Xbox One/Series controllers, Bluetooth headphones, speakers, printers, and phones."
    ],
    "optionGroups": [
      {
        "id": "model",
        "name": "Dongle Model",
        "values": [
          {
            "label": "Bluetooth 5.3 Nano USB Adapter",
            "value": "ub500"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "TPL-UB500-BT53",
        "name": "TP-Link UB500 Bluetooth 5.3 Nano USB Dongle",
        "price": 599,
        "mrp": 599,
        "stock": 35,
        "inStock": true,
        "options": {
          "model": "ub500"
        },
        "specsSnippet": "Bluetooth 5.3 · Connect 7 Devices · Nano Design · Plug & Play"
      }
    ]
  },
  {
    "id": "itk-hub-orico-4port",
    "code": "ITK-USB-ORICO-4P",
    "name": "ORICO 4-Port SuperSpeed USB 3.0 Desktop Hub with 1m Cable",
    "categorySlug": "usb-connectivity",
    "categoryName": "USB & Connectivity",
    "brand": "ORICO",
    "rating": 4.7,
    "reviewCount": 52,
    "basePrice": 649,
    "baseMrp": 649,
    "image": "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "cable",
    "inStock": true,
    "totalStock": 25,
    "warranty": "1 Year Brand Warranty",
    "description": "Expands a single USB port into 4 SuperSpeed USB 3.0 ports with up to 5Gbps transfer speed. 1-metre long cable allows placement right on your desktop from a tower PC underneath.",
    "specs": [
      "Ports: 4x SuperSpeed USB 3.0 Type-A Ports",
      "Speed: 5 Gbps Data Transfer Rate (10x faster than USB 2.0)",
      "Cable Length: 100cm (1 Metre) Heavy Shielded Cable",
      "Controller: Realtek RTL5411 Intelligent High-Speed Chip"
    ],
    "compatibilityNotes": [
      "Plug and play on Windows, Mac, Linux. No driver install needed.",
      "Supports external hard drives, keyboards, flash drives, and mouse receivers."
    ],
    "optionGroups": [
      {
        "id": "cableLength",
        "name": "Cable Length",
        "values": [
          {
            "label": "1 Metre Desktop Extension Cable",
            "value": "1m"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "ORICO-HUB-4P-1M",
        "name": "ORICO 4-Port USB 3.0 Desktop Hub with 1m Cable",
        "price": 649,
        "mrp": 649,
        "stock": 25,
        "inStock": true,
        "options": {
          "cableLength": "1m"
        },
        "specsSnippet": "4x USB 3.0 · 5 Gbps · 1 Metre Long Cable for Desktop PC"
      }
    ]
  },
  {
    "id": "itk-net-tp-link-archer-c6",
    "code": "ITK-NET-TPL-C6",
    "name": "TP-Link Archer C6 AC1200 Gigabit MU-MIMO Dual-Band Wi-Fi Router",
    "categorySlug": "networking",
    "categoryName": "Networking",
    "brand": "TP-Link",
    "rating": 4.8,
    "reviewCount": 160,
    "basePrice": 2299,
    "baseMrp": 2299,
    "image": "https://images.unsplash.com/photo-1750712263185-edde9f359e33?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "router",
    "inStock": true,
    "totalStock": 20,
    "warranty": "3 Years Manufacturer Warranty",
    "description": "Creates a reliable and blazing-fast network powered by 802.11ac Wi-Fi. Simultaneous 2.4GHz 300 Mbps and 5GHz 867 Mbps dual band connections with 4 external antennas and 1 gigabit WAN + 4 gigabit LAN ports.",
    "specs": [
      "Speed: 867 Mbps on 5GHz + 300 Mbps on 2.4GHz (1200 Mbps Total)",
      "Antennas: 4 External High-Gain Antennas with Beamforming Technology",
      "Ports: 1x Gigabit WAN + 4x Gigabit LAN Ports (10/100/1000 Mbps)",
      "Features: MU-MIMO 2x2, Access Point Mode, OneMesh Supported"
    ],
    "compatibilityNotes": [
      "Compatible with all Indian fiber and broadband providers (Airtel, Jio, ACT, Hathway, BSNL).",
      "Configurable via TP-Link Tether Mobile App or Web Browser."
    ],
    "optionGroups": [
      {
        "id": "mode",
        "name": "Hardware Version",
        "values": [
          {
            "label": "Archer C6 Gigabit Dual-Band AC1200",
            "value": "ac1200"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "TPL-ARCHER-C6-V3",
        "name": "TP-Link Archer C6 AC1200 Gigabit Dual Band Wi-Fi Router",
        "price": 2299,
        "mrp": 2299,
        "stock": 20,
        "inStock": true,
        "options": {
          "mode": "ac1200"
        },
        "specsSnippet": "AC1200 Dual-Band · 4 Gigabit LAN · 4 High-Gain Antennas · MU-MIMO"
      }
    ],
    "featured": true
  },
  {
    "id": "itk-net-d-link-switch-8",
    "code": "ITK-NET-DL-1008",
    "name": "D-Link DGS-1008A 8-Port Gigabit Unmanaged Desktop Network Switch",
    "categorySlug": "networking",
    "categoryName": "Networking",
    "brand": "D-Link",
    "rating": 4.8,
    "reviewCount": 44,
    "basePrice": 1699,
    "baseMrp": 1699,
    "image": "https://images.unsplash.com/photo-1750711731797-25c3f2551ff8?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "router",
    "inStock": true,
    "totalStock": 18,
    "warranty": "3 Years D-Link Limited Warranty",
    "description": "Eco-friendly 8-port gigabit switch providing fast connectivity for your office network. Plug and play auto MDI/MDIX eliminates the need for crossover cables.",
    "specs": [
      "Ports: 8x 10/100/1000 Mbps Gigabit Ethernet Ports",
      "Switching Capacity: 16 Gbps Non-Blocking Wire-Speed Fabric",
      "Features: D-Link Green Technology, 802.3x Flow Control, Auto-Negotiation",
      "Housing: Compact fanless silent desktop chassis"
    ],
    "compatibilityNotes": [
      "Zero configuration. Plug router into any port and connect up to 7 computers/printers.",
      "Auto-detects Cat5e, Cat6, and Cat6a cables."
    ],
    "optionGroups": [
      {
        "id": "ports",
        "name": "Port Count",
        "values": [
          {
            "label": "8 Gigabit Ports (10/100/1000)",
            "value": "8-port"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "DL-DGS-1008A-8P",
        "name": "D-Link 8-Port Gigabit Desktop Ethernet Switch",
        "price": 1699,
        "mrp": 1699,
        "stock": 18,
        "inStock": true,
        "options": {
          "ports": "8-port"
        },
        "specsSnippet": "8x Gigabit RJ45 · 16 Gbps Fabric · Fanless Silent · Plug & Play"
      }
    ]
  },
  {
    "id": "itk-net-tp-link-re305",
    "code": "ITK-NET-TPL-RE305",
    "name": "TP-Link AC1200 Dual-Band Wi-Fi Range Extender with External Antennas",
    "categorySlug": "networking",
    "categoryName": "Networking",
    "brand": "TP-Link",
    "rating": 4.7,
    "reviewCount": 68,
    "basePrice": 1899,
    "baseMrp": 1899,
    "image": "https://images.unsplash.com/photo-1750712263185-edde9f359e33?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "router",
    "inStock": true,
    "totalStock": 15,
    "warranty": "3 Years Brand Warranty",
    "description": "Eliminates Wi-Fi dead zones by expanding router signals at dual-band speeds up to 1.2 Gbps. Intelligent signal light helps find the optimal location for maximum Wi-Fi coverage.",
    "specs": [
      "Speed: 867 Mbps on 5GHz + 300 Mbps on 2.4GHz",
      "Antennas: 2 Adjustable External Antennas",
      "Ports: 1x Fast Ethernet Port for connecting wired TVs or consoles",
      "Modes: Range Extender Mode & Access Point Mode"
    ],
    "compatibilityNotes": [
      "Works with any standard Wi-Fi router or access point.",
      "One-touch setup via WPS button."
    ],
    "optionGroups": [
      {
        "id": "model",
        "name": "Model Configuration",
        "values": [
          {
            "label": "AC1200 Dual Band Wall-Plug Extender",
            "value": "re305"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "TPL-RE305-EXT",
        "name": "TP-Link RE305 AC1200 Dual Band Wi-Fi Range Extender",
        "price": 1899,
        "mrp": 1899,
        "stock": 15,
        "inStock": true,
        "options": {
          "model": "re305"
        },
        "specsSnippet": "AC1200 · 2 External Antennas · Smart Signal LED · Ethernet Port"
      }
    ]
  },
  {
    "id": "itk-wifi-tp-link-ac1300",
    "code": "ITK-WIFI-AC1300",
    "name": "TP-Link High-Gain Dual Band Wi-Fi USB Adapter",
    "categorySlug": "networking",
    "categoryName": "Networking",
    "brand": "TP-Link",
    "rating": 4.8,
    "reviewCount": 135,
    "basePrice": 1299,
    "baseMrp": 1299,
    "image": "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "router",
    "inStock": true,
    "totalStock": 35,
    "warranty": "3 Years Brand Warranty",
    "description": "High-gain 5dBi external omnidirectional antenna significantly boosts reception strength. Delivers up to 867 Mbps on 5GHz and 400 Mbps on 2.4GHz.",
    "specs": [
      "Speed: 867 Mbps on 5GHz + 400 Mbps on 2.4GHz (AC1300)",
      "Antenna: 5dBi High-Gain External Adjustable Antenna",
      "Interface: SuperSpeed USB 3.0 (Up to 10x faster than USB 2.0)",
      "Security: WPA/WPA2/WPA3 advanced wireless encryption"
    ],
    "compatibilityNotes": [
      "Works with Windows 11/10/8.1/8/7 and macOS 10.15+.",
      "Supports desktop PCs with poor internal Wi-Fi reception."
    ],
    "optionGroups": [
      {
        "id": "model",
        "name": "Antenna Version",
        "values": [
          {
            "label": "Archer T3U Plus (High-Gain 5dBi Antenna)",
            "value": "t3u-plus"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "TPL-T3U-PLUS",
        "name": "TP-Link Archer T3U Plus AC1300 High-Gain USB Wi-Fi",
        "price": 1299,
        "mrp": 1299,
        "stock": 35,
        "inStock": true,
        "options": {
          "model": "t3u-plus"
        },
        "specsSnippet": "AC1300 Dual-Band · 5dBi High-Gain Antenna · USB 3.0"
      }
    ]
  },
  {
    "id": "itk-prn-hp-cable-usb",
    "code": "ITK-PRN-CBL-USB",
    "name": "Gold-Plated USB 2.0 Type-A to Type-B Shielded High-Speed Printer Cable",
    "categorySlug": "printers-supplies",
    "categoryName": "Printers & Printing Supplies",
    "brand": "Prolink",
    "rating": 4.8,
    "reviewCount": 56,
    "basePrice": 249,
    "baseMrp": 249,
    "image": "https://plus.unsplash.com/premium_photo-1759820276583-444c3e501179?fm=jpg&q=80&w=600&auto=format&fit=crop",
    "fallbackIcon": "cable",
    "inStock": true,
    "totalStock": 50,
    "warranty": "1 Year Replacement Warranty",
    "description": "Corrosion-resistant gold-plated connectors and foil/braid shielding deliver maximum conductivity and clean printing data without packet loss.",
    "specs": [
      "Connector Type: USB 2.0 Type-A Male to Type-B Male",
      "Speed: High-Speed 480 Mbps data transmission",
      "Shielding: Multi-layer Aluminum Mylar Foil + Braided Ground Wire",
      "Jacket: Flexible PVC strain-relief jacket"
    ],
    "compatibilityNotes": [
      "Standard printer cable for HP, Canon, Epson, Brother, and Samsung laser and inkjet printers.",
      "Also compatible with digital pianos, DACs, and USB audio interfaces."
    ],
    "optionGroups": [
      {
        "id": "length",
        "name": "Cable Length",
        "values": [
          {
            "label": "1.8 Metre (6 Feet) Standard Length",
            "value": "1.8m"
          },
          {
            "label": "3.0 Metre (10 Feet) Extended Length",
            "value": "3m"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "PRN-CBL-18M",
        "name": "USB 2.0 Type-A to B Printer Cable (1.8 Metre)",
        "price": 249,
        "mrp": 249,
        "stock": 30,
        "inStock": true,
        "options": {
          "length": "1.8m"
        },
        "specsSnippet": "1.8m · Gold-Plated USB A-to-B · Multi-Shielded"
      },
      {
        "sku": "PRN-CBL-30M",
        "name": "USB 2.0 Type-A to B Printer Cable (3.0 Metre)",
        "price": 349,
        "mrp": 349,
        "stock": 20,
        "inStock": true,
        "options": {
          "length": "3m"
        },
        "specsSnippet": "3m Extended · Heavy Gauge Pure Copper · Zero Data Loss"
      }
    ]
  },
  {
    "id": "itk-prn-canon-ink-gi790",
    "code": "ITK-PRN-CAN-790",
    "name": "Genuine Canon GI-790 High-Yield Refill Ink Bottles",
    "categorySlug": "printers-supplies",
    "categoryName": "Printers & Printing Supplies",
    "brand": "Canon",
    "rating": 4.9,
    "reviewCount": 130,
    "basePrice": 520,
    "baseMrp": 520,
    "image": "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "tools",
    "inStock": true,
    "totalStock": 40,
    "warranty": "Genuine Brand Sealed Assurance",
    "description": "Original Canon pigment and dye inks formulated for deep black text and vibrant, long-lasting photos without clogging print heads.",
    "specs": [
      "Black Yield: Up to 6,000 pages (135ml pigment black)",
      "Color Yield: Up to 7,000 pages per color (70ml Cyan, Magenta, Yellow)",
      "Formulation: Anti-smudge, fast-drying archival ink",
      "Nozzle: Spill-free auto-stop bottle design"
    ],
    "compatibilityNotes": [
      "Specifically formulated for Canon Pixma G1000, G1010, G2000, G2010, G3000, G3010, G4010 MegaTank printers."
    ],
    "optionGroups": [
      {
        "id": "color",
        "name": "Ink Color",
        "values": [
          {
            "label": "GI-790 Black (135ml Large Pigment)",
            "value": "black"
          },
          {
            "label": "GI-790 Cyan (70ml Dye)",
            "value": "cyan"
          },
          {
            "label": "GI-790 Magenta (70ml Dye)",
            "value": "magenta"
          },
          {
            "label": "GI-790 Yellow (70ml Dye)",
            "value": "yellow"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "CAN-GI790-BK",
        "name": "Canon GI-790 Genuine Black Ink Bottle (135ml)",
        "price": 520,
        "mrp": 520,
        "stock": 15,
        "inStock": true,
        "options": {
          "color": "black"
        },
        "specsSnippet": "135ml Pigment Black · 6,000 Page Yield · Canon Original"
      },
      {
        "sku": "CAN-GI790-C",
        "name": "Canon GI-790 Genuine Cyan Ink Bottle (70ml)",
        "price": 480,
        "mrp": 480,
        "stock": 9,
        "inStock": true,
        "options": {
          "color": "cyan"
        },
        "specsSnippet": "70ml Cyan · 7,000 Page Yield · Vibrant Photos"
      },
      {
        "sku": "CAN-GI790-M",
        "name": "Canon GI-790 Genuine Magenta Ink Bottle (70ml)",
        "price": 480,
        "mrp": 480,
        "stock": 8,
        "inStock": true,
        "options": {
          "color": "magenta"
        },
        "specsSnippet": "70ml Magenta · Deep Rich Color Saturation"
      },
      {
        "sku": "CAN-GI790-Y",
        "name": "Canon GI-790 Genuine Yellow Ink Bottle (70ml)",
        "price": 480,
        "mrp": 480,
        "stock": 8,
        "inStock": true,
        "options": {
          "color": "yellow"
        },
        "specsSnippet": "70ml Yellow · Smudge-Free Dye Formula"
      }
    ]
  },
  {
    "id": "itk-prn-hp-toner-88a",
    "code": "ITK-PRN-TNR-88A",
    "name": "ProDot Compatible 88A (CC388A) High-Yield Black LaserJet Toner Cartridge",
    "categorySlug": "printers-supplies",
    "categoryName": "Printers & Printing Supplies",
    "brand": "ProDot",
    "rating": 4.8,
    "reviewCount": 95,
    "basePrice": 749,
    "baseMrp": 749,
    "image": "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "tools",
    "inStock": true,
    "totalStock": 30,
    "warranty": "1 Year Warranty against Manufacturing Defects",
    "description": "High-density microfine toner powder and precision OPC drum yield crisp text and sharp monochrome graphics without background graying or drum streaks.",
    "specs": [
      "Page Yield: Up to 1,500 Pages at 5% standard coverage",
      "Toner Formulation: Chemical Microfine Magnetic Polymer Powder",
      "Drum: Grade-A Long-Life Optical Photoconductor (OPC)",
      "Chip: Built-in recognition chip for trouble-free printer communication"
    ],
    "compatibilityNotes": [
      "Compatible with HP LaserJet P1007, P1008, P1106, P1108, M1136 MFP, M1213nf, M1216nfh, M1218nfs.",
      "Also compatible with Canon LBP 3018, 3050, 3108, 3150 and Canon MF3010."
    ],
    "optionGroups": [
      {
        "id": "pack",
        "name": "Cartridge Pack",
        "values": [
          {
            "label": "Single 88A Cartridge (1,500 Pages)",
            "value": "single"
          },
          {
            "label": "Twin Pack 2x 88A Cartridges (3,000 Pages)",
            "value": "twin-pack"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "PRODOT-88A-SINGLE",
        "name": "ProDot 88A (CC388A) LaserJet Toner Cartridge",
        "price": 749,
        "mrp": 749,
        "stock": 20,
        "inStock": true,
        "options": {
          "pack": "single"
        },
        "specsSnippet": "1,500 Pages · Crisp Jet Black · 100% Tested Drum"
      },
      {
        "sku": "PRODOT-88A-TWIN",
        "name": "ProDot 88A (CC388A) LaserJet Toner Cartridge Twin Pack",
        "price": 1399,
        "mrp": 1399,
        "stock": 10,
        "inStock": true,
        "options": {
          "pack": "twin-pack"
        },
        "specsSnippet": "Twin Pack (2x Cartridges) · 3,000 Pages Total · High Economy"
      }
    ]
  },
  {
    "id": "itk-prn-epson-ink-003",
    "code": "ITK-PRN-EPS-003",
    "name": "Genuine Epson 003 EcoTank 65ml Refill Ink Set",
    "categorySlug": "printers-supplies",
    "categoryName": "Printers & Printing Supplies",
    "brand": "Epson",
    "rating": 4.9,
    "reviewCount": 110,
    "basePrice": 420,
    "baseMrp": 420,
    "image": "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "tools",
    "inStock": true,
    "totalStock": 35,
    "warranty": "Genuine Epson Hologram Assurance",
    "description": "Specially formulated dye ink for Epson EcoTank printers. Provides smudge-resistant, razor-sharp documents and vibrant family photo prints.",
    "specs": [
      "Capacity: 65ml per bottle",
      "Yield: Up to 4,500 black pages or 7,500 color pages",
      "Spill-Free: Keyed bottle mouth matches exact tank color to prevent wrong refills",
      "Formulation: Ultra-pure filtered dye ink protecting Micro Piezo print heads"
    ],
    "compatibilityNotes": [
      "Compatible with Epson EcoTank L1110, L3110, L3115, L3116, L3150, L3151, L3152, L3156, L3210, L3250, L5190."
    ],
    "optionGroups": [
      {
        "id": "color",
        "name": "Ink Bottle Color",
        "values": [
          {
            "label": "Epson 003 Black (65ml)",
            "value": "black"
          },
          {
            "label": "Epson 003 Cyan (65ml)",
            "value": "cyan"
          },
          {
            "label": "Epson 003 Magenta (65ml)",
            "value": "magenta"
          },
          {
            "label": "Epson 003 Yellow (65ml)",
            "value": "yellow"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "EPS-003-BK",
        "name": "Epson 003 Genuine EcoTank Black Ink Bottle (65ml)",
        "price": 420,
        "mrp": 420,
        "stock": 12,
        "inStock": true,
        "options": {
          "color": "black"
        },
        "specsSnippet": "65ml Black · 4,500 Pages · Keyed Nozzle"
      },
      {
        "sku": "EPS-003-C",
        "name": "Epson 003 Genuine EcoTank Cyan Ink Bottle (65ml)",
        "price": 420,
        "mrp": 420,
        "stock": 8,
        "inStock": true,
        "options": {
          "color": "cyan"
        },
        "specsSnippet": "65ml Cyan · 7,500 Page Combined Color Yield"
      },
      {
        "sku": "EPS-003-M",
        "name": "Epson 003 Genuine EcoTank Magenta Ink Bottle (65ml)",
        "price": 420,
        "mrp": 420,
        "stock": 8,
        "inStock": true,
        "options": {
          "color": "magenta"
        },
        "specsSnippet": "65ml Magenta · Micro Piezo Safe Formulation"
      },
      {
        "sku": "EPS-003-Y",
        "name": "Epson 003 Genuine EcoTank Yellow Ink Bottle (65ml)",
        "price": 420,
        "mrp": 420,
        "stock": 7,
        "inStock": true,
        "options": {
          "color": "yellow"
        },
        "specsSnippet": "65ml Yellow · Vivid Color Accuracy"
      }
    ]
  },
  {
    "id": "itk-cool-thermal-paste",
    "code": "ITK-COL-PASTE-TG",
    "name": "High-Performance CPU / GPU Thermal Compound Paste",
    "categorySlug": "computer-components",
    "categoryName": "Computer Components",
    "brand": "Thermal Grizzly",
    "rating": 4.9,
    "reviewCount": 154,
    "basePrice": 599,
    "baseMrp": 599,
    "image": "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "fan",
    "inStock": true,
    "totalStock": 50,
    "warranty": "Genuine Product Assurance",
    "description": "Ultra-high 12.5 W/mK thermal conductivity paste. Specially engineered for critical desktop PC, laptop, and gaming console processor heat transfer without electrical conductivity.",
    "specs": [
      "Thermal Conductivity: 12.5 W/mK (Extreme Overclocking Grade)",
      "Viscosity: 130-170 Pas (Smooth application with spreading applicator)",
      "Electrical Conductivity: 0 pS/m (100% Non-Conductive, Zero Short-Circuit Risk)",
      "Operating Temperature: -250°C to +350°C"
    ],
    "compatibilityNotes": [
      "Universal compatibility across Intel/AMD desktop CPUs, laptop processors, and GPU heatsinks."
    ],
    "optionGroups": [
      {
        "id": "pasteGrade",
        "name": "Thermal Paste Edition",
        "values": [
          {
            "label": "Thermal Grizzly Kryonaut 1g (Extreme 12.5 W/mK)",
            "value": "kryonaut-1g"
          },
          {
            "label": "Arctic MX-4 4g High-Value Performance Paste",
            "value": "arctic-mx4"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "TG-KRYO-1G",
        "name": "Thermal Grizzly Kryonaut 1g Performance Paste",
        "price": 599,
        "mrp": 599,
        "stock": 30,
        "inStock": true,
        "options": {
          "pasteGrade": "kryonaut-1g"
        },
        "specsSnippet": "1g Syringe · 12.5 W/mK · Non-Conductive · Spatula Included"
      },
      {
        "sku": "ARCTIC-MX4-4G",
        "name": "Arctic MX-4 4g High-Durability Thermal Compound",
        "price": 699,
        "mrp": 699,
        "stock": 20,
        "inStock": true,
        "options": {
          "pasteGrade": "arctic-mx4"
        },
        "specsSnippet": "4g Syringe · 8.5 W/mK · 8-Year Durability · Carbon Micro-Particles"
      }
    ]
  },
  {
    "id": "itk-cmp-cooler-deepcool-ag400",
    "code": "ITK-CMP-DC-AG400",
    "name": "DeepCool AG400 120mm Single Tower 4-Heatpipe Desktop CPU Air Cooler",
    "categorySlug": "computer-components",
    "categoryName": "Computer Components",
    "brand": "DeepCool",
    "rating": 4.9,
    "reviewCount": 62,
    "basePrice": 1699,
    "baseMrp": 1699,
    "image": "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "fan",
    "inStock": true,
    "totalStock": 18,
    "warranty": "3 Years Manufacturer Warranty",
    "description": "High-efficiency 220W TDP CPU air cooler with four 6mm direct-contact copper heatpipes and dense matrix fin array. 120mm PWM fan ensures whisper-quiet cooling under sustained loads.",
    "specs": [
      "Thermal Capacity: Up to 220 Watts TDP Dissipation",
      "Heatpipes: 4x 6mm Direct-Touch Pure Copper Heatpipes",
      "Fan: 120mm PWM Fluid Dynamic Bearing (500 - 2000 RPM)",
      "Noise Level: ≤31.6 dB(A) at maximum speed"
    ],
    "compatibilityNotes": [
      "Intel Sockets: LGA1700, LGA1200, LGA1151, LGA1150, LGA1155.",
      "AMD Sockets: AM5 and AM4 with solid metal mounting bracket.",
      "100% RAM clearance design does not block memory slots."
    ],
    "optionGroups": [
      {
        "id": "lighting",
        "name": "Edition",
        "values": [
          {
            "label": "AG400 Standard Stealth Black PWM",
            "value": "standard"
          },
          {
            "label": "AG400 ARGB Synchronized Edition",
            "value": "argb"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "DC-AG400-STD",
        "name": "DeepCool AG400 120mm 4-Heatpipe CPU Cooler (Standard)",
        "price": 1699,
        "mrp": 1699,
        "stock": 10,
        "inStock": true,
        "options": {
          "lighting": "standard"
        },
        "specsSnippet": "220W TDP · 4 Copper Heatpipes · 120mm PWM · LGA1700/AM5 Ready"
      },
      {
        "sku": "DC-AG400-ARGB",
        "name": "DeepCool AG400 120mm 4-Heatpipe CPU Cooler (ARGB)",
        "price": 1999,
        "mrp": 1999,
        "stock": 8,
        "inStock": true,
        "options": {
          "lighting": "argb"
        },
        "specsSnippet": "220W TDP · 4 Heatpipes · 3-Pin 5V ARGB Sync · Whisper Quiet"
      }
    ]
  },
  {
    "id": "itk-cmp-corsair-cv550",
    "code": "ITK-CMP-CV550",
    "name": "Corsair CV550 550 Watt 80-Plus Bronze Certified SMPS Desktop Power Supply",
    "categorySlug": "computer-components",
    "categoryName": "Computer Components",
    "brand": "Corsair",
    "rating": 4.8,
    "reviewCount": 74,
    "basePrice": 3899,
    "baseMrp": 3899,
    "image": "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "inventory_2",
    "inStock": true,
    "totalStock": 16,
    "warranty": "3 Years Corsair Brand Warranty",
    "description": "Delivers continuous full rated wattage to modern gaming and office PCs. 80 PLUS Bronze certification guarantees up to 88% thermal efficiency with 120mm thermally controlled low-noise cooling fan.",
    "specs": [
      "Continuous Power: 550 Watts Guaranteed Continuous Output",
      "Certification: 80 PLUS Bronze (Up to 88% Energy Efficiency)",
      "Fan: 120mm Thermally Controlled Silent Sleeve Bearing Fan",
      "Cables: All-Black Sleeved Flexible Flat Cables",
      "Connectors: 1x 24-Pin ATX, 1x EPS 8-Pin (4+4), 2x PCIe 8-Pin (6+2), 7x SATA, 2x Molex"
    ],
    "compatibilityNotes": [
      "Standard ATX power supply fits all standard ATX, Micro-ATX, and Mini-ITX PC cases.",
      "Recommended for mid-range gaming builds up to Intel Core i5 / Ryzen 5 with RTX 3060 / 4060 graphics."
    ],
    "optionGroups": [
      {
        "id": "wattage",
        "name": "Rated Continuous Power",
        "values": [
          {
            "label": "550W 80-Plus Bronze Certified",
            "value": "550w"
          },
          {
            "label": "650W 80-Plus Bronze Certified",
            "value": "650w"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "COR-CV550-BRZ",
        "name": "Corsair CV550 550W 80+ Bronze SMPS Power Supply",
        "price": 3899,
        "mrp": 3899,
        "stock": 10,
        "inStock": true,
        "options": {
          "wattage": "550w"
        },
        "specsSnippet": "550W · 80+ Bronze · 120mm Silent Fan · Sleeved Cables"
      },
      {
        "sku": "COR-CV650-BRZ",
        "name": "Corsair CV650 650W 80+ Bronze SMPS Power Supply",
        "price": 4799,
        "mrp": 4799,
        "stock": 6,
        "inStock": true,
        "options": {
          "wattage": "650w"
        },
        "specsSnippet": "650W · 80+ Bronze · Dual PCIe 8-Pin for High TDP GPUs"
      }
    ],
    "featured": true
  },
  {
    "id": "itk-case-ant-esports",
    "code": "ITK-CAS-ANT-ICE",
    "name": "Ant Esports High-Airflow Mesh Mid-Tower Cabinet",
    "categorySlug": "computer-components",
    "categoryName": "Computer Components",
    "brand": "Ant Esports",
    "rating": 4.8,
    "reviewCount": 56,
    "basePrice": 2899,
    "baseMrp": 2899,
    "image": "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80",
    "fallbackIcon": "inventory_2",
    "inStock": true,
    "totalStock": 15,
    "warranty": "1 Year Warranty",
    "description": "High-airflow mesh front gaming mid-tower chassis with 4mm edge-to-edge tempered glass side panel and pre-installed silent hydraulic bearing 120mm fans.",
    "specs": [
      "Motherboard Support: ATX, Micro-ATX, Mini-ITX",
      "Cooling: Mesh Front with support for up to 6x 120mm fans or 240mm AIO liquid radiator",
      "Drive Bays: 2x 3.5\" HDD bays + 2x 2.5\" SSD bays",
      "I/O Panel: 1x USB 3.0, 2x USB 2.0, HD Audio In/Out Jacks, Power & Reset"
    ],
    "compatibilityNotes": [
      "Supports graphics cards up to 320mm length and CPU air coolers up to 160mm height.",
      "Supports standard ATX power supplies."
    ],
    "optionGroups": [
      {
        "id": "color",
        "name": "Case Color",
        "values": [
          {
            "label": "Matte Stealth Black with Tempered Glass",
            "value": "black"
          }
        ]
      }
    ],
    "variants": [
      {
        "sku": "ANT-ICE-112-BLK",
        "name": "Ant Esports ICE-112 Mid-Tower Cabinet (Black)",
        "price": 2899,
        "mrp": 2899,
        "stock": 15,
        "inStock": true,
        "options": {
          "color": "black"
        },
        "specsSnippet": "Mid-Tower ATX · Mesh Front Airflow · Tempered Glass Panel"
      }
    ]
  }
];

// Helper functions for lookup & inventory query
export function getCategoryBySlug(slug: string): AccessoryCategoryMeta | undefined {
  if (!slug) return undefined;
  const canonical = resolveCategorySlug(slug);
  return ACCESSORY_CATEGORIES.find((c) => c.slug === canonical || c.id === canonical);
}

export function getProductsByCategory(categorySlug: string): AccessoryProduct[] {
  if (!categorySlug || categorySlug === 'all') return ACCESSORY_PRODUCTS;
  const canonical = resolveCategorySlug(categorySlug);
  return ACCESSORY_PRODUCTS.filter((p) => {
    const pCat = resolveCategorySlug(p.categorySlug);
    return pCat === canonical;
  });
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
