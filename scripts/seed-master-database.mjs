import dotenv from 'dotenv';
dotenv.config();

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { google } from 'googleapis';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const rawKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const spreadsheetId = process.env.GOOGLE_SHEET_ID;

console.log('=======================================================');
console.log('🌱 IT KINGDOM — DATABASE SEEDING & SYNC SCRIPT');
console.log('=======================================================');

// 1. Demo Data Definitions
const SITE_SETTINGS_DATA = [
  ['key', 'value', 'description', 'updatedAt'],
  ['hero_h1', "Laptop Repair & Upgrades — Your Trusted Partner for Computer Services", 'Primary H1 hero title', new Date().toISOString()],
  ['hero_sub', 'Expert laptop and desktop repair, genuine hardware sales, and corporate IT procurement — all under one roof.', 'Hero subtitle', new Date().toISOString()],
  ['heroTitle', "Laptop Repair & Upgrades — Your Trusted Partner for Computer Services", 'Primary H1 hero title alias', new Date().toISOString()],
  ['heroSubtitle', 'Expert laptop and desktop repair, genuine hardware sales, and corporate IT procurement — all under one roof.', 'Hero subtitle alias', new Date().toISOString()],
  ['phone', '9620969619', 'Primary hotline phone', new Date().toISOString()],
  ['whatsapp', '919620969619', 'WhatsApp business number', new Date().toISOString()],
  ['whatsappNumber', '919620969619', 'WhatsApp international format', new Date().toISOString()],
  ['address', '4, 12th Cross, Kengeri Ring Road, near Hoysala Circle, Bengaluru, Karnataka 560060', 'Store physical address', new Date().toISOString()],
  ['trust_badge_1', '4.9 Google Rating', 'Trust badge 1', new Date().toISOString()],
  ['trust_badge_2', 'Same-Day Service', 'Trust badge 2', new Date().toISOString()],
  ['trust_badge_3', '1-Year Warranty', 'Trust badge 3', new Date().toISOString()],
  ['trust_badge_4', 'GST Invoicing', 'Trust badge 4', new Date().toISOString()],
  ['trustBadge1', '4.9 Google Rating', 'Trust badge 1 alias', new Date().toISOString()],
  ['trustBadge2', 'Same-Day Service', 'Trust badge 2 alias', new Date().toISOString()],
  ['trustBadge3', '1-Year Warranty', 'Trust badge 3 alias', new Date().toISOString()],
  ['trustBadge4', 'GST Invoicing', 'Trust badge 4 alias', new Date().toISOString()],
];

const PRODUCTS_DATA = [
  ['ID', 'Name', 'Category', 'Price', 'Condition', 'Description', 'ImageURL', 'StockStatus', 'Warranty', 'Active', 'CreatedAt'],
  [
    'PRD-001',
    'Dell Latitude 7400 Ultrabook',
    'Laptops',
    28500,
    'Refurbished',
    'Intel Core i5 8th Gen, 16GB RAM, 512GB NVMe SSD, 14" FHD.',
    'https://images.unsplash.com/photo-1593642632823-8f785ba67e45',
    'In Stock',
    '1-Year Warranty',
    'TRUE',
    new Date().toISOString(),
  ],
  [
    'PRD-002',
    'HP ProDesk 600 G4 Desktop',
    'Desktops',
    32000,
    'Refurbished',
    'Intel Core i5 9th Gen, 8GB RAM, 1TB HDD + 256GB SSD.',
    'https://images.unsplash.com/photo-1587831990711-23ca6441447b',
    'In Stock',
    '1-Year Warranty',
    'TRUE',
    new Date().toISOString(),
  ],
  [
    'PRD-003',
    'Samsung 980 1TB NVMe SSD',
    'Accessories',
    8499,
    'New',
    'PCIe 3.0 NVMe, read up to 3500 MB/s.',
    'https://images.unsplash.com/photo-1597848212624-a19eb35e2651',
    'In Stock',
    '5-Year Mfg',
    'TRUE',
    new Date().toISOString(),
  ],
  [
    'PRD-004',
    'Hikvision 2MP Dome CCTV',
    'CCTV',
    1850,
    'New',
    '1080p, IP67 Weatherproof, IR Night Vision up to 30m.',
    'https://images.unsplash.com/photo-1557804506-669a67965ba0',
    'In Stock',
    '2-Year Warranty',
    'TRUE',
    new Date().toISOString(),
  ],
];

const SERVICES_DATA = [
  ['ID', 'Title', 'Slug', 'Category', 'Description', 'IconName', 'Features', 'Active'],
  [
    'SRV-001',
    'Laptop Screen Repair',
    'laptop-screen-repair',
    'Laptop Repair',
    'Cracked, flickering, or dead screens replaced with genuine OEM panels.',
    'laptop_chromebook',
    '["Genuine OEM Panels","Same-Day Turnaround","Zero Dead Pixel Guarantee"]',
    'TRUE',
  ],
  [
    'SRV-002',
    'Laptop Battery Replacement',
    'battery-replacement',
    'Laptop Repair',
    'Genuine batteries with 6-month warranty. Fast replacement.',
    'battery_charging_full',
    '["OEM Grade Cells","6-Month Warranty","Overcharge Protection"]',
    'TRUE',
  ],
  [
    'SRV-003',
    'CCTV Installation',
    'cctv-installation',
    'CCTV',
    '4K and 2MP camera setup with NVR, PoE switches, and mobile viewing.',
    'videocam',
    '["Day & Night Vision","PoE Architecture","Remote Mobile Viewing"]',
    'TRUE',
  ],
];

const BLOG_DATA = [
  ['ID', 'Title', 'Slug', 'Category', 'Content', 'CoverImage', 'Author', 'Published', 'Status'],
  [
    'BLG-001',
    '5 Signs Your Laptop Battery Needs Replacement',
    '5-signs-laptop-battery-needs-replacement',
    'Laptop Repair',
    `## 1. Battery Draining Noticeably Fast

Modern lithium-ion laptop batteries are rated for approximately 300 to 500 charge cycles, which typically equates to two to three years of moderate daily usage. When your laptop begins dropping from 100% to 20% within an hour or abruptly shuts down without triggering the low battery warning, internal cell resistance has degraded significantly. Continuing to operate with a failing battery strains the motherboard charging MOSFETs.

## 2. Physical Swelling and Trackpad Lifting

One of the most dangerous indicators of battery failure is physical swelling. As battery packs degrade, chemical reactions can produce volatile gases trapped inside the foil casing. If you notice your laptop case not closing flush, your trackpad feeling stiff or lifting above the palm rest, or a slight bulge on the bottom chassis, cease charging immediately. Swollen batteries pose an imminent puncture and fire risk.

## 3. Persistent Overheating During Basic Tasks

While cooling fans naturally spin up during heavy compiling or rendering, excessive heat concentrated near the battery compartment during idle or browsing indicates chemical degradation. At IT Kingdom, our bench technicians perform battery health calibration and replace swollen or exhausted batteries with genuine OEM-grade certified replacements backed by warranty.`,
    'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80',
    'IT Kingdom',
    new Date().toISOString(),
    'Published',
  ],
  [
    'BLG-002',
    'Setting Up Office CCTV: 4K vs Coaxial',
    'setting-up-office-cctv-4k-vs-coaxial',
    'CCTV',
    `## Why 4K IP CCTV Matters for Growing Businesses

Modern office surveillance requires high-definition facial identification and vehicle license plate recognition that older analog systems simply cannot deliver. 4K (8-Megapixel) IP cameras utilize high-efficiency digital streaming over Category 6 ethernet wiring, eliminating the electrical interference and video degradation common in older coax systems.

## Coaxial Limitations vs PoE Simplicity

Traditional coaxial systems require separate power adapters and heavy RG59 cabling running to every individual camera. In contrast, Power over Ethernet (PoE) runs both high-speed gigabit data and DC power through a single Cat6 network cable directly from an enterprise network switch or NVR. This dramatically cuts installation labor, minimizes raceway clutter, and allows battery backup through a central server room UPS.

## Intelligent Analytics and Mobile Monitoring

Beyond raw resolution, modern 4K IP CCTV systems feature on-board AI processing for human and vehicle perimeter intrusion detection, reducing false alarms from shadows or insects. IT Kingdom designs and deploys commercial-grade surveillance infrastructures across Bengaluru, featuring PoE switching, multi-terabyte NVR redundancy, and encrypted mobile remote monitoring for peace of mind.`,
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&auto=format&fit=crop&q=80',
    'IT Kingdom',
    new Date().toISOString(),
    'Published',
  ],
];

// 2. Update Fallback JSON Files on Disk
function updateLocalFallbacks() {
  console.log('📝 Updating server fallback JSON files...');

  const settingsFile = path.join(rootDir, 'server', 'data', 'settings.fallback.json');
  const catalogFile = path.join(rootDir, 'server', 'data', 'catalog.fallback.json');

  const settingsObj = {
    revision: Date.now(),
    updatedAt: new Date().toISOString(),
    settings: {
      hero_h1: "Laptop Repair & Upgrades — Your Trusted Partner for Computer Services",
      hero_sub: 'Expert laptop and desktop repair, genuine hardware sales, and corporate IT procurement — all under one roof.',
      heroTitle: "Laptop Repair & Upgrades — Your Trusted Partner for Computer Services",
      heroSubtitle: 'Expert laptop and desktop repair, genuine hardware sales, and corporate IT procurement — all under one roof.',
      phone: '9620969619',
      whatsapp: '919620969619',
      whatsappNumber: '919620969619',
      address: '4, 12th Cross, Kengeri Ring Road, near Hoysala Circle, Bengaluru, Karnataka 560060',
      trust_badge_1: '4.9 Google Rating',
      trust_badge_2: 'Same-Day Service',
      trust_badge_3: '1-Year Warranty',
      trust_badge_4: 'GST Invoicing',
      trustBadge1: '4.9 Google Rating',
      trustBadge2: 'Same-Day Service',
      trustBadge3: '1-Year Warranty',
      trustBadge4: 'GST Invoicing',
      hours: 'Mon–Sun · 10:00 AM–9:30 PM',
      email: 'itkingdom.support.in@gmail.com',
      notifyEmail: 'itkingdom.support.in@gmail.com',
    },
  };

  fs.writeFileSync(settingsFile, JSON.stringify(settingsObj, null, 2), 'utf-8');
  console.log('✅ Updated server/data/settings.fallback.json');

  let existingCatalog = {};
  if (fs.existsSync(catalogFile)) {
    try {
      existingCatalog = JSON.parse(fs.readFileSync(catalogFile, 'utf-8'));
    } catch {}
  }

  const catalogObj = {
    ...existingCatalog,
    revision: Date.now(),
    updatedAt: new Date().toISOString(),
    services: SERVICES_DATA.slice(1).map((r) => ({
      id: r[0],
      name: r[1],
      slug: r[2],
      category: r[3],
      short: r[4],
      icon: r[5],
      isPublished: r[7] === 'TRUE',
    })),
    products: PRODUCTS_DATA.slice(1).map((r) => ({
      id: r[0],
      name: r[1],
      category: r[2],
      price: r[3],
      condition: r[4],
      description: r[5],
      image: r[6],
      stockStatus: r[7],
      warranty: r[8],
      isPublished: r[9] === 'TRUE',
      inStock: r[7] === 'In Stock',
    })),
    posts: BLOG_DATA.slice(1).map((r) => ({
      id: r[0],
      title: r[1],
      slug: r[2],
      category: r[3],
      body: r[4],
      image: r[5],
      author: r[6],
      date: r[7],
      status: r[8],
      isPublished: r[8] === 'Published',
    })),
  };

  fs.writeFileSync(catalogFile, JSON.stringify(catalogObj, null, 2), 'utf-8');
  console.log('✅ Updated server/data/catalog.fallback.json');
}

// 3. Google Sheets Seeding
async function seedGoogleSheets() {
  if (!clientEmail || !rawKey || !spreadsheetId) {
    console.warn('⚠️ Google Sheets credentials not configured. Local fallbacks updated successfully.');
    return;
  }

  console.log(`🌐 Connecting to Google Spreadsheet: ${spreadsheetId}...`);

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: rawKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });

  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const existingSheets = (meta.data.sheets || []).map((s) => s.properties?.title);

  const tabsToCreate = ['SiteSettings', 'Products', 'Services', 'Blog'].filter(
    (t) => !existingSheets.includes(t)
  );

  if (tabsToCreate.length > 0) {
    console.log(`Creating missing tabs: ${tabsToCreate.join(', ')}...`);
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: tabsToCreate.map((title) => ({
          addSheet: {
            properties: {
              title,
              gridProperties: { frozenRowCount: 1 },
            },
          },
        })),
      },
    });
  }

  // Seed SiteSettings
  console.log('🌱 Seeding SiteSettings tab...');
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'SiteSettings!A1:D' + SITE_SETTINGS_DATA.length,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: SITE_SETTINGS_DATA },
  });

  // Seed Products
  console.log('🌱 Seeding Products tab...');
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Products!A1:K' + PRODUCTS_DATA.length,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: PRODUCTS_DATA },
  });

  // Seed Services
  console.log('🌱 Seeding Services tab...');
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Services!A1:H' + SERVICES_DATA.length,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: SERVICES_DATA },
  });

  // Seed Blog
  console.log('🌱 Seeding Blog tab...');
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Blog!A1:I' + BLOG_DATA.length,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: BLOG_DATA },
  });

  console.log('✅ Successfully seeded all 4 tabs in Google Spreadsheet!');
}

async function main() {
  updateLocalFallbacks();
  try {
    await seedGoogleSheets();
  } catch (err) {
    console.warn('⚠️ Google Sheets API sync warning (fallbacks are safe):', err.message);
  }
}

main().catch(console.error);
