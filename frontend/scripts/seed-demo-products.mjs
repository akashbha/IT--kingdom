import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');

console.log('📦 IT KINGDOM — DEMO PRODUCTS SEED PROCEDURE');
console.log('============================================\n');

// 1. Read sheet URL from environment or .env.local
let sheetUrl = process.env.VITE_SHEET_URL || '';
const envPath = path.join(projectRoot, 'frontend', '.env.local');

if (!sheetUrl && fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/VITE_SHEET_URL=(.+)/);
  if (match) sheetUrl = match[1].trim();
}

console.log(`Current VITE_SHEET_URL: ${sheetUrl || '(not configured)'}`);

// Check if CSV exists
const csvPath = path.join(projectRoot, 'demo-products.generated.csv');
const hasCsv = fs.existsSync(csvPath);

console.log('\n--- SAFE SEED INSTRUCTIONS FOR GOOGLE SHEETS ---\n');
console.log('Option 1: Google Apps Script Editor (Recommended & Safest)');
console.log('-----------------------------------------------------------');
console.log('1. Open your live Google Sheet for IT Kingdom.');
console.log('2. Click Extensions > Apps Script.');
console.log('3. Ensure your docs/Code-v6.gs is updated with the latest version from this repository.');
console.log('4. From the function dropdown at the top toolbar, select: seedDemoProducts');
console.log('5. Click "Run".');
console.log('   -> It checks for existing products by Enquiry code and Name.');
console.log('   -> It adds the 10 demo products without duplicates.');
console.log('   -> It formats columns and clears the public cache automatically.');
console.log('6. To remove the demo products after testing, select: removeDemoProducts and click "Run".\n');

console.log('Option 2: Direct Google Sheet CSV Import');
console.log('----------------------------------------');
console.log(`1. Locate generated CSV: ${csvPath}`);
console.log('2. In Google Sheets, open the "Products" tab.');
console.log('3. Click File > Import > Upload > Select demo-products.generated.csv');
console.log('4. Choose Import location: "Append to current sheet" (or replace if empty).');
console.log('5. Keep all columns aligned with header: Active, Name, Category, Price, Description, Image URL, Enquiry code.\n');

console.log('Option 3: Admin Dashboard Management');
console.log('------------------------------------');
console.log('1. Log into https://itkingdom.in/admin (or local /admin) with an authorized Google account.');
console.log('2. Navigate to "Hardware Products" tab.');
console.log('3. You can view all seeded products, edit pricing, toggle Active status, or delete items.');
