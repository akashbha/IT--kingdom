/**
 * IT Kingdom backend on Google Sheets (Google Apps Script)  -  v6 (adds address, map and Google link settings for local SEO)
 *
 * What it does
 *   POST  kind="lead"     -> adds a row to the Leads tab (lead box, business enquiry, blog button)
 *   POST  kind="booking"  -> adds a row to the Bookings tab and returns a booking reference
 *   GET   ?action=track   -> repair tracker (reads the Jobs tab, needs reference + phone)
 *   GET   ?action=products-> product list for the website (reads the Products tab)
 *   GET   ?action=posts | post&slug= | services | settings  -> published content for the website
 *   POST  kind="admin"    -> admin dashboard (login, list, setStatus, createJob, saveJob,
 *                            contentList, getPost, savePost, saveService, saveProduct, saveSetting). Needs ADMIN_KEY.
 *
 * SETUP (10 minutes)
 *  1. Create a new Google Sheet. Open Extensions > Apps Script. Delete the sample code
 *     and paste this whole file. Click Save.
 *  2. Choose the function "setup" in the toolbar and click Run. Approve the permissions.
 *     (Google shows "unverified app". Click Advanced > Go to project. This is your own script.)
 *     This creates the tabs Leads, Bookings, Jobs and Products with headers and dropdowns.
 *  3. Open Project Settings (gear icon) > Script properties > Add property:
 *       NOTIFY_EMAIL      the email that should receive a message for every new lead or booking
 *       GOOGLE_CLIENT_ID  the OAuth Web client ID from Google Cloud (ends in .apps.googleusercontent.com).
 *                         e.g. 249391218695-d5d0rasj7hus822qpd5tcm20l2uobmdi.apps.googleusercontent.com
 *       ADMIN_EMAILS      comma-separated Google accounts allowed to use the admin, e.g. itkingdom.support.in@gmail.com
 *       ADMIN_KEY         OPTIONAL emergency password (12+ characters, long and random). DELETE this property once
 *                         Google sign-in works, and the password route is switched off completely.
 *       BUSINESS_PHONE    optional. Shown in customer emails (default 9620969619).
 *       TURNSTILE_SECRET  optional. Cloudflare Turnstile secret key to block bots.
 *                         Leave it out and the check is skipped.
 *  4. Click Deploy > New deployment > gear icon > Web app.
 *       Execute as:      Me
 *       Who has access:  Anyone
 *     Click Deploy and copy the Web app URL.
 *  5. Put that URL into the website config as SHEET_URL.
 *
 * AFTER YOU EDIT THIS CODE
 *   Deploy > Manage deployments > pencil icon > Version: New version > Deploy.
 *   The URL stays the same. If you skip this, the website keeps running the old code.
 *
 * PRIVACY
 *   Keep the Sheet itself private (do not share it publicly). The web app returns only what the
 *   website needs: tracker status for a matching reference and phone, and active products.
 *   Names and phone numbers are never sent back to visitors.
 *
 * LIMITS
 *   Free Google accounts can send about 100 emails a day from a script, Workspace accounts more.
 *   Sheets suits a small business. If leads reach hundreds a day, move to a real database.
 */

var TZ = 'Asia/Kolkata';
var JOB_STATUSES = ['Started', 'Completed', 'Received', 'Diagnosed', 'Repair', 'Handover'];
var MAX_TRACK_TRIES = 10;     // wrong guesses per reference per hour
var MAX_SUBMITS_PER_HOUR = 5; // form submissions per phone number per hour
var MAX_ADMIN_FAILS = 10;     // wrong admin passwords per hour (all sources together)
var BIZ = 'IT Kingdom';
var LEAD_STATUSES = ['New', 'Contacted', 'Available', 'Unavailable', 'Won', 'Lost'];
var BOOKING_STATUSES = ['Started', 'Completed', 'New', 'Confirmed', 'Done', 'Cancelled'];
var ORDER_STATUSES = ['Order Received', 'Processing / Ready for Delivery', 'Delivered', 'captured', 'verified', 'refunded'];
var DESKTOP_QUOTE_STATUSES = ['New', 'Under Review', 'Clarification Required', 'Quotation Sent', 'Approved', 'Closed'];

var TABS = {
  Leads:    ['Received', 'Source', 'Name', 'Phone', 'Email', 'Company', 'Message', 'Page', 'Status'],
  Bookings: ['Received', 'Ref', 'Type', 'Service', 'Date', 'Time window', 'Name', 'Phone', 'Area', 'Address', 'Devices', 'Problem', 'Status', 'Email'],
  Jobs:     ['Ref', 'Phone', 'Name', 'Service', 'Status', 'Updated', 'Note (shown to customer)'],
  Products: ['Active', 'Name', 'Category', 'Price', 'Description', 'Image URL', 'Enquiry code'],
  Posts:    ['Status', 'Title', 'Slug', 'Category', 'Summary', 'Cover image URL', 'Body', 'Published date', 'Updated', 'Author', 'Tags', 'SEO Title', 'Meta Description', 'Social Image', 'Updated By'],
  Services: ['Active', 'Order', 'Name', 'Slug', 'Icon', 'Short description', 'Long description'],
  Settings: ['Key', 'Value'],
  'Admin log': ['Time', 'Admin', 'Action', 'Detail'],
  Payments: ['Time', 'Payment Ref', 'Booking Ref', 'Razorpay Order ID', 'Razorpay Payment ID', 'Amount', 'Currency', 'Status', 'Environment', 'Customer Name', 'Phone', 'Email', 'Notes'],
  Orders: [
    'Order ID', 'Time', 'Customer Name', 'Phone', 'Email', 'Address', 'Pincode',
    'Item Summary', 'Items JSON', 'Subtotal', 'Shipping', 'Total Amount',
    'Payment Status', 'Fulfillment Status', 'Razorpay Payment ID', 'Notes'
  ],
  Reviews: [
    'ID', 'Reviewer Name', 'Review Text', 'Rating', 'Review Date', 'Review URL', 'Source', 'Verification Status', 'Featured', 'Order', 'Status', 'Internal Notes', 'Created At', 'Updated At', 'Updated By'
  ],
  'Desktop Quotes': [
    'Ref', 'Received', 'Status', 'Name', 'Phone', 'Email', 'Company', 'Location',
    'Primary Usage', 'Config Pref', 'Budget', 'Quantity', 'CPU', 'Motherboard',
    'RAM', 'Primary Storage', 'Secondary Storage', 'GPU', 'PSU', 'Cabinet',
    'Cooling', 'Monitor', 'Peripherals', 'Connectivity', 'OS', 'Software',
    'Warranty', 'Delivery', 'Required Date', 'Additional Notes', 'GST Details',
    'PDF Status', 'Admin Notified', 'Customer Notified'
  ]
};
var SESSION_SECONDS = 21600;            // 6 hours, renewed on every request (6 hours is the CacheService maximum)
var SESSION_MAX_MS = 12 * 3600 * 1000;  // a session can never live longer than 12 hours in total
var SESSION_RE = /^[a-f0-9]{64}$/;
var MAX_GOOGLE_TRIES = 60;              // Google sign-in attempts per hour (protects the daily fetch quota)
var POST_STATUSES = ['Draft', 'Published', 'Archived'];
var SETTING_KEYS = [
  'phone', 'whatsapp', 'hours', 'address', 'email', 'announcement',
  'gstin', 'onlineSupportFee', 'serviceAreas', 'deviceBrands',
  'streetAddress', 'postalCode', 'latitude', 'longitude', 'googleBusinessUrl', 'googleReviewsUrl',
  'heroTitle', 'heroSubtitle', 'heroDescription', 'heroCtaText', 'heroCtaLink', 'heroSecondaryCtaText', 'heroSecondaryCtaLink',
  'servicesTitle', 'servicesDescription',
  'googleMapsUrl', 'facebookUrl', 'instagramUrl', 'linkedinUrl', 'youtubeUrl', 'twitterUrl',
  'notifyEmail', 'shopCategories', 'googlePlaceId', 'googleSyncStatus', 'googleLastSync'
];

/* ---------- One-time setup ---------- */
function setup() {
  var ss = SpreadsheetApp.getActive();
  Object.keys(TABS).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    var heads = TABS[name];
    sh.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  list_('Leads', 9, LEAD_STATUSES);
  list_('Bookings', 13, BOOKING_STATUSES);
  list_('Jobs', 5, JOB_STATUSES);
  list_('Desktop Quotes', 3, DESKTOP_QUOTE_STATUSES);
  ss.getSheetByName('Leads').getRange(2, 4, 2000, 1).setNumberFormat('@');
  ss.getSheetByName('Bookings').getRange(2, 8, 2000, 1).setNumberFormat('@');
  ss.getSheetByName('Jobs').getRange(2, 2, 2000, 1).setNumberFormat('@');
  ss.getSheetByName('Products').getRange(2, 1, 500, 1).insertCheckboxes();

  // v4: content tabs. Text format stops a cell from ever being treated as a formula.
  list_('Posts', 1, POST_STATUSES);
  textCols_('Posts', 2, 15, 2000);
  textCols_('Services', 3, 7, 500);
  textCols_('Products', 2, 7, 500);
  textCols_('Settings', 2, 2, 100);
  textCols_('Payments', 1, 13, 2000);
  list_('Orders', 14, ORDER_STATUSES);
  textCols_('Orders', 1, 16, 2000);
  textCols_('Desktop Quotes', 1, 34, 2000);
  textCols_('Reviews', 1, 15, 2000);
  ss.getSheetByName('Services').getRange(2, 1, 200, 1).insertCheckboxes();
  seedSettings_();
}
function textCols_(tab, c1, c2, rows) {
  SpreadsheetApp.getActive().getSheetByName(tab).getRange(2, c1, rows, c2 - c1 + 1).setNumberFormat('@');
}
// Adds any setting that is missing and never overwrites a value already there.
// CONFIRM THESE WITH THE CLIENT, then edit them in the Settings tab (or the admin dashboard).
function seedSettings_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('Settings');
  var defaults = {
    phone: '9620969619',
    whatsapp: '919620969619',
    hours: 'Mon-Sun 10:00 AM - 9:30 PM',
    address: 'Kengeri, Bengaluru',
    servicesTitle: 'IT Services & Computer Repairs in Bengaluru',
    servicesDescription: 'Professional laptop and desktop repairs, chip-level motherboard diagnostics, genuine spare parts, and enterprise IT hardware solutions. Get clear estimates before repair, transparent service communication, and confidential handling of personal and business devices across Bengaluru West.'
  };
  var have = {};
  col_('Settings', 1, 1).forEach(function (r) { have[String(r[0]).trim()] = true; });
  SETTING_KEYS.forEach(function (k) {
    if (have[k]) return;
    var n = sh.getLastRow() + 1;
    sh.getRange(n, 1, 1, 2).setValues([[k, defaults[k] || '']]);
  });
}

/* ---------- Demo Products Catalogue & Seed/Cleanup Procedures ---------- */
var DEMO_PRODUCTS = [
  ['Laptop SSD Upgrade (256GB / 512GB NVMe M.2)', 'Solid-State Drives (SSDs)', '2499', 'High-speed NVMe M.2 SSD upgrade with OS cloning, clean mounting, and thermal testing for laptops. [DEMO]', '', 'DEMO-SSD-2499'],
  ['8GB DDR4 Laptop RAM (3200MHz SODIMM)', 'RAM (Memory)', '1499', 'High-performance 3200MHz DDR4 SODIMM RAM module for responsive multitasking and system speed. [DEMO]', '', 'DEMO-RAM-8GB'],
  ['16GB DDR4 Laptop RAM (3200MHz SODIMM)', 'RAM (Memory)', '2799', '16GB DDR4 3200MHz high-density laptop RAM upgrade for intensive workloads and development. [DEMO]', '', 'DEMO-RAM-16GB'],
  ['Laptop Cooling Pad (Dual Silent Fans & Ergonomic Stand)', 'Laptop Batteries & Cooling Fans', '899', 'USB-powered dual fan cooling pad with multi-angle height adjustment and anti-slip laptop stopper. [DEMO]', '', 'DEMO-COOL-PAD'],
  ['Wireless Keyboard and Mouse Combo (2.4GHz USB Nano)', 'Keyboards & Mice', '799', 'Slim ergonomic wireless keyboard and silent optical mouse combo with single 2.4GHz USB receiver. [DEMO]', '', 'DEMO-KB-MSE-COMBO'],
  ['Multiport USB-C Hub (4K HDMI, USB 3.0, PD Passthrough)', 'Cables, Hubs & Converters', '1299', 'Aluminum USB Type-C multiport adapter featuring 4K HDMI video output, high-speed USB 3.0, and Power Delivery. [DEMO]', '', 'DEMO-USBC-HUB'],
  ['OEM-Grade Laptop Charger (65W Barrel Pin / Type-C)', 'Laptop Chargers & Power Adapters', '999', 'Surge-protected 65W power adapter with heavy-duty AC cord and stable voltage regulation for laptops. [DEMO]', '', 'DEMO-CHG-65W'],
  ['Portable External SSD (500GB High-Speed USB 3.2)', 'Solid-State Drives (SSDs)', '3499', 'Shock-resistant portable external SSD with up to 1050MB/s transfer speeds and Type-C connectivity. [DEMO]', '', 'DEMO-EXT-SSD-500'],
  ['Laptop Cleaning and Maintenance Kit (Screen Cleaner & Antistatic Brush)', 'Accessories', '399', 'Specialized non-streaking screen cleaner solution, microfibre cloth, and antistatic keyboard detailing brush. [DEMO]', '', 'DEMO-CLEAN-KIT'],
  ['Laptop Battery Replacement (OEM Grade Battery & Diagnostics)', 'Laptop Batteries & Cooling Fans', 'Enquiry-based', 'Model-specific OEM grade replacement battery with internal battery health calibration and safe disposal. [DEMO]', '', 'DEMO-BAT-REPLACE']
];

/* Pre-configured Assembled Desktop PC builds for Google Sheets Products tab */
var DEMO_DESKTOP_PRODUCTS = [
  ['Office & Business Desktop PC (Intel Core i3/i5, 16GB RAM, 512GB NVMe SSD, WiFi)', 'Assembled Desktop', '24999', 'High-reliability office desktop PC tower with fast NVMe boot drive, silent cooling, and 1-year warranty. [DEMO]', '', 'DEMO-PC-OFFICE'],
  ['Pro Gaming & Streaming Rig (AMD Ryzen 5 / i5, RTX 4060 8GB, 16GB DDR5, 1TB NVMe, RGB)', 'Assembled Desktop', '64999', 'High-performance 1080p/1440p gaming tower with high-airflow mesh cabinet, 650W Bronze PSU, and stress-tested thermals. [DEMO]', '', 'DEMO-PC-GAMING'],
  ['Architectural CAD & 3D Workstation (Intel Core i7, RTX 4070 / Quadro, 32GB DDR5, 2TB SSD)', 'Assembled Desktop', '115000', 'Heavy-workload CAD, SolidWorks, Revit, and 4K video rendering workstation tower with Tier-1 PSU and liquid cooling. [DEMO]', '', 'DEMO-PC-WORKSTATION'],
  ['Corporate Bulk IT Fleet Desktop (Custom Core i5, 16GB RAM, 512GB SSD, Dual Display Ready)', 'Assembled Desktop', 'Enquiry-based', 'Standardized enterprise desktop fleet for call centers, finance firms, and IT workspaces with volume GST discount. [DEMO]', '', 'DEMO-PC-CORP']
];

/**
 * Seeds pre-configured Assembled Desktop models into the Products tab idempotently.
 */
function seedDemoDesktopProducts() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('Products');
  if (!sh) {
    sh = ss.insertSheet('Products');
    var heads = TABS.Products;
    sh.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(2, 1, 500, 1).insertCheckboxes();
    textCols_('Products', 2, 7, 500);
  }

  var existing = sh.getDataRange().getValues();
  var haveCode = {};
  var haveName = {};
  for (var i = 1; i < existing.length; i++) {
    var c = String(existing[i][6] || '').trim().toUpperCase();
    var n = String(existing[i][1] || '').trim().toLowerCase();
    if (c) haveCode[c] = true;
    if (n) haveName[n] = true;
  }

  var added = 0;
  DEMO_DESKTOP_PRODUCTS.forEach(function (item) {
    var name = item[0];
    var code = item[5];
    if (haveCode[code.toUpperCase()] || haveName[name.toLowerCase()]) {
      return;
    }
    var row = sh.getLastRow() + 1;
    sh.getRange(row, 1).insertCheckboxes().setValue(true);
    sh.getRange(row, 2, 1, 6).setValues([[item[0], item[1], item[2], item[3], item[4], item[5]]]);
    haveCode[code.toUpperCase()] = true;
    haveName[name.toLowerCase()] = true;
    added++;
  });

  clearCache_();
  Logger.log('seedDemoDesktopProducts: Added ' + added + ' desktop models. Total: ' + (sh.getLastRow() - 1));
  return { ok: true, added: added, total: sh.getLastRow() - 1 };
}

/**
 * Seeds demo products into the Products tab safely and idempotently.
 * Checks existing rows by Enquiry code and Name before inserting so that
 * repeated runs never create duplicates and existing live products are preserved.
 */
function seedDemoProducts() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('Products');
  if (!sh) {
    sh = ss.insertSheet('Products');
    var heads = TABS.Products;
    sh.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(2, 1, 500, 1).insertCheckboxes();
    textCols_('Products', 2, 7, 500);
  }

  var existing = sh.getDataRange().getValues();
  var haveCode = {};
  var haveName = {};
  for (var i = 1; i < existing.length; i++) {
    var c = String(existing[i][6] || '').trim().toUpperCase();
    var n = String(existing[i][1] || '').trim().toLowerCase();
    if (c) haveCode[c] = true;
    if (n) haveName[n] = true;
  }

  var added = 0;
  DEMO_PRODUCTS.forEach(function (item) {
    var name = item[0];
    var code = item[5];
    if (haveCode[code.toUpperCase()] || haveName[name.toLowerCase()]) {
      return; // Skip existing product, prevents duplicates
    }
    var row = sh.getLastRow() + 1;
    sh.getRange(row, 1).insertCheckboxes().setValue(true);
    sh.getRange(row, 2, 1, 6).setValues([[item[0], item[1], item[2], item[3], item[4], item[5]]]);
    haveCode[code.toUpperCase()] = true;
    haveName[name.toLowerCase()] = true;
    added++;
  });

  clearCache_();
  Logger.log('seedDemoProducts: Added ' + added + ' demo products. Total products: ' + (sh.getLastRow() - 1));
  return { ok: true, added: added, total: sh.getLastRow() - 1 };
}

/**
 * Safely removes demo products from the Products tab.
 * Identifies demo rows by Enquiry code prefix 'DEMO-' or description '[DEMO]'.
 * Preserves all non-demo products. Deletes rows from bottom to top to preserve indexing.
 */
function removeDemoProducts() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('Products');
  if (!sh) return { ok: true, removed: 0 };

  var rows = sh.getDataRange().getValues();
  var removed = 0;
  for (var i = rows.length - 1; i >= 1; i--) {
    var code = String(rows[i][6] || '').trim().toUpperCase();
    var desc = String(rows[i][4] || '').trim();
    if (code.indexOf('DEMO-') === 0 || desc.indexOf('[DEMO]') >= 0) {
      sh.deleteRow(i + 1);
      removed++;
    }
  }

  clearCache_();
  Logger.log('removeDemoProducts: Removed ' + removed + ' demo products. Remaining products: ' + (sh.getLastRow() - 1));
  return { ok: true, removed: removed, remaining: sh.getLastRow() - 1 };
}

/**
 * Seeds exactly 5 clearly labelled demo records for each applicable demo-data category:
 * Products (5), Services (5), Posts (5), Leads (5), Bookings (5), Jobs (5), Desktop Quotes (5), Reviews (5).
 * Idempotent: checks for existing codes, slugs, and refs so repeated calls never duplicate data.
 */
function seedAllDemoData() {
  var ss = SpreadsheetApp.getActive();
  var counts = {};

  // 1. Products (5)
  counts.products = seedDemoProducts().added;

  // 2. Services (5)
  var ssh = ss.getSheetByName('Services') || ss.insertSheet('Services');
  var sRows = ssh.getDataRange().getValues();
  var haveServiceSlugs = {};
  for (var i = 1; i < sRows.length; i++) {
    haveServiceSlugs[String(sRows[i][3] || '').trim().toLowerCase()] = true;
  }
  var demoServices = [
    [true, 1, 'Laptop Motherboard & Chip-Level Repair', 'motherboard-chip-level-repair', 'memory', 'Precision chip-level troubleshooting, BGA rework, capacitor/MOSFET replacement, and liquid damage ultrasonic cleaning.', 'Expert motherboard repair for laptops with power failure, display blackout, charging IC short circuits, and liquid exposure. All repairs conducted on ESD-safe benches using thermal imaging and high-grade microscopes.'],
    [true, 2, 'Laptop Display & Screen Replacement', 'laptop-screen-replacement', 'laptop_chromebook', 'Cracked screen replacements, FHD/IPS/OLED panel upgrades, hinge torque adjustment, and display cable repair.', 'Fast, high-precision screen replacement for all major brands including Dell, Lenovo ThinkPad, HP, Asus, and Acer. Verified pixel testing, colour accuracy inspection, and secure bezel realignment.'],
    [true, 3, 'Battery & Power Jack Repair', 'laptop-battery-power-repair', 'battery_charging_full', 'OEM-grade battery replacements, swollen battery disposal, DC power jack soldering, and charging port repair.', 'Comprehensive battery and power diagnostics. We safely remove swollen or degraded battery packs, test charging controller ICs, and solder damaged DC-in charging jacks.'],
    [true, 4, 'Keyboard & Trackpad Replacement', 'laptop-keyboard-trackpad-repair', 'keyboard', 'Individual key repair, membrane/backlit keyboard swaps, and multi-touch trackpad sensor calibration.', 'Repair and replacement for non-responsive keys, sticky key mechanisms, liquid-damaged keyboards, and erratic trackpads. Genuine OEM spare parts fitted with structural integrity.'],
    [true, 5, 'Thermal Overhaul & Fan Lubrication', 'laptop-thermal-cooling-service', 'mode_fan', 'Arctic MX-4 thermal paste replacement, copper heat pipe ultrasonic dusting, and high-RPM fan maintenance.', 'Deep internal cleaning and thermal repasting to resolve loud fan noises, sudden thermal shutdowns, and performance throttling under heavy gaming or coding workloads.']
  ];
  var addedServices = 0;
  demoServices.forEach(function (s) {
    if (!haveServiceSlugs[s[3].toLowerCase()]) {
      var r = ssh.getLastRow() + 1;
      ssh.getRange(r, 1).insertCheckboxes().setValue(s[0]);
      ssh.getRange(r, 2, 1, 6).setValues([[s[1], s[2], s[3], s[4], s[5], s[6]]]);
      haveServiceSlugs[s[3].toLowerCase()] = true;
      addedServices++;
    }
  });
  counts.services = addedServices;

  // 3. Posts (5)
  var psh = ss.getSheetByName('Posts') || ss.insertSheet('Posts');
  var pRows = psh.getDataRange().getValues();
  var havePostSlugs = {};
  for (var i = 1; i < pRows.length; i++) {
    havePostSlugs[String(pRows[i][2] || '').trim().toLowerCase()] = true;
  }
  var demoPosts = [
    ['Published', '[DEMO] Diagnosing Laptop Motherboard Short Circuits with a Multimeter', 'demo-diagnosing-motherboard-short-circuits', 'Diagnostics', 'A technician guide to identifying 19V primary power rail shorts and 3V/5V standby circuit faults using resistance-to-ground measurements.', 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1200&q=80', '## Motherboard Power Architecture\n\nModern laptop motherboards rely on multi-stage power conversion rails...\n\n### Step 1: Resistance to Ground Check\nAlways measure resistance to ground on main inductor coils before applying bench power.\n\n### Step 2: Thermal Camera Localization\nA shorted ceramic capacitor will glow under infrared thermal imaging within seconds.', '2026-10-15', '2026-10-15', 'IT Kingdom Bench Team', 'Motherboard, Chip-Level, Hardware Diagnostics', 'Diagnosing Laptop Motherboard Shorts | IT Kingdom Technical Guide', 'Step-by-step diagnostic protocol for finding short circuits on laptop motherboards using multimeters and thermal imaging.', '', 'Lead Diagnostic Tech'],
    ['Published', '[DEMO] Emergency Protocol: First 10 Minutes After Liquid Spills on a Laptop', 'demo-liquid-damage-first-response', 'Emergency Guides', 'Immediate critical steps to prevent electrolytic corrosion when water, tea, or coffee is spilled onto a laptop keyboard.', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1200&q=80', '## Why Turning Off Power Immediately is Critical\n\nWater does not instantly kill circuits — electric current flowing through mineral-rich moisture causes rapid galvanic corrosion...\n\n### DO NOT:\n1. Do NOT put the laptop in rice (rice dust enters cooling vents).\n2. Do NOT turn it back on to "check if it still works".\n\n### DO:\n1. Disconnect the charger immediately.\n2. Invert the laptop into a tent position over a towel.\n3. Bring it to a diagnostic bench for ultrasonic PCB cleaning.', '2026-10-16', '2026-10-16', 'Senior Repair Specialist', 'Liquid Damage, Emergency, Laptop Care', 'Liquid Spill on Laptop: Emergency Action Guide | IT Kingdom', 'Critical first-aid steps when liquid spills on your laptop. Learn why rice fails and how ultrasonic cleaning saves motherboards.', '', 'Customer Support Desk'],
    ['Published', '[DEMO] NVMe PCIe Gen 4 vs SATA SSD: Real-World Performance Comparison', 'demo-nvme-vs-sata-ssd-upgrade-guide', 'Hardware Upgrades', 'Detailed benchmark breakdown showing boot time, file transfer speeds, and app loading differences between SATA and NVMe solid-state drives.', 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1200&q=80', '## Storage Bus Throughput Analysis\n\nSATA III interfaces cap out at approximately 550 MB/s, while PCIe Gen 4 x4 NVMe SSDs easily breach 5000 MB/s...\n\n### Real-World Benefits:\n- Operating system boot: reduced from 45s on HDD to 7s on NVMe.\n- Large IDE project indexing: 3x faster compilation on developer workloads.', '2026-10-18', '2026-10-18', 'Hardware Procurement Engineer', 'SSD, NVMe, Storage, Laptop Upgrade', 'NVMe Gen 4 vs SATA SSD Laptop Upgrades | IT Kingdom Bengaluru', 'Is upgrading to an NVMe SSD worth it? Compare read/write speeds, boot times, and productivity gains for laptops.', '', 'Content Desk'],
    ['Published', '[DEMO] Warning Signs of a Swollen Laptop Battery and Why It Must Be Removed', 'demo-swollen-laptop-battery-warning-signs', 'Battery Safety', 'How to recognize lithium-ion gas buildup before warped chassis plates, broken trackpads, or hazardous fire risks occur.', 'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=1200&q=80', '## The Chemistry of Battery Swelling\n\nDegraded lithium polymer cells produce gas due to electrolyte breakdown from overheating or cycle exhaustion...\n\n### Early Warning Signs:\n- The trackpad becomes stiff or hard to click.\n- The laptop no longer rests flat on a table.\n- The bottom chassis seams show widening gaps.', '2026-10-19', '2026-10-19', 'Safety & Battery Diagnostics Lead', 'Battery Safety, Swollen Battery, Laptop Maintenance', 'Swollen Laptop Battery Hazards & Diagnostics | IT Kingdom', 'Recognize the dangerous symptoms of a swollen laptop battery and understand safe extraction protocols.', '', 'Operations Desk'],
    ['Published', '[DEMO] Thermal Throttling: Why Dried Thermal Paste Cuts Laptop Speeds in Half', 'demo-thermal-throttling-and-cleaning-guide', 'Maintenance', 'An empirical examination of CPU temperature spikes, clock-speed degradation, and the measurable impact of fresh high-conductivity thermal compound.', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80', '## How Modern CPUs Protect Themselves\n\nWhen junction temperatures breach 95°C–100°C, CPUs aggressively scale down clock frequencies from 4.2GHz to 1.4GHz...\n\n### The Solution:\nComplete thermal overhaul: remove old hardened silicone paste, polish copper contact shims, and apply Arctic MX-4 compound.', '2026-10-20', '2026-10-20', 'Thermal Engineering Lead', 'Thermal Throttling, Thermal Paste, Cooling, Overheating', 'Fixing Laptop Thermal Throttling | IT Kingdom Bengaluru', 'Learn why dried thermal paste causes laptop lag, thermal throttling, and noisy fans, and how professional repasting restores performance.', '', 'Bench Tech Desk']
  ];
  var addedPosts = 0;
  demoPosts.forEach(function (p) {
    if (!havePostSlugs[p[2].toLowerCase()]) {
      psh.appendRow(p);
      havePostSlugs[p[2].toLowerCase()] = true;
      addedPosts++;
    }
  });
  counts.posts = addedPosts;

  // 4. Leads (5)
  var lsh = ss.getSheetByName('Leads') || ss.insertSheet('Leads');
  var lRows = lsh.getDataRange().getValues();
  var haveLeadPhones = {};
  for (var i = 1; i < lRows.length; i++) {
    haveLeadPhones[String(lRows[i][3] || '').trim()] = true;
  }
  var demoLeads = [
    ['2026-10-22 10:15', 'website_contact', '[DEMO] Rajesh Kumar', '9876500001', 'demo.rajesh@example.com', 'Kengeri Satellite Town', 'Need chip-level diagnostic quote for Dell Inspiron 15 with motherboard liquid damage.', '/contact', 'New'],
    ['2026-10-22 11:30', 'product_enquiry', '[DEMO] Priya Sharma', '9876500002', 'demo.priya@example.com', 'RR Nagar, Bengaluru', 'Enquiring about compatibility and installation charges for 16GB DDR4 SODIMM RAM on Lenovo ThinkPad E14.', '/shop', 'Contacted'],
    ['2026-10-22 13:45', 'corporate_page', '[DEMO] TechCorp Solutions (Amit Verma)', '9876500003', 'demo.amit@techcorp-demo.com', 'TechCorp IT Services Ltd, Vijayanagar', 'Requesting quote for Annual Maintenance Contract (AMC) covering 30 developer laptops and networking setup.', '/corporate-b2b', 'Won'],
    ['2026-10-22 14:20', 'area_request', '[DEMO] Anand Murthy', '9876500004', 'demo.anand@example.com', 'Nagarbhavi 2nd Stage', 'Doorstep technician request for laptop battery replacement and SSD migration.', '/service-areas', 'Available'],
    ['2026-10-22 16:00', 'blog_enquiry', '[DEMO] Sneha Reddy', '9876500005', 'demo.sneha@example.com', 'Ullal Main Road', 'Follow-up enquiry from thermal throttling article: scheduling a cooling fan overhaul for HP Omen laptop.', '/blog', 'New']
  ];
  var addedLeads = 0;
  demoLeads.forEach(function (l) {
    if (!haveLeadPhones[l[3]]) {
      lsh.appendRow(l);
      haveLeadPhones[l[3]] = true;
      addedLeads++;
    }
  });
  counts.leads = addedLeads;

  // 5. Bookings (5)
  var bsh = ss.getSheetByName('Bookings') || ss.insertSheet('Bookings');
  var bRows = bsh.getDataRange().getValues();
  var haveBookingRefs = {};
  for (var i = 1; i < bRows.length; i++) {
    haveBookingRefs[String(bRows[i][1] || '').trim().toUpperCase()] = true;
  }
  var demoBookings = [
    ['2026-10-22 09:30', 'BK-DEMO-001', 'doorstep', 'Display & Screen Replacement', '2026-10-23', '10:00 AM - 12:00 PM', '[DEMO] Karthik Swamy', '9876510001', 'Kengeri', 'Flat 304, Green Palms Apt, Kengeri Ring Rd', 'Dell Latitude 5420', 'Cracked FHD display screen, vertical purple lines after accidental drop.', 'Confirmed', 'demo.karthik@example.com'],
    ['2026-10-22 10:45', 'BK-DEMO-002', 'centre', 'Motherboard & Chip-Level Repair', '2026-10-23', '12:00 PM - 2:00 PM', '[DEMO] Meera Nambiar', '9876510002', 'RR Nagar', 'Near Hoysala Circle Bench Drop-off', 'Lenovo IdeaPad Slim 3', 'Power LED blinks but no screen display. No fan spin. Suspected 19V rail short circuit.', 'Confirmed', 'demo.meera@example.com'],
    ['2026-10-22 12:00', 'BK-DEMO-003', 'doorstep', 'Battery & Power Jack Repair', '2026-10-24', '2:00 PM - 4:00 PM', '[DEMO] Vikramaditya Rao', '9876510003', 'Vijayanagar', '14, 7th Main, Vijayanagar Club Rd', 'HP Envy x360 13"', 'Swollen battery lifting aluminum palm rest and stiffening trackpad clicks.', 'New', 'demo.vikram@example.com'],
    ['2026-10-22 14:15', 'BK-DEMO-004', 'centre', 'Thermal Overhaul & Fan Lubrication', '2026-10-24', '4:00 PM - 6:00 PM', '[DEMO] Deepak Joshi', '9876510004', 'Nagarbhavi', 'IT Kingdom Kengeri Service Centre Drop-off', 'Asus TUF Gaming F15', 'CPU temperature exceeding 96°C under gaming load. Loud rattling noise from right GPU cooling fan.', 'Done', 'demo.deepak@example.com'],
    ['2026-10-22 15:30', 'BK-DEMO-005', 'online', 'Online / Video Diagnostic Support', '2026-10-25', '6:00 PM - 8:00 PM', '[DEMO] Aishwarya Menon', '9876510005', 'Bengaluru', 'Remote Video Consultation', 'MacBook Air M1', 'macOS boot loop after failed software update. Need remote diagnostics and recovery consultation.', 'Confirmed', 'demo.aishwarya@example.com']
  ];
  var addedBookings = 0;
  demoBookings.forEach(function (b) {
    if (!haveBookingRefs[b[1].toUpperCase()]) {
      bsh.appendRow(b);
      haveBookingRefs[b[1].toUpperCase()] = true;
      addedBookings++;
    }
  });
  counts.bookings = addedBookings;

  // 6. Jobs (5)
  var jsh = ss.getSheetByName('Jobs') || ss.insertSheet('Jobs');
  var jRows = jsh.getDataRange().getValues();
  var haveJobRefs = {};
  for (var i = 1; i < jRows.length; i++) {
    haveJobRefs[String(jRows[i][0] || '').trim().toUpperCase()] = true;
  }
  var demoJobs = [
    ['ITK-BLR-00101', '9876510001', '[DEMO] Karthik Swamy', 'Display & Screen Replacement', 'Received', '2026-10-22 10:00', 'Device checked in at Kengeri service bench. Visual inspection and display flex cable integrity check underway.'],
    ['ITK-BLR-00102', '9876510002', '[DEMO] Meera Nambiar', 'Motherboard & Chip-Level Repair', 'Diagnosed', '2026-10-22 12:30', 'Primary 19V rail short localized to 2 shorted MLCC capacitors on 3.3V standby buck regulator. Spare parts reserved.'],
    ['ITK-BLR-00103', '9876510003', '[DEMO] Vikramaditya Rao', 'Battery & Power Jack Repair', 'Repair', '2026-10-22 14:00', 'Old swollen battery safely decoupled and recycled. New OEM-grade 53.5Wh battery unit installed; calibration in progress.'],
    ['ITK-BLR-00104', '9876510004', '[DEMO] Deepak Joshi', 'Thermal Overhaul & Fan Lubrication', 'Handover', '2026-10-22 16:30', 'Thermal overhaul completed with Arctic MX-4. Fan bearings lubricated and stress-tested under FurMark. Ready for collection.'],
    ['ITK-BLR-00105', '9876510005', '[DEMO] Aishwarya Menon', 'Online / Video Diagnostic Support', 'Diagnosed', '2026-10-22 17:00', 'Remote hardware diagnostic completed. NVMe APFS partition verified healthy. Guided recovery OS installation scheduled.']
  ];
  var addedJobs = 0;
  demoJobs.forEach(function (j) {
    if (!haveJobRefs[j[0].toUpperCase()]) {
      jsh.appendRow(j);
      haveJobRefs[j[0].toUpperCase()] = true;
      addedJobs++;
    }
  });
  counts.jobs = addedJobs;

  // 7. Desktop Quotes (5)
  var qsh = ss.getSheetByName('Desktop Quotes') || ss.insertSheet('Desktop Quotes');
  var qRows = qsh.getDataRange().getValues();
  var haveQuoteRefs = {};
  for (var i = 1; i < qRows.length; i++) {
    haveQuoteRefs[String(qRows[i][0] || '').trim().toUpperCase()] = true;
  }
  var demoQuotes = [
    ['PCQ-20261022-0001', '2026-10-22 10:00', 'New', '[DEMO] Arjun Nair', '9876520001', 'demo.arjun@example.com', 'Nair Chartered Accountants', 'Kengeri, Bengaluru', 'Office & Accounting (Tally, MS Office, Fast Multitasking)', 'Mid-tier Value', '₹35,000 - ₹40,000', '1', 'Intel Core i3-12100 (4C/8T up to 4.3GHz)', 'H610M Ultra-Durable Motherboard', '16GB DDR4 3200MHz', '512GB NVMe M.2 SSD', 'None', 'Integrated Intel UHD Graphics 730', '450W 80+ Bronze Certified PSU', 'Micro-ATX Silent Office Cabinet', 'Stock Intel Cooler', '21.5" FHD IPS Borderless Monitor', 'Logitech Wireless Keyboard & Mouse Combo', 'Dual-Band WiFi 5 & Bluetooth 5.0 PCIe Card', 'Windows 11 Pro OEM Activated', 'MS Office Home & Business 2021', '3-Year Onsite Component Warranty', 'Doorstep Installation & Setup', '2026-10-26', 'Need GST invoice for tax claim.', '29ABCDE1234F1Z5 (Nair CA Firm)', 'Generated', 'Sent (itkingdom.support.in@gmail.com)', 'Sent (demo.arjun@example.com)'],
    ['PCQ-20261022-0002', '2026-10-22 11:15', 'Quotation Sent', '[DEMO] Rohit Deshmukh', '9876520002', 'demo.rohit@example.com', 'Individual Creator', 'RR Nagar, Bengaluru', '1080p Esports Gaming & Live Streaming', 'Gaming Focused', '₹65,000 - ₹70,000', '1', 'AMD Ryzen 5 5600 (6C/12T up to 4.4GHz)', 'B550M Gaming Motherboard with VRM Heatsink', '16GB (2x8GB) DDR4 3600MHz CL16', '1TB Gen4 NVMe SSD (up to 5000MB/s)', 'None', 'NVIDIA GeForce RTX 3060 12GB GDDR6', '650W 80+ Bronze Certified Semi-Modular', 'Mesh Front ARGB Gaming Cabinet with 4 Fans', 'DeepCool AG400 120mm Tower Cooler', 'Customer will arrange monitor separately', 'None (Customer already owns peripherals)', 'Gigabit LAN (Motherboard onboard)', 'Windows 11 Home 64-bit', 'OBS Studio, Steam pre-installed', '3-Year Standard Component Warranty', 'Store Pickup at Kengeri Bench', '2026-10-27', 'Prefer black aesthetic with subtle white ARGB lighting.', 'Not Applicable', 'Generated', 'Sent (itkingdom.support.in@gmail.com)', 'Sent (demo.rohit@example.com)'],
    ['PCQ-20261022-0003', '2026-10-22 13:00', 'Under Review', '[DEMO] Sunita Kulkarni', '9876520003', 'demo.sunita@example.com', 'Studio Kulkarni Architects', 'Nagarbhavi, Bengaluru', 'Architectural CAD, Revit & 3ds Max 3D Rendering', 'Workstation High-End', '₹1,40,000 - ₹1,60,000', '1', 'Intel Core i7-14700 (20C/28T up to 5.4GHz)', 'Z790 Workstation Motherboard with WiFi 6E', '64GB (2x32GB) DDR5 5600MHz High-Speed', '2TB Gen4 High-End NVMe SSD (7000MB/s)', '4TB Surveillance 7200RPM HDD for project archives', 'NVIDIA GeForce RTX 4070 Super 12GB GDDR6X', '850W 80+ Gold Fully-Modular Power Supply', 'Be Quiet! Silent Pure Base 500 Workstation Case', '240mm Liquid AIO CPU Cooler', 'Dual 27" QHD (2560x1440) 100% sRGB Color Accurate Monitors', 'Logitech MX Master 3S Wireless Mouse & Craft Keyboard', 'Intel WiFi 6E & 2.5GbE Onboard LAN', 'Windows 11 Pro 64-bit OEM', 'AutoCAD, Revit, Lumion compatibility optimization', '3-Year Onsite Comprehensive Care', 'Doorstep Setup, Calibration & Cable Management', '2026-10-28', 'Need silent acoustics; system must run uninterrupted during overnight batch renders.', '29AABCS1234E1ZP (Studio Kulkarni Architects)', 'Generated', 'Sent (itkingdom.support.in@gmail.com)', 'Sent (demo.sunita@example.com)'],
    ['PCQ-20261022-0004', '2026-10-22 14:30', 'Approved', '[DEMO] Harish Bhat', '9876520004', 'demo.harish@example.com', 'Apex CodeWorks LLP', 'Vijayanagar, Bengaluru', 'Docker Containers, Full-Stack Dev, Local LLM Inference', 'Power Workstation', '₹1,10,000 - ₹1,25,000', '2', 'AMD Ryzen 9 7900X (12C/24T up to 5.6GHz)', 'B650E AORUS Pro Motherboard', '32GB (2x16GB) DDR5 6000MHz AMD EXPO', '2TB Gen4 M.2 NVMe SSD', 'None', 'NVIDIA GeForce RTX 4060 Ti 16GB VRAM (for local LLMs)', '750W 80+ Gold Certified PSU', 'Fractal Pop Air High-Airflow Mid-Tower', 'Noctua NH-D15 Chromax Black Air Cooler', 'Customer will use existing Dell UltraSharp monitors', 'None', 'Realtek 2.5GbE LAN', 'Ubuntu 24.04 LTS / Windows 11 Pro Dual-Boot Ready', 'Docker, VS Code, Git toolchain', '3-Year Warranty with Component Replacement Guarantee', 'Office Dispatch & Bench Check', '2026-10-29', 'Need 16GB VRAM on GPU specifically for running Ollama and local development models.', '29XYZAB5678C1Z2 (Apex CodeWorks LLP)', 'Generated', 'Sent (itkingdom.support.in@gmail.com)', 'Sent (demo.harish@example.com)'],
    ['PCQ-20261022-0005', '2026-10-22 16:15', 'Closed', '[DEMO] Manjunath Hegde', '9876520005', 'demo.manjunath@example.com', 'Hegde Diagnostics Laboratory', 'Ullal, Bengaluru', 'Medical Diagnostic Equipment Interface & Patient Database', 'Reliability & Longevity', '₹45,000 - ₹50,000', '1', 'Intel Core i5-12400 (6C/12T up to 4.4GHz)', 'B760M Commercial Motherboard with Dual HDMI/VGA', '16GB DDR4 3200MHz', '512GB NVMe SSD (Encrypted BitLocker)', '1TB Western Digital Blue HDD for automated local backup', 'Integrated Intel UHD Graphics 730', '500W 80+ Bronze Certified Industrial PSU', 'Anti-Dust Filtered Compact Chassis', 'Heavy-Duty 120mm Low-Noise Cooler', '24" FHD IPS Antiglare Display', 'Antimicrobial Spill-Resistant Wired Keyboard & Mouse', 'Dual Gigabit Ethernet (Isolated lab network)', 'Windows 11 Pro 64-bit with BitLocker Encryption', 'Lab Information System (LIS) Client software', '3-Year Onsite Priority Support', 'Doorstep Setup at Ullal Clinic', '2026-10-25', 'Dual LAN ports required to isolate lab equipment from clinical billing subnet.', '29LMNOP3456Q1Z9 (Hegde Diagnostics)', 'Generated', 'Sent (itkingdom.support.in@gmail.com)', 'Sent (demo.manjunath@example.com)']
  ];
  var addedQuotes = 0;
  demoQuotes.forEach(function (q) {
    if (!haveQuoteRefs[q[0].toUpperCase()]) {
      qsh.appendRow(q);
      haveQuoteRefs[q[0].toUpperCase()] = true;
      addedQuotes++;
    }
  });
  counts.desktopQuotes = addedQuotes;

  // 8. Reviews (5 - non-public test fixtures only)
  var rsh = ss.getSheetByName('Reviews') || ss.insertSheet('Reviews');
  var rRows = rsh.getDataRange().getValues();
  var haveReviewIds = {};
  for (var i = 1; i < rRows.length; i++) {
    haveReviewIds[String(rRows[i][0] || '').trim().toUpperCase()] = true;
  }
  var demoReviews = [
    ['DEMO-REV-001', '[Test Fixture 1] - QA Bench Simulation', '[TEST RECORD ONLY] Motherboard chip-level diagnosis test fixture. Turnaround was completed within 24 hours on test bench.', 5, '2026-10-15', '', 'Manual Internal Entry', 'Test Fixture', false, 1, 'Draft', 'Non-public QA test fixture. Strictly excluded from live Google Reviews showcase.', '2026-10-22 10:00:00', '2026-10-22 10:00:00', 'QA Automated Suite'],
    ['DEMO-REV-002', '[Test Fixture 2] - QA Display Test', '[TEST RECORD ONLY] Display replacement test fixture. Screen color reproduction and bezel alignment verified on Dell test laptop.', 5, '2026-10-16', '', 'Manual Internal Entry', 'Test Fixture', false, 2, 'Draft', 'Non-public QA test fixture. Verifies display replacement data model.', '2026-10-22 10:00:00', '2026-10-22 10:00:00', 'QA Automated Suite'],
    ['DEMO-REV-003', '[Test Fixture 3] - QA Battery Safety', '[TEST RECORD ONLY] Swollen battery extraction test fixture. Battery calibration verified across 3 charge/discharge cycles.', 5, '2026-10-17', '', 'Manual Internal Entry', 'Test Fixture', false, 3, 'Draft', 'Non-public QA test fixture. Verifies battery service data model.', '2026-10-22 10:00:00', '2026-10-22 10:00:00', 'QA Automated Suite'],
    ['DEMO-REV-004', '[Test Fixture 4] - QA Custom Desktop', '[TEST RECORD ONLY] Assembled desktop custom configuration test fixture. Cable management and BIOS thermal curves verified.', 5, '2026-10-18', '', 'Manual Internal Entry', 'Test Fixture', false, 4, 'Draft', 'Non-public QA test fixture. Verifies custom desktop quote integration.', '2026-10-22 10:00:00', '2026-10-22 10:00:00', 'QA Automated Suite'],
    ['DEMO-REV-005', '[Test Fixture 5] - QA Doorstep Flow', '[TEST RECORD ONLY] Doorstep pickup and ticket tracking token verification fixture. Live status updates verified on mobile client.', 5, '2026-10-19', '', 'Manual Internal Entry', 'Test Fixture', false, 5, 'Draft', 'Non-public QA test fixture. Verifies live token tracking flow.', '2026-10-22 10:00:00', '2026-10-22 10:00:00', 'QA Automated Suite']
  ];
  var addedReviews = 0;
  demoReviews.forEach(function (r) {
    if (!haveReviewIds[r[0].toUpperCase()]) {
      rsh.appendRow(r);
      haveReviewIds[r[0].toUpperCase()] = true;
      addedReviews++;
    }
  });
  counts.reviews = addedReviews;

  clearCache_();
  return { ok: true, counts: counts };
}

/**
 * Safely removes ALL demo records across all tabs.
 * Only targets rows identified by 'DEMO-', '[DEMO]', 'BK-DEMO-', 'ITK-BLR-0010', or 'PCQ-20261022-'.
 * Never deletes or alters real production records or settings.
 */
function removeAllDemoData() {
  var ss = SpreadsheetApp.getActive();
  var removed = {};

  // 1. Products
  removed.products = removeDemoProducts().removed;

  // Helper for safe row deletion
  function deleteDemoRows(tabName, matchFn) {
    var sh = ss.getSheetByName(tabName);
    if (!sh) return 0;
    var rows = sh.getDataRange().getValues();
    var count = 0;
    for (var i = rows.length - 1; i >= 1; i--) {
      if (matchFn(rows[i])) {
        sh.deleteRow(i + 1);
        count++;
      }
    }
    return count;
  }

  // 2. Services
  removed.services = deleteDemoRows('Services', function (r) {
    var slug = String(r[3] || '').trim();
    return slug.indexOf('motherboard-chip-level-repair') === 0 ||
           slug.indexOf('laptop-screen-replacement') === 0 ||
           slug.indexOf('laptop-battery-power-repair') === 0 ||
           slug.indexOf('laptop-keyboard-trackpad-repair') === 0 ||
           slug.indexOf('laptop-thermal-cooling-service') === 0;
  });

  // 3. Posts
  removed.posts = deleteDemoRows('Posts', function (r) {
    var title = String(r[1] || '').trim();
    var slug = String(r[2] || '').trim();
    return title.indexOf('[DEMO]') >= 0 || slug.indexOf('demo-') === 0;
  });

  // 4. Leads
  removed.leads = deleteDemoRows('Leads', function (r) {
    var name = String(r[2] || '').trim();
    var phone = String(r[3] || '').trim();
    return name.indexOf('[DEMO]') >= 0 || phone.indexOf('987650000') === 0;
  });

  // 5. Bookings
  removed.bookings = deleteDemoRows('Bookings', function (r) {
    var ref = String(r[1] || '').trim().toUpperCase();
    var name = String(r[6] || '').trim();
    return ref.indexOf('BK-DEMO-') === 0 || name.indexOf('[DEMO]') >= 0;
  });

  // 6. Jobs
  removed.jobs = deleteDemoRows('Jobs', function (r) {
    var ref = String(r[0] || '').trim().toUpperCase();
    var name = String(r[2] || '').trim();
    return ref.indexOf('ITK-BLR-0010') === 0 || name.indexOf('[DEMO]') >= 0;
  });

  // 7. Desktop Quotes
  removed.desktopQuotes = deleteDemoRows('Desktop Quotes', function (r) {
    var ref = String(r[0] || '').trim().toUpperCase();
    var name = String(r[3] || '').trim();
    return ref.indexOf('PCQ-20261022-') === 0 || name.indexOf('[DEMO]') >= 0;
  });

  // 8. Reviews
  removed.reviews = deleteDemoRows('Reviews', function (r) {
    var id = String(r[0] || '').trim().toUpperCase();
    var name = String(r[1] || '').trim();
    return id.indexOf('DEMO-REV-') === 0 || name.indexOf('[Test Fixture') >= 0;
  });

  clearCache_();
  return { ok: true, removed: removed };
}


function list_(tab, col, values) {
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(false).build();
  SpreadsheetApp.getActive().getSheetByName(tab).getRange(2, col, 2000, 1).setDataValidation(rule);
}

// Stamps the Updated column on the Jobs tab whenever Status changes.
function onEdit(e) {
  var sh = e.range.getSheet();
  if (sh.getName() !== 'Jobs' || e.range.getColumn() !== 5 || e.range.getRow() < 2) return;
  sh.getRange(e.range.getRow(), 6).setValue(new Date());
}

/* ---------- Website forms (POST) ---------- */
function doPost(e) {
  var data;
  try { data = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return out({ ok: false, error: 'bad_request' }); }

  if (data.kind === 'admin') return admin_(data);
  if (data.kind === 'payment') return payment_(data);
  if (data.kind === 'webhook' || data.action === 'webhook' || (data.event && data.payload)) return webhook_(data, e);
  if (data.website) return out({ ok: true });                 // hidden honeypot field filled in: a bot. Pretend success.
  if (data.kind === 'desktop_quote') return desktopQuote_(data);
  if (data.kind !== 'lead' && data.kind !== 'booking') return out({ ok: false, error: 'bad_request' });

  var phone = last10(data.phone);
  var name = clean(data.name, 80);
  if (!/^[6-9]\d{9}$/.test(phone)) return out({ ok: false, error: 'bad_phone' });
  if (name.length < 2) return out({ ok: false, error: 'bad_name' });
  if (!turnstileOk_(data.token)) return out({ ok: false, error: 'captcha' });
  if (tooManySubmits_(phone)) return out({ ok: false, error: 'rate_limited' });

  var now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  var ref = '';
  var email = cleanEmail_(data.email);
  try {
    var ss = SpreadsheetApp.getActive();
    if (data.kind === 'lead') {
      var lsh = ss.getSheetByName('Leads');
      ref = 'LD-' + Utilities.formatDate(new Date(), TZ, 'ddMM') + '-' + String(lsh.getLastRow()).padStart(4, '0');
      lsh.appendRow([
        now, clean(data.source, 40) || 'website', name, phone, clean(data.email, 120), clean(data.company, 120),
        clean(data.message, 1000), clean(data.page, 200), 'New'
      ]);
    } else {
      var type = String(data.type || '');
      var date = String(data.date || '');
      if (['doorstep', 'centre', 'online'].indexOf(type) < 0) return out({ ok: false, error: 'bad_type' });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return out({ ok: false, error: 'bad_date' });
      var sh = ss.getSheetByName('Bookings');
      ref = 'BK-' + Utilities.formatDate(new Date(), TZ, 'ddMM') + '-' + String(sh.getLastRow()).padStart(4, '0');
      sh.appendRow([
        now, ref, type, clean(data.service, 80), date, clean(data.slot, 40), name, phone, clean(data.area, 80),
        clean(data.address, 300), clean(data.devices, 20), clean(data.problem, 1000), 'New', email
      ]);
    }
  } finally {
    lock.releaseLock();
  }

  if (data.kind === 'lead') {
    var leadEmail = cleanEmail_(data.email);
    var leadLines = [
      'Type: Enquiry / Lead',
      'Reference: ' + ref,
      'Source: ' + (clean(data.source, 40) || 'website'),
      'Name: ' + name,
      'Phone: ' + phone,
      (leadEmail ? 'Email: ' + leadEmail : ''),
      (data.company ? 'Company / Locality: ' + clean(data.company, 120) : ''),
      (data.page ? 'Page: ' + clean(data.page, 200) : ''),
      'Message: ' + clean(data.message, 1000)
    ].filter(function (x) { return x; });
    notify_('New lead: ' + name, leadLines);

    if (leadEmail) {
      mailCustomer_(leadEmail, 'Enquiry Received ' + ref,
        'Hi ' + name + ',\n\n' +
        'Thank you for reaching out to ' + BIZ + '. We have received your enquiry and our team will get back to you shortly.\n\n' +
        'Reference: ' + ref + '\n' +
        (data.source ? 'Topic: ' + clean(data.source, 40) + '\n' : '') +
        (data.message ? 'Your Message: ' + clean(data.message, 500) + '\n\n' : '\n') +
        'For urgent queries, call or WhatsApp us anytime during business hours.');
    }
  } else {
    var bookingLines = [
      'Type: booking' + (data.type ? ' (' + data.type + ')' : ''),
      'Reference: ' + ref,
      'Name: ' + name,
      'Phone: ' + phone,
      (email ? 'Email: ' + email : ''),
      'Service: ' + clean(data.service, 80),
      (data.devices ? 'Device: ' + clean(data.devices, 80) : ''),
      'Date and time: ' + clean(data.date, 20) + ' ' + clean(data.slot, 40),
      (data.area ? 'Area: ' + clean(data.area, 80) : ''),
      (data.address ? 'Address: ' + clean(data.address, 300) : ''),
      'Message: ' + clean(data.problem, 500)
    ].filter(function (x) { return x; });
    notify_('New booking ' + ref + ': ' + name, bookingLines);

    if (email) {
      mailCustomer_(email, 'Booking received ' + ref,
        'Hi ' + name + ',\n\nThanks for booking with ' + BIZ + '. We have received your request.\n\n' +
        'Reference: ' + ref + '\nService: ' + clean(data.service, 80) + '\nDate and time: ' + clean(data.date, 20) + ' ' + clean(data.slot, 40) +
        '\n\nWe will confirm shortly. Keep your reference number to track your repair live on our website.');
    }
  }
  return out({ ok: true, ref: ref });
}

/* ---------- Desktop Quotation Engine, PDF Generation & Notifications ---------- */

function desktopQuote_(data) {
  var phone = last10(data.phone);
  var name = clean(data.name, 80);
  if (!/^[6-9]\d{9}$/.test(phone)) return out({ ok: false, error: 'bad_phone' });
  if (name.length < 2) return out({ ok: false, error: 'bad_name' });
  var email = cleanEmail_(data.email);
  if (!email) return out({ ok: false, error: 'bad_email' });

  if (!turnstileOk_(data.token)) return out({ ok: false, error: 'captcha' });
  if (tooManySubmits_(phone)) return out({ ok: false, error: 'rate_limited' });

  var now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  var ref = '';
  var rowIdx = 0;
  var sh = null;
  var quote = null;

  try {
    var ss = SpreadsheetApp.getActive();
    sh = ss.getSheetByName('Desktop Quotes');
    if (!sh) {
      sh = ss.insertSheet('Desktop Quotes');
      var heads = TABS['Desktop Quotes'];
      sh.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold');
      sh.setFrozenRows(1);
      list_('Desktop Quotes', 3, DESKTOP_QUOTE_STATUSES);
      textCols_('Desktop Quotes', 1, 34, 2000);
    }

    var nextNum = Math.max(1, sh.getLastRow());
    ref = 'PCQ-' + Utilities.formatDate(new Date(), TZ, 'ddMM') + '-' + String(nextNum).padStart(4, '0');

    quote = {
      ref: ref,
      received: now,
      status: 'New',
      name: name,
      phone: phone,
      email: email,
      company: clean(data.company, 120),
      location: clean(data.location, 120) || 'Bengaluru',
      primaryUsage: clean(data.primaryUsage, 80) || 'Office / Business',
      configPref: clean(data.configPref, 80) || 'Recommend a complete build for my budget',
      budget: clean(data.budget, 60) || 'Flexible — recommend the best value',
      quantity: Math.max(1, parseInt(data.quantity, 10) || 1),
      cpu: clean(data.cpuBrand, 40) + (data.cpuModel ? ' (' + clean(data.cpuModel, 80) + ')' : ''),
      motherboard: clean(data.motherboard, 120) || 'Recommend compatible motherboard',
      ram: clean(data.ramCapacity, 40) + (data.ramType ? ' ' + clean(data.ramType, 40) : ''),
      primaryStorage: clean(data.primaryStorage, 60) || '512GB NVMe SSD',
      secondaryStorage: clean(data.secondaryStorage, 80) || 'None',
      gpu: clean(data.gpuRequirement, 80) + (data.gpuModel ? ' (' + clean(data.gpuModel, 80) + ')' : ''),
      psu: clean(data.psu, 80) || 'Recommend based on components',
      cabinet: clean(data.cabinet, 60) || 'Standard cabinet',
      cooling: clean(data.cooling, 60) || 'Stock / included cooling',
      monitor: clean(data.monitor, 60) || 'Not required',
      peripherals: clean(data.peripherals, 60) || 'Not required',
      connectivity: clean(data.connectivity, 60) || 'Wi-Fi required',
      osSoftware: (clean(data.os, 60) || 'No OS requested') + (data.additionalSoftware && data.additionalSoftware !== 'None' ? ' + ' + clean(data.additionalSoftware, 80) : ''),
      warranty: clean(data.warranty, 80) || 'Standard manufacturer warranty',
      delivery: clean(data.delivery, 80) || 'Delivery enquiry',
      requiredDate: clean(data.requiredDate, 40),
      additionalNotes: clean(data.additionalNotes, 1000),
      gst: clean(data.gst, 80),
      pdfStatus: 'Pending',
      adminNotified: 'Pending',
      customerNotified: 'Pending'
    };

    var rowVals = [
      quote.ref, quote.received, quote.status, quote.name, quote.phone, quote.email, quote.company, quote.location,
      quote.primaryUsage, quote.configPref, quote.budget, quote.quantity, quote.cpu, quote.motherboard,
      quote.ram, quote.primaryStorage, quote.secondaryStorage, quote.gpu, quote.psu, quote.cabinet,
      quote.cooling, quote.monitor, quote.peripherals, quote.connectivity, quote.osSoftware, quote.warranty,
      quote.delivery, quote.requiredDate, quote.additionalNotes, quote.gst,
      quote.pdfStatus, quote.adminNotified, quote.customerNotified
    ];

    sh.appendRow(rowVals);
    rowIdx = sh.getLastRow();
  } finally {
    lock.releaseLock();
  }

  // Generate PDF
  var pdfBlob = null;
  var pdfStatusText = 'Generated';
  try {
    pdfBlob = generateDesktopQuotePdfBlob_(quote);
  } catch (pdfErr) {
    pdfStatusText = 'Failed: ' + clean(pdfErr && pdfErr.message, 100);
    console.error('generateDesktopQuotePdfBlob_ failed:', pdfErr);
  }

  // Admin Notification Email
  var adminNotifyStatus = 'Failed';
  try {
    var adminEmail = 'itkingdom.support.in@gmail.com';
    var configuredAdmin = cleanEmail_(PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL')) || cleanEmail_(getSettingVal_('notifyEmail'));
    if (configuredAdmin) adminEmail = configuredAdmin;

    var adminSubject = 'New Desktop Quote Request — ' + ref;
    var adminLines = [
      'Quote Reference: ' + ref,
      'Customer: ' + quote.name + ' (' + quote.phone + ')',
      'Email: ' + quote.email,
      (quote.company ? 'Company: ' + quote.company : ''),
      'Location: ' + quote.location,
      'Primary Usage: ' + quote.primaryUsage,
      'Budget per Desktop: ' + quote.budget,
      'Quantity: ' + quote.quantity + ' Desktop(s)',
      'CPU: ' + quote.cpu,
      'Motherboard: ' + quote.motherboard,
      'RAM: ' + quote.ram,
      'Storage: ' + quote.primaryStorage + (quote.secondaryStorage !== 'None' ? ' + ' + quote.secondaryStorage : ''),
      'Graphics: ' + quote.gpu,
      'Power Supply: ' + quote.psu,
      'Cabinet: ' + quote.cabinet,
      'Cooling: ' + quote.cooling,
      'Monitor: ' + quote.monitor,
      'Peripherals: ' + quote.peripherals,
      'Connectivity: ' + quote.connectivity,
      'OS & Software: ' + quote.osSoftware,
      'Warranty: ' + quote.warranty,
      'Delivery & Installation: ' + quote.delivery,
      (quote.requiredDate ? 'Target Ready Date: ' + quote.requiredDate : ''),
      (quote.additionalNotes ? 'Additional Notes: ' + quote.additionalNotes : ''),
      (quote.gst ? 'GST / Billing Details: ' + quote.gst : '')
    ].filter(function (x) { return x; });

    var adminHtml = buildCustomerBrandedHtml_(adminSubject, 'A new customer desktop PC specification request has been submitted:', adminLines, quote.phone);
    var adminText = adminLines.join('\n') + '\n\nPlease review this request in the IT Kingdom Admin Dashboard at https://itkingdom.in/#/admin';

    var mailOptions = {
      to: adminEmail,
      subject: '[' + BIZ + '] ' + adminSubject,
      body: adminText,
      htmlBody: adminHtml,
      name: BIZ + ' Quotations Desk'
    };
    if (pdfBlob) {
      mailOptions.attachments = [pdfBlob];
      pdfStatusText = 'Attached';
    }

    MailApp.sendEmail(mailOptions);
    adminNotifyStatus = 'Sent (' + adminEmail + ')';
  } catch (adminErr) {
    adminNotifyStatus = 'Failed: ' + clean(adminErr && adminErr.message, 100);
    console.error('notifyAdminQuote_ failed:', adminErr);
  }

  // Customer Confirmation Email
  var custNotifyStatus = 'Failed';
  try {
    var custSubject = 'Your IT Kingdom Desktop Quote Request — ' + ref;
    var custLines = [
      'Quote Reference: ' + ref,
      'Primary Usage: ' + quote.primaryUsage,
      'Budget Preference: ' + quote.budget,
      'Quantity: ' + quote.quantity + ' Desktop(s)',
      'Processor: ' + quote.cpu,
      'Memory & Storage: ' + quote.ram + ' | ' + quote.primaryStorage,
      'Graphics: ' + quote.gpu,
      'Delivery Preference: ' + quote.delivery
    ];

    var custMsg = 'Hi ' + quote.name + ',\n\n' +
      'Thank you for requesting a custom desktop PC quotation from ' + BIZ + '.\n\n' +
      'We have received your specifications (Reference: ' + ref + '). Our hardware engineering team is reviewing component compatibility, current supplier availability, and volume pricing to prepare your formal quotation.\n\n' +
      'Your submitted specification summary is detailed below and attached as a PDF for your records.\n\n' +
      'If you have urgent questions, need to make alterations, or would like recommendations on specific components, please call or WhatsApp us anytime during business hours.';

    var custHtml = buildCustomerBrandedHtml_(custSubject, custMsg, custLines, quote.phone);
    var custText = custMsg + '\n\n' + custLines.join('\n') + '\n\nIT Kingdom Bengaluru\nhttps://itkingdom.in';

    var custMailOptions = {
      to: email,
      subject: custSubject,
      body: custText,
      htmlBody: custHtml,
      name: BIZ + ' Desktop Solutions'
    };
    if (pdfBlob) {
      custMailOptions.attachments = [pdfBlob];
    }

    MailApp.sendEmail(custMailOptions);
    custNotifyStatus = 'Sent (' + email + ')';
  } catch (custErr) {
    custNotifyStatus = 'Failed: ' + clean(custErr && custErr.message, 100);
    console.error('notifyCustomerQuote_ failed:', custErr);
  }

  // Update row status columns
  try {
    if (sh && rowIdx >= 2) {
      sh.getRange(rowIdx, 32, 1, 3).setValues([[pdfStatusText, adminNotifyStatus, custNotifyStatus]]);
    }
  } catch (updateErr) {
    console.warn('Failed to update status columns in Desktop Quotes row:', updateErr);
  }

  return out({
    ok: true,
    ref: ref,
    quote: quote
  });
}

function generateDesktopQuotePdfBlob_(quote) {
  var bPhone = getSettingVal_('phone') || '9620969619';
  var bWhatsapp = getSettingVal_('whatsapp') || '919620969619';
  var bEmail = getSettingVal_('email') || 'itkingdom.support.in@gmail.com';
  var bAddress = getSettingVal_('streetAddress') || getSettingVal_('address') || '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060';

  var html = '<!DOCTYPE html><html><head><meta charset="utf-8">';
  html += '<style>';
  html += 'body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0b1c30; margin: 0; padding: 24px; font-size: 13px; line-height: 1.5; }';
  html += '.header { border-bottom: 2px solid #0059bb; padding-bottom: 16px; margin-bottom: 20px; }';
  html += '.logo-title { font-size: 24px; font-weight: 800; color: #0059bb; letter-spacing: -0.5px; margin: 0; }';
  html += '.sub-title { font-size: 12px; color: #64748b; margin-top: 4px; }';
  html += '.ref-box { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 12px 16px; margin-bottom: 20px; }';
  html += '.badge { display: inline-block; padding: 4px 10px; background: #0059bb; color: #fff; font-weight: bold; border-radius: 4px; font-size: 12px; }';
  html += '.section-heading { font-size: 13px; font-weight: 700; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin: 18px 0 8px 0; }';
  html += 'table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }';
  html += 'th, td { padding: 6px 10px; text-align: left; vertical-align: top; border-bottom: 1px solid #f1f5f9; font-size: 12px; }';
  html += 'th { background: #f8fafc; font-weight: 600; color: #475569; width: 30%; }';
  html += 'td { color: #0f172a; }';
  html += '.disclaimer { background: #fffbeb; border: 1px solid #fef3c7; border-radius: 6px; padding: 12px; font-size: 11px; color: #92400e; margin-top: 20px; line-height: 1.4; }';
  html += '.footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center; }';
  html += '</style></head><body>';

  html += '<div class="header">';
  html += '<div style="float: right; text-align: right;">';
  html += '<span class="badge">QUOTATION SPECIFICATION</span><br/>';
  html += '<span style="font-size: 11px; color: #64748b;">Generated: ' + quote.received + '</span>';
  html += '</div>';
  html += '<h1 class="logo-title">IT KINGDOM</h1>';
  html += '<div class="sub-title">Bengaluru IT Hardware Sales, Custom Workstations & Component Solutions</div>';
  html += '<div style="clear: both;"></div>';
  html += '</div>';

  html += '<div class="ref-box">';
  html += '<div style="float: right; text-align: right;">';
  html += '<strong>Quote Ref:</strong> <span style="font-size: 15px; font-weight: bold; color: #0059bb;">' + quote.ref + '</span><br/>';
  html += '<strong>Quantity:</strong> ' + quote.quantity + ' Desktop(s)';
  html += '</div>';
  html += '<div>';
  html += '<strong>Customer:</strong> ' + quote.name + '<br/>';
  html += '<strong>Phone:</strong> ' + quote.phone + ' &nbsp;|&nbsp; <strong>Email:</strong> ' + (quote.email || 'N/A') + '<br/>';
  if (quote.company) html += '<strong>Company:</strong> ' + quote.company + '<br/>';
  html += '<strong>Location:</strong> ' + quote.location;
  if (quote.gst) html += '<br/><strong>GSTIN / Billing:</strong> ' + quote.gst;
  html += '</div>';
  html += '<div style="clear: both;"></div>';
  html += '</div>';

  html += '<div class="section-heading">1. Requirement & Budget Profile</div>';
  html += '<table>';
  html += '<tr><th>Primary Usage</th><td><strong>' + quote.primaryUsage + '</strong></td></tr>';
  html += '<tr><th>Configuration Preference</th><td>' + quote.configPref + '</td></tr>';
  html += '<tr><th>Target Budget per Desktop</th><td><strong style="color: #0059bb;">' + quote.budget + '</strong></td></tr>';
  html += '<tr><th>Quantity</th><td>' + quote.quantity + ' Unit(s)</td></tr>';
  html += '</table>';

  html += '<div class="section-heading">2. Processor & Motherboard</div>';
  html += '<table>';
  html += '<tr><th>Processor Brand & Model</th><td>' + (quote.cpu || 'Recommend best option') + '</td></tr>';
  html += '<tr><th>Motherboard Preference</th><td>' + (quote.motherboard || 'Recommend compatible chipset') + '</td></tr>';
  html += '</table>';

  html += '<div class="section-heading">3. Memory & Storage</div>';
  html += '<table>';
  html += '<tr><th>RAM Capacity & Type</th><td>' + quote.ram + '</td></tr>';
  html += '<tr><th>Primary Storage</th><td>' + quote.primaryStorage + '</td></tr>';
  if (quote.secondaryStorage && quote.secondaryStorage !== 'None') {
    html += '<tr><th>Secondary Storage</th><td>' + quote.secondaryStorage + '</td></tr>';
  }
  html += '</table>';

  html += '<div class="section-heading">4. Graphics, Power & Cooling</div>';
  html += '<table>';
  html += '<tr><th>Graphics (GPU)</th><td>' + quote.gpu + '</td></tr>';
  html += '<tr><th>Power Supply Unit (PSU)</th><td>' + quote.psu + '</td></tr>';
  html += '<tr><th>Cabinet / Chassis</th><td>' + quote.cabinet + '</td></tr>';
  html += '<tr><th>CPU Cooling Solution</th><td>' + quote.cooling + '</td></tr>';
  html += '</table>';

  html += '<div class="section-heading">5. Peripherals, Connectivity & Software</div>';
  html += '<table>';
  html += '<tr><th>Display / Monitor</th><td>' + quote.monitor + '</td></tr>';
  html += '<tr><th>Keyboard & Mouse</th><td>' + quote.peripherals + '</td></tr>';
  html += '<tr><th>Wireless / Bluetooth</th><td>' + quote.connectivity + '</td></tr>';
  html += '<tr><th>Operating System & Software</th><td>' + quote.osSoftware + '</td></tr>';
  html += '</table>';

  html += '<div class="section-heading">6. Warranty, Logistics & Notes</div>';
  html += '<table>';
  html += '<tr><th>Warranty Preference</th><td>' + quote.warranty + '</td></tr>';
  html += '<tr><th>Delivery & Installation</th><td>' + quote.delivery + '</td></tr>';
  if (quote.requiredDate) {
    html += '<tr><th>Target Ready Date</th><td>' + quote.requiredDate + '</td></tr>';
  }
  if (quote.additionalNotes) {
    html += '<tr><th>Additional Notes / Existing Parts</th><td>' + quote.additionalNotes + '</td></tr>';
  }
  html += '</table>';

  html += '<div class="disclaimer">';
  html += '<strong>Quotation Notice:</strong> This document reflects a custom quotation specification request submitted to IT Kingdom. It is not an invoice, confirmed order, or final price guarantee. Component compatibility, supplier availability, and exact pricing will be verified by our engineering desk before your official quotation is issued. All components supplied by IT Kingdom are 100% genuine with official manufacturer warranty and valid 18% GST invoicing.';
  html += '</div>';

  html += '<div class="footer">';
  html += '<strong>IT Kingdom Bengaluru</strong> &nbsp;·&nbsp; ' + bAddress + '<br/>';
  html += 'Phone: ' + bPhone + ' &nbsp;|&nbsp; WhatsApp: +' + bWhatsapp + ' &nbsp;|&nbsp; Email: ' + bEmail + ' &nbsp;|&nbsp; Web: https://itkingdom.in';
  html += '</div>';

  html += '</body></html>';

  return Utilities.newBlob(html, 'text/html', 'IT-Kingdom-Quote-' + quote.ref + '.html')
    .getAs('application/pdf')
    .setName('IT-Kingdom-Quote-' + quote.ref + '.pdf');
}

/**
 * Creates a linked Google Form matching the 7 specification sections.
 * Run from Apps Script toolbar: select "createMatchingGoogleForm" -> Run.
 */
function createMatchingGoogleForm() {
  var ss = SpreadsheetApp.getActive();
  var form = FormApp.create('IT Kingdom — Assembled Desktop Quotation Request');
  form.setDescription('Get a custom-built desktop PC tailored to your budget, performance needs, and preferred components from IT Kingdom Bengaluru.\n\nSupport: itkingdom.support.in@gmail.com | Phone: 9620969619 | Web: https://itkingdom.in');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  form.addSectionHeaderItem().setTitle('Section 1 — Requirement and Budget');
  form.addMultipleChoiceItem()
    .setTitle('Primary Usage *')
    .setChoiceValues([
      'Office / Business',
      'Home / Student',
      'Gaming',
      'Graphics / Video Editing',
      'CAD / Engineering / 3D Rendering',
      'Programming / Development',
      'Server / Virtualization',
      'Corporate bulk order'
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('Configuration Preference')
    .setChoiceValues([
      'Recommend a complete build for my budget',
      'I want to select individual components',
      'I have an existing component list'
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('Budget per desktop, including selected peripherals *')
    .setHelpText('The budget is a preference and the final quotation depends on component availability, specific brands, and confirmed requirements.')
    .setChoiceValues([
      'Under ₹25,000',
      '₹25,000–₹30,000',
      '₹30,000–₹45,000',
      '₹45,000–₹60,000',
      '₹60,000–₹1,00,000',
      'Above ₹1,00,000',
      'Flexible — recommend the best value'
    ])
    .setRequired(true);

  form.addSectionHeaderItem().setTitle('Section 2 — Processor and Motherboard');
  form.addMultipleChoiceItem()
    .setTitle('Processor Brand')
    .setChoiceValues(['Intel', 'AMD', 'Recommend the best option']);
  form.addTextItem()
    .setTitle('Processor model / series')
    .setHelpText('e.g. Core i5 13th/14th Gen, Ryzen 5 7600X, or leave blank for recommendation');
  form.addTextItem()
    .setTitle('Motherboard preference')
    .setHelpText('The final motherboard must support the selected CPU socket, memory generation, and required features.');

  form.addSectionHeaderItem().setTitle('Section 3 — Memory and Storage');
  form.addMultipleChoiceItem()
    .setTitle('RAM Capacity')
    .setChoiceValues(['8GB', '16GB', '32GB', '64GB', '128GB or more', 'Recommend']);
  form.addMultipleChoiceItem()
    .setTitle('RAM Type / Configuration')
    .setChoiceValues(['Recommend compatible RAM', 'DDR4 High-Speed', 'DDR5 Next-Gen', 'Other compatible options']);
  form.addMultipleChoiceItem()
    .setTitle('Primary Storage')
    .setChoiceValues(['256GB SSD', '512GB NVMe SSD', '1TB NVMe SSD', '2TB NVMe SSD', 'Recommend']);
  form.addTextItem()
    .setTitle('Secondary Storage (optional)')
    .setHelpText('e.g. 1TB HDD, 2TB HDD, additional SSD, or None');

  form.addSectionHeaderItem().setTitle('Section 4 — Graphics and Cooling');
  form.addMultipleChoiceItem()
    .setTitle('Graphics Requirements')
    .setChoiceValues([
      'Integrated graphics',
      'Entry-level dedicated graphics card',
      'Mid-range gaming graphics card',
      'High-performance graphics card',
      'Professional workstation graphics card',
      'Recommend for my workload'
    ]);
  form.addTextItem()
    .setTitle('Preferred graphics card model (optional)')
    .setHelpText('e.g. NVIDIA GeForce RTX 4060, RTX 4070, AMD Radeon RX 7600, etc.');
  form.addMultipleChoiceItem()
    .setTitle('Power Supply (PSU)')
    .setChoiceValues([
      'Recommend based on components',
      'Standard suitable PSU (450W - 550W)',
      'Higher-capacity PSU, where required (650W - 850W+ Gold)'
    ]);
  form.addMultipleChoiceItem()
    .setTitle('Cabinet / Chassis')
    .setChoiceValues(['Standard cabinet', 'Airflow cabinet', 'Premium cabinet', 'Recommend']);
  form.addMultipleChoiceItem()
    .setTitle('CPU Cooling')
    .setChoiceValues(['Stock / included cooling', 'Air cooler', 'Liquid cooling', 'Recommend']);

  form.addSectionHeaderItem().setTitle('Section 5 — Monitor, Accessories and Software');
  form.addMultipleChoiceItem()
    .setTitle('Monitor')
    .setChoiceValues(['Not required', '22-inch monitor', '24-inch monitor', '27-inch monitor', 'Other / recommend']);
  form.addMultipleChoiceItem()
    .setTitle('Keyboard and Mouse')
    .setChoiceValues(['Not required', 'Keyboard + mouse', 'Premium keyboard + mouse', 'Recommend']);
  form.addMultipleChoiceItem()
    .setTitle('Wi-Fi / Bluetooth')
    .setChoiceValues(['Not required', 'Wi-Fi required', 'Wi-Fi + Bluetooth required', 'Recommend']);
  form.addMultipleChoiceItem()
    .setTitle('Operating System')
    .setChoiceValues(['No OS requested', 'Windows licence required', 'Linux', 'Recommend']);
  form.addMultipleChoiceItem()
    .setTitle('Additional Software (optional)')
    .setChoiceValues(['None', 'Office software requirement', 'Development software', 'Professional software', 'Other / specify']);

  form.addSectionHeaderItem().setTitle('Section 6 — Quantity, Warranty and Delivery');
  form.addTextItem().setTitle('Number of Desktops *').setRequired(true);
  form.addMultipleChoiceItem()
    .setTitle('Warranty Preference')
    .setChoiceValues(['Standard manufacturer warranty', 'Extended warranty enquiry', 'Recommend']);
  form.addMultipleChoiceItem()
    .setTitle('Delivery / Installation')
    .setChoiceValues(['Pickup from IT Kingdom', 'Delivery enquiry', 'Delivery and installation enquiry']);
  form.addDateItem().setTitle('Required Date (optional)');
  form.addParagraphTextItem()
    .setTitle('Additional Requirements (optional)')
    .setHelpText('Existing parts to reuse, special configurations, company requirements, etc.');

  form.addSectionHeaderItem().setTitle('Section 7 — Customer Information');
  form.addTextItem().setTitle('Full Name *').setRequired(true);
  form.addTextItem().setTitle('Email Address *').setRequired(true);
  form.addTextItem().setTitle('Mobile Number (10-digit Indian Mobile) *').setRequired(true);
  form.addTextItem().setTitle('Company Name (optional, recommended for corporate orders)');
  form.addTextItem().setTitle('Location / Delivery Area (e.g. Kengeri, Bengaluru) *').setRequired(true);
  form.addTextItem().setTitle('Billing or GST Details (optional)');
  form.addCheckboxItem()
    .setTitle('Consent *')
    .setChoiceValues(['I agree to be contacted by IT Kingdom regarding this quotation request.'])
    .setRequired(true);

  Logger.log('Google Form created successfully! Published URL: ' + form.getPublishedUrl());
  return { ok: true, publishedUrl: form.getPublishedUrl(), editUrl: form.getEditUrl() };
}

/* ---------- Admin dashboard (POST kind=admin) ---------- */
function admin_(d) {
  var props = PropertiesService.getScriptProperties();
  var cache = CacheService.getScriptCache();
  var a = String(d.action || '');
  var pw = props.getProperty('ADMIN_KEY') || props.getProperty('ADMIN_PASSWORD') || props.getProperty('itkingdom.support.in@gmail.com') || '';
  var passwordOn = pw.length >= 8;
  var googleOn = !!(String(props.getProperty('GOOGLE_CLIENT_ID') || '').trim() && adminEmails_().length);
  if (!passwordOn && !googleOn) return out({ ok: false, error: 'admin_off' });

  if (a === 'googleLogin') return googleLogin_(d, props, cache);
  if (a === 'logout') {
    var s0 = String(d.session || '');
    if (SESSION_RE.test(s0)) cache.remove('sess_' + s0);
    return out({ ok: true });
  }

  var who = '';
  var sess = String(d.session || '');
  if (sess) {
    who = sessionEmail_(sess, cache);
    // Not counted as a failed attempt: a dashboard that auto-refreshes must never lock the owner out.
    if (!who) return out({ ok: false, error: 'session_expired' });
  } else if (passwordOn && d.key) {
    var fails = Number(cache.get('adm_fail') || 0);
    if (fails >= MAX_ADMIN_FAILS) return out({ ok: false, error: 'locked' });
    if (!sameText_(String(d.key), pw)) {
      cache.put('adm_fail', String(fails + 1), 3600);
      return out({ ok: false, error: 'unauthorized' });
    }
    who = 'password';
  } else {
    return out({ ok: false, error: 'unauthorized' });
  }

  if (a === 'login') return out({ ok: true, email: who });
  if (a === 'list') return adminList_();
  if (a === 'contentList') return adminContentList_();
  if (a === 'getPost') return adminGetPost_(d);
  if (a === 'getPaymentSettings') return adminGetPaymentSettings_();
  if (a === 'validatePaymentSettings') return adminValidatePaymentSettings_(d);
  if (a === 'listPayments') return adminListPayments_();
  if (a === 'listReviews') return adminListReviews_();
  if (a === 'getReviewSettings') return adminGetReviewSettings_();

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    audit_(who, a, d);
    if (a === 'setStatus') return adminSetStatus_(d);
    if (a === 'createJob') return adminCreateJob_(d);
    if (a === 'saveJob') return adminSaveJob_(d);
    if (a === 'savePost') return adminSavePost_(d);
    if (a === 'deletePost') return adminDeletePost_(d);
    if (a === 'saveService') return adminSaveService_(d);
    if (a === 'deleteService') return adminDeleteService_(d);
    if (a === 'saveProduct') return adminSaveProduct_(d);
    if (a === 'deleteProduct') return adminDeleteProduct_(d);
    if (a === 'seedDemoProducts') return out(seedDemoProducts());
    if (a === 'seedDemoDesktopProducts') return out(seedDemoDesktopProducts());
    if (a === 'removeDemoProducts') return out(removeDemoProducts());
    if (a === 'seedAllDemoData') return out(seedAllDemoData());
    if (a === 'removeAllDemoData') return out(removeAllDemoData());
    if (a === 'saveSetting') return adminSaveSetting_(d);
    if (a === 'savePaymentSettings') return adminSavePaymentSettings_(d);
    if (a === 'saveReview') return adminSaveReview_(d, who);
    if (a === 'deleteReview') return adminDeleteReview_(d, who);
    if (a === 'reorderReviews') return adminReorderReviews_(d, who);
    if (a === 'saveReviewSettings') return adminSaveReviewSettings_(d, who);
  } finally { lock.releaseLock(); }
  return out({ ok: false, error: 'bad_request' });
}

/* ---------- Sign in with Google (admin) ---------- */
function adminEmails_() {
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty('ADMIN_EMAILS') || props.getProperty('ADMIN_EMAIL') || '';
  return String(raw).toLowerCase().split(/[\s,;]+/).filter(function (x) { return x; });
}

// d: {credential: the Google ID token from the "Sign in with Google" button}
function googleLogin_(d, props, cache) {
  var cid = String(props.getProperty('GOOGLE_CLIENT_ID') || '').trim();
  var allowed = adminEmails_();
  if (!cid || !allowed.length) {
    console.warn('googleLogin: GOOGLE_CLIENT_ID or ADMIN_EMAILS not configured in Script Properties');
    return out({ ok: false, error: 'google_off' });
  }

  var tries = Number(cache.get('adm_gtries') || 0);
  if (tries >= MAX_GOOGLE_TRIES) {
    console.warn('googleLogin: Rate limit exceeded (' + tries + ' attempts)');
    return out({ ok: false, error: 'locked' });
  }
  cache.put('adm_gtries', String(tries + 1), 3600);

  var cred = String(d.credential || '').trim();
  if (cred.length < 100 || cred.length > 4096 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(cred)) {
    console.warn('googleLogin: Malformed ID token format or length');
    return out({ ok: false, error: 'unauthorized' });
  }

  var info;
  try {
    var res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred), { muteHttpExceptions: true });
    var code = res.getResponseCode();
    if (code !== 200) {
      console.warn('googleLogin: Google tokeninfo returned HTTP ' + code);
      return out({ ok: false, error: 'unauthorized' });
    }
    info = JSON.parse(res.getContentText());
  } catch (err) {
    console.error('googleLogin: UrlFetchApp token verification failed:', err && (err.message || err.toString()));
    return out({ ok: false, error: 'google_unreachable' });
  }

  var aud = String(info.aud || '').trim();
  var azp = String(info.azp || '').trim();
  var iss = String(info.iss || '').trim();
  var isAudValid = (aud === cid || azp === cid);
  var isIssValid = (iss === 'accounts.google.com' || iss === 'https://accounts.google.com');
  var isEmailVerified = (String(info.email_verified) === 'true' || info.email_verified === true);
  var isNotExpired = Number(info.exp) * 1000 > Date.now();

  if (!isAudValid) {
    console.warn('googleLogin: Audience mismatch. Token aud: ' + aud + ', azp: ' + azp + ' vs backend cid: ' + cid);
    return out({ ok: false, error: 'audience_mismatch' });
  }
  if (!isIssValid) {
    console.warn('googleLogin: Invalid issuer: ' + iss);
    return out({ ok: false, error: 'invalid_issuer' });
  }
  if (!isEmailVerified) {
    console.warn('googleLogin: Google email not verified');
    return out({ ok: false, error: 'email_unverified' });
  }
  if (!isNotExpired) {
    console.warn('googleLogin: ID token expired at ' + info.exp);
    return out({ ok: false, error: 'token_expired' });
  }

  var email = String(info.email || '').toLowerCase().trim();
  if (allowed.indexOf(email) < 0) {
    console.warn('googleLogin: Access denied for email ' + email + ' (not in ADMIN_EMAILS allowlist)');
    return out({ ok: false, error: 'not_allowed' });
  }

  var token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  cache.put('sess_' + token, email + '|' + Date.now(), SESSION_SECONDS);
  console.log('googleLogin: Admin login successful for ' + email);
  return out({ ok: true, session: token, email: email, name: String(info.name || ''), expiresIn: SESSION_SECONDS });
}

/**
 * Diagnostic helper to verify Script Properties and authorize external requests.
 * Run in Apps Script toolbar: select "verifyGoogleOAuthConfig" -> Run.
 */
function verifyGoogleOAuthConfig() {
  var props = PropertiesService.getScriptProperties();
  var cid = String(props.getProperty('GOOGLE_CLIENT_ID') || '').trim();
  var admins = adminEmails_();
  var notify = props.getProperty('NOTIFY_EMAIL');
  var targetCid = '249391218695-d5d0rasj7hus822qpd5tcm20l2uobmdi.apps.googleusercontent.com';
  var targetEmail = 'itkingdom.support.in@gmail.com';

  Logger.log('=== IT KINGDOM OAUTH CONFIGURATION CHECK ===');
  Logger.log('GOOGLE_CLIENT_ID: ' + (cid || 'MISSING'));
  Logger.log('ADMIN_EMAILS: ' + (admins.join(', ') || 'MISSING'));
  Logger.log('NOTIFY_EMAIL: ' + (notify || 'NOT SET'));

  var hasTargetAdmin = admins.indexOf(targetEmail) >= 0;
  Logger.log('Target admin (' + targetEmail + ') in allowlist: ' + hasTargetAdmin);
  Logger.log('Client ID matches expected: ' + (cid === targetCid));

  // Exercise UrlFetchApp to test connectivity and trigger external_request scope authorization
  try {
    var res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo', { muteHttpExceptions: true });
    Logger.log('UrlFetchApp connectivity: SUCCESS (HTTP ' + res.getResponseCode() + ')');
    Logger.log('UrlFetchApp scope (https://www.googleapis.com/auth/script.external_request) is ACTIVE.');
  } catch (err) {
    Logger.log('UrlFetchApp connectivity: FAILED (' + err.message + ')');
  }

  return {
    cidConfigured: Boolean(cid),
    cidMatches: cid === targetCid,
    hasTargetAdmin: hasTargetAdmin,
    admins: admins
  };
}

function sessionEmail_(tok, cache) {
  if (!SESSION_RE.test(tok)) return '';
  var v = cache.get('sess_' + tok);
  if (!v) return '';
  var p = String(v).split('|'), email = p[0], created = Number(p[1]) || 0;
  if (!email || Date.now() - created > SESSION_MAX_MS || adminEmails_().indexOf(email) < 0) {
    cache.remove('sess_' + tok);
    return '';
  }
  cache.put('sess_' + tok, v, SESSION_SECONDS);   // sliding renewal
  return email;
}

// Records who changed what (never the content itself) in the "Admin log" tab.
function audit_(who, action, d) {
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName('Admin log');
    if (!sh) return;
    var detail = [d.tab, d.row, d.status, d.name, d.post && (d.post.slug || d.post.title), d.service && (d.service.slug || d.service.name), d.product && d.product.name]
      .filter(function (x) { return x; }).join(' ');
    sh.appendRow([Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'), who, action, clean(detail, 200)]);
  } catch (err) { /* never block the action */ }
}

function sameText_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Newest first, last 300 rows of each tab. "row" is the Sheet row number used by later updates.
function adminRows_(tab, cols) {
  var sh = SpreadsheetApp.getActive().getSheetByName(tab);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var first = Math.max(2, last - 299);
  var vals = sh.getRange(first, 1, last - first + 1, cols).getDisplayValues();
  var rows = vals.map(function (v, i) { return { row: first + i, v: v }; });
  return rows.reverse();
}

function adminList_() {
  var emailByRef = {};
  var leads = adminRows_('Leads', 9).map(function (r) {
    var v = r.v; return { row: r.row, received: v[0], source: v[1], name: v[2], phone: v[3], email: v[4], company: v[5], message: v[6], page: v[7], status: v[8] };
  });
  var bookings = adminRows_('Bookings', 14).map(function (r) {
    var v = r.v;
    var bRef = String(v[1]).trim().toUpperCase();
    if (bRef && v[13]) emailByRef[bRef] = String(v[13]).trim();
    return { row: r.row, received: v[0], ref: v[1], type: v[2], service: v[3], date: v[4], slot: v[5], name: v[6], phone: v[7], area: v[8], address: v[9], devices: v[10], problem: v[11], status: v[12], email: v[13] };
  });
  var jobs = adminRows_('Jobs', 7).map(function (r) {
    var v = r.v;
    var jRef = String(v[0]).trim().toUpperCase();
    return { row: r.row, ref: v[0], phone: v[1], name: v[2], service: v[3], status: v[4], updated: v[5], note: v[6], email: emailByRef[jRef] || '' };
  });
  var desktopQuotes = [];
  try {
    desktopQuotes = adminRows_('Desktop Quotes', 34).map(function (r) {
      var v = r.v;
      return {
        row: r.row,
        ref: v[0],
        received: v[1],
        status: v[2],
        name: v[3],
        phone: v[4],
        email: v[5],
        company: v[6],
        location: v[7],
        primaryUsage: v[8],
        configPref: v[9],
        budget: v[10],
        quantity: v[11],
        cpu: v[12],
        motherboard: v[13],
        ram: v[14],
        primaryStorage: v[15],
        secondaryStorage: v[16],
        gpu: v[17],
        psu: v[18],
        cabinet: v[19],
        cooling: v[20],
        monitor: v[21],
        peripherals: v[22],
        connectivity: v[23],
        os: v[24],
        warranty: v[26],
        delivery: v[27],
        requiredDate: v[28],
        additionalNotes: v[29],
        gst: v[30],
        pdfStatus: v[31],
        adminNotified: v[32],
        customerNotified: v[33]
      };
    });
  } catch (err) {}
  var logs = [];
  try {
    logs = adminRows_('Admin log', 4).map(function (r) {
      var v = r.v; return { row: r.row, time: v[0], admin: v[1], action: v[2], detail: v[3] };
    });
  } catch (err) {}
  return out({
    ok: true,
    leads: leads,
    bookings: bookings,
    jobs: jobs,
    desktopQuotes: desktopQuotes,
    logs: logs,
    statuses: {
      lead: LEAD_STATUSES,
      booking: BOOKING_STATUSES,
      job: JOB_STATUSES,
      desktopQuote: DESKTOP_QUOTE_STATUSES
    }
  });
}

// d: {tab:'Leads'|'Bookings'|'Jobs'|'Desktop Quotes'|'Payments', row, phone (must match the row), status, notify:boolean, forceNotify:boolean}
function adminSetStatus_(d) {
  var cfg = {
    Leads: [9, LEAD_STATUSES, 4],
    Bookings: [13, BOOKING_STATUSES, 8],
    Jobs: [5, JOB_STATUSES, 2],
    'Desktop Quotes': [3, DESKTOP_QUOTE_STATUSES, 5],
    Payments: [8, ORDER_STATUSES, 11]
  }[d.tab];
  if (!cfg) return out({ ok: false, error: 'bad_request' });
  var row = Number(d.row);
  var status = String(d.status || '');
  if (!(row >= 2) || cfg[1].indexOf(status) < 0) return out({ ok: false, error: 'bad_request' });
  var sh = SpreadsheetApp.getActive().getSheetByName(d.tab);
  if (last10(sh.getRange(row, cfg[2]).getValue()) !== last10(d.phone)) return out({ ok: false, error: 'stale' });

  var currentStatus = String(sh.getRange(row, cfg[0]).getValue() || '').trim();
  sh.getRange(row, cfg[0]).setValue(status);
  if (d.tab === 'Jobs') sh.getRange(row, 6).setValue(new Date());

  var emailed = false;
  var reason = 'not_requested';

  if (d.notify) {
    var mailCache = CacheService.getScriptCache();
    var mailKey = 'mail_' + d.tab + '_' + row + '_' + status;

    if (currentStatus === status && !d.forceNotify) {
      reason = 'status_unchanged';
    } else if (mailCache.get(mailKey) && !d.forceNotify) {
      reason = 'already_sent_recently';
    } else if (d.tab === 'Bookings') {
      if (status === 'Confirmed' || status === 'Done' || status === 'Cancelled' || status === 'Started' || status === 'Completed') {
        var r = sh.getRange(row, 1, 1, 14).getValues()[0];
        var to = cleanEmail_(r[13]);
        if (to) {
          var line = {
            Started: 'Your repair booking has started. Our service team is actively attending to your device diagnostics and repair request.',
            Completed: 'Your repair and service is completed. Your device is ready for collection or delivery. Thank you for choosing ' + BIZ + '.',
            Confirmed: 'Your booking has been confirmed by our Bengaluru team. Our service technician will attend to your request during the scheduled window.',
            Done: 'Your service and repair is complete. Thank you for choosing ' + BIZ + '.',
            Cancelled: 'Your booking has been cancelled. Please call or WhatsApp our helpdesk if you wish to reschedule.'
          }[status] || ('Your booking status has been updated to: ' + status);
          var bLines = [
            'Reference: ' + r[1],
            'Status: ' + status,
            'Service: ' + r[3],
            'Scheduled Window: ' + r[4] + ' ' + r[5],
            'Address: ' + (r[9] || r[8] || 'Service Lab')
          ];
          emailed = mailCustomer_(to, 'Booking ' + r[1] + ': ' + status, 'Hi ' + r[6] + ',\n\n' + line, bLines);
          if (emailed) {
            mailCache.put(mailKey, '1', 1800);
          } else {
            reason = 'send_failed';
          }
        } else {
          reason = 'no_email';
        }
      } else {
        reason = 'status_has_no_email';
      }
    } else if (d.tab === 'Jobs') {
      var jr = sh.getRange(row, 1, 1, 7).getValues()[0];
      var jRef = String(jr[0]).trim();
      var jEmail = '';
      var bs = SpreadsheetApp.getActive().getSheetByName('Bookings');
      if (bs) {
        var bVals = bs.getDataRange().getValues();
        for (var bIdx = 1; bIdx < bVals.length; bIdx++) {
          if (String(bVals[bIdx][1]).trim().toUpperCase() === jRef.toUpperCase()) {
            jEmail = cleanEmail_(bVals[bIdx][13]);
            break;
          }
        }
      }
      if (jEmail) {
        var jLines = [
          'Repair Reference: ' + jRef,
          'Current Status: ' + status,
          'Hardware Service: ' + jr[3],
          (jr[6] ? 'Diagnostic Note: ' + jr[6] : 'Diagnostic Note: Active bench inspection')
        ];
        var jobMsg = 'Hi ' + (jr[2] || 'Customer') + ',\n\n' +
          'Your repair job status has been updated to: ' + status + '.\n' +
          (status === 'Completed' ? 'Your device repair has passed quality check and is ready for collection or delivery.\n' : '') +
          (status === 'Started' ? 'Our service lab has checked in your hardware and bench work is actively underway.\n' : '') +
          (jr[6] ? '\nTechnician Note: ' + jr[6] : '');
        emailed = mailCustomer_(jEmail, 'Repair ' + jRef + ': ' + status, jobMsg, jLines);
        if (emailed) {
          mailCache.put(mailKey, '1', 1800);
        } else {
          reason = 'send_failed';
        }
      } else {
        reason = 'no_email';
      }
    } else if (d.tab === 'Payments') {
      var pr = sh.getRange(row, 1, 1, 13).getValues()[0];
      var pEmail = cleanEmail_(pr[11]);
      if (pEmail) {
        var pMsg = 'Hi ' + (pr[9] || 'Customer') + ',\n\n' +
          'Your IT Kingdom order (Ref: ' + (pr[1] || pr[3]) + ') status has been updated to: ' + status + '.\n\n' +
          (status === 'Delivered'
            ? 'Your order has been safely delivered. Thank you for shopping with IT Kingdom Bengaluru!'
            : status === 'Processing / Ready for Delivery'
            ? 'Your hardware order is packed and ready for delivery / dispatch.'
            : 'We have received and confirmed your order.');
        var pLines = [
          'Order Reference: ' + (pr[1] || pr[3]),
          'Order Status: ' + status,
          'Total Amount: ' + (pr[6] || 'INR') + ' ' + pr[5],
          'Items / Notes: ' + (pr[12] || 'Hardware Purchase')
        ];
        emailed = mailCustomer_(pEmail, 'IT Kingdom Order ' + (pr[1] || pr[3]) + ': ' + status, pMsg, pLines);
        if (emailed) {
          mailCache.put(mailKey, '1', 1800);
        } else {
          reason = 'send_failed';
        }
      } else {
        reason = 'no_email';
      }
    } else if (d.tab === 'Desktop Quotes') {
      var qr = sh.getRange(row, 1, 1, 34).getValues()[0];
      var qEmail = cleanEmail_(qr[5]);
      if (qEmail) {
        var qLines = [
          'Quote Reference: ' + qr[0],
          'Current Status: ' + status,
          'Primary Usage: ' + qr[8],
          'Budget Preference: ' + qr[10],
          'Quantity: ' + qr[11] + ' Desktop(s)',
          'Components: ' + (qr[12] ? qr[12] + ' | ' : '') + (qr[14] ? qr[14] + ' | ' : '') + (qr[17] || 'Standard graphics')
        ];
        var qMsg = 'Hi ' + qr[3] + ',\n\n' +
          'Your IT Kingdom custom desktop quote request (' + qr[0] + ') has been updated to: ' + status + '.\n' +
          'Our engineering desk is actively preparing your custom build configuration and component availability breakdown.';
        emailed = mailCustomer_(qEmail, 'Desktop Quote ' + qr[0] + ': ' + status, qMsg, qLines);
        if (emailed) {
          mailCache.put(mailKey, '1', 1800);
        } else {
          reason = 'send_failed';
        }
      } else {
        reason = 'no_email';
      }
    }
  }
  return out({ ok: true, emailed: emailed, reason: reason });
}

// d: {row (Bookings row), phone}: creates a Jobs row using the booking reference, so the customer tracks with one reference.
function adminCreateJob_(d) {
  var ss = SpreadsheetApp.getActive();
  var bs = ss.getSheetByName('Bookings');
  var row = Number(d.row);
  if (!(row >= 2)) return out({ ok: false, error: 'bad_request' });
  var r = bs.getRange(row, 1, 1, 14).getValues()[0];
  var bDisp = bs.getRange(row, 1, 1, 14).getDisplayValues()[0];
  var bookingPhone = last10(bDisp[7]) || last10(r[7]);
  if (bookingPhone !== last10(d.phone)) return out({ ok: false, error: 'stale' });

  var js = ss.getSheetByName('Jobs');
  var existing = js.getDataRange().getValues();
  var targetRef = String(r[1]).trim().toUpperCase();
  for (var i = 1; i < existing.length; i++) {
    if (String(existing[i][0]).trim().toUpperCase() === targetRef) {
      return out({ ok: true, ref: r[1], existed: true });
    }
  }

  var n = js.getLastRow() + 1;
  js.getRange(n, 1, 1, 7).setNumberFormat('@');
  js.getRange(n, 1, 1, 7).setValues([[r[1], bookingPhone, r[6], r[3], 'Received', new Date(), 'Device checked in at IT Kingdom service lab. Diagnostics underway.']]);
  return out({ ok: true, ref: r[1] });
}

// d: {row, phone, status, note, email, notify, forceNotify}: updates a job's status and the customer-visible note.
function adminSaveJob_(d) {
  var row = Number(d.row);
  var status = String(d.status || '');
  if (!(row >= 2) || JOB_STATUSES.indexOf(status) < 0) return out({ ok: false, error: 'bad_request' });
  var sh = SpreadsheetApp.getActive().getSheetByName('Jobs');
  if (last10(sh.getRange(row, 2).getValue()) !== last10(d.phone)) return out({ ok: false, error: 'stale' });

  var currentStatus = String(sh.getRange(row, 5).getValue() || '').trim();
  var currentNote = String(sh.getRange(row, 7).getValue() || '').trim();

  var targetEmail = '';
  if (d.email && String(d.email).trim()) {
    targetEmail = cleanEmail_(d.email);
    if (!targetEmail) return out({ ok: false, error: 'bad_email' });
  }

  var note = clean(d.note, 300);
  sh.getRange(row, 5).setValue(status);
  sh.getRange(row, 6).setValue(new Date());
  sh.getRange(row, 7).setValue(note);

  var jRow = sh.getRange(row, 1, 1, 7).getValues()[0];
  var jRef = String(jRow[0]).trim();
  var jPhone = last10(jRow[1]);
  var jName = String(jRow[2] || 'Customer');
  var jService = String(jRow[3] || 'Hardware Repair');

  if (!targetEmail) {
    var bs = SpreadsheetApp.getActive().getSheetByName('Bookings');
    if (bs) {
      var bVals = bs.getDataRange().getValues();
      for (var bIdx = 1; bIdx < bVals.length; bIdx++) {
        if (String(bVals[bIdx][1]).trim().toUpperCase() === jRef.toUpperCase()) {
          targetEmail = cleanEmail_(bVals[bIdx][13]);
          break;
        }
      }
    }
  }

  var emailed = false;
  var reason = 'not_requested';
  if (d.notify) {
    var mailCache = CacheService.getScriptCache();
    var mailKey = 'mail_job_save_' + row + '_' + status;
    if (currentStatus === status && currentNote === note && !d.forceNotify) {
      reason = 'status_unchanged';
    } else if (mailCache.get(mailKey) && !d.forceNotify && currentNote === note) {
      reason = 'already_sent_recently';
    } else if (targetEmail) {
      var jLines = [
        'Repair Reference: ' + jRef,
        'Current Status: ' + status,
        'Hardware Service: ' + jService,
        (note ? 'Technician Note: ' + note : 'Diagnostics Note: Active bench inspection')
      ];
      var jobMsg = 'Hi ' + jName + ',\n\n' +
        'Your repair status has been updated to: ' + status + '.\n' +
        (note ? '\nTechnician Note: ' + note : '');
      emailed = mailCustomer_(targetEmail, 'Repair ' + jRef + ' Update: ' + status, jobMsg, jLines);
      if (emailed) {
        mailCache.put(mailKey, '1', 1800);
      } else {
        reason = 'send_failed';
      }
    } else {
      reason = 'no_email';
    }
  }

  return out({ ok: true, emailed: emailed, reason: reason });
}

/* ---------- Website reads (GET) ---------- */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'ping' || p.action === 'health') {
    var props = PropertiesService.getScriptProperties();
    return out({
      ok: true,
      service: 'itkingdom-gas',
      version: 'v6',
      googleAuthEnabled: Boolean(String(props.getProperty('GOOGLE_CLIENT_ID') || '').trim() && adminEmails_().length)
    });
  }
  if (p.action === 'track') return track_(p);
  if (p.action === 'products') return products_();
  if (p.action === 'posts') return posts_();
  if (p.action === 'post') return post_(p.slug);
  if (p.action === 'services') return services_();
  if (p.action === 'settings') return settings_();
  if (p.action === 'paymentConfig') return paymentConfig_();
  if (p.action === 'reviews') return reviews_();
  return out({ error: 'bad_request' });
}

function track_(p) {
  var ref = String(p.ref || '').trim().toUpperCase();
  var phone = last10(p.phone);
  if (!ref || phone.length !== 10) return out({ found: false, error: 'bad_request' });

  var cache = CacheService.getScriptCache();
  var key = 'tries_' + ref;
  var tries = Number(cache.get(key) || 0);
  if (tries >= MAX_TRACK_TRIES) return out({ found: false, locked: true });

  var ss = SpreadsheetApp.getActive();

  // 1. Check Jobs tab first (active bench job)
  var js = ss.getSheetByName('Jobs');
  if (js) {
    var jRows = js.getDataRange().getValues();
    var jDisp = js.getDataRange().getDisplayValues();
    for (var i = 1; i < jRows.length; i++) {
      var rRef = String(jRows[i][0]).trim().toUpperCase();
      var rPhone = last10(jDisp[i][1]) || last10(jRows[i][1]);
      if (rRef === ref && rPhone === phone) {
        var statusIdx = jobStatusIndex_(jRows[i][4]);
        var updatedVal = jRows[i][5];
        var updatedStr = updatedVal instanceof Date
          ? Utilities.formatDate(updatedVal, TZ, 'dd MMM yyyy, hh:mm a')
          : String(jDisp[i][5] || updatedVal || '');
        cache.remove(key);
        return out({
          found: true,
          status: statusIdx,
          simpleStatus: statusIdx >= 3 ? 'Completed' : 'Started',
          statusLabel: statusIdx >= 3 ? 'Completed' : 'Started',
          service: String(jRows[i][3] || ''),
          updated: updatedStr,
          note: String(jRows[i][6] || '')
        });
      }
    }
  }

  // 2. If not found in Jobs, check Bookings tab (appointment logged / check-in pending)
  var bs = ss.getSheetByName('Bookings');
  if (bs) {
    var bRows = bs.getDataRange().getValues();
    var bDisp = bs.getDataRange().getDisplayValues();
    for (var b = 1; b < bRows.length; b++) {
      var bRef = String(bRows[b][1]).trim().toUpperCase();
      var bPhone = last10(bDisp[b][7]) || last10(bRows[b][7]);
      if (bRef === ref && bPhone === phone) {
        var bStatus = String(bRows[b][12] || 'New').trim();
        var bDate = clean(bDisp[b][4] || bRows[b][4], 20);
        var bSlot = clean(bDisp[b][5] || bRows[b][5], 40);
        var bService = clean(bRows[b][3], 80);
        var bReceived = bRows[b][0] instanceof Date
          ? Utilities.formatDate(bRows[b][0], TZ, 'dd MMM yyyy, hh:mm a')
          : String(bDisp[b][0] || bRows[b][0] || '');

        var note = '';
        var isDone = bStatus.toLowerCase().indexOf('done') >= 0 || bStatus.toLowerCase().indexOf('completed') >= 0;
        if (bStatus.toLowerCase() === 'cancelled') {
          note = 'Booking has been cancelled. Please reach out to our central Bengaluru helpdesk if you wish to reschedule.';
        } else if (isDone) {
          note = 'Device service and repair completed. Ready for collection or delivery.';
        } else if (bStatus.toLowerCase() === 'confirmed' || bStatus.toLowerCase() === 'started') {
          note = 'Service booking started for ' + bDate + (bSlot ? ' (' + bSlot + ')' : '') + '. Device diagnostics and repair actively underway.';
        } else {
          note = 'Booking request received for ' + bDate + (bSlot ? ' (' + bSlot + ')' : '') + '. Pending technician intake and bench check-in.';
        }

        cache.remove(key);
        return out({
          found: true,
          status: isDone ? 3 : 0,
          simpleStatus: isDone ? 'Completed' : 'Started',
          statusLabel: isDone ? 'Completed' : 'Started',
          service: bService,
          updated: bReceived,
          note: note
        });
      }
    }
  }

  // 3. Check Payments tab for shop order tracking
  var ps = ss.getSheetByName('Payments');
  if (ps) {
    var pRows = ps.getDataRange().getValues();
    var pDisp = ps.getDataRange().getDisplayValues();
    for (var p = 1; p < pRows.length; p++) {
      var pRef = String(pRows[p][1]).trim().toUpperCase();
      var rzOrder = String(pRows[p][3]).trim().toUpperCase();
      var rzPayment = String(pRows[p][4]).trim().toUpperCase();
      var bkRef = String(pRows[p][2]).trim().toUpperCase();
      var pPhone = last10(pDisp[p][10]) || last10(pRows[p][10]);

      if (pPhone === phone && (pRef === ref || rzOrder === ref || rzPayment === ref || bkRef === ref)) {
        var rawStatus = String(pRows[p][7] || 'Order Received').trim();
        var simpleOrderStatus = 'Order Received';
        var stepNum = 0;
        var sLower = rawStatus.toLowerCase();
        if (sLower.indexOf('deliver') >= 0 || sLower.indexOf('complete') >= 0) {
          simpleOrderStatus = 'Delivered';
          stepNum = 2;
        } else if (sLower.indexOf('process') >= 0 || sLower.indexOf('ready') >= 0 || sLower.indexOf('dispatch') >= 0) {
          simpleOrderStatus = 'Processing / Ready for Delivery';
          stepNum = 1;
        }
        var pTime = pRows[p][0] instanceof Date
          ? Utilities.formatDate(pRows[p][0], TZ, 'dd MMM yyyy, hh:mm a')
          : String(pDisp[p][0] || pRows[p][0] || '');

        cache.remove(key);
        return out({
          found: true,
          isOrder: true,
          status: stepNum,
          statusLabel: simpleOrderStatus,
          simpleStatus: stepNum >= 2 ? 'Completed' : 'Started',
          service: 'Shop Order: ' + String(pRows[p][12] || 'Hardware Purchase'),
          updated: pTime,
          note: 'Order status: ' + simpleOrderStatus
        });
      }
    }
  }

  cache.put(key, String(tries + 1), 3600);
  return out({ found: false });
}

function jobStatusIndex_(raw) {
  var s = String(raw || '').toLowerCase().trim();
  if (s === 'completed' || s.indexOf('handover') >= 0 || s.indexOf('ready') >= 0 || s.indexOf('deliver') >= 0 || s.indexOf('done') >= 0 || s.indexOf('complete') >= 0) return 3;
  if (s === 'started' || s.indexOf('received') >= 0 || s.indexOf('intake') >= 0) return 0;
  if (s.indexOf('diagnos') >= 0) return 1;
  if (s.indexOf('repair') >= 0) return 2;
  var idx = JOB_STATUSES.indexOf(raw);
  return idx >= 0 ? idx : 0;
}

function products_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('products');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  var rows = SpreadsheetApp.getActive().getSheetByName('Products').getDataRange().getValues();
  var list = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (r[0] !== true && String(r[0]).toLowerCase() !== 'yes') continue;
    if (!String(r[1]).trim()) continue;
    list.push({ name: String(r[1]), category: String(r[2] || ''), price: String(r[3] || ''), description: String(r[4] || ''), image: String(r[5] || ''), code: String(r[6] || '') });
  }
  var json = JSON.stringify({ products: list });
  try { cache.put('products', json, 300); } catch (err) { /* too large to cache: fine */ }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Content: public reads ---------- */
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function dstr_(v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v || '').trim().slice(0, 10); }
function json_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON); }

// Reads columns c..c+nc-1 of rows 2..last. Returns an array of row arrays (index 0 = sheet row 2).
function col_(tab, c, nc) {
  var sh = SpreadsheetApp.getActive().getSheetByName(tab);
  var last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, c, last - 1, nc).getValues();
}

function posts_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('posts');
  if (hit) return json_(hit);
  var sh = SpreadsheetApp.getActive().getSheetByName('Posts');
  if (!sh || sh.getLastRow() < 2) return json_(JSON.stringify({ posts: [] }));
  var maxCol = Math.max(9, Math.min(15, sh.getLastColumn()));
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, maxCol).getValues(), t = today_(), list = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], d = dstr_(r[7]);
    if (r[0] !== 'Published' || !r[2] || !d || d > t) continue;   // drafts, archived and future-dated posts stay hidden
    list.push({
      title: String(r[1]),
      slug: String(r[2]),
      category: String(r[3]),
      summary: String(r[4]),
      image: String(r[5]),
      date: d,
      author: r[9] ? String(r[9]) : '',
      tags: r[10] ? String(r[10]) : ''
    });
  }
  list.sort(function (x, y) { return x.date < y.date ? 1 : x.date > y.date ? -1 : 0; });
  var s = JSON.stringify({ posts: list.slice(0, 200) });
  try { cache.put('posts', s, 300); } catch (err) { /* too large to cache: fine */ }
  return json_(s);
}

function post_(slug) {
  slug = String(slug || '').toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return out({ found: false });
  var sh = SpreadsheetApp.getActive().getSheetByName('Posts');
  if (!sh || sh.getLastRow() < 2) return out({ found: false });
  var maxCol = Math.max(9, Math.min(15, sh.getLastColumn()));
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, maxCol).getValues(), t = today_();
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], d = dstr_(r[7]);
    if (String(r[2]) === slug && r[0] === 'Published' && d && d <= t) {
      return out({
        found: true,
        post: {
          title: String(r[1]),
          slug: slug,
          category: String(r[3]),
          summary: String(r[4]),
          image: String(r[5]),
          body: String(r[6]),
          date: d,
          updated: String(r[8]),
          author: r[9] ? String(r[9]) : '',
          tags: r[10] ? String(r[10]) : '',
          seoTitle: r[11] ? String(r[11]) : '',
          metaDescription: r[12] ? String(r[12]) : '',
          socialImage: r[13] ? String(r[13]) : ''
        }
      });
    }
  }
  return out({ found: false });
}

function services_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('services');
  if (hit) return json_(hit);
  var rows = col_('Services', 1, 7), list = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (!isOn_(r[0]) || !String(r[2]).trim() || !String(r[3]).trim()) continue;
    list.push({ order: Number(r[1]) || 100, name: String(r[2]), slug: String(r[3]), icon: String(r[4]), short: String(r[5]), long: String(r[6]), _i: i });
  }
  list.sort(function (x, y) { return x.order - y.order || x._i - y._i; });
  list.forEach(function (x) { delete x._i; delete x.order; });
  var s = JSON.stringify({ services: list });
  try { cache.put('services', s, 300); } catch (err) { /* fine */ }
  return json_(s);
}

function settings_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('settings');
  if (hit) return json_(hit);
  var rows = col_('Settings', 1, 2), o = {};
  rows.forEach(function (r) { var k = String(r[0]).trim(); if (SETTING_KEYS.indexOf(k) >= 0) o[k] = String(r[1]); });
  var s = JSON.stringify({ settings: o });
  try { cache.put('settings', s, 300); } catch (err) { /* fine */ }
  return json_(s);
}

function isOn_(v) { return v === true || String(v).toLowerCase() === 'true' || String(v).toLowerCase() === 'yes'; }
function clearCache_() { CacheService.getScriptCache().removeAll(['posts', 'services', 'settings', 'products', 'reviews']); }

/* ---------- Content: admin ---------- */
// Plain text for body-like fields: keeps line breaks, strips other control characters.
function text_(v, max) {
  return String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
}
function slugify_(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80); }
function validSlug_(s) { return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 80; }
function validUrl_(s) { return s === '' || (/^https:\/\/\S+$/.test(s) && s.length <= 500); }
function err_(e) { return out({ ok: false, error: e }); }

function adminContentList_() {
  function tail(tab, cols, n) {
    var sh = SpreadsheetApp.getActive().getSheetByName(tab), last = sh.getLastRow();
    if (last < 2) return [];
    var first = Math.max(2, last - n + 1);
    var actualCols = Math.min(cols, sh.getLastColumn());
    return sh.getRange(first, 1, last - first + 1, actualCols).getValues().map(function (v, i) { return { row: first + i, v: v }; }).reverse();
  }
  var posts = tail('Posts', 15, 300).map(function (x) {
    var v = x.v;
    return {
      row: x.row,
      status: v[0],
      title: v[1],
      slug: v[2],
      category: v[3],
      summary: v[4],
      image: v[5],
      date: dstr_(v[7]),
      updated: String(v[8]),
      author: v[9] ? String(v[9]) : '',
      tags: v[10] ? String(v[10]) : '',
      seoTitle: v[11] ? String(v[11]) : '',
      metaDescription: v[12] ? String(v[12]) : '',
      socialImage: v[13] ? String(v[13]) : '',
      lastUpdatedBy: v[14] ? String(v[14]) : ''
    };
  });
  var services = tail('Services', 7, 300).map(function (x) { var v = x.v; return { row: x.row, active: isOn_(v[0]), order: Number(v[1]) || 100, name: v[2], slug: v[3], icon: v[4], short: v[5], long: v[6] }; });
  var products = tail('Products', 7, 300).map(function (x) { var v = x.v; return { row: x.row, active: isOn_(v[0]), name: v[1], category: v[2], price: String(v[3]), description: v[4], image: v[5], code: v[6] }; });
  var settings = tail('Settings', 2, 50).reverse().map(function (x) { return { row: x.row, name: x.v[0], value: String(x.v[1]) }; });
  return out({ ok: true, posts: posts, services: services, products: products, settings: settings, postStatuses: POST_STATUSES, settingKeys: SETTING_KEYS });
}

function adminGetPost_(d) {
  var row = Number(d.row), sh = SpreadsheetApp.getActive().getSheetByName('Posts');
  if (!(row >= 2) || row > sh.getLastRow()) return err_('bad_request');
  var maxCol = Math.max(9, Math.min(15, sh.getLastColumn()));
  var v = sh.getRange(row, 1, 1, maxCol).getValues()[0];
  return out({
    ok: true,
    post: {
      row: row,
      status: v[0],
      title: v[1],
      slug: v[2],
      category: v[3],
      summary: v[4],
      image: v[5],
      body: String(v[6]),
      date: dstr_(v[7]),
      updated: String(v[8]),
      author: v[9] ? String(v[9]) : '',
      tags: v[10] ? String(v[10]) : '',
      seoTitle: v[11] ? String(v[11]) : '',
      metaDescription: v[12] ? String(v[12]) : '',
      socialImage: v[13] ? String(v[13]) : '',
      lastUpdatedBy: v[14] ? String(v[14]) : ''
    }
  });
}

// Is this slug already used by a row other than `row`? tab/col: where slugs live.
function slugTaken_(tab, col, slug, row) {
  var rows = col_(tab, col, 1);
  for (var i = 0; i < rows.length; i++) if (String(rows[i][0]) === slug && i + 2 !== row) return true;
  return false;
}

// d: {row (omit or 0 for a new post), expect (current slug of that row), post:{title,slug,category,summary,image,body,status,date,author,tags,seoTitle,metaDescription,socialImage,lastUpdatedBy}}
function adminSavePost_(d) {
  var p = d.post || {}, row = Number(d.row) || 0, sh = SpreadsheetApp.getActive().getSheetByName('Posts');
  var title = text_(p.title, 150);
  if (title.length < 3) return err_('bad_title');
  var slug = String(p.slug || '').toLowerCase().trim() || slugify_(title);
  if (!validSlug_(slug)) return err_('bad_slug');
  var status = String(p.status || 'Draft');
  if (POST_STATUSES.indexOf(status) < 0) return err_('bad_status');
  var image = String(p.image || '').trim();
  if (!validUrl_(image)) return err_('bad_image');
  var body = text_(p.body, 40000);
  if (status === 'Published' && body.length < 20) return err_('bad_body');
  if (slugTaken_('Posts', 3, slug, row)) return err_('slug_taken');

  var oldDate = '';
  if (row) {
    if (row < 2 || row > sh.getLastRow()) return err_('bad_request');
    if (String(sh.getRange(row, 3).getValue()) !== String(d.expect || '')) return err_('stale');
    oldDate = dstr_(sh.getRange(row, 8).getValue());
  }
  var date = String(p.date || '').trim();
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return err_('bad_date');
  if (!date) date = oldDate || (status === 'Published' ? today_() : '');
  var now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
  var n = row || sh.getLastRow() + 1;

  var author = text_(p.author || '', 80);
  var tags = text_(p.tags || '', 200);
  var seoTitle = text_(p.seoTitle || '', 150);
  var metaDescription = text_(p.metaDescription || '', 300);
  var socialImage = String(p.socialImage || '').trim();
  var updatedBy = text_(d.adminEmail || p.lastUpdatedBy || '', 100);

  var maxCol = sh.getLastColumn();
  if (maxCol >= 15) {
    sh.getRange(n, 1, 1, 15).setValues([[status, title, slug, text_(p.category, 40), text_(p.summary, 300), image, body, date, now, author, tags, seoTitle, metaDescription, socialImage, updatedBy]]);
  } else {
    sh.getRange(n, 1, 1, 9).setValues([[status, title, slug, text_(p.category, 40), text_(p.summary, 300), image, body, date, now]]);
  }
  clearCache_();
  return out({ ok: true, row: n, slug: slug, date: date });
}

// d: {row, expect (current slug of that row)}
function adminDeletePost_(d) {
  var row = Number(d.row), sh = SpreadsheetApp.getActive().getSheetByName('Posts');
  if (!(row >= 2) || row > sh.getLastRow()) return err_('bad_request');
  if (d.expect && String(sh.getRange(row, 3).getValue()) !== String(d.expect)) return err_('stale');
  sh.deleteRow(row);
  clearCache_();
  return out({ ok: true });
}

// d: {row, expect (current slug), service:{active,order,name,slug,icon,short,long}}
function adminSaveService_(d) {
  var s = d.service || {}, row = Number(d.row) || 0, sh = SpreadsheetApp.getActive().getSheetByName('Services');
  var name = text_(s.name, 80);
  if (name.length < 2) return err_('bad_name');
  var slug = String(s.slug || '').toLowerCase().trim() || slugify_(name);
  if (!validSlug_(slug)) return err_('bad_slug');
  if (slugTaken_('Services', 4, slug, row)) return err_('slug_taken');
  var order = Number(s.order); if (!(order >= 0 && order <= 999)) order = 100;
  if (row) {
    if (row < 2 || row > sh.getLastRow()) return err_('bad_request');
    if (String(sh.getRange(row, 4).getValue()) !== String(d.expect || '')) return err_('stale');
  }
  var n = row || sh.getLastRow() + 1;
  sh.getRange(n, 1, 1, 7).setValues([[s.active === true, order, name, slug, text_(s.icon, 40), text_(s.short, 200), text_(s.long, 5000)]]);
  clearCache_();
  return out({ ok: true, row: n, slug: slug });
}

// d: {row, expect (current slug of that row)}
function adminDeleteService_(d) {
  var row = Number(d.row), sh = SpreadsheetApp.getActive().getSheetByName('Services');
  if (!(row >= 2) || row > sh.getLastRow()) return err_('bad_request');
  if (d.expect && String(sh.getRange(row, 4).getValue()) !== String(d.expect)) return err_('stale');
  sh.deleteRow(row);
  clearCache_();
  return out({ ok: true });
}

// d: {row, expect (current name of that row), product:{active,name,category,price,description,image,code}}
function adminSaveProduct_(d) {
  var p = d.product || {}, row = Number(d.row) || 0, sh = SpreadsheetApp.getActive().getSheetByName('Products');
  var name = text_(p.name, 120);
  if (name.length < 2) return err_('bad_name');
  var image = String(p.image || '').trim();
  if (!validUrl_(image)) return err_('bad_image');
  var code = text_(p.code, 40);
  if (code && slugTaken_('Products', 7, code, row)) return err_('code_taken');
  if (row) {
    if (row < 2 || row > sh.getLastRow()) return err_('bad_request');
    if (String(sh.getRange(row, 2).getValue()) !== String(d.expect || '')) return err_('stale');
  }
  var n = row || sh.getLastRow() + 1;
  sh.getRange(n, 1, 1, 7).setValues([[p.active === true, name, text_(p.category, 60), text_(p.price, 40), text_(p.description, 1000), image, code]]);
  clearCache_();
  return out({ ok: true, row: n });
}

// d: {row, expect (current name of that row)}
function adminDeleteProduct_(d) {
  var row = Number(d.row), sh = SpreadsheetApp.getActive().getSheetByName('Products');
  if (!(row >= 2) || row > sh.getLastRow()) return err_('bad_request');
  if (d.expect && String(sh.getRange(row, 2).getValue()) !== String(d.expect)) return err_('stale');
  sh.deleteRow(row);
  clearCache_();
  return out({ ok: true });
}


// d: {name (one of SETTING_KEYS), value}   (not "key": that field is the admin password)
function adminSaveSetting_(d) {
  var key = String(d.name || ''), sh = SpreadsheetApp.getActive().getSheetByName('Settings');
  if (SETTING_KEYS.indexOf(key) < 0) return err_('bad_key');
  var value = text_(d.value, 1000);
  if (key === 'phone' || key === 'whatsapp') {
    if (value) {
      var ten = last10(value);
      if (!/^[6-9]\d{9}$/.test(ten)) return err_('bad_phone');
      value = key === 'whatsapp' ? '91' + ten : ten;
    }
  }
  if ((key === 'email' || key === 'notifyEmail') && value && !cleanEmail_(value)) return err_('bad_email');
  if (key === 'postalCode' && value && !/^\d{6}$/.test(value.trim())) return err_('bad_postal_code');
  if (key === 'onlineSupportFee' && value && !/^\d+$/.test(value.trim())) return err_('bad_fee');
  if (key === 'gstin' && value) {
    value = value.trim().toUpperCase();
  }
  if ((key === 'latitude' || key === 'longitude') && value) {
    var num = Number(value), lim = key === 'latitude' ? 90 : 180;
    if (!/^-?\d{1,3}(\.\d{1,8})?$/.test(value) || Math.abs(num) > lim) return err_('bad_' + key);
    value = String(num);
  }
  var urlKeys = ['googleBusinessUrl', 'googleReviewsUrl', 'googleMapsUrl', 'heroCtaLink', 'heroSecondaryCtaLink', 'facebookUrl', 'instagramUrl', 'linkedinUrl', 'youtubeUrl', 'twitterUrl'];
  if (urlKeys.indexOf(key) >= 0 && value && !validUrl_(value)) return err_('bad_url');

  var rows = col_('Settings', 1, 1), n = 0;
  for (var i = 0; i < rows.length; i++) if (String(rows[i][0]).trim() === key) { n = i + 2; break; }
  if (!n) { n = sh.getLastRow() + 1; sh.getRange(n, 1).setValue(key); }
  sh.getRange(n, 2).setValue(value);
  clearCache_();
  return out({ ok: true, value: value });
}

/* ---------- Helpers ---------- */
function last10(v) { return String(v || '').replace(/\D/g, '').slice(-10); }

// Trims, limits length and stops a cell from being read as a formula.
function clean(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max || 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function cleanEmail_(v) {
  var s = String(v == null ? '' : v).trim().slice(0, 120);
  return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(s) ? s : '';
}

function getSettingVal_(k) {
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName('Settings');
    if (!sh) return '';
    var vals = sh.getDataRange().getValues();
    for (var i = 1; i < vals.length; i++) {
      if (String(vals[i][0]).trim() === k) return String(vals[i][1] || '').trim();
    }
  } catch (e) {}
  return '';
}

function buildCustomerBrandedHtml_(title, preMessage, lines, phone) {
  var bPhone = phone || getSettingVal_('phone') || '9620969619';
  var address = getSettingVal_('address') || 'Kengeri, Bengaluru';
  var hours = getSettingVal_('hours') || 'Mon–Sun 10:00 AM – 9:30 PM';
  
  var rowsHtml = '';
  if (Array.isArray(lines)) {
    rowsHtml = lines.map(function(item) {
      if (typeof item === 'string') {
        var parts = item.split(': ');
        if (parts.length >= 2) {
          return '<tr><td style="padding:8px 12px;font-weight:600;color:#475569;width:140px;border-bottom:1px solid #e2e8f0;font-size:13px;">' + parts[0] + '</td><td style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;font-size:13px;">' + parts.slice(1).join(': ') + '</td></tr>';
        }
        return '<tr><td colspan="2" style="padding:8px 12px;color:#0f172a;border-bottom:1px solid #e2e8f0;font-size:13px;">' + item + '</td></tr>';
      }
      return '';
    }).join('');
  }

  var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;">' +
    '<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:24px 12px;"><tr><td align="center">' +
    '<table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px -1px rgba(0,0,0,0.05);border:1px solid #e2e8f0;">' +
    '<tr><td style="background-color:#071324;padding:24px 28px;text-align:left;border-bottom:3px solid #ff7337;">' +
    '<span style="color:#ffffff;font-size:22px;font-weight:800;letter-spacing:-0.5px;font-family:sans-serif;">IT KINGDOM</span>' +
    '<span style="display:block;color:#94a3b8;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Bengaluru Service Lab &amp; Hardware Enterprise</span>' +
    '</td></tr>' +
    '<tr><td style="padding:28px;">' +
    '<h2 style="margin:0 0 16px 0;color:#071324;font-size:18px;font-weight:700;">' + title + '</h2>' +
    '<p style="margin:0 0 20px 0;color:#334155;font-size:14px;line-height:1.6;white-space:pre-line;">' + preMessage + '</p>' +
    (rowsHtml ? '<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:24px;">' + rowsHtml + '</table>' : '') +
    '<div style="background-color:#eff6ff;border-left:4px solid #0059bb;padding:14px 16px;border-radius:4px;margin-bottom:24px;">' +
    '<p style="margin:0;font-size:13px;color:#1e40af;line-height:1.5;"><strong>Live Tracker:</strong> Track diagnostic and repair progress directly on our portal at <a href="https://itkingdom.in" style="color:#0059bb;font-weight:bold;text-decoration:underline;">itkingdom.in</a> using your reference number and registered phone.</p>' +
    '</div>' +
    '<p style="margin:0 0 8px 0;font-size:13px;color:#64748b;">Need immediate assistance or have questions?</p>' +
    '<p style="margin:0;font-size:14px;font-weight:bold;color:#071324;">Call or WhatsApp: <a href="tel:' + bPhone + '" style="color:#ff7337;text-decoration:none;">' + bPhone + '</a> &nbsp;|&nbsp; Hours: ' + hours + '</p>' +
    '</td></tr>' +
    '<tr><td style="background-color:#f8fafc;padding:20px 28px;border-top:1px solid #e2e8f0;text-align:center;font-size:11px;color:#64748b;line-height:1.5;">' +
    '<p style="margin:0 0 4px 0;"><strong>IT Kingdom</strong> · ' + address + '</p>' +
    '<p style="margin:0;">This is an automated notification from IT Kingdom Bengaluru. Please do not reply directly to this email.</p>' +
    '</td></tr></table></td></tr></table></body></html>';
  return html;
}

function mailCustomer_(to, subject, body, detailLines) {
  var cleanTo = cleanEmail_(to);
  if (!cleanTo) {
    console.warn('mailCustomer_: invalid recipient email');
    return false;
  }
  try {
    var quota = MailApp.getRemainingDailyQuota();
    if (quota <= 0) {
      console.warn('mailCustomer_: daily email quota exhausted (' + quota + ')');
      return false;
    }
    var phone = PropertiesService.getScriptProperties().getProperty('BUSINESS_PHONE') || getSettingVal_('phone') || '9620969619';
    var textBody = body + '\n\n' + BIZ + ', Kengeri, Bengaluru\nCall or WhatsApp: ' + phone + '\nTrack live on: https://itkingdom.in';
    var htmlBody = buildCustomerBrandedHtml_(subject, body, detailLines, phone);

    MailApp.sendEmail({
      to: cleanTo,
      subject: BIZ + ': ' + subject,
      body: textBody,
      htmlBody: htmlBody,
      name: BIZ + ' Service Lab'
    });
    return true;
  } catch (err) {
    console.error('mailCustomer_ failed: ' + (err && (err.message || err.toString())));
    return false;
  }
}

function tooManySubmits_(phone) {
  var cache = CacheService.getScriptCache();
  var key = 'sub_' + phone;
  var n = Number(cache.get(key) || 0);
  if (n >= MAX_SUBMITS_PER_HOUR) return true;
  cache.put(key, String(n + 1), 3600);
  return false;
}

function turnstileOk_(token) {
  var secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) return true;           // not configured: skip the check
  if (!token) return false;
  try {
    var res = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'post', payload: { secret: secret, response: String(token) }, muteHttpExceptions: true
    });
    return JSON.parse(res.getContentText()).success === true;
  } catch (err) { return false; }
}

function notify_(subject, lines) {
  var to = cleanEmail_(PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL'));
  if (!to) {
    to = cleanEmail_(getSettingVal_('notifyEmail') || getSettingVal_('email'));
  }
  if (!to) {
    console.warn('notify_: NOTIFY_EMAIL is not set or invalid in Script Properties or Settings sheet');
    return false;
  }
  try {
    var quota = MailApp.getRemainingDailyQuota();
    if (quota <= 0) {
      console.warn('notify_: daily email quota exhausted (' + quota + ')');
      return false;
    }
    var phone = PropertiesService.getScriptProperties().getProperty('BUSINESS_PHONE') || getSettingVal_('phone') || '9620969619';
    var textBody = lines.join('\n') + '\n\n---\nIT Kingdom Notification Service';
    var htmlBody = buildCustomerBrandedHtml_('[' + BIZ + '] ' + subject, 'A new operational event was logged:', lines, phone);

    MailApp.sendEmail({
      to: to,
      subject: '[' + BIZ + '] ' + subject,
      body: textBody,
      htmlBody: htmlBody,
      name: BIZ + ' Notification'
    });
    return true;
  } catch (err) {
    console.error('notify_ failed: ' + (err && (err.message || err.toString())));
    return false;
  }
}

/* ---------- Razorpay Payment Gateway & Admin Settings ---------- */

function getOrCreatePaymentsSheet_(ss) {
  var sh = ss.getSheetByName('Payments');
  if (!sh) {
    sh = ss.insertSheet('Payments');
    var heads = TABS.Payments;
    sh.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(2, 1, 2000, heads.length).setNumberFormat('@');
  }
  return sh;
}

function getRazorpayCredentials_() {
  var props = PropertiesService.getScriptProperties();
  var enabled = props.getProperty('RAZORPAY_ENABLED') === 'true';
  var env = props.getProperty('RAZORPAY_ENV') === 'live' ? 'live' : 'test';
  var keyId = env === 'live' ? (props.getProperty('RAZORPAY_LIVE_KEY_ID') || '') : (props.getProperty('RAZORPAY_TEST_KEY_ID') || '');
  var keySecret = env === 'live' ? (props.getProperty('RAZORPAY_LIVE_KEY_SECRET') || '') : (props.getProperty('RAZORPAY_TEST_KEY_SECRET') || '');
  var currency = props.getProperty('RAZORPAY_CURRENCY') || 'INR';

  return {
    enabled: enabled,
    env: env,
    keyId: keyId.trim(),
    keySecret: keySecret.trim(),
    currency: currency
  };
}

// Public GET ?action=paymentConfig (Returns active environment and public Key ID only; NEVER secrets)
function paymentConfig_() {
  var creds = getRazorpayCredentials_();
  var props = PropertiesService.getScriptProperties();
  var isValidated = props.getProperty('RAZORPAY_VALIDATED') === 'true';

  return out({
    ok: true,
    enabled: creds.enabled,
    env: creds.env,
    keyId: creds.enabled ? creds.keyId : '',
    currency: creds.currency,
    configured: Boolean(creds.keyId),
    validated: isValidated
  });
}

// Admin: Retrieve masked gateway status (never returns stored secrets)
function adminGetPaymentSettings_() {
  var props = PropertiesService.getScriptProperties();
  var env = props.getProperty('RAZORPAY_ENV') === 'live' ? 'live' : 'test';
  var enabled = props.getProperty('RAZORPAY_ENABLED') === 'true';
  var currency = props.getProperty('RAZORPAY_CURRENCY') || 'INR';

  var testKeyId = props.getProperty('RAZORPAY_TEST_KEY_ID') || '';
  var hasTestKeySecret = Boolean(props.getProperty('RAZORPAY_TEST_KEY_SECRET'));
  var hasTestWebhookSecret = Boolean(props.getProperty('RAZORPAY_TEST_WEBHOOK_SECRET'));

  var liveKeyId = props.getProperty('RAZORPAY_LIVE_KEY_ID') || '';
  var hasLiveKeySecret = Boolean(props.getProperty('RAZORPAY_LIVE_KEY_SECRET'));
  var hasLiveWebhookSecret = Boolean(props.getProperty('RAZORPAY_LIVE_WEBHOOK_SECRET'));

  var isValidated = props.getProperty('RAZORPAY_VALIDATED') === 'true';
  var lastValidatedAt = props.getProperty('RAZORPAY_LAST_VALIDATED_AT') || '';
  var validationMessage = props.getProperty('RAZORPAY_VALIDATION_MSG') || '';

  return out({
    ok: true,
    settings: {
      enabled: enabled,
      env: env,
      currency: currency,
      testKeyId: testKeyId,
      hasTestKeySecret: hasTestKeySecret,
      hasTestWebhookSecret: hasTestWebhookSecret,
      liveKeyId: liveKeyId,
      hasLiveKeySecret: hasLiveKeySecret,
      hasLiveWebhookSecret: hasLiveWebhookSecret,
      isValidated: isValidated,
      lastValidatedAt: lastValidatedAt,
      validationMessage: validationMessage
    }
  });
}

// Admin: Save gateway configuration (Preserves existing secrets if update field is blank)
function adminSavePaymentSettings_(d) {
  var props = PropertiesService.getScriptProperties();
  var s = d.settings || {};

  var requestedEnv = s.env === 'live' ? 'live' : 'test';
  var currentEnv = props.getProperty('RAZORPAY_ENV') === 'live' ? 'live' : 'test';

  // Strict check: Switching to live mode requires explicit admin confirmation
  if (requestedEnv === 'live' && currentEnv !== 'live' && d.confirmLive !== true) {
    return out({
      ok: false,
      error: 'live_confirmation_required',
      message: 'Explicit admin confirmation is required before switching the payment gateway to Live Mode.'
    });
  }

  var updates = {};
  if (s.enabled !== undefined) {
    updates['RAZORPAY_ENABLED'] = s.enabled === true ? 'true' : 'false';
  }
  updates['RAZORPAY_ENV'] = requestedEnv;

  var currency = String(s.currency || 'INR').trim().toUpperCase();
  if (currency.length === 3) {
    updates['RAZORPAY_CURRENCY'] = currency;
  }

  // Key IDs
  if (s.testKeyId !== undefined) {
    updates['RAZORPAY_TEST_KEY_ID'] = String(s.testKeyId || '').trim();
  }
  if (s.liveKeyId !== undefined) {
    updates['RAZORPAY_LIVE_KEY_ID'] = String(s.liveKeyId || '').trim();
  }

  // Key Secrets: ONLY update if a non-empty string is passed. If blank, preserve existing secret.
  if (s.testKeySecret && String(s.testKeySecret).trim()) {
    updates['RAZORPAY_TEST_KEY_SECRET'] = String(s.testKeySecret).trim();
    updates['RAZORPAY_VALIDATED'] = 'false';
  }
  if (s.liveKeySecret && String(s.liveKeySecret).trim()) {
    updates['RAZORPAY_LIVE_KEY_SECRET'] = String(s.liveKeySecret).trim();
    updates['RAZORPAY_VALIDATED'] = 'false';
  }

  // Webhook Secrets
  if (s.testWebhookSecret && String(s.testWebhookSecret).trim()) {
    updates['RAZORPAY_TEST_WEBHOOK_SECRET'] = String(s.testWebhookSecret).trim();
  }
  if (s.liveWebhookSecret && String(s.liveWebhookSecret).trim()) {
    updates['RAZORPAY_LIVE_WEBHOOK_SECRET'] = String(s.liveWebhookSecret).trim();
  }

  props.setProperties(updates);

  return out({
    ok: true,
    message: 'Razorpay configuration saved securely to Google Apps Script PropertiesService.',
    enabled: updates['RAZORPAY_ENABLED'] === 'true',
    env: requestedEnv
  });
}

// Admin: Test & Validate credentials safely using non-chargeable API verification (GET /v1/items?count=1)
function adminValidatePaymentSettings_(d) {
  var props = PropertiesService.getScriptProperties();
  var env = (d && d.env) ? d.env : (props.getProperty('RAZORPAY_ENV') === 'live' ? 'live' : 'test');
  var keyId = env === 'live' ? props.getProperty('RAZORPAY_LIVE_KEY_ID') : props.getProperty('RAZORPAY_TEST_KEY_ID');
  var keySecret = env === 'live' ? props.getProperty('RAZORPAY_LIVE_KEY_SECRET') : props.getProperty('RAZORPAY_TEST_KEY_SECRET');

  if (!keyId || !keySecret) {
    return out({
      ok: false,
      error: 'missing_credentials',
      message: 'Both Key ID and Key Secret must be configured before validation (' + env.toUpperCase() + ' mode).'
    });
  }

  try {
    var authHeader = 'Basic ' + Utilities.base64Encode(keyId.trim() + ':' + keySecret.trim());
    var res = UrlFetchApp.fetch('https://api.razorpay.com/v1/items?count=1', {
      method: 'get',
      headers: { 'Authorization': authHeader },
      muteHttpExceptions: true
    });

    var code = res.getResponseCode();
    var now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss');

    if (code === 200) {
      props.setProperty('RAZORPAY_VALIDATED', 'true');
      props.setProperty('RAZORPAY_LAST_VALIDATED_AT', now);
      props.setProperty('RAZORPAY_VALIDATION_MSG', 'Connected successfully to Razorpay ' + env.toUpperCase() + ' API.');
      return out({
        ok: true,
        valid: true,
        env: env,
        code: code,
        message: 'Credentials verified successfully! Razorpay ' + env.toUpperCase() + ' API authentication passed.'
      });
    } else {
      var errData = {};
      try { errData = JSON.parse(res.getContentText()); } catch (err) {}
      var errMsg = (errData && errData.error && errData.error.description) || ('HTTP ' + code);
      props.setProperty('RAZORPAY_VALIDATED', 'false');
      props.setProperty('RAZORPAY_LAST_VALIDATED_AT', now);
      props.setProperty('RAZORPAY_VALIDATION_MSG', 'Validation failed: ' + errMsg);
      return out({
        ok: false,
        valid: false,
        env: env,
        code: code,
        error: 'auth_failed',
        message: 'Razorpay API verification failed: ' + errMsg
      });
    }
  } catch (e) {
    return out({
      ok: false,
      error: 'network_error',
      message: 'Failed to reach Razorpay API: ' + (e && e.message)
    });
  }
}

// Admin: List payments from the Payments tab
function adminListPayments_() {
  var ss = SpreadsheetApp.getActive();
  var psh = ss.getSheetByName('Payments');
  if (!psh) return out({ ok: true, payments: [] });

  var rows = psh.getDataRange().getValues();
  if (rows.length <= 1) return out({ ok: true, payments: [] });

  var list = [];
  for (var i = rows.length - 1; i >= 1; i--) {
    var r = rows[i];
    list.push({
      row: i + 1,
      time: String(r[0] || ''),
      ref: String(r[1] || ''),
      bookingRef: String(r[2] || ''),
      orderId: String(r[3] || ''),
      paymentId: String(r[4] || ''),
      amount: String(r[5] || ''),
      currency: String(r[6] || 'INR'),
      status: String(r[7] || ''),
      env: String(r[8] || ''),
      customerName: String(r[9] || ''),
      phone: String(r[10] || ''),
      email: String(r[11] || ''),
      notes: String(r[12] || '')
    });
    if (list.length >= 100) break;
  }

  return out({ ok: true, payments: list });
}

// Public: POST kind=payment router
function payment_(d) {
  var action = String(d.action || '');
  if (action === 'createOrder') return paymentCreateOrder_(d);
  if (action === 'verifyPayment') return paymentVerifyPayment_(d);
  return out({ ok: false, error: 'bad_payment_action' });
}

// Server-side Razorpay order creation
function paymentCreateOrder_(d) {
  var creds = getRazorpayCredentials_();
  if (!creds.enabled) {
    return out({ ok: false, error: 'gateway_disabled', message: 'Online payments are currently disabled. Please contact support.' });
  }
  if (!creds.keyId || !creds.keySecret) {
    return out({ ok: false, error: 'gateway_not_configured', message: 'Payment gateway credentials are not configured.' });
  }

  var rawAmount = Number(d.amount);
  if (isNaN(rawAmount) || rawAmount < 1 || rawAmount > 500000) {
    return out({ ok: false, error: 'invalid_amount', message: 'Payment amount must be between 1 and 5,00,000 INR.' });
  }

  var amountPaise = Math.round(rawAmount * 100);
  var receipt = clean(d.receipt || ('ITK-RCP-' + Date.now()), 40);
  var refNumber = clean(d.refNumber || '', 40);
  var customerName = clean(d.customerName || '', 80);
  var customerPhone = clean(d.customerPhone || '', 20);

  var notes = {
    source: 'IT Kingdom Portal',
    ref: refNumber,
    customerName: customerName,
    customerPhone: customerPhone
  };

  try {
    var authHeader = 'Basic ' + Utilities.base64Encode(creds.keyId + ':' + creds.keySecret);
    var payload = {
      amount: amountPaise,
      currency: creds.currency,
      receipt: receipt,
      notes: notes
    };

    var res = UrlFetchApp.fetch('https://api.razorpay.com/v1/orders', {
      method: 'post',
      contentType: 'application/json',
      headers: { 'Authorization': authHeader },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    var code = res.getResponseCode();
    if (code >= 200 && code < 300) {
      var orderData = JSON.parse(res.getContentText());
      return out({
        ok: true,
        orderId: orderData.id,
        amount: orderData.amount,
        currency: orderData.currency,
        keyId: creds.keyId,
        refNumber: refNumber,
        receipt: receipt
      });
    } else {
      var errObj = {};
      try { errObj = JSON.parse(res.getContentText()); } catch (err) {}
      var errMsg = (errObj && errObj.error && errObj.error.description) || ('HTTP ' + code);
      return out({ ok: false, error: 'order_creation_failed', message: errMsg });
    }
  } catch (err) {
    return out({ ok: false, error: 'order_api_error', message: err && err.message });
  }
}

// Server-side HMAC-SHA256 signature verification and persistence
function paymentVerifyPayment_(d) {
  var creds = getRazorpayCredentials_();
  if (!creds.keySecret) {
    return out({ ok: false, error: 'missing_secret', message: 'Payment gateway configuration error.' });
  }

  var paymentId = String(d.razorpay_payment_id || '').trim();
  var orderId = String(d.razorpay_order_id || '').trim();
  var signature = String(d.razorpay_signature || '').trim();
  var refNumber = clean(d.refNumber || '', 40);
  var customerName = clean(d.customerName || '', 80);
  var customerPhone = clean(d.customerPhone || '', 20);
  var customerEmail = cleanEmail_(d.customerEmail || '');
  var notes = clean(d.notes || '', 500);

  if (!paymentId || !orderId || !signature) {
    return out({ ok: false, error: 'missing_payment_fields', message: 'Payment verification failed: missing required verification tokens.' });
  }

  // 1. Backend HMAC-SHA256 signature verification
  var textToSign = orderId + '|' + paymentId;
  var signatureBytes = Utilities.computeHmacSha256Signature(textToSign, creds.keySecret);
  var expectedSignature = signatureBytes.map(function (b) {
    return ('0' + (b & 0xFF).toString(16)).slice(-2);
  }).join('');

  if (expectedSignature.toLowerCase() !== signature.toLowerCase()) {
    console.warn('paymentVerifyPayment: Signature mismatch for order ' + orderId);
    return out({ ok: false, error: 'signature_mismatch', message: 'Security verification failed: signature does not match.' });
  }

  // 2. Fetch payment details from Razorpay to verify status and amount
  var paymentStatus = 'verified';
  var verifiedAmountPaise = 0;
  var verifiedCurrency = creds.currency;
  try {
    var authHeader = 'Basic ' + Utilities.base64Encode(creds.keyId + ':' + creds.keySecret);
    var pRes = UrlFetchApp.fetch('https://api.razorpay.com/v1/payments/' + encodeURIComponent(paymentId), {
      method: 'get',
      headers: { 'Authorization': authHeader },
      muteHttpExceptions: true
    });
    if (pRes.getResponseCode() === 200) {
      var pData = JSON.parse(pRes.getContentText());
      paymentStatus = pData.status || 'captured';
      verifiedAmountPaise = pData.amount || 0;
      verifiedCurrency = pData.currency || creds.currency;
    }
  } catch (e) {
    console.warn('Could not query payment details from Razorpay: ' + e);
  }

  var finalAmountINR = verifiedAmountPaise > 0 ? (verifiedAmountPaise / 100).toFixed(2) : Number(d.amount || 0).toFixed(2);

  // 3. Persist payment record idempotently in Payments tab
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  var paymentRef = '';
  try {
    var ss = SpreadsheetApp.getActive();
    var psh = getOrCreatePaymentsSheet_(ss);

    // Idempotency check: check if paymentId already recorded
    var existingRows = psh.getDataRange().getValues();
    var alreadyRecorded = false;
    for (var i = 1; i < existingRows.length; i++) {
      if (String(existingRows[i][4]).trim() === paymentId) {
        alreadyRecorded = true;
        paymentRef = String(existingRows[i][1]);
        break;
      }
    }

    if (!alreadyRecorded) {
      var now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
      paymentRef = 'PAY-' + Utilities.formatDate(new Date(), TZ, 'ddMM') + '-' + String(psh.getLastRow()).padStart(4, '0');
      psh.appendRow([
        now,
        paymentRef,
        refNumber,
        orderId,
        paymentId,
        finalAmountINR,
        verifiedCurrency,
        paymentStatus,
        creds.env,
        customerName,
        customerPhone,
        customerEmail,
        notes
      ]);

      // If associated with a Booking or Job, update records
      if (refNumber) {
        try {
          updateAssociatedRecordWithPayment_(ss, refNumber, paymentRef, finalAmountINR);
        } catch (linkErr) {
          console.warn('Could not link payment to booking/job:', linkErr);
        }
      }

      // 4. Send Confirmation Emails (customer + admin)
      try {
        mailPaymentConfirmation_(customerEmail, customerName, paymentRef, refNumber, finalAmountINR, verifiedCurrency, paymentId);
      } catch (mailErr) {
        console.warn('Payment confirmation email failed:', mailErr);
      }
    }
  } finally {
    lock.releaseLock();
  }

  return out({
    ok: true,
    verified: true,
    paymentId: paymentId,
    orderId: orderId,
    paymentRef: paymentRef,
    refNumber: refNumber,
    amount: finalAmountINR,
    currency: verifiedCurrency,
    status: paymentStatus,
    env: creds.env
  });
}

function updateAssociatedRecordWithPayment_(ss, refNumber, paymentRef, amount) {
  var bsh = ss.getSheetByName('Bookings');
  if (bsh) {
    var bRows = bsh.getDataRange().getValues();
    for (var i = 1; i < bRows.length; i++) {
      if (String(bRows[i][1]).trim().toUpperCase() === refNumber.toUpperCase()) {
        var currentProblem = String(bRows[i][11] || '');
        if (currentProblem.indexOf('PAID') < 0) {
          bsh.getRange(i + 1, 12).setValue(currentProblem + ' [PAID ' + paymentRef + ' - ₹' + amount + ']');
        }
        break;
      }
    }
  }
}

function mailPaymentConfirmation_(email, name, paymentRef, refNumber, amount, currency, paymentId) {
  var props = PropertiesService.getScriptProperties();
  var notify = cleanEmail_(props.getProperty('NOTIFY_EMAIL')) || cleanEmail_(getSettingVal_('notifyEmail'));
  var phone = props.getProperty('BUSINESS_PHONE') || getSettingVal_('phone') || '9620969619';

  var body = 'Hi ' + (name || 'Customer') + ',\n\n' +
    'Thank you! Your payment of ' + currency + ' ' + amount + ' to ' + BIZ + ' has been successfully verified.\n\n' +
    'Payment Reference: ' + paymentRef + '\n' +
    (refNumber ? ('Associated Reference: ' + refNumber + '\n') : '') +
    'Razorpay Transaction ID: ' + paymentId + '\n' +
    'Date: ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm') + ' IST\n\n' +
    'For any inquiries regarding your repair or order, call our helpdesk at ' + phone + ' or reply to this email.\n\n' +
    'Best regards,\n' + BIZ + ' Bengaluru Team';

  if (email) {
    mailCustomer_(email, 'Payment Confirmation ' + paymentRef + ' - ' + BIZ, body);
  }

  if (notify) {
    var adminLines = [
      'Verified Payment Received',
      'Amount: ' + currency + ' ' + amount,
      'Customer: ' + (name || 'Anonymous') + ' (' + (email || 'No email') + ')',
      'Payment Ref: ' + paymentRef,
      'Associated Ref: ' + (refNumber || 'None'),
      'Razorpay Payment ID: ' + paymentId,
      'Recorded in Payments tab'
    ];
    notify_('Payment Received: ' + currency + ' ' + amount + ' (' + paymentRef + ')', adminLines);
  }
}

// Razorpay Webhook Handler
function webhook_(d, e) {
  var props = PropertiesService.getScriptProperties();
  var env = props.getProperty('RAZORPAY_ENV') === 'live' ? 'live' : 'test';
  var webhookSecret = env === 'live' ? props.getProperty('RAZORPAY_LIVE_WEBHOOK_SECRET') : props.getProperty('RAZORPAY_TEST_WEBHOOK_SECRET');

  if (!webhookSecret) {
    console.warn('Webhook received but no webhook secret configured for ' + env);
    return out({ ok: true, status: 'ignored_no_secret' });
  }

  var rawBody = (e && e.postData && e.postData.contents) || '';
  var signature = (e && e.headers && (e.headers['X-Razorpay-Signature'] || e.headers['x-razorpay-signature'])) || (d && d.signature) || '';

  if (!signature) {
    console.warn('Webhook received without signature header.');
    return out({ ok: false, error: 'missing_signature' });
  }

  var computedSig = Utilities.computeHmacSha256Signature(rawBody, webhookSecret).map(function (b) {
    return ('0' + (b & 0xFF).toString(16)).slice(-2);
  }).join('');

  if (computedSig.toLowerCase() !== String(signature).toLowerCase()) {
    console.warn('Webhook signature mismatch.');
    return out({ ok: false, error: 'invalid_signature' });
  }

  var event = d.event || '';
  var entity = (d.payload && d.payload.payment && d.payload.payment.entity) || {};
  var paymentId = entity.id || '';
  var amount = entity.amount ? (entity.amount / 100).toFixed(2) : '0';
  var currency = entity.currency || 'INR';
  var status = entity.status || event;
  var orderId = entity.order_id || '';
  var notes = entity.notes || {};
  var refNumber = notes.ref || '';
  var customerEmail = entity.email || '';
  var customerPhone = entity.contact || '';

  if (paymentId && (event === 'payment.captured' || event === 'order.paid')) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var ss = SpreadsheetApp.getActive();
      var psh = getOrCreatePaymentsSheet_(ss);
      var rows = psh.getDataRange().getValues();
      var found = false;
      for (var i = 1; i < rows.length; i++) {
        if (String(rows[i][4]).trim() === paymentId) {
          found = true;
          psh.getRange(i + 1, 8).setValue(status);
          break;
        }
      }
      if (!found) {
        var now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
        var paymentRef = 'PAY-' + Utilities.formatDate(new Date(), TZ, 'ddMM') + '-' + String(psh.getLastRow()).padStart(4, '0');
        psh.appendRow([
          now,
          paymentRef,
          refNumber,
          orderId,
          paymentId,
          amount,
          currency,
          status,
          env,
          notes.customerName || 'Customer',
          customerPhone,
          customerEmail,
          'Recorded via webhook: ' + event
        ]);
      }
    } finally {
      lock.releaseLock();
    }
  }

  return out({ ok: true, received: true });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}


/* ==========================================================================
 * GOOGLE REVIEWS MANAGEMENT & SYNCHRONIZATION ENGINE
 * Manual-first workflow with future Google Places/Business Profile sync readiness.
 * ========================================================================== */

var REVIEW_STATUSES = ['published', 'hidden', 'archived'];
var REVIEW_VERIFICATION_STATUSES = ['verified', 'unverified'];

/**
 * Public GET reviews endpoint (?action=reviews)
 * SECURITY: Returns ONLY published & verified reviews. Internal notes, admin identities,
 * and unverified/hidden reviews are strictly omitted.
 */
function reviews_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('reviews');
  if (hit) return json_(hit);

  var sh = SpreadsheetApp.getActive().getSheetByName('Reviews');
  if (!sh || sh.getLastRow() < 2) {
    var emptyRes = JSON.stringify({ ok: true, reviews: [] });
    try { cache.put('reviews', emptyRes, 300); } catch (e) {}
    return json_(emptyRes);
  }

  var maxCol = Math.min(15, sh.getLastColumn());
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, maxCol).getValues();
  var list = [];

  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var id = String(r[0] || '').trim();
    var reviewerName = String(r[1] || '').trim();
    var reviewText = String(r[2] || '').trim();
    var rating = Number(r[3]) || 5;
    var reviewDate = dstr_(r[4]) || String(r[4] || '').trim();
    var reviewUrl = String(r[5] || '').trim();
    var source = String(r[6] || 'manual_verified').trim();
    var verificationStatus = String(r[7] || 'unverified').trim().toLowerCase();
    var isFeatured = r[8] === true || String(r[8]).toLowerCase() === 'true';
    var order = Number(r[9]) || 999;
    var status = String(r[10] || 'hidden').trim().toLowerCase();

    // Security & Integrity Filter:
    // Only return reviews that are both published AND verified!
    // Never return hidden, archived, or unverified reviews to public visitors.
    // Never expose internal notes (col 12) or admin identities (col 15).
    if (status !== 'published' || verificationStatus !== 'verified') {
      continue;
    }
    if (!reviewerName || !reviewText) {
      continue;
    }

    list.push({
      id: id,
      reviewerName: reviewerName,
      reviewText: reviewText,
      rating: rating,
      reviewDate: reviewDate,
      reviewUrl: reviewUrl,
      source: source,
      verificationStatus: 'verified',
      isFeatured: isFeatured,
      displayOrder: order
    });
  }

  // Sort by: Featured first (order ascending), then regular by displayOrder, then by date descending
  list.sort(function(a, b) {
    if (a.isFeatured !== b.isFeatured) {
      return a.isFeatured ? -1 : 1;
    }
    if (a.displayOrder !== b.displayOrder) {
      return a.displayOrder - b.displayOrder;
    }
    return (b.reviewDate || '') > (a.reviewDate || '') ? 1 : -1;
  });

  var res = JSON.stringify({ ok: true, reviews: list });
  try { cache.put('reviews', res, 300); } catch (err) {}
  return json_(res);
}

/**
 * Admin: List all reviews with full administrative metadata
 */
function adminListReviews_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('Reviews');
  if (!sh || sh.getLastRow() < 2) {
    return out({
      ok: true,
      reviews: [],
      stats: { total: 0, verified: 0, featured: 0, published: 0 }
    });
  }

  var maxCol = Math.min(15, sh.getLastColumn());
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, maxCol).getValues();
  var reviews = [];
  var total = 0, verified = 0, featured = 0, published = 0;

  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var id = String(r[0] || '').trim();
    if (!id) continue;
    var isF = r[8] === true || String(r[8]).toLowerCase() === 'true';
    var ver = String(r[7] || 'unverified').trim().toLowerCase();
    var st = String(r[10] || 'hidden').trim().toLowerCase();

    total++;
    if (ver === 'verified') verified++;
    if (isF) featured++;
    if (st === 'published') published++;

    reviews.push({
      row: i + 2,
      id: id,
      reviewerName: String(r[1] || ''),
      reviewText: String(r[2] || ''),
      rating: Number(r[3]) || 5,
      reviewDate: dstr_(r[4]) || String(r[4] || ''),
      reviewUrl: String(r[5] || ''),
      source: String(r[6] || 'manual_verified'),
      verificationStatus: ver,
      isFeatured: isF,
      displayOrder: Number(r[9]) || (i + 1),
      status: st,
      internalNotes: String(r[11] || ''),
      createdAt: String(r[12] || ''),
      updatedAt: String(r[13] || ''),
      updatedBy: String(r[14] || '')
    });
  }

  // Sort reviews: featured first by displayOrder, then by row descending (newest first)
  reviews.sort(function(a, b) {
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
    return b.row - a.row;
  });

  return out({
    ok: true,
    reviews: reviews,
    stats: {
      total: total,
      verified: verified,
      featured: featured,
      published: published
    }
  });
}

/**
 * Admin: Create or update a review
 */
function adminSaveReview_(d, who) {
  var r = d.review || {};
  var sh = SpreadsheetApp.getActive().getSheetByName('Reviews');
  if (!sh) return err_('sheet_missing');

  var reviewerName = text_(r.reviewerName, 100);
  if (reviewerName.length < 2) return err_('bad_name');

  var reviewText = text_(r.reviewText, 5000);
  if (reviewText.length < 5) return err_('bad_text');

  var rating = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
  var reviewDate = text_(r.reviewDate || today_(), 30);
  var reviewUrl = String(r.reviewUrl || '').trim();
  if (reviewUrl && !validUrl_(reviewUrl)) return err_('bad_url');

  var source = String(r.source || 'manual_verified').trim();
  if (['manual_verified', 'google_api'].indexOf(source) < 0) source = 'manual_verified';

  var verificationStatus = String(r.verificationStatus || 'unverified').trim().toLowerCase();
  if (['verified', 'unverified'].indexOf(verificationStatus) < 0) verificationStatus = 'unverified';

  var status = String(r.status || 'hidden').trim().toLowerCase();
  if (['published', 'hidden', 'archived'].indexOf(status) < 0) status = 'hidden';

  // CRITICAL INTEGRITY CHECK:
  // Only publish a review after an admin has verified it against the original Google Maps listing!
  if (status === 'published' && verificationStatus !== 'verified') {
    return out({
      ok: false,
      error: 'unverified_cannot_publish',
      message: 'A review cannot be published until an admin has verified it against the original Google Maps listing.'
    });
  }

  var isFeatured = r.isFeatured === true || String(r.isFeatured).toLowerCase() === 'true';
  var displayOrder = Math.max(1, Math.min(999, Math.round(Number(r.displayOrder) || 1)));
  var internalNotes = text_(r.internalNotes || '', 2000);
  var now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
  var updatedBy = text_(who || '', 80);

  var row = Number(d.row) || 0;
  var id = String(r.id || '').trim();

  // Find existing row by ID if not specified by row number
  if (id && !row) {
    var lastRow = sh.getLastRow();
    if (lastRow >= 2) {
      var idCol = sh.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var j = 0; j < idCol.length; j++) {
        if (String(idCol[j][0]).trim() === id) {
          row = j + 2;
          break;
        }
      }
    }
  }

  var createdAt = now;
  if (!id) {
    // Generate new stable review ID: REV-XXXXXXXX
    id = 'REV-' + Utilities.getUuid().slice(0, 8).toUpperCase();
  } else if (row >= 2 && row <= sh.getLastRow()) {
    var existingCreated = sh.getRange(row, 13).getValue();
    if (existingCreated) createdAt = String(existingCreated);
  }

  var targetRow = row && row >= 2 && row <= sh.getLastRow() ? row : (sh.getLastRow() + 1);
  var record = [
    id,
    reviewerName,
    reviewText,
    rating,
    reviewDate,
    reviewUrl,
    source,
    verificationStatus,
    isFeatured,
    displayOrder,
    status,
    internalNotes,
    createdAt,
    now,
    updatedBy
  ];

  sh.getRange(targetRow, 1, 1, record.length).setValues([record]);
  clearCache_();

  return out({
    ok: true,
    row: targetRow,
    id: id,
    review: {
      id: id,
      reviewerName: reviewerName,
      reviewText: reviewText,
      rating: rating,
      reviewDate: reviewDate,
      reviewUrl: reviewUrl,
      source: source,
      verificationStatus: verificationStatus,
      isFeatured: isFeatured,
      displayOrder: displayOrder,
      status: status,
      internalNotes: internalNotes,
      createdAt: createdAt,
      updatedAt: now,
      updatedBy: updatedBy
    }
  });
}

/**
 * Admin: Delete a review permanently
 */
function adminDeleteReview_(d, who) {
  var sh = SpreadsheetApp.getActive().getSheetByName('Reviews');
  if (!sh) return err_('sheet_missing');
  var id = String(d.id || '').trim();
  var row = Number(d.row) || 0;

  if (!row && id) {
    var lastRow = sh.getLastRow();
    if (lastRow >= 2) {
      var idCol = sh.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var j = 0; j < idCol.length; j++) {
        if (String(idCol[j][0]).trim() === id) {
          row = j + 2;
          break;
        }
      }
    }
  }

  if (!(row >= 2) || row > sh.getLastRow()) return err_('bad_request');
  sh.deleteRow(row);
  clearCache_();
  return out({ ok: true, deletedRow: row });
}

/**
 * Admin: Reorder multiple reviews
 */
function adminReorderReviews_(d, who) {
  var items = Array.isArray(d.items) ? d.items : [];
  if (!items.length) return err_('bad_request');

  var sh = SpreadsheetApp.getActive().getSheetByName('Reviews');
  if (!sh || sh.getLastRow() < 2) return err_('sheet_missing');

  var lastRow = sh.getLastRow();
  var idCol = sh.getRange(2, 1, lastRow - 1, 1).getValues();
  var rowById = {};
  for (var j = 0; j < idCol.length; j++) {
    var rid = String(idCol[j][0]).trim();
    if (rid) rowById[rid] = j + 2;
  }

  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var targetRow = rowById[String(item.id || '').trim()];
    if (targetRow) {
      if (item.displayOrder != null) {
        sh.getRange(targetRow, 10).setValue(Number(item.displayOrder) || 1);
      }
      if (item.isFeatured != null) {
        sh.getRange(targetRow, 9).setValue(Boolean(item.isFeatured));
      }
    }
  }

  clearCache_();
  return out({ ok: true, count: items.length });
}

/**
 * Admin: Get Google Reviews settings & sync configuration
 */
function adminGetReviewSettings_() {
  var listingUrl = getSettingVal_('googleReviewsUrl') ||
    'https://www.google.com/maps/place/IT+Kingdom+-+Laptop+Service/@12.9258936,77.4832306,17z/data=!4m8!3m7!1s0x3bae3f453e7b63eb:0x7b462bdf8a2fb375!8m2!3d12.9258884!4d77.4858055!9m1!1b1!16s%2Fg%2F11jx5qnwfq';
  var placeId = getSettingVal_('googlePlaceId') || 'ChIJ62N7PkU_rjsRdfMvir0rRns';
  var syncStatus = getSettingVal_('googleSyncStatus') || 'not_configured';
  var lastSyncAt = getSettingVal_('googleLastSync') || null;

  return out({
    ok: true,
    settings: {
      listingUrl: listingUrl,
      placeId: placeId,
      syncStatus: syncStatus,
      lastSyncAt: lastSyncAt,
      syncMethod: 'manual_only',
      syncNotice: 'Automatic synchronization: Not configured — Google account access required.'
    }
  });
}

/**
 * Admin: Save Google Reviews settings
 */
function adminSaveReviewSettings_(d, who) {
  var s = d.settings || {};
  var sh = SpreadsheetApp.getActive().getSheetByName('Settings');
  if (!sh) return err_('sheet_missing');

  function updateSetting(k, v) {
    var rows = col_('Settings', 1, 1), n = 0;
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][0]).trim() === k) { n = i + 2; break; }
    }
    if (!n) { n = sh.getLastRow() + 1; sh.getRange(n, 1).setValue(k); }
    sh.getRange(n, 2).setValue(v);
  }

  if (s.listingUrl && validUrl_(s.listingUrl)) {
    updateSetting('googleReviewsUrl', s.listingUrl);
  }
  if (s.placeId) {
    updateSetting('googlePlaceId', clean(s.placeId, 100));
  }

  clearCache_();
  return out({ ok: true });
}
