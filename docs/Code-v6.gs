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
 *                         e.g. 978944394927-abs9pni1f95bc4ak5tjskdteeaursk37.apps.googleusercontent.com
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
var JOB_STATUSES = ['Received', 'Diagnosed', 'Repair', 'Handover'];
var MAX_TRACK_TRIES = 10;     // wrong guesses per reference per hour
var MAX_SUBMITS_PER_HOUR = 5; // form submissions per phone number per hour
var MAX_ADMIN_FAILS = 10;     // wrong admin passwords per hour (all sources together)
var BIZ = 'IT Kingdom';
var LEAD_STATUSES = ['New', 'Contacted', 'Available', 'Unavailable', 'Won', 'Lost'];
var BOOKING_STATUSES = ['New', 'Confirmed', 'Done', 'Cancelled'];

var TABS = {
  Leads:    ['Received', 'Source', 'Name', 'Phone', 'Email', 'Company', 'Message', 'Page', 'Status'],
  Bookings: ['Received', 'Ref', 'Type', 'Service', 'Date', 'Time window', 'Name', 'Phone', 'Area', 'Address', 'Devices', 'Problem', 'Status', 'Email'],
  Jobs:     ['Ref', 'Phone', 'Name', 'Service', 'Status', 'Updated', 'Note (shown to customer)'],
  Products: ['Active', 'Name', 'Category', 'Price', 'Description', 'Image URL', 'Enquiry code'],
  Posts:    ['Status', 'Title', 'Slug', 'Category', 'Summary', 'Cover image URL', 'Body', 'Published date', 'Updated'],
  Services: ['Active', 'Order', 'Name', 'Slug', 'Icon', 'Short description', 'Long description'],
  Settings: ['Key', 'Value'],
  'Admin log': ['Time', 'Admin', 'Action', 'Detail']
};
var SESSION_SECONDS = 21600;            // 6 hours, renewed on every request (6 hours is the CacheService maximum)
var SESSION_MAX_MS = 12 * 3600 * 1000;  // a session can never live longer than 12 hours in total
var SESSION_RE = /^[a-f0-9]{64}$/;
var MAX_GOOGLE_TRIES = 60;              // Google sign-in attempts per hour (protects the daily fetch quota)
var POST_STATUSES = ['Draft', 'Published', 'Archived'];
var SETTING_KEYS = [
  'phone', 'whatsapp', 'hours', 'address', 'email', 'announcement',
  'gstin', 'onlineSupportFee', 'serviceAreas', 'deviceBrands',
  'streetAddress', 'postalCode', 'latitude', 'longitude', 'googleBusinessUrl', 'googleReviewsUrl'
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
  ss.getSheetByName('Leads').getRange(2, 4, 2000, 1).setNumberFormat('@');
  ss.getSheetByName('Bookings').getRange(2, 8, 2000, 1).setNumberFormat('@');
  ss.getSheetByName('Jobs').getRange(2, 2, 2000, 1).setNumberFormat('@');
  ss.getSheetByName('Products').getRange(2, 1, 500, 1).insertCheckboxes();

  // v4: content tabs. Text format stops a cell from ever being treated as a formula.
  list_('Posts', 1, POST_STATUSES);
  textCols_('Posts', 2, 9, 2000);
  textCols_('Services', 3, 7, 500);
  textCols_('Products', 2, 7, 500);
  textCols_('Settings', 2, 2, 100);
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
  var defaults = { phone: '9620969619', whatsapp: '919620969619', hours: 'Mon-Sun 10:00 AM - 9:30 PM', address: 'Kengeri, Bengaluru' };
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
  if (data.website) return out({ ok: true });                 // hidden honeypot field filled in: a bot. Pretend success.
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
      ss.getSheetByName('Leads').appendRow([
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
      'Type: lead',
      'Source: ' + (clean(data.source, 40) || 'website'),
      'Name: ' + name,
      'Phone: ' + phone,
      (leadEmail ? 'Email: ' + leadEmail : ''),
      (data.company ? 'Company / Locality: ' + clean(data.company, 120) : ''),
      (data.page ? 'Page: ' + clean(data.page, 200) : ''),
      'Message: ' + clean(data.message, 1000)
    ].filter(function (x) { return x; });
    notify_('New lead: ' + name, leadLines);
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

/* ---------- Admin dashboard (POST kind=admin) ---------- */
function admin_(d) {
  var props = PropertiesService.getScriptProperties();
  var cache = CacheService.getScriptCache();
  var a = String(d.action || '');
  var pw = props.getProperty('ADMIN_KEY') || '';
  var passwordOn = pw.length >= 12;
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

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    audit_(who, a, d);
    if (a === 'setStatus') return adminSetStatus_(d);
    if (a === 'createJob') return adminCreateJob_(d);
    if (a === 'saveJob') return adminSaveJob_(d);
    if (a === 'savePost') return adminSavePost_(d);
    if (a === 'saveService') return adminSaveService_(d);
    if (a === 'saveProduct') return adminSaveProduct_(d);
    if (a === 'deleteProduct') return adminDeleteProduct_(d);
    if (a === 'seedDemoProducts') return out(seedDemoProducts());
    if (a === 'removeDemoProducts') return out(removeDemoProducts());
    if (a === 'saveSetting') return adminSaveSetting_(d);
  } finally { lock.releaseLock(); }
  return out({ ok: false, error: 'bad_request' });
}

/* ---------- Sign in with Google (admin) ---------- */
function adminEmails_() {
  return String(PropertiesService.getScriptProperties().getProperty('ADMIN_EMAILS') || '').toLowerCase().split(/[\s,;]+/).filter(function (x) { return x; });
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
  var targetCid = '978944394927-abs9pni1f95bc4ak5tjskdteeaursk37.apps.googleusercontent.com';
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
  return out({ ok: true, leads: leads, bookings: bookings, jobs: jobs, statuses: { lead: LEAD_STATUSES, booking: BOOKING_STATUSES, job: JOB_STATUSES } });
}

// d: {tab:'Leads'|'Bookings'|'Jobs', row, phone (must match the row), status, notify:boolean}
function adminSetStatus_(d) {
  var cfg = { Leads: [9, LEAD_STATUSES, 4], Bookings: [13, BOOKING_STATUSES, 8], Jobs: [5, JOB_STATUSES, 2] }[d.tab];
  if (!cfg) return out({ ok: false, error: 'bad_request' });
  var row = Number(d.row);
  var status = String(d.status || '');
  if (!(row >= 2) || cfg[1].indexOf(status) < 0) return out({ ok: false, error: 'bad_request' });
  var sh = SpreadsheetApp.getActive().getSheetByName(d.tab);
  if (last10(sh.getRange(row, cfg[2]).getValue()) !== last10(d.phone)) return out({ ok: false, error: 'stale' });
  sh.getRange(row, cfg[0]).setValue(status);
  if (d.tab === 'Jobs') sh.getRange(row, 6).setValue(new Date());

  var emailed = false;
  var reason = 'not_requested';

  if (d.notify) {
    if (d.tab === 'Bookings') {
      if (status === 'Confirmed' || status === 'Done' || status === 'Cancelled') {
        var r = sh.getRange(row, 1, 1, 14).getValues()[0];
        var to = cleanEmail_(r[13]);
        if (to) {
          var line = {
            Confirmed: 'Your booking is confirmed. Our technician will reach you in the chosen time window.',
            Done: 'Your service is complete. Thank you for choosing ' + BIZ + '.',
            Cancelled: 'Your booking has been cancelled. Call or WhatsApp us if you would like to rebook.'
          }[status];
          emailed = mailCustomer_(to, 'Booking ' + r[1] + ': ' + status,
            'Hi ' + r[6] + ',\n\n' + line + '\n\nReference: ' + r[1] + '\nService: ' + r[3] + '\nDate and time: ' + r[4] + ' ' + r[5]);
          if (!emailed) reason = 'send_failed';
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
        var jobMsg = 'Hi ' + (jr[2] || 'Customer') + ',\n\n' +
          'Your repair status has been updated to: ' + status + '.\n\n' +
          'Reference: ' + jRef + '\n' +
          'Service: ' + jr[3] + '\n' +
          (jr[6] ? 'Technician note: ' + jr[6] + '\n\n' : '\n') +
          'Track live repair progress: https://itkingdom.in\nReference: ' + jRef + ' (Phone: ' + last10(jr[1]) + ')';
        emailed = mailCustomer_(jEmail, 'Repair ' + jRef + ': ' + status, jobMsg);
        if (!emailed) reason = 'send_failed';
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

// d: {row, phone, status, note, email, notify}: updates a job's status and the customer-visible note.
function adminSaveJob_(d) {
  var row = Number(d.row);
  var status = String(d.status || '');
  if (!(row >= 2) || JOB_STATUSES.indexOf(status) < 0) return out({ ok: false, error: 'bad_request' });
  var sh = SpreadsheetApp.getActive().getSheetByName('Jobs');
  if (last10(sh.getRange(row, 2).getValue()) !== last10(d.phone)) return out({ ok: false, error: 'stale' });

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
    if (targetEmail) {
      var jobMsg = 'Hi ' + jName + ',\n\n' +
        'Your repair status has been updated to: ' + status + '.\n\n' +
        'Reference: ' + jRef + '\n' +
        'Service: ' + jService + '\n' +
        (note ? 'Technician note: ' + note + '\n\n' : '\n') +
        'Track live progress at: https://itkingdom.in\nReference: ' + jRef + ' (Registered Phone: ' + jPhone + ')';
      emailed = mailCustomer_(targetEmail, 'Repair ' + jRef + ' Update: ' + status, jobMsg);
      if (!emailed) reason = 'send_failed';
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
        if (bStatus.toLowerCase() === 'cancelled') {
          note = 'Booking has been cancelled. Please reach out to our central Bengaluru helpdesk if you wish to reschedule.';
        } else if (bStatus.toLowerCase() === 'confirmed') {
          note = 'Booking confirmed for ' + bDate + (bSlot ? ' (' + bSlot + ')' : '') + '. Technician intake and bench diagnostics will begin once device is checked in.';
        } else {
          note = 'Booking request received for ' + bDate + (bSlot ? ' (' + bSlot + ')' : '') + '. Pending technician intake and bench check-in.';
        }

        cache.remove(key);
        return out({
          found: true,
          status: 0,
          service: bService,
          updated: bReceived,
          note: note
        });
      }
    }
  }

  cache.put(key, String(tries + 1), 3600);
  return out({ found: false });
}

function jobStatusIndex_(raw) {
  var s = String(raw || '').toLowerCase().trim();
  if (s.indexOf('received') >= 0 || s.indexOf('intake') >= 0) return 0;
  if (s.indexOf('diagnos') >= 0) return 1;
  if (s.indexOf('repair') >= 0) return 2;
  if (s.indexOf('handover') >= 0 || s.indexOf('ready') >= 0 || s.indexOf('deliver') >= 0 || s.indexOf('done') >= 0 || s.indexOf('complete') >= 0) return 3;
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
  var a = col_('Posts', 1, 6), b = col_('Posts', 8, 1), t = today_(), list = [];
  for (var i = 0; i < a.length; i++) {
    var d = dstr_(b[i][0]);
    if (a[i][0] !== 'Published' || !a[i][2] || !d || d > t) continue;   // drafts, archived and future-dated posts stay hidden
    list.push({ title: String(a[i][1]), slug: String(a[i][2]), category: String(a[i][3]), summary: String(a[i][4]), image: String(a[i][5]), date: d });
  }
  list.sort(function (x, y) { return x.date < y.date ? 1 : x.date > y.date ? -1 : 0; });
  var s = JSON.stringify({ posts: list.slice(0, 200) });
  try { cache.put('posts', s, 300); } catch (err) { /* too large to cache: fine */ }
  return json_(s);
}

function post_(slug) {
  slug = String(slug || '').toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return out({ found: false });
  var rows = col_('Posts', 1, 9), t = today_();
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], d = dstr_(r[7]);
    if (String(r[2]) === slug && r[0] === 'Published' && d && d <= t) {
      return out({ found: true, post: { title: String(r[1]), slug: slug, category: String(r[3]), summary: String(r[4]), image: String(r[5]), body: String(r[6]), date: d, updated: String(r[8]) } });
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
function clearCache_() { CacheService.getScriptCache().removeAll(['posts', 'services', 'settings', 'products']); }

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
    return sh.getRange(first, 1, last - first + 1, cols).getValues().map(function (v, i) { return { row: first + i, v: v }; }).reverse();
  }
  var posts = tail('Posts', 9, 300).map(function (x) { var v = x.v; return { row: x.row, status: v[0], title: v[1], slug: v[2], category: v[3], summary: v[4], image: v[5], date: dstr_(v[7]), updated: String(v[8]) }; });
  var services = tail('Services', 7, 300).map(function (x) { var v = x.v; return { row: x.row, active: isOn_(v[0]), order: Number(v[1]) || 100, name: v[2], slug: v[3], icon: v[4], short: v[5], long: v[6] }; });
  var products = tail('Products', 7, 300).map(function (x) { var v = x.v; return { row: x.row, active: isOn_(v[0]), name: v[1], category: v[2], price: String(v[3]), description: v[4], image: v[5], code: v[6] }; });
  var settings = tail('Settings', 2, 50).reverse().map(function (x) { return { row: x.row, name: x.v[0], value: String(x.v[1]) }; });
  return out({ ok: true, posts: posts, services: services, products: products, settings: settings, postStatuses: POST_STATUSES, settingKeys: SETTING_KEYS });
}

function adminGetPost_(d) {
  var row = Number(d.row), sh = SpreadsheetApp.getActive().getSheetByName('Posts');
  if (!(row >= 2) || row > sh.getLastRow()) return err_('bad_request');
  var v = sh.getRange(row, 1, 1, 9).getValues()[0];
  return out({ ok: true, post: { row: row, status: v[0], title: v[1], slug: v[2], category: v[3], summary: v[4], image: v[5], body: String(v[6]), date: dstr_(v[7]), updated: String(v[8]) } });
}

// Is this slug already used by a row other than `row`? tab/col: where slugs live.
function slugTaken_(tab, col, slug, row) {
  var rows = col_(tab, col, 1);
  for (var i = 0; i < rows.length; i++) if (String(rows[i][0]) === slug && i + 2 !== row) return true;
  return false;
}

// d: {row (omit or 0 for a new post), expect (current slug of that row), post:{title,slug,category,summary,image,body,status,date}}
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
  sh.getRange(n, 1, 1, 9).setValues([[status, title, slug, text_(p.category, 40), text_(p.summary, 300), image, body, date, now]]);
  clearCache_();
  return out({ ok: true, row: n, slug: slug, date: date });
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
  var value = text_(d.value, 500);
  if (key === 'phone' || key === 'whatsapp') {
    if (value) {
      var ten = last10(value);
      if (!/^[6-9]\d{9}$/.test(ten)) return err_('bad_phone');
      value = key === 'whatsapp' ? '91' + ten : ten;
    }
  }
  if (key === 'email' && value && !cleanEmail_(value)) return err_('bad_email');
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
  if ((key === 'googleBusinessUrl' || key === 'googleReviewsUrl') && value && !validUrl_(value)) return err_('bad_url');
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

function mailCustomer_(to, subject, body) {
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
    var phone = PropertiesService.getScriptProperties().getProperty('BUSINESS_PHONE') || '9620969619';
    MailApp.sendEmail(cleanTo, BIZ + ': ' + subject, body + '\n\n' + BIZ + ', Kengeri, Bengaluru\nCall or WhatsApp: ' + phone, { name: BIZ });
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
    console.warn('notify_: NOTIFY_EMAIL is not set or invalid in Script Properties');
    return false;
  }
  try {
    var quota = MailApp.getRemainingDailyQuota();
    if (quota <= 0) {
      console.warn('notify_: daily email quota exhausted (' + quota + ')');
      return false;
    }
    MailApp.sendEmail(to, '[' + BIZ + '] ' + subject, lines.join('\n'));
    return true;
  } catch (err) {
    console.error('notify_ failed: ' + (err && (err.message || err.toString())));
    return false;
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
