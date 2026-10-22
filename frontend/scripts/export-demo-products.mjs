import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');

// 10 Demo products catalogue as specified by user requirements
export const DEMO_PRODUCTS_DATA = [
  {
    active: 'TRUE',
    name: 'Laptop SSD Upgrade (256GB / 512GB NVMe M.2)',
    category: 'Solid-State Drives (SSDs)',
    price: '2499',
    description: 'High-speed NVMe M.2 SSD upgrade with OS cloning, clean mounting, and thermal testing for laptops. [DEMO]',
    image: '',
    code: 'DEMO-SSD-2499',
  },
  {
    active: 'TRUE',
    name: '8GB DDR4 Laptop RAM (3200MHz SODIMM)',
    category: 'RAM (Memory)',
    price: '1499',
    description: 'High-performance 3200MHz DDR4 SODIMM RAM module for responsive multitasking and system speed. [DEMO]',
    image: '',
    code: 'DEMO-RAM-8GB',
  },
  {
    active: 'TRUE',
    name: '16GB DDR4 Laptop RAM (3200MHz SODIMM)',
    category: 'RAM (Memory)',
    price: '2799',
    description: '16GB DDR4 3200MHz high-density laptop RAM upgrade for intensive workloads and development. [DEMO]',
    image: '',
    code: 'DEMO-RAM-16GB',
  },
  {
    active: 'TRUE',
    name: 'Laptop Cooling Pad (Dual Silent Fans & Ergonomic Stand)',
    category: 'Laptop Batteries & Cooling Fans',
    price: '899',
    description: 'USB-powered dual fan cooling pad with multi-angle height adjustment and anti-slip laptop stopper. [DEMO]',
    image: '',
    code: 'DEMO-COOL-PAD',
  },
  {
    active: 'TRUE',
    name: 'Wireless Keyboard and Mouse Combo (2.4GHz USB Nano)',
    category: 'Keyboards & Mice',
    price: '799',
    description: 'Slim ergonomic wireless keyboard and silent optical mouse combo with single 2.4GHz USB receiver. [DEMO]',
    image: '',
    code: 'DEMO-KB-MSE-COMBO',
  },
  {
    active: 'TRUE',
    name: 'Multiport USB-C Hub (4K HDMI, USB 3.0, PD Passthrough)',
    category: 'Cables, Hubs & Converters',
    price: '1299',
    description: 'Aluminum USB Type-C multiport adapter featuring 4K HDMI video output, high-speed USB 3.0, and Power Delivery. [DEMO]',
    image: '',
    code: 'DEMO-USBC-HUB',
  },
  {
    active: 'TRUE',
    name: 'OEM-Grade Laptop Charger (65W Barrel Pin / Type-C)',
    category: 'Laptop Chargers & Power Adapters',
    price: '999',
    description: 'Surge-protected 65W power adapter with heavy-duty AC cord and stable voltage regulation for laptops. [DEMO]',
    image: '',
    code: 'DEMO-CHG-65W',
  },
  {
    active: 'TRUE',
    name: 'Portable External SSD (500GB High-Speed USB 3.2)',
    category: 'Solid-State Drives (SSDs)',
    price: '3499',
    description: 'Shock-resistant portable external SSD with up to 1050MB/s transfer speeds and Type-C connectivity. [DEMO]',
    image: '',
    code: 'DEMO-EXT-SSD-500',
  },
  {
    active: 'TRUE',
    name: 'Laptop Cleaning and Maintenance Kit (Screen Cleaner & Antistatic Brush)',
    category: 'Accessories',
    price: '399',
    description: 'Specialized non-streaking screen cleaner solution, microfibre cloth, and antistatic keyboard detailing brush. [DEMO]',
    image: '',
    code: 'DEMO-CLEAN-KIT',
  },
  {
    active: 'TRUE',
    name: 'Laptop Battery Replacement (OEM Grade Battery & Diagnostics)',
    category: 'Laptop Batteries & Cooling Fans',
    price: 'Enquiry-based',
    description: 'Model-specific OEM grade replacement battery with internal battery health calibration and safe disposal. [DEMO]',
    image: '',
    code: 'DEMO-BAT-REPLACE',
  },
];

function escapeCsvField(val) {
  if (val === undefined || val === null) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

// Google Sheets Products Tab Header
const header = ['Active', 'Name', 'Category', 'Price', 'Description', 'Image URL', 'Enquiry code'];
const rows = [header.join(',')];

for (const p of DEMO_PRODUCTS_DATA) {
  rows.push([
    p.active,
    escapeCsvField(p.name),
    escapeCsvField(p.category),
    escapeCsvField(p.price),
    escapeCsvField(p.description),
    escapeCsvField(p.image),
    escapeCsvField(p.code),
  ].join(','));
}

const csvOutput = rows.join('\n') + '\n';
const outputPath = path.join(projectRoot, 'demo-products.generated.csv');
fs.writeFileSync(outputPath, csvOutput, 'utf8');

console.log(`✅ Exported ${DEMO_PRODUCTS_DATA.length} demo products to: ${outputPath}`);
console.log('📌 Verification Details:');
console.log(' - Schema matches Google Sheets Products tab: [Active, Name, Category, Price, Description, Image URL, Enquiry code]');
console.log(' - Demo identifier: Prefix "DEMO-" in Enquiry code and "[DEMO]" in Description');
console.log(' - Product 10 is enquiry-only (price: "Enquiry-based") and renders "Contact us for a quote"');
console.log(' - Can be imported directly into the Products sheet or seeded via Apps Script seedDemoProducts()');
