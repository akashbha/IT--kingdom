import dotenv from 'dotenv';
dotenv.config();

import { google } from 'googleapis';

const rawKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const spreadsheetId = process.env.GOOGLE_SHEET_ID;

if (!clientEmail || !rawKey || !spreadsheetId) {
  console.error('Google service account credentials or sheet ID missing in .env');
  process.exit(1);
}

const auth = new google.auth.JWT({
  email: clientEmail,
  key: rawKey,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const sheets = google.sheets({ version: 'v4', auth });

const HEADERS = [
  'ID',
  'Name',
  'Category',
  'Price',
  'Condition',
  'Description',
  'ImageURL',
  'StockStatus',
  'Warranty',
  'Active',
  'CreatedAt',
];

const SEED_ROWS = [
  [
    'PRD-001',
    'Dell Latitude 7400 Business Ultrabook',
    'Laptops',
    28500,
    'Refurbished',
    'Intel Core i5 8th Gen, 16GB RAM, 512GB NVMe SSD, 14" FHD.',
    'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80',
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
    'Intel Core i5 9th Gen, 8GB RAM, 1TB HDD + 256GB SSD, Win 11 Pro.',
    'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=600&q=80',
    'In Stock',
    '1-Year Warranty',
    'TRUE',
    new Date().toISOString(),
  ],
  [
    'PRD-003',
    'Samsung 980 1TB NVMe M.2 SSD',
    'Accessories',
    8499,
    'New',
    'PCIe 3.0 NVMe, read up to 3500 MB/s. High-speed OS boot.',
    'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=600&q=80',
    'In Stock',
    '5-Year Manufacturer',
    'TRUE',
    new Date().toISOString(),
  ],
  [
    'PRD-004',
    'Hikvision 2MP Dome CCTV Camera',
    'CCTV',
    1850,
    'New',
    '1080p, IP67 Weatherproof, IR Night Vision up to 30m, PoE support.',
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80',
    'In Stock',
    '2-Year Warranty',
    'TRUE',
    new Date().toISOString(),
  ],
  [
    'PRD-005',
    'Lenovo ThinkCentre M720 Tiny',
    'Desktops',
    26500,
    'Refurbished',
    'Intel Core i5 8th Gen, 16GB RAM, 256GB NVMe SSD, Ultra-compact.',
    'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=600&q=80',
    'Out of Stock',
    '6-Month Warranty',
    'TRUE',
    new Date().toISOString(),
  ],
  [
    'PRD-006',
    'TP-Link 8-Port Gigabit Switch',
    'Network',
    1650,
    'New',
    '8-Port 10/100/1000Mbps Desktop Switch, Plug and play.',
    'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80',
    'In Stock',
    '3-Year Warranty',
    'TRUE',
    new Date().toISOString(),
  ],
];

async function seed() {
  console.log('1. Checking or creating Products tab...');
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const existingSheets = (meta.data.sheets || []).map((s) => s.properties?.title);

  if (!existingSheets.includes('Products')) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            addSheet: {
              properties: {
                title: 'Products',
                gridProperties: { frozenRowCount: 1 },
              },
            },
          },
        ],
      },
    });
    console.log('Created Products tab.');
  }

  console.log('2. Clearing existing Products data...');
  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range: 'Products!A1:Z100',
  });

  console.log('3. Writing headers and 6 mock seed products...');
  const allRows = [HEADERS, ...SEED_ROWS];

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Products!A1:K7',
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: allRows },
  });

  console.log('✅ Successfully seeded Products tab in Google Sheets with Part 1 schema and Part 5 mock data!');
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
