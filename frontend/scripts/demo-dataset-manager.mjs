/**
 * IT KINGDOM — Comprehensive Demo Dataset Specification & Manager
 * Exactly 5 clearly labelled demo records for each of the 8 applicable categories:
 * 1. Products (5)
 * 2. Services (5)
 * 3. Blog posts (5)
 * 4. Leads / Enquiries (5)
 * 5. Bookings (5)
 * 6. Repair jobs (5)
 * 7. Assembled desktop quote requests (5)
 * 8. Reviews (5 - non-public test fixtures only)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');

// =========================================================================
// 1. PRODUCTS (5 records)
// Schema: ['Active', 'Name', 'Category', 'Price', 'Description', 'Image URL', 'Enquiry code']
// =========================================================================
export const DEMO_5_PRODUCTS = [
  {
    active: true,
    name: 'Crucial BX500 500GB 2.5" SATA SSD',
    category: 'Solid-State Drives (SSDs)',
    price: '2499',
    description: 'High-speed 2.5-inch SATA III SSD upgrade kit with OS cloning, clean mounting, and thermal health test. [DEMO]',
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=800&q=80',
    code: 'DEMO-PRD-001'
  },
  {
    active: true,
    name: 'Corsair Vengeance 16GB DDR4 3200MHz SODIMM RAM',
    category: 'RAM (Memory)',
    price: '2799',
    description: 'High-density 3200MHz DDR4 SODIMM laptop RAM module for intensive multitasking and smooth system performance. [DEMO]',
    image: 'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=800&q=80',
    code: 'DEMO-PRD-002'
  },
  {
    active: true,
    name: 'DeepCool N80 Dual-Fan Silent Laptop Cooling Pad',
    category: 'Laptop Batteries & Cooling Fans',
    price: '899',
    description: 'USB-powered dual 140mm silent fans with aluminum mesh surface, multi-angle ergonomic tilt, and anti-slip stopper. [DEMO]',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80',
    code: 'DEMO-PRD-003'
  },
  {
    active: true,
    name: 'Logitech MK270 Wireless Keyboard & Mouse Combo',
    category: 'Keyboards & Mice',
    price: '1299',
    description: 'Full-size ergonomic wireless keyboard and compact optical mouse with 2.4GHz USB nano receiver and extended battery life. [DEMO]',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    code: 'DEMO-PRD-004'
  },
  {
    active: true,
    name: 'Dell OEM 65W USB-C Smart Power Adapter',
    category: 'Laptop Chargers & Power Adapters',
    price: '1499',
    description: 'Surge-protected 65W Type-C AC adapter with heavy-duty cord, stable voltage regulation, and universal laptop charging support. [DEMO]',
    image: 'https://images.unsplash.com/photo-1619869687586-a36c64670267?auto=format&fit=crop&w=800&q=80',
    code: 'DEMO-PRD-005'
  }
];

// =========================================================================
// 2. SERVICES (5 records)
// Schema: ['Active', 'Order', 'Name', 'Slug', 'Icon', 'Short description', 'Long description']
// =========================================================================
export const DEMO_5_SERVICES = [
  {
    active: true,
    order: 1,
    name: 'Laptop Motherboard & Chip-Level Repair',
    slug: 'motherboard-chip-level-repair',
    icon: 'memory',
    short: 'Precision chip-level troubleshooting, BGA rework, capacitor/MOSFET replacement, and liquid damage ultrasonic cleaning.',
    long: 'Expert motherboard repair for laptops with power failure, display blackout, charging IC short circuits, and liquid exposure. All repairs conducted on ESD-safe benches using thermal imaging and high-grade microscopes.'
  },
  {
    active: true,
    order: 2,
    name: 'Laptop Display & Screen Replacement',
    slug: 'laptop-screen-replacement',
    icon: 'laptop_chromebook',
    short: 'Cracked screen replacements, FHD/IPS/OLED panel upgrades, hinge torque adjustment, and display cable repair.',
    long: 'Fast, high-precision screen replacement for all major brands including Dell, Lenovo ThinkPad, HP, Asus, and Acer. Verified pixel testing, colour accuracy inspection, and secure bezel realignment.'
  },
  {
    active: true,
    order: 3,
    name: 'Battery & Power Jack Repair',
    slug: 'laptop-battery-power-repair',
    icon: 'battery_charging_full',
    short: 'OEM-grade battery replacements, swollen battery disposal, DC power jack soldering, and charging port repair.',
    long: 'Comprehensive battery and power diagnostics. We safely remove swollen or degraded battery packs, test charging controller ICs, and solder damaged DC-in charging jacks.'
  },
  {
    active: true,
    order: 4,
    name: 'Keyboard & Trackpad Replacement',
    slug: 'laptop-keyboard-trackpad-repair',
    icon: 'keyboard',
    short: 'Individual key repair, membrane/backlit keyboard swaps, and multi-touch trackpad sensor calibration.',
    long: 'Repair and replacement for non-responsive keys, sticky key mechanisms, liquid-damaged keyboards, and erratic trackpads. Genuine OEM spare parts fitted with structural integrity.'
  },
  {
    active: true,
    order: 5,
    name: 'Thermal Overhaul & Fan Lubrication',
    slug: 'laptop-thermal-cooling-service',
    icon: 'mode_fan',
    short: 'Arctic MX-4 thermal paste replacement, copper heat pipe ultrasonic dusting, and high-RPM fan maintenance.',
    long: 'Deep internal cleaning and thermal repasting to resolve loud fan noises, sudden thermal shutdowns, and performance throttling under heavy gaming or coding workloads.'
  }
];

// =========================================================================
// 3. BLOG POSTS (5 records)
// Schema: ['Status', 'Title', 'Slug', 'Category', 'Summary', 'Cover image URL', 'Body', 'Published date', 'Updated', 'Author', 'Tags', 'SEO Title', 'Meta Description', 'Social Image', 'Updated By']
// =========================================================================
export const DEMO_5_POSTS = [
  {
    status: 'Published',
    title: '[DEMO] Diagnosing Laptop Motherboard Short Circuits with a Multimeter',
    slug: 'demo-diagnosing-motherboard-short-circuits',
    category: 'Diagnostics',
    summary: 'A technician guide to identifying 19V primary power rail shorts and 3V/5V standby circuit faults using resistance-to-ground measurements.',
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1200&q=80',
    body: '## Motherboard Power Architecture\n\nModern laptop motherboards rely on multi-stage power conversion rails...\n\n### Step 1: Resistance to Ground Check\nAlways measure resistance to ground on main inductor coils before applying bench power.\n\n### Step 2: Thermal Camera Localization\nA shorted ceramic capacitor will glow under infrared thermal imaging within seconds.',
    date: '2026-10-15',
    author: 'IT Kingdom Bench Team',
    tags: 'Motherboard, Chip-Level, Hardware Diagnostics',
    seoTitle: 'Diagnosing Laptop Motherboard Shorts | IT Kingdom Technical Guide',
    metaDescription: 'Step-by-step diagnostic protocol for finding short circuits on laptop motherboards using multimeters and thermal imaging.',
    socialImage: '',
    updatedBy: 'Lead Diagnostic Tech'
  },
  {
    status: 'Published',
    title: '[DEMO] Emergency Protocol: First 10 Minutes After Liquid Spills on a Laptop',
    slug: 'demo-liquid-damage-first-response',
    category: 'Emergency Guides',
    summary: 'Immediate critical steps to prevent electrolytic corrosion when water, tea, or coffee is spilled onto a laptop keyboard.',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1200&q=80',
    body: '## Why Turning Off Power Immediately is Critical\n\nWater does not instantly kill circuits — electric current flowing through mineral-rich moisture causes rapid galvanic corrosion...\n\n### DO NOT:\n1. Do NOT put the laptop in rice (rice dust enters cooling vents).\n2. Do NOT turn it back on to "check if it still works".\n\n### DO:\n1. Disconnect the charger immediately.\n2. Invert the laptop into a tent position over a towel.\n3. Bring it to a diagnostic bench for ultrasonic PCB cleaning.',
    date: '2026-10-16',
    author: 'Senior Repair Specialist',
    tags: 'Liquid Damage, Emergency, Laptop Care',
    seoTitle: 'Liquid Spill on Laptop: Emergency Action Guide | IT Kingdom',
    metaDescription: 'Critical first-aid steps when liquid spills on your laptop. Learn why rice fails and how ultrasonic cleaning saves motherboards.',
    socialImage: '',
    updatedBy: 'Customer Support Desk'
  },
  {
    status: 'Published',
    title: '[DEMO] NVMe PCIe Gen 4 vs SATA SSD: Real-World Performance Comparison',
    slug: 'demo-nvme-vs-sata-ssd-upgrade-guide',
    category: 'Hardware Upgrades',
    summary: 'Detailed benchmark breakdown showing boot time, file transfer speeds, and app loading differences between SATA and NVMe solid-state drives.',
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1200&q=80',
    body: '## Storage Bus Throughput Analysis\n\nSATA III interfaces cap out at approximately 550 MB/s, while PCIe Gen 4 x4 NVMe SSDs easily breach 5000 MB/s...\n\n### Real-World Benefits:\n- Operating system boot: reduced from 45s on HDD to 7s on NVMe.\n- Large IDE project indexing: 3x faster compilation on developer workloads.',
    date: '2026-10-18',
    author: 'Hardware Procurement Engineer',
    tags: 'SSD, NVMe, Storage, Laptop Upgrade',
    seoTitle: 'NVMe Gen 4 vs SATA SSD Laptop Upgrades | IT Kingdom Bengaluru',
    metaDescription: 'Is upgrading to an NVMe SSD worth it? Compare read/write speeds, boot times, and productivity gains for laptops.',
    socialImage: '',
    updatedBy: 'Content Desk'
  },
  {
    status: 'Published',
    title: '[DEMO] Warning Signs of a Swollen Laptop Battery and Why It Must Be Removed',
    slug: 'demo-swollen-laptop-battery-warning-signs',
    category: 'Battery Safety',
    summary: 'How to recognize lithium-ion gas buildup before warped chassis plates, broken trackpads, or hazardous fire risks occur.',
    image: 'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=1200&q=80',
    body: '## The Chemistry of Battery Swelling\n\nDegraded lithium polymer cells produce gas due to electrolyte breakdown from overheating or cycle exhaustion...\n\n### Early Warning Signs:\n- The trackpad becomes stiff or hard to click.\n- The laptop no longer rests flat on a table.\n- The bottom chassis seams show widening gaps.',
    date: '2026-10-19',
    author: 'Safety & Battery Diagnostics Lead',
    tags: 'Battery Safety, Swollen Battery, Laptop Maintenance',
    seoTitle: 'Swollen Laptop Battery Hazards & Diagnostics | IT Kingdom',
    metaDescription: 'Recognize the dangerous symptoms of a swollen laptop battery and understand safe extraction protocols.',
    socialImage: '',
    updatedBy: 'Operations Desk'
  },
  {
    status: 'Published',
    title: '[DEMO] Thermal Throttling: Why Dried Thermal Paste Cuts Laptop Speeds in Half',
    slug: 'demo-thermal-throttling-and-cleaning-guide',
    category: 'Maintenance',
    summary: 'An empirical examination of CPU temperature spikes, clock-speed degradation, and the measurable impact of fresh high-conductivity thermal compound.',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80',
    body: '## How Modern CPUs Protect Themselves\n\nWhen junction temperatures breach 95°C–100°C, CPUs aggressively scale down clock frequencies from 4.2GHz to 1.4GHz...\n\n### The Solution:\nComplete thermal overhaul: remove old hardened silicone paste, polish copper contact shims, and apply Arctic MX-4 compound.',
    date: '2026-10-20',
    author: 'Thermal Engineering Lead',
    tags: 'Thermal Throttling, Thermal Paste, Cooling, Overheating',
    seoTitle: 'Fixing Laptop Thermal Throttling | IT Kingdom Bengaluru',
    metaDescription: 'Learn why dried thermal paste causes laptop lag, thermal throttling, and noisy fans, and how professional repasting restores performance.',
    socialImage: '',
    updatedBy: 'Bench Tech Desk'
  }
];

// =========================================================================
// 4. LEADS / ENQUIRIES (5 records)
// Schema: ['Received', 'Source', 'Name', 'Phone', 'Email', 'Company', 'Message', 'Page', 'Status']
// =========================================================================
export const DEMO_5_LEADS = [
  {
    received: '2026-10-22 10:15',
    source: 'website_contact',
    name: '[DEMO] Rajesh Kumar',
    phone: '9876500001',
    email: 'demo.rajesh@example.com',
    company: 'Kengeri Satellite Town',
    message: 'Need chip-level diagnostic quote for Dell Inspiron 15 with motherboard liquid damage.',
    page: '/contact',
    status: 'New'
  },
  {
    received: '2026-10-22 11:30',
    source: 'product_enquiry',
    name: '[DEMO] Priya Sharma',
    phone: '9876500002',
    email: 'demo.priya@example.com',
    company: 'RR Nagar, Bengaluru',
    message: 'Enquiring about compatibility and installation charges for 16GB DDR4 SODIMM RAM on Lenovo ThinkPad E14.',
    page: '/shop',
    status: 'Contacted'
  },
  {
    received: '2026-10-22 13:45',
    source: 'corporate_page',
    name: '[DEMO] TechCorp Solutions (Amit Verma)',
    phone: '9876500003',
    email: 'demo.amit@techcorp-demo.com',
    company: 'TechCorp IT Services Ltd, Vijayanagar',
    message: 'Requesting quote for Annual Maintenance Contract (AMC) covering 30 developer laptops and networking setup.',
    page: '/corporate-b2b',
    status: 'Won'
  },
  {
    received: '2026-10-22 14:20',
    source: 'area_request',
    name: '[DEMO] Anand Murthy',
    phone: '9876500004',
    email: 'demo.anand@example.com',
    company: 'Nagarbhavi 2nd Stage',
    message: 'Doorstep technician request for laptop battery replacement and SSD migration.',
    page: '/service-areas',
    status: 'Available'
  },
  {
    received: '2026-10-22 16:00',
    source: 'blog_enquiry',
    name: '[DEMO] Sneha Reddy',
    phone: '9876500005',
    email: 'demo.sneha@example.com',
    company: 'Ullal Main Road',
    message: 'Follow-up enquiry from thermal throttling article: scheduling a cooling fan overhaul for HP Omen laptop.',
    page: '/blog',
    status: 'New'
  }
];

// =========================================================================
// 5. BOOKINGS (5 records)
// Schema: ['Received', 'Ref', 'Type', 'Service', 'Date', 'Time window', 'Name', 'Phone', 'Area', 'Address', 'Devices', 'Problem', 'Status', 'Email']
// =========================================================================
export const DEMO_5_BOOKINGS = [
  {
    received: '2026-10-22 09:30',
    ref: 'BK-DEMO-001',
    type: 'doorstep',
    service: 'Display & Screen Replacement',
    date: '2026-10-23',
    slot: '10:00 AM - 12:00 PM',
    name: '[DEMO] Karthik Swamy',
    phone: '9876510001',
    area: 'Kengeri',
    address: 'Flat 304, Green Palms Apt, Kengeri Ring Rd',
    devices: 'Dell Latitude 5420',
    problem: 'Cracked FHD display screen, vertical purple lines after accidental drop.',
    status: 'Confirmed',
    email: 'demo.karthik@example.com'
  },
  {
    received: '2026-10-22 10:45',
    ref: 'BK-DEMO-002',
    type: 'centre',
    service: 'Motherboard & Chip-Level Repair',
    date: '2026-10-23',
    slot: '12:00 PM - 2:00 PM',
    name: '[DEMO] Meera Nambiar',
    phone: '9876510002',
    area: 'RR Nagar',
    address: 'Near Hoysala Circle Bench Drop-off',
    devices: 'Lenovo IdeaPad Slim 3',
    problem: 'Power LED blinks but no screen display. No fan spin. Suspected 19V rail short circuit.',
    status: 'Confirmed',
    email: 'demo.meera@example.com'
  },
  {
    received: '2026-10-22 12:00',
    ref: 'BK-DEMO-003',
    type: 'doorstep',
    service: 'Battery & Power Jack Repair',
    date: '2026-10-24',
    slot: '2:00 PM - 4:00 PM',
    name: '[DEMO] Vikramaditya Rao',
    phone: '9876510003',
    area: 'Vijayanagar',
    address: '14, 7th Main, Vijayanagar Club Rd',
    devices: 'HP Envy x360 13"',
    problem: 'Swollen battery lifting aluminum palm rest and stiffening trackpad clicks.',
    status: 'New',
    email: 'demo.vikram@example.com'
  },
  {
    received: '2026-10-22 14:15',
    ref: 'BK-DEMO-004',
    type: 'centre',
    service: 'Thermal Overhaul & Fan Lubrication',
    date: '2026-10-24',
    slot: '4:00 PM - 6:00 PM',
    name: '[DEMO] Deepak Joshi',
    phone: '9876510004',
    area: 'Nagarbhavi',
    address: 'IT Kingdom Kengeri Service Centre Drop-off',
    devices: 'Asus TUF Gaming F15',
    problem: 'CPU temperature exceeding 96°C under gaming load. Loud rattling noise from right GPU cooling fan.',
    status: 'Done',
    email: 'demo.deepak@example.com'
  },
  {
    received: '2026-10-22 15:30',
    ref: 'BK-DEMO-005',
    type: 'online',
    service: 'Online / Video Diagnostic Support',
    date: '2026-10-25',
    slot: '6:00 PM - 8:00 PM',
    name: '[DEMO] Aishwarya Menon',
    phone: '9876510005',
    area: 'Bengaluru',
    address: 'Remote Video Consultation',
    devices: 'MacBook Air M1',
    problem: 'macOS boot loop after failed software update. Need remote diagnostics and recovery consultation.',
    status: 'Confirmed',
    email: 'demo.aishwarya@example.com'
  }
];

// =========================================================================
// 6. REPAIR JOBS (5 records)
// Schema: ['Ref', 'Phone', 'Name', 'Service', 'Status', 'Updated', 'Note (shown to customer)']
// =========================================================================
export const DEMO_5_JOBS = [
  {
    ref: 'ITK-BLR-00101',
    phone: '9876510001',
    name: '[DEMO] Karthik Swamy',
    service: 'Display & Screen Replacement',
    status: 'Received',
    updated: '2026-10-22 10:00',
    note: 'Device checked in at Kengeri service bench. Visual inspection and display flex cable integrity check underway.'
  },
  {
    ref: 'ITK-BLR-00102',
    phone: '9876510002',
    name: '[DEMO] Meera Nambiar',
    service: 'Motherboard & Chip-Level Repair',
    status: 'Diagnosed',
    updated: '2026-10-22 12:30',
    note: 'Primary 19V rail short localized to 2 shorted MLCC capacitors on 3.3V standby buck regulator. Spare parts reserved.'
  },
  {
    ref: 'ITK-BLR-00103',
    phone: '9876510003',
    name: '[DEMO] Vikramaditya Rao',
    service: 'Battery & Power Jack Repair',
    status: 'Repair',
    updated: '2026-10-22 14:00',
    note: 'Old swollen battery safely decoupled and recycled. New OEM-grade 53.5Wh battery unit installed; calibration in progress.'
  },
  {
    ref: 'ITK-BLR-00104',
    phone: '9876510004',
    name: '[DEMO] Deepak Joshi',
    service: 'Thermal Overhaul & Fan Lubrication',
    status: 'Handover',
    updated: '2026-10-22 16:30',
    note: 'Thermal overhaul completed with Arctic MX-4. Fan bearings lubricated and stress-tested under FurMark. Ready for collection.'
  },
  {
    ref: 'ITK-BLR-00105',
    phone: '9876510005',
    name: '[DEMO] Aishwarya Menon',
    service: 'Online / Video Diagnostic Support',
    status: 'Diagnosed',
    updated: '2026-10-22 17:00',
    note: 'Remote hardware diagnostic completed. NVMe APFS partition verified healthy. Guided recovery OS installation scheduled.'
  }
];

// =========================================================================
// 7. ASSEMBLED DESKTOP QUOTE REQUESTS (5 records)
// Schema: 34 columns per TABS['Desktop Quotes']
// =========================================================================
export const DEMO_5_DESKTOP_QUOTES = [
  {
    ref: 'PCQ-20261022-0001',
    received: '2026-10-22 10:00',
    status: 'New',
    name: '[DEMO] Arjun Nair',
    phone: '9876520001',
    email: 'demo.arjun@example.com',
    company: 'Nair Chartered Accountants',
    location: 'Kengeri, Bengaluru',
    primaryUsage: 'Office & Accounting (Tally, MS Office, Fast Multitasking)',
    configPref: 'Mid-tier Value',
    budget: '₹35,000 - ₹40,000',
    quantity: '1',
    cpu: 'Intel Core i3-12100 (4C/8T up to 4.3GHz)',
    motherboard: 'H610M Ultra-Durable Motherboard',
    ram: '16GB DDR4 3200MHz',
    primaryStorage: '512GB NVMe M.2 SSD',
    secondaryStorage: 'None',
    gpu: 'Integrated Intel UHD Graphics 730',
    psu: '450W 80+ Bronze Certified PSU',
    cabinet: 'Micro-ATX Silent Office Cabinet',
    cooling: 'Stock Intel Cooler',
    monitor: '21.5" FHD IPS Borderless Monitor',
    peripherals: 'Logitech Wireless Keyboard & Mouse Combo',
    connectivity: 'Dual-Band WiFi 5 & Bluetooth 5.0 PCIe Card',
    os: 'Windows 11 Pro OEM Activated',
    software: 'MS Office Home & Business 2021',
    warranty: '3-Year Onsite Component Warranty',
    delivery: 'Doorstep Installation & Setup',
    requiredDate: '2026-10-26',
    additionalNotes: 'Need GST invoice for tax claim.',
    gst: '29ABCDE1234F1Z5 (Nair CA Firm)',
    pdfStatus: 'Generated',
    adminNotified: 'Sent (itkingdom.support.in@gmail.com)',
    customerNotified: 'Sent (demo.arjun@example.com)'
  },
  {
    ref: 'PCQ-20261022-0002',
    received: '2026-10-22 11:15',
    status: 'Quotation Sent',
    name: '[DEMO] Rohit Deshmukh',
    phone: '9876520002',
    email: 'demo.rohit@example.com',
    company: 'Individual Creator',
    location: 'RR Nagar, Bengaluru',
    primaryUsage: '1080p Esports Gaming & Live Streaming',
    configPref: 'Gaming Focused',
    budget: '₹65,000 - ₹70,000',
    quantity: '1',
    cpu: 'AMD Ryzen 5 5600 (6C/12T up to 4.4GHz)',
    motherboard: 'B550M Gaming Motherboard with VRM Heatsink',
    ram: '16GB (2x8GB) DDR4 3600MHz CL16',
    primaryStorage: '1TB Gen4 NVMe SSD (up to 5000MB/s)',
    secondaryStorage: 'None',
    gpu: 'NVIDIA GeForce RTX 3060 12GB GDDR6',
    psu: '650W 80+ Bronze Certified Semi-Modular',
    cabinet: 'Mesh Front ARGB Gaming Cabinet with 4 Fans',
    cooling: 'DeepCool AG400 120mm Tower Cooler',
    monitor: 'Customer will arrange monitor separately',
    peripherals: 'None (Customer already owns peripherals)',
    connectivity: 'Gigabit LAN (Motherboard onboard)',
    os: 'Windows 11 Home 64-bit',
    software: 'OBS Studio, Steam pre-installed',
    warranty: '3-Year Standard Component Warranty',
    delivery: 'Store Pickup at Kengeri Bench',
    requiredDate: '2026-10-27',
    additionalNotes: 'Prefer black aesthetic with subtle white ARGB lighting.',
    gst: 'Not Applicable',
    pdfStatus: 'Generated',
    adminNotified: 'Sent (itkingdom.support.in@gmail.com)',
    customerNotified: 'Sent (demo.rohit@example.com)'
  },
  {
    ref: 'PCQ-20261022-0003',
    received: '2026-10-22 13:00',
    status: 'Under Review',
    name: '[DEMO] Sunita Kulkarni',
    phone: '9876520003',
    email: 'demo.sunita@example.com',
    company: 'Studio Kulkarni Architects',
    location: 'Nagarbhavi, Bengaluru',
    primaryUsage: 'Architectural CAD, Revit & 3ds Max 3D Rendering',
    configPref: 'Workstation High-End',
    budget: '₹1,40,000 - ₹1,60,000',
    quantity: '1',
    cpu: 'Intel Core i7-14700 (20C/28T up to 5.4GHz)',
    motherboard: 'Z790 Workstation Motherboard with WiFi 6E',
    ram: '64GB (2x32GB) DDR5 5600MHz High-Speed',
    primaryStorage: '2TB Gen4 High-End NVMe SSD (7000MB/s)',
    secondaryStorage: '4TB Surveillance 7200RPM HDD for project archives',
    gpu: 'NVIDIA GeForce RTX 4070 Super 12GB GDDR6X',
    psu: '850W 80+ Gold Fully-Modular Power Supply',
    cabinet: 'Be Quiet! Silent Pure Base 500 Workstation Case',
    cooling: '240mm Liquid AIO CPU Cooler',
    monitor: 'Dual 27" QHD (2560x1440) 100% sRGB Color Accurate Monitors',
    peripherals: 'Logitech MX Master 3S Wireless Mouse & Craft Keyboard',
    connectivity: 'Intel WiFi 6E & 2.5GbE Onboard LAN',
    os: 'Windows 11 Pro 64-bit OEM',
    software: 'AutoCAD, Revit, Lumion compatibility optimization',
    warranty: '3-Year Onsite Comprehensive Care',
    delivery: 'Doorstep Setup, Calibration & Cable Management',
    requiredDate: '2026-10-28',
    additionalNotes: 'Need silent acoustics; system must run uninterrupted during overnight batch renders.',
    gst: '29AABCS1234E1ZP (Studio Kulkarni Architects)',
    pdfStatus: 'Generated',
    adminNotified: 'Sent (itkingdom.support.in@gmail.com)',
    customerNotified: 'Sent (demo.sunita@example.com)'
  },
  {
    ref: 'PCQ-20261022-0004',
    received: '2026-10-22 14:30',
    status: 'Approved',
    name: '[DEMO] Harish Bhat',
    phone: '9876520004',
    email: 'demo.harish@example.com',
    company: 'Apex CodeWorks LLP',
    location: 'Vijayanagar, Bengaluru',
    primaryUsage: 'Docker Containers, Full-Stack Dev, Local LLM Inference',
    configPref: 'Power Workstation',
    budget: '₹1,10,000 - ₹1,25,000',
    quantity: '2',
    cpu: 'AMD Ryzen 9 7900X (12C/24T up to 5.6GHz)',
    motherboard: 'B650E AORUS Pro Motherboard',
    ram: '32GB (2x16GB) DDR5 6000MHz AMD EXPO',
    primaryStorage: '2TB Gen4 M.2 NVMe SSD',
    secondaryStorage: 'None',
    gpu: 'NVIDIA GeForce RTX 4060 Ti 16GB VRAM (for local LLMs)',
    psu: '750W 80+ Gold Certified PSU',
    cabinet: 'Fractal Pop Air High-Airflow Mid-Tower',
    cooling: 'Noctua NH-D15 Chromax Black Air Cooler',
    monitor: 'Customer will use existing Dell UltraSharp monitors',
    peripherals: 'None',
    connectivity: 'Realtek 2.5GbE LAN',
    os: 'Ubuntu 24.04 LTS / Windows 11 Pro Dual-Boot Ready',
    software: 'Docker, VS Code, Git toolchain',
    warranty: '3-Year Warranty with Component Replacement Guarantee',
    delivery: 'Office Dispatch & Bench Check',
    requiredDate: '2026-10-29',
    additionalNotes: 'Need 16GB VRAM on GPU specifically for running Ollama and local development models.',
    gst: '29XYZAB5678C1Z2 (Apex CodeWorks LLP)',
    pdfStatus: 'Generated',
    adminNotified: 'Sent (itkingdom.support.in@gmail.com)',
    customerNotified: 'Sent (demo.harish@example.com)'
  },
  {
    ref: 'PCQ-20261022-0005',
    received: '2026-10-22 16:15',
    status: 'Closed',
    name: '[DEMO] Manjunath Hegde',
    phone: '9876520005',
    email: 'demo.manjunath@example.com',
    company: 'Hegde Diagnostics Laboratory',
    location: 'Ullal, Bengaluru',
    primaryUsage: 'Medical Diagnostic Equipment Interface & Patient Database',
    configPref: 'Reliability & Longevity',
    budget: '₹45,000 - ₹50,000',
    quantity: '1',
    cpu: 'Intel Core i5-12400 (6C/12T up to 4.4GHz)',
    motherboard: 'B760M Commercial Motherboard with Dual HDMI/VGA',
    ram: '16GB DDR4 3200MHz',
    primaryStorage: '512GB NVMe SSD (Encrypted BitLocker)',
    secondaryStorage: '1TB Western Digital Blue HDD for automated local backup',
    gpu: 'Integrated Intel UHD Graphics 730',
    psu: '500W 80+ Bronze Certified Industrial PSU',
    cabinet: 'Anti-Dust Filtered Compact Chassis',
    cooling: 'Heavy-Duty 120mm Low-Noise Cooler',
    monitor: '24" FHD IPS Antiglare Display',
    peripherals: 'Antimicrobial Spill-Resistant Wired Keyboard & Mouse',
    connectivity: 'Dual Gigabit Ethernet (Isolated lab network)',
    os: 'Windows 11 Pro 64-bit with BitLocker Encryption',
    software: 'Lab Information System (LIS) Client software',
    warranty: '3-Year Onsite Priority Support',
    delivery: 'Doorstep Setup at Ullal Clinic',
    requiredDate: '2026-10-25',
    additionalNotes: 'Dual LAN ports required to isolate lab equipment from clinical billing subnet.',
    gst: '29LMNOP3456Q1Z9 (Hegde Diagnostics)',
    pdfStatus: 'Generated',
    adminNotified: 'Sent (itkingdom.support.in@gmail.com)',
    customerNotified: 'Sent (demo.manjunath@example.com)'
  }
];

// =========================================================================
// 8. REVIEWS (5 records - STRICTLY LABELED NON-PUBLIC TEST FIXTURES)
// Schema: ['ID', 'Reviewer Name', 'Review Text', 'Rating', 'Review Date', 'Review URL', 'Source', 'Verification Status', 'Featured', 'Order', 'Status', 'Internal Notes', 'Created At', 'Updated At', 'Updated By']
// Notice: Verification Status = 'Test Fixture', Status = 'Draft'
// NEVER PUBLISHED AS REAL GOOGLE REVIEWS
// =========================================================================
export const DEMO_5_REVIEWS = [
  {
    id: 'DEMO-REV-001',
    reviewerName: '[Test Fixture 1] - QA Bench Simulation',
    reviewText: '[TEST RECORD ONLY] Motherboard chip-level diagnosis test fixture. Turnaround was completed within 24 hours on test bench.',
    rating: 5,
    reviewDate: '2026-10-15',
    reviewUrl: '',
    source: 'Manual Internal Entry',
    verificationStatus: 'Test Fixture',
    isFeatured: false,
    displayOrder: 1,
    status: 'Draft',
    internalNotes: 'Non-public QA test fixture. Strictly excluded from live Google Reviews showcase.',
    createdAt: '2026-10-22 10:00:00',
    updatedAt: '2026-10-22 10:00:00',
    updatedBy: 'QA Automated Suite'
  },
  {
    id: 'DEMO-REV-002',
    reviewerName: '[Test Fixture 2] - QA Display Test',
    reviewText: '[TEST RECORD ONLY] Display replacement test fixture. Screen color reproduction and bezel alignment verified on Dell test laptop.',
    rating: 5,
    reviewDate: '2026-10-16',
    reviewUrl: '',
    source: 'Manual Internal Entry',
    verificationStatus: 'Test Fixture',
    isFeatured: false,
    displayOrder: 2,
    status: 'Draft',
    internalNotes: 'Non-public QA test fixture. Verifies display replacement data model.',
    createdAt: '2026-10-22 10:00:00',
    updatedAt: '2026-10-22 10:00:00',
    updatedBy: 'QA Automated Suite'
  },
  {
    id: 'DEMO-REV-003',
    reviewerName: '[Test Fixture 3] - QA Battery Safety',
    reviewText: '[TEST RECORD ONLY] Swollen battery extraction test fixture. Battery calibration verified across 3 charge/discharge cycles.',
    rating: 5,
    reviewDate: '2026-10-17',
    reviewUrl: '',
    source: 'Manual Internal Entry',
    verificationStatus: 'Test Fixture',
    isFeatured: false,
    displayOrder: 3,
    status: 'Draft',
    internalNotes: 'Non-public QA test fixture. Verifies battery service data model.',
    createdAt: '2026-10-22 10:00:00',
    updatedAt: '2026-10-22 10:00:00',
    updatedBy: 'QA Automated Suite'
  },
  {
    id: 'DEMO-REV-004',
    reviewerName: '[Test Fixture 4] - QA Custom Desktop',
    reviewText: '[TEST RECORD ONLY] Assembled desktop custom configuration test fixture. Cable management and BIOS thermal curves verified.',
    rating: 5,
    reviewDate: '2026-10-18',
    reviewUrl: '',
    source: 'Manual Internal Entry',
    verificationStatus: 'Test Fixture',
    isFeatured: false,
    displayOrder: 4,
    status: 'Draft',
    internalNotes: 'Non-public QA test fixture. Verifies custom desktop quote integration.',
    createdAt: '2026-10-22 10:00:00',
    updatedAt: '2026-10-22 10:00:00',
    updatedBy: 'QA Automated Suite'
  },
  {
    id: 'DEMO-REV-005',
    reviewerName: '[Test Fixture 5] - QA Doorstep Flow',
    reviewText: '[TEST RECORD ONLY] Doorstep pickup and ticket tracking token verification fixture. Live status updates verified on mobile client.',
    rating: 5,
    reviewDate: '2026-10-19',
    reviewUrl: '',
    source: 'Manual Internal Entry',
    verificationStatus: 'Test Fixture',
    isFeatured: false,
    displayOrder: 5,
    status: 'Draft',
    internalNotes: 'Non-public QA test fixture. Verifies live token tracking flow.',
    createdAt: '2026-10-22 10:00:00',
    updatedAt: '2026-10-22 10:00:00',
    updatedBy: 'QA Automated Suite'
  }
];

console.log('✅ Demo Dataset Specification Defined:');
console.log(` - Products: ${DEMO_5_PRODUCTS.length} records`);
console.log(` - Services: ${DEMO_5_SERVICES.length} records`);
console.log(` - Blog Posts: ${DEMO_5_POSTS.length} records`);
console.log(` - Leads: ${DEMO_5_LEADS.length} records`);
console.log(` - Bookings: ${DEMO_5_BOOKINGS.length} records`);
console.log(` - Repair Jobs: ${DEMO_5_JOBS.length} records`);
console.log(` - Desktop Quotes: ${DEMO_5_DESKTOP_QUOTES.length} records`);
console.log(` - Reviews (Test Fixtures): ${DEMO_5_REVIEWS.length} records`);

// =========================================================================
// CSV Export & Schema Verification Utilities
// =========================================================================
function escapeCsv(val) {
  if (val === undefined || val === null) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

export function exportAllDemoCsvs(outputDir) {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // 1. Products CSV
  const productsCsv = [
    ['Active', 'Name', 'Category', 'Price', 'Description', 'Image URL', 'Enquiry code'].join(','),
    ...DEMO_5_PRODUCTS.map(p => [
      p.active ? 'TRUE' : 'FALSE',
      escapeCsv(p.name),
      escapeCsv(p.category),
      escapeCsv(p.price),
      escapeCsv(p.description),
      escapeCsv(p.image),
      escapeCsv(p.code)
    ].join(','))
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(outputDir, 'demo-products.csv'), productsCsv, 'utf8');

  // 2. Services CSV
  const servicesCsv = [
    ['Active', 'Order', 'Name', 'Slug', 'Icon', 'Short description', 'Long description'].join(','),
    ...DEMO_5_SERVICES.map(s => [
      s.active ? 'TRUE' : 'FALSE',
      s.order,
      escapeCsv(s.name),
      escapeCsv(s.slug),
      escapeCsv(s.icon),
      escapeCsv(s.short),
      escapeCsv(s.long)
    ].join(','))
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(outputDir, 'demo-services.csv'), servicesCsv, 'utf8');

  // 3. Posts CSV
  const postsCsv = [
    ['Status', 'Title', 'Slug', 'Category', 'Summary', 'Cover image URL', 'Body', 'Published date', 'Updated', 'Author', 'Tags', 'SEO Title', 'Meta Description', 'Social Image', 'Updated By'].join(','),
    ...DEMO_5_POSTS.map(p => [
      escapeCsv(p.status),
      escapeCsv(p.title),
      escapeCsv(p.slug),
      escapeCsv(p.category),
      escapeCsv(p.summary),
      escapeCsv(p.image),
      escapeCsv(p.body),
      escapeCsv(p.date),
      escapeCsv(p.date),
      escapeCsv(p.author),
      escapeCsv(p.tags),
      escapeCsv(p.seoTitle),
      escapeCsv(p.metaDescription),
      escapeCsv(p.socialImage),
      escapeCsv(p.updatedBy)
    ].join(','))
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(outputDir, 'demo-posts.csv'), postsCsv, 'utf8');

  // 4. Leads CSV
  const leadsCsv = [
    ['Received', 'Source', 'Name', 'Phone', 'Email', 'Company', 'Message', 'Page', 'Status'].join(','),
    ...DEMO_5_LEADS.map(l => [
      escapeCsv(l.received),
      escapeCsv(l.source),
      escapeCsv(l.name),
      escapeCsv(l.phone),
      escapeCsv(l.email),
      escapeCsv(l.company),
      escapeCsv(l.message),
      escapeCsv(l.page),
      escapeCsv(l.status)
    ].join(','))
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(outputDir, 'demo-leads.csv'), leadsCsv, 'utf8');

  // 5. Bookings CSV
  const bookingsCsv = [
    ['Received', 'Ref', 'Type', 'Service', 'Date', 'Time window', 'Name', 'Phone', 'Area', 'Address', 'Devices', 'Problem', 'Status', 'Email'].join(','),
    ...DEMO_5_BOOKINGS.map(b => [
      escapeCsv(b.received),
      escapeCsv(b.ref),
      escapeCsv(b.type),
      escapeCsv(b.service),
      escapeCsv(b.date),
      escapeCsv(b.slot),
      escapeCsv(b.name),
      escapeCsv(b.phone),
      escapeCsv(b.area),
      escapeCsv(b.address),
      escapeCsv(b.devices),
      escapeCsv(b.problem),
      escapeCsv(b.status),
      escapeCsv(b.email)
    ].join(','))
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(outputDir, 'demo-bookings.csv'), bookingsCsv, 'utf8');

  // 6. Jobs CSV
  const jobsCsv = [
    ['Ref', 'Phone', 'Name', 'Service', 'Status', 'Updated', 'Note (shown to customer)'].join(','),
    ...DEMO_5_JOBS.map(j => [
      escapeCsv(j.ref),
      escapeCsv(j.phone),
      escapeCsv(j.name),
      escapeCsv(j.service),
      escapeCsv(j.status),
      escapeCsv(j.updated),
      escapeCsv(j.note)
    ].join(','))
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(outputDir, 'demo-jobs.csv'), jobsCsv, 'utf8');

  // 7. Desktop Quotes CSV
  const desktopQuotesCsv = [
    [
      'Ref', 'Received', 'Status', 'Name', 'Phone', 'Email', 'Company', 'Location',
      'Primary Usage', 'Config Pref', 'Budget', 'Quantity', 'CPU', 'Motherboard',
      'RAM', 'Primary Storage', 'Secondary Storage', 'GPU', 'PSU', 'Cabinet',
      'Cooling', 'Monitor', 'Peripherals', 'Connectivity', 'OS', 'Software',
      'Warranty', 'Delivery', 'Required Date', 'Additional Notes', 'GST Details',
      'PDF Status', 'Admin Notified', 'Customer Notified'
    ].join(','),
    ...DEMO_5_DESKTOP_QUOTES.map(q => [
      escapeCsv(q.ref), escapeCsv(q.received), escapeCsv(q.status), escapeCsv(q.name), escapeCsv(q.phone), escapeCsv(q.email),
      escapeCsv(q.company), escapeCsv(q.location), escapeCsv(q.primaryUsage), escapeCsv(q.configPref), escapeCsv(q.budget),
      escapeCsv(q.quantity), escapeCsv(q.cpu), escapeCsv(q.motherboard), escapeCsv(q.ram), escapeCsv(q.primaryStorage),
      escapeCsv(q.secondaryStorage), escapeCsv(q.gpu), escapeCsv(q.psu), escapeCsv(q.cabinet), escapeCsv(q.cooling),
      escapeCsv(q.monitor), escapeCsv(q.peripherals), escapeCsv(q.connectivity), escapeCsv(q.os), escapeCsv(q.software),
      escapeCsv(q.warranty), escapeCsv(q.delivery), escapeCsv(q.requiredDate), escapeCsv(q.additionalNotes), escapeCsv(q.gst),
      escapeCsv(q.pdfStatus), escapeCsv(q.adminNotified), escapeCsv(q.customerNotified)
    ].join(','))
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(outputDir, 'demo-desktop-quotes.csv'), desktopQuotesCsv, 'utf8');

  // 8. Reviews CSV
  const reviewsCsv = [
    ['ID', 'Reviewer Name', 'Review Text', 'Rating', 'Review Date', 'Review URL', 'Source', 'Verification Status', 'Featured', 'Order', 'Status', 'Internal Notes', 'Created At', 'Updated At', 'Updated By'].join(','),
    ...DEMO_5_REVIEWS.map(r => [
      escapeCsv(r.id),
      escapeCsv(r.reviewerName),
      escapeCsv(r.reviewText),
      r.rating,
      escapeCsv(r.reviewDate),
      escapeCsv(r.reviewUrl),
      escapeCsv(r.source),
      escapeCsv(r.verificationStatus),
      r.isFeatured ? 'TRUE' : 'FALSE',
      r.displayOrder,
      escapeCsv(r.status),
      escapeCsv(r.internalNotes),
      escapeCsv(r.createdAt),
      escapeCsv(r.updatedAt),
      escapeCsv(r.updatedBy)
    ].join(','))
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(outputDir, 'demo-reviews.csv'), reviewsCsv, 'utf8');

  console.log(`📁 Exported 8 category CSV files to: ${outputDir}`);
}

const exportDir = path.join(projectRoot, 'docs', 'demo-data');
exportAllDemoCsvs(exportDir);

