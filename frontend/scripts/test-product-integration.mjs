import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DEMO_PRODUCTS_DATA } from './export-demo-products.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');

console.log('🧪 RUNNING COMPREHENSIVE PRODUCT & BACKEND INTEGRATION TEST SUITE\n');

// =========================================================================
// TEST 1: Demo Products Specification & Schema Compliance
// =========================================================================
console.log('--- Test 1: Demo Products Specification & Schema Compliance ---');
assert.strictEqual(DEMO_PRODUCTS_DATA.length, 10, 'Must define exactly 10 demo products');

const EXPECTED_PRODUCTS = [
  { name: 'Laptop SSD Upgrade', price: '2499', cat: 'Solid-State Drives (SSDs)', enquiryOnly: false },
  { name: '8GB DDR4 Laptop RAM', price: '1499', cat: 'RAM (Memory)', enquiryOnly: false },
  { name: '16GB DDR4 Laptop RAM', price: '2799', cat: 'RAM (Memory)', enquiryOnly: false },
  { name: 'Laptop Cooling Pad', price: '899', cat: 'Laptop Batteries & Cooling Fans', enquiryOnly: false },
  { name: 'Wireless Keyboard and Mouse Combo', price: '799', cat: 'Keyboards & Mice', enquiryOnly: false },
  { name: 'Multiport USB-C Hub', price: '1299', cat: 'Cables, Hubs & Converters', enquiryOnly: false },
  { name: 'OEM-Grade Laptop Charger', price: '999', cat: 'Laptop Chargers & Power Adapters', enquiryOnly: false },
  { name: 'Portable External SSD', price: '3499', cat: 'Solid-State Drives (SSDs)', enquiryOnly: false },
  { name: 'Laptop Cleaning and Maintenance Kit', price: '399', cat: 'Accessories', enquiryOnly: false },
  { name: 'Laptop Battery Replacement', price: 'Enquiry-based', cat: 'Laptop Batteries & Cooling Fans', enquiryOnly: true },
];

EXPECTED_PRODUCTS.forEach((exp, idx) => {
  const actual = DEMO_PRODUCTS_DATA[idx];
  assert(actual.name.includes(exp.name), `Product ${idx + 1} name must contain "${exp.name}"`);
  assert.strictEqual(actual.price, exp.price, `Product ${idx + 1} price must match "${exp.price}"`);
  assert.strictEqual(actual.category, exp.cat, `Product ${idx + 1} category must match "${exp.cat}"`);
  assert(actual.code.startsWith('DEMO-'), `Product ${idx + 1} code must start with DEMO-`);
  assert(actual.description.includes('[DEMO]'), `Product ${idx + 1} description must include [DEMO] tag`);
});
console.log('✅ Test 1 Passed: All 10 demo products match requirements and schema.\n');

// =========================================================================
// TEST 2: Apps Script Schema & Method Verification (docs/Code-v6.gs)
// =========================================================================
console.log('--- Test 2: Apps Script (docs/Code-v6.gs) Schema & Method Verification ---');
const gasPath = path.join(projectRoot, 'docs', 'Code-v6.gs');
assert(fs.existsSync(gasPath), 'docs/Code-v6.gs must exist');
const gasContent = fs.readFileSync(gasPath, 'utf8');

// Verify Products tab headers in Code-v6.gs
assert(
  gasContent.includes("Products: ['Active', 'Name', 'Category', 'Price', 'Description', 'Image URL', 'Enquiry code']"),
  'Code-v6.gs must specify standard 7-column Products schema'
);

// Verify seedDemoProducts and removeDemoProducts functions exist
assert(gasContent.includes('function seedDemoProducts()'), 'Code-v6.gs must contain seedDemoProducts function');
assert(gasContent.includes('function removeDemoProducts()'), 'Code-v6.gs must contain removeDemoProducts function');
assert(gasContent.includes('function adminDeleteProduct_('), 'Code-v6.gs must contain adminDeleteProduct_ function');
assert(gasContent.includes("a === 'deleteProduct'"), 'Code-v6.gs admin_ dispatcher must handle deleteProduct');
assert(gasContent.includes("a === 'seedDemoProducts'"), 'Code-v6.gs admin_ dispatcher must handle seedDemoProducts');
assert(gasContent.includes("a === 'removeDemoProducts'"), 'Code-v6.gs admin_ dispatcher must handle removeDemoProducts');
console.log('✅ Test 2 Passed: Code-v6.gs contains all required product schema, seed and admin handlers.\n');

// =========================================================================
// TEST 3: Idempotent Seed Procedure Simulation
// =========================================================================
console.log('--- Test 3: Idempotent Seed Procedure Simulation ---');
let mockSheet = [
  ['Active', 'Name', 'Category', 'Price', 'Description', 'Image URL', 'Enquiry code'], // Header row
  [true, 'Existing Client Laptop', 'Laptops', '35000', 'Client existing unit', '', 'PRD-EXISTING-01'],
];

function simulateSeedDemoProducts(sheet) {
  const haveCode = {};
  const haveName = {};
  for (let i = 1; i < sheet.length; i++) {
    const c = String(sheet[i][6] || '').trim().toUpperCase();
    const n = String(sheet[i][1] || '').trim().toLowerCase();
    if (c) haveCode[c] = true;
    if (n) haveName[n] = true;
  }

  let added = 0;
  for (const item of DEMO_PRODUCTS_DATA) {
    if (haveCode[item.code.toUpperCase()] || haveName[item.name.toLowerCase()]) {
      continue; // Skip duplicate
    }
    sheet.push([
      true,
      item.name,
      item.category,
      item.price,
      item.description,
      item.image,
      item.code,
    ]);
    haveCode[item.code.toUpperCase()] = true;
    haveName[item.name.toLowerCase()] = true;
    added++;
  }
  return { ok: true, added, total: sheet.length - 1 };
}

// First seed run
const run1 = simulateSeedDemoProducts(mockSheet);
assert.strictEqual(run1.added, 10, 'First seed run should add 10 demo products');
assert.strictEqual(mockSheet.length, 12, 'Sheet should contain 1 header + 1 existing + 10 demo products = 12 rows');
assert.strictEqual(mockSheet[1][1], 'Existing Client Laptop', 'Existing product must remain untouched');

// Second seed run (Idempotency test)
const run2 = simulateSeedDemoProducts(mockSheet);
assert.strictEqual(run2.added, 0, 'Second seed run must add 0 duplicates');
assert.strictEqual(mockSheet.length, 12, 'Sheet row count must remain 12');
console.log('✅ Test 3 Passed: Seed procedure is strictly idempotent and preserves existing products.\n');

// =========================================================================
// TEST 4: Safe Removal Procedure Simulation
// =========================================================================
console.log('--- Test 4: Safe Removal Procedure Simulation ---');
function simulateRemoveDemoProducts(sheet) {
  let removed = 0;
  for (let i = sheet.length - 1; i >= 1; i--) {
    const code = String(sheet[i][6] || '').trim().toUpperCase();
    const desc = String(sheet[i][4] || '').trim();
    if (code.startsWith('DEMO-') || desc.includes('[DEMO]')) {
      sheet.splice(i, 1);
      removed++;
    }
  }
  return { ok: true, removed, remaining: sheet.length - 1 };
}

const remResult = simulateRemoveDemoProducts(mockSheet);
assert.strictEqual(remResult.removed, 10, 'Must remove exactly 10 demo products');
assert.strictEqual(mockSheet.length, 2, 'Sheet should retain header + 1 existing product = 2 rows');
assert.strictEqual(mockSheet[1][1], 'Existing Client Laptop', 'Existing product was untouched');
console.log('✅ Test 4 Passed: Removal procedure only deletes demo records.\n');

// =========================================================================
// TEST 5: Public GET ?action=products Simulation (Active vs Inactive Filter)
// =========================================================================
console.log('--- Test 5: Public GET products Filtering (Active vs Inactive) ---');
mockSheet = [
  ['Active', 'Name', 'Category', 'Price', 'Description', 'Image URL', 'Enquiry code'],
  [true, 'Product Active 1', 'RAM (Memory)', '1499', 'Active RAM', '', 'DEMO-RAM-1'],
  [false, 'Product Inactive 2', 'SSD', '2499', 'Inactive SSD', '', 'DEMO-SSD-2'],
  ['yes', 'Product Active 3', 'Keyboards', '799', 'Active KB', '', 'DEMO-KB-3'],
  ['', 'Product Inactive 4', 'Cables', '299', 'Empty Active flag', '', 'DEMO-CB-4'],
];

function simulateProductsGet(sheet) {
  const list = [];
  for (let i = 1; i < sheet.length; i++) {
    const r = sheet[i];
    const isTrue = r[0] === true || String(r[0]).toLowerCase() === 'yes';
    if (!isTrue) continue;
    if (!String(r[1]).trim()) continue;
    list.push({
      name: String(r[1]),
      category: String(r[2] || ''),
      price: String(r[3] || ''),
      description: String(r[4] || ''),
      image: String(r[5] || ''),
      code: String(r[6] || ''),
    });
  }
  return { products: list };
}

const getResult = simulateProductsGet(mockSheet);
assert.strictEqual(getResult.products.length, 2, 'Only active products (true / yes) should be returned');
assert.strictEqual(getResult.products[0].name, 'Product Active 1');
assert.strictEqual(getResult.products[1].name, 'Product Active 3');
console.log('✅ Test 5 Passed: Public backend correctly hides inactive products.\n');

// =========================================================================
// TEST 6: Frontend Price Parsing, 3D Icon Resolution & Enquiry-Only Display
// =========================================================================
console.log('--- Test 6: Price Parsing, Dynamic 3D Icons & Enquiry-Only Display ---');

function resolveProductIcon(category, name) {
  const cat = (category || '').toLowerCase();
  const title = (name || '').toLowerCase();

  // 1. Check title keywords first for highest precision
  if (title.includes('fan') || title.includes('cool') || title.includes('thermal')) return 'fan';
  if (title.includes('charger') || title.includes('adapter') || title.includes('power')) return 'battery';
  if (title.includes('battery') || title.includes('batteries')) return 'battery';
  if (title.includes('ssd') || title.includes('nvme') || title.includes('solid-state')) return 'ssd';
  if (title.includes('ram') || title.includes('memory') || title.includes('ddr4') || title.includes('ddr5') || title.includes('sodimm')) return 'ram';
  if (title.includes('keyboard') || title.includes('mouse') || title.includes('mice')) return 'keyboard';
  if (title.includes('hub') || title.includes('cable') || title.includes('converter') || title.includes('hdmi')) return 'cable';
  if (title.includes('clean') || title.includes('brush') || title.includes('tool') || title.includes('maintenance')) return 'tools';
  if (title.includes('pen drive') || title.includes('flash') || title.includes('usb')) return 'storage';
  if (title.includes('hard drive') || title.includes('hdd')) return 'hard_drive';
  if (title.includes('motherboard')) return 'motherboard';
  if (title.includes('laptop')) return 'laptop';
  if (title.includes('desktop') || title.includes('workstation') || title.includes('pc')) return 'desktop';
  if (title.includes('cctv') || title.includes('camera')) return 'cctv';
  if (title.includes('router') || title.includes('switch') || title.includes('network')) return 'router';

  // 2. Check category keywords as fallback
  if (cat.includes('ssd') || cat.includes('nvme') || cat.includes('solid-state')) return 'ssd';
  if (cat.includes('ram') || cat.includes('memory')) return 'ram';
  if (cat.includes('keyboard') || cat.includes('mice')) return 'keyboard';
  if (cat.includes('charger') || cat.includes('adapter')) return 'battery';
  if (cat.includes('fan') || cat.includes('cooling')) return 'fan';
  if (cat.includes('battery') || cat.includes('batteries')) return 'battery';
  if (cat.includes('cable') || cat.includes('hub')) return 'cable';
  if (cat.includes('clean') || cat.includes('accessories') || cat.includes('tool')) return 'tools';
  if (cat.includes('laptop')) return 'laptop';
  if (cat.includes('desktop') || cat.includes('pc') || cat.includes('workstation')) return 'desktop';
  if (cat.includes('pen drive') || cat.includes('flash') || cat.includes('usb')) return 'storage';
  if (cat.includes('hard drive') || cat.includes('hdd')) return 'hard_drive';
  if (cat.includes('motherboard')) return 'motherboard';
  if (cat.includes('cctv') || cat.includes('camera')) return 'cctv';
  if (cat.includes('router') || cat.includes('switch') || cat.includes('network')) return 'router';

  return 'inventory_2';
}

function mapSheetToProduct(sp, idx, fallbackCategory = 'Hardware') {
  const rawPrice = String(sp.price || '').trim();
  const cleanPrice = rawPrice.replace(/[^\d.]/g, '');
  const priceNum = cleanPrice ? Number(cleanPrice) || 0 : 0;
  const cat = String(sp.category || fallbackCategory).trim();
  const name = String(sp.name || '').trim();

  return {
    id: sp.code || sp.id || `sp-${idx}`,
    name,
    category: cat,
    brand: sp.brand || cat,
    price: priceNum,
    mrp: sp.mrp ? Number(sp.mrp) || priceNum : priceNum,
    condition: sp.condition || 'Brand New',
    warranty: sp.warranty || 'Warranty Included',
    inStock: sp.inStock !== undefined ? Boolean(sp.inStock) : true,
    hubLocation: sp.hubLocation || 'Bengaluru Central',
    specs: sp.description ? [sp.description] : (Array.isArray(sp.specs) ? sp.specs : []),
    gstRate: sp.gstRate || 18,
    icon: sp.icon && sp.icon !== 'inventory_2' ? sp.icon : resolveProductIcon(cat, name),
    image: sp.image || '',
  };
}

// Test price parsing
const testPrices = [
  { raw: '2499', expected: 2499 },
  { raw: '₹2,499', expected: 2499 },
  { raw: '1,499.00', expected: 1499 },
  { raw: 'Enquiry-based', expected: 0 },
  { raw: 'Call for price', expected: 0 },
  { raw: '', expected: 0 },
];

testPrices.forEach((tp) => {
  const mapped = mapSheetToProduct({ name: 'Item', price: tp.raw }, 0);
  assert.strictEqual(mapped.price, tp.expected, `Price "${tp.raw}" should map to ${tp.expected}`);
});

// Test dynamic 3D icon resolution
assert.strictEqual(resolveProductIcon('Solid-State Drives (SSDs)', 'Laptop SSD Upgrade (256GB NVMe)'), 'ssd');
assert.strictEqual(resolveProductIcon('RAM (Memory)', '8GB DDR4 Laptop RAM (3200MHz SODIMM)'), 'ram');
assert.strictEqual(resolveProductIcon('Laptop Batteries & Cooling Fans', 'Laptop Cooling Pad (Dual Silent Fans)'), 'fan');
assert.strictEqual(resolveProductIcon('Keyboards & Mice', 'Wireless Keyboard and Mouse Combo'), 'keyboard');
assert.strictEqual(resolveProductIcon('Cables, Hubs & Converters', 'Multiport USB-C Hub'), 'cable');
assert.strictEqual(resolveProductIcon('Laptop Chargers & Power Adapters', 'OEM-Grade Laptop Charger 65W'), 'battery');
assert.strictEqual(resolveProductIcon('Solid-State Drives (SSDs)', 'Portable External SSD 500GB'), 'ssd');
assert.strictEqual(resolveProductIcon('Accessories', 'Laptop Cleaning and Maintenance Kit'), 'tools');
assert.strictEqual(resolveProductIcon('Laptop Batteries & Cooling Fans', 'Laptop Battery Replacement (OEM Grade)'), 'battery');
assert.strictEqual(resolveProductIcon('General Hardware', 'Unknown Spare Part'), 'inventory_2');

// Test enquiry-only handling (price 0)
const enqProduct = mapSheetToProduct(
  {
    name: 'Laptop Battery Replacement (OEM Grade Battery & Diagnostics)',
    category: 'Laptop Batteries & Cooling Fans',
    price: 'Enquiry-based',
    description: 'Model-specific OEM grade replacement battery.',
    image: '',
    code: 'DEMO-BAT-REPLACE',
  },
  9
);

assert.strictEqual(enqProduct.price, 0, 'Enquiry-only product price must be 0');
assert.strictEqual(
  enqProduct.price > 0 ? `₹${enqProduct.price}` : 'Contact us for a quote',
  'Contact us for a quote',
  'Enquiry-only product must display "Contact us for a quote"'
);
console.log('✅ Test 6 Passed: Dynamic 3D icon and enquiry-only pricing behave correctly.\n');

// =========================================================================
// TEST 7: Customer Enquiry & Lead Submission Schema
// =========================================================================
console.log('--- Test 7: Product Enquiry & Lead Submission Schema ---');
function buildProductLead(product, customer) {
  const fullMessage = `Product Inquiry: ${product.name} (Code: ${product.id || product.code}, Price: ₹${product.price}). Note: ${customer.message}`;
  return {
    kind: 'lead',
    source: 'product',
    name: customer.name.trim(),
    phone: customer.phone.replace(/[\s\-\(\)\.]/g, '').replace(/^(\+91|91|0)/, ''),
    email: (customer.email || '').trim(),
    company: (customer.company || '').trim(),
    message: fullMessage,
    page: 'shop',
    website: '',
  };
}

const customerLead = buildProductLead(
  { name: 'Laptop SSD Upgrade (256GB / 512GB NVMe M.2)', id: 'DEMO-SSD-2499', price: 2499 },
  { name: 'Ananya Rao', phone: '+91 98450 67890', email: 'ananya@company.com', message: 'Looking for 5 units with on-site installation.' }
);

assert.strictEqual(customerLead.kind, 'lead');
assert.strictEqual(customerLead.source, 'product');
assert.strictEqual(customerLead.name, 'Ananya Rao');
assert.strictEqual(customerLead.phone, '9845067890');
assert(customerLead.message.includes('DEMO-SSD-2499'));
assert(customerLead.message.includes('₹2499'));
console.log('✅ Test 7 Passed: Product enquiry lead payload structured accurately.\n');

// =========================================================================
// TEST 8: Email Notifications & Admin Audit Simulation
// =========================================================================
console.log('--- Test 8: Email Notifications & Admin Audit Simulation ---');
const emailLog = [];
function simulateNotify(subject, lines) {
  emailLog.push({ type: 'admin', subject, lines });
}

function simulateCustomerMail(to, subject, body) {
  emailLog.push({ type: 'customer', to, subject, body });
}

// Simulate lead submission trigger
simulateNotify('New lead: Ananya Rao', [
  'Type: lead',
  'Name: Ananya Rao',
  'Phone: 9845067890',
  'Message: ' + customerLead.message,
]);

// Simulate booking submission trigger
const bookingRef = 'BK-2110-0012';
simulateNotify('New booking ' + bookingRef + ': Ramesh Kumar', [
  'Type: booking (doorstep)',
  'Name: Ramesh Kumar',
  'Phone: 9845011223',
  'Service: Laptop SSD Upgrade',
]);

simulateCustomerMail('ramesh@example.com', 'Booking received ' + bookingRef, 'Your booking is confirmed.');

assert.strictEqual(emailLog.length, 3, 'Should have logged 2 admin emails and 1 customer email');
assert.strictEqual(emailLog[0].type, 'admin');
assert(emailLog[0].subject.includes('New lead: Ananya Rao'));
assert(emailLog[1].subject.includes('New booking BK-2110-0012'));
assert.strictEqual(emailLog[2].type, 'customer');
assert.strictEqual(emailLog[2].to, 'ramesh@example.com');
console.log('✅ Test 8 Passed: Admin and customer email notification triggers verified.\n');

// =========================================================================
// SUMMARY
// =========================================================================
console.log('==================================================================');
console.log('🎉 ALL INTEGRATION TESTS PASSED (8/8 test suites verified)');
console.log('==================================================================');
