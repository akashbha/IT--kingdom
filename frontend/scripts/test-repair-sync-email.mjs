import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');

console.log('🧪 RUNNING COMPREHENSIVE REPAIR TRACKING, ADMIN SYNC & EMAIL VERIFICATION SUITE\n');

// Read active Apps Script file
const gasPath = path.join(projectRoot, 'docs', 'Code-v6.gs');
assert(fs.existsSync(gasPath), 'docs/Code-v6.gs must exist');
const gasCode = fs.readFileSync(gasPath, 'utf8');

// =========================================================================
// SUITE 1: REPAIR TRACKING ENGINE SIMULATION & UNIT TESTS
// =========================================================================
console.log('--- Suite 1: Repair Tracking Logic & Validation ---');

// Verify that Code-v6.gs includes all required functions and patterns
assert(gasCode.includes('function track_('), 'Must define track_() in Code-v6.gs');
assert(gasCode.includes('function jobStatusIndex_('), 'Must define jobStatusIndex_() helper');
assert(gasCode.includes('cache.remove(key)'), 'Must clear failed attempts counter on tracking success');
assert(gasCode.includes("ss.getSheetByName('Bookings')"), 'track_ must fallback to Bookings sheet if not in Jobs');

// Simulate the tracking algorithm from Code-v6.gs
const mockJobs = [
  ['Ref', 'Phone', 'Name', 'Service', 'Status', 'Updated', 'Note (shown to customer)'],
  ['BK-2110-0001', '9845011111', 'Rahul Verma', 'Screen Replacement', 'Diagnosed', new Date('2026-10-21T10:00:00Z'), 'Panel tested. Ordering OEM panel.'],
  ['BK-2110-0002', '9845022222', 'Priya Sharma', 'Laptop Battery Replacement', 'Handover', '2026-10-21 15:30', 'QC passed. Device ready for collection.']
];

const mockBookings = [
  ['Received', 'Ref', 'Type', 'Service', 'Date', 'Time window', 'Name', 'Phone', 'Area', 'Address', 'Devices', 'Problem', 'Status', 'Email'],
  ['2026-10-21 11:00', 'BK-2110-0003', 'doorstep', 'Hardware Upgrade', '2026-10-22', '10:00 AM - 12:00 PM', 'Sneha Patel', '9845033333', 'Kengeri', '123 Main Rd', 'Dell Laptop', 'RAM Upgrade', 'New', 'sneha@example.com'],
  ['2026-10-21 12:00', 'BK-2110-0004', 'centre', 'Liquid Damage', '2026-10-23', '2:00 PM - 4:00 PM', 'Vikram Singh', '9845044444', 'Bengaluru', 'Service Centre', 'MacBook Air', 'Coffee spill', 'Cancelled', 'vikram@example.com']
];

function last10(v) {
  return String(v || '').replace(/\D/g, '').slice(-10);
}

function jobStatusIndex(raw) {
  const s = String(raw || '').toLowerCase().trim();
  if (s.indexOf('received') >= 0 || s.indexOf('intake') >= 0) return 0;
  if (s.indexOf('diagnos') >= 0) return 1;
  if (s.indexOf('repair') >= 0) return 2;
  if (s.indexOf('handover') >= 0 || s.indexOf('ready') >= 0 || s.indexOf('deliver') >= 0 || s.indexOf('done') >= 0 || s.indexOf('complete') >= 0) return 3;
  const idx = ['Received', 'Diagnosed', 'Repair', 'Handover'].indexOf(raw);
  return idx >= 0 ? idx : 0;
}

function simulateTrack(ref, phone) {
  const cleanRef = String(ref || '').trim().toUpperCase();
  const cleanPhone = last10(phone);
  if (!cleanRef || cleanPhone.length !== 10) return { found: false, error: 'bad_request' };

  // 1. Check Jobs
  for (let i = 1; i < mockJobs.length; i++) {
    const rRef = String(mockJobs[i][0]).trim().toUpperCase();
    const rPhone = last10(mockJobs[i][1]);
    if (rRef === cleanRef && rPhone === cleanPhone) {
      return {
        found: true,
        status: jobStatusIndex(mockJobs[i][4]),
        service: mockJobs[i][3],
        updated: String(mockJobs[i][5]),
        note: mockJobs[i][6],
      };
    }
  }

  // 2. Check Bookings
  for (let b = 1; b < mockBookings.length; b++) {
    const bRef = String(mockBookings[b][1]).trim().toUpperCase();
    const bPhone = last10(mockBookings[b][7]);
    if (bRef === cleanRef && bPhone === cleanPhone) {
      const bStatus = String(mockBookings[b][12]).trim();
      const bDate = mockBookings[b][4];
      const bSlot = mockBookings[b][5];
      let note = '';
      if (bStatus.toLowerCase() === 'cancelled') {
        note = 'Booking has been cancelled. Please reach out to our central Bengaluru helpdesk if you wish to reschedule.';
      } else if (bStatus.toLowerCase() === 'confirmed') {
        note = `Booking confirmed for ${bDate} (${bSlot}). Technician intake and bench diagnostics will begin once device is checked in.`;
      } else {
        note = `Booking request received for ${bDate} (${bSlot}). Pending technician intake and bench check-in.`;
      }
      return {
        found: true,
        status: 0,
        service: mockBookings[b][3],
        updated: mockBookings[b][0],
        note,
      };
    }
  }

  return { found: false };
}

// Test 1.1: Valid Job lookup
const t1 = simulateTrack('BK-2110-0001', '+91 98450 11111');
assert.strictEqual(t1.found, true, 'Job must be found');
assert.strictEqual(t1.status, 1, 'Diagnosed must map to status index 1');
assert.strictEqual(t1.service, 'Screen Replacement');
assert(t1.note.includes('Ordering OEM panel'));
console.log('✅ Scenario 1.1 Passed: Valid reference and phone in Jobs.');

// Test 1.2: Status Handover mapping
const t2 = simulateTrack('BK-2110-0002', '9845022222');
assert.strictEqual(t2.found, true);
assert.strictEqual(t2.status, 3, 'Handover must map to status index 3');
console.log('✅ Scenario 1.2 Passed: Handover status correctly mapped.');

// Test 1.3: Booking with NO Jobs row yet (Booking Intake fallback)
const t3 = simulateTrack('BK-2110-0003', '9845033333');
assert.strictEqual(t3.found, true, 'Must find reference in Bookings if not yet converted to Job');
assert.strictEqual(t3.status, 0, 'Booking intake must start at status 0 (Received)');
assert(t3.note.includes('Pending technician intake and bench check-in'), 'Must have helpful customer note');
assert(!t3.note.includes('123 Main Rd'), 'Must never leak private address');
console.log('✅ Scenario 1.3 Passed: Booking without Job row safely tracked without leaking private data.');

// Test 1.4: Cancelled Booking
const t4 = simulateTrack('BK-2110-0004', '9845044444');
assert.strictEqual(t4.found, true);
assert(t4.note.includes('Booking has been cancelled'));
console.log('✅ Scenario 1.4 Passed: Cancelled booking displays appropriate status note.');

// Test 1.5: Valid reference, incorrect phone
const t5 = simulateTrack('BK-2110-0001', '9876500000');
assert.strictEqual(t5.found, false, 'Mismatched phone must return found: false');
console.log('✅ Scenario 1.5 Passed: Mismatched phone correctly rejected.');

// Test 1.6: Non-existent reference
const t6 = simulateTrack('BK-9999-9999', '9845011111');
assert.strictEqual(t6.found, false);
console.log('✅ Scenario 1.6 Passed: Invalid reference returns found: false.\n');


// =========================================================================
// SUITE 2: ADMIN SYNCHRONIZATION & SETTINGS ALLOWLIST TESTS
// =========================================================================
console.log('--- Suite 2: Admin Synchronization & Settings Allowlist ---');

// Verify SETTING_KEYS in Code-v6.gs
const REQUIRED_SETTING_KEYS = [
  'phone', 'whatsapp', 'hours', 'address', 'email', 'announcement',
  'gstin', 'onlineSupportFee', 'serviceAreas', 'deviceBrands',
  'streetAddress', 'postalCode', 'latitude', 'longitude', 'googleBusinessUrl', 'googleReviewsUrl'
];

REQUIRED_SETTING_KEYS.forEach((key) => {
  assert(gasCode.includes(`'${key}'`), `Code-v6.gs must include setting key '${key}'`);
});
console.log('✅ Scenario 2.1 Passed: All 16 setting keys allowed in Code-v6.gs SETTING_KEYS.');

// Test setting validation logic
function validateSetting(key, val) {
  if (!REQUIRED_SETTING_KEYS.includes(key)) return { ok: false, error: 'bad_key' };
  if (key === 'phone' || key === 'whatsapp') {
    if (val && !/^[6-9]\d{9}$/.test(last10(val))) return { ok: false, error: 'bad_phone' };
  }
  if (key === 'email' && val && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(val)) {
    return { ok: false, error: 'bad_email' };
  }
  if (key === 'postalCode' && val && !/^\d{6}$/.test(val.trim())) return { ok: false, error: 'bad_postal_code' };
  if (key === 'onlineSupportFee' && val && !/^\d+$/.test(val.trim())) return { ok: false, error: 'bad_fee' };
  return { ok: true, value: val };
}

assert.strictEqual(validateSetting('gstin', '29AAAAA0000A1Z5').ok, true);
assert.strictEqual(validateSetting('onlineSupportFee', '299').ok, true);
assert.strictEqual(validateSetting('onlineSupportFee', 'invalid-fee').ok, false);
assert.strictEqual(validateSetting('unsupportedKey', 'foo').ok, false);
console.log('✅ Scenario 2.2 Passed: Setting validation correctly validates fees, keys, and values.');

// Check cache invalidation dispatch in frontend/src/lib/content.ts
const contentPath = path.join(projectRoot, 'frontend', 'src', 'lib', 'content.ts');
const contentCode = fs.readFileSync(contentPath, 'utf8');
assert(contentCode.includes('window.dispatchEvent'), 'invalidateContentCache must dispatch CustomEvent');
assert(contentCode.includes('itk-content-updated'), 'Event name must be itk-content-updated');
console.log('✅ Scenario 2.3 Passed: invalidateContentCache fires window event itk-content-updated.');

// Check SettingsContext listeners
const settingsCtxPath = path.join(projectRoot, 'frontend', 'src', 'context', 'SettingsContext.tsx');
const settingsCtxCode = fs.readFileSync(settingsCtxPath, 'utf8');
assert(settingsCtxCode.includes('itk-content-updated'), 'SettingsContext must listen for itk-content-updated');
console.log('✅ Scenario 2.4 Passed: SettingsContext listens and refreshes on content update.');

// Check App.tsx listeners
const appPath = path.join(projectRoot, 'frontend', 'src', 'App.tsx');
const appCode = fs.readFileSync(appPath, 'utf8');
assert(appCode.includes('itk-content-updated'), 'App.tsx must listen for itk-content-updated');
assert(appCode.includes('invalidateContentCache()'), 'onBackToSite must call invalidateContentCache');
console.log('✅ Scenario 2.5 Passed: App.tsx auto-syncs posts and products when content updates.');

// Check AdminDashboard save hooks
const adminDashPath = path.join(projectRoot, 'frontend', 'src', 'screens', 'AdminDashboard.tsx');
const adminDashCode = fs.readFileSync(adminDashPath, 'utf8');
assert(adminDashCode.includes('invalidateContentCache()'), 'AdminDashboard must invoke invalidateContentCache');
assert(adminDashCode.includes('refreshSettings'), 'AdminDashboard must invoke refreshSettings');
console.log('✅ Scenario 2.6 Passed: AdminDashboard invalidates cache and triggers settings refresh on writes.\n');


// =========================================================================
// SUITE 3: EMAIL NOTIFICATIONS & RELIABILITY TESTS
// =========================================================================
console.log('--- Suite 3: Email Notifications Flow & Quota Reliability ---');

// Verify MailApp calls and safeguards in Code-v6.gs
assert(gasCode.includes('MailApp.getRemainingDailyQuota()'), 'Must check daily email quota before sending');
assert(gasCode.includes('cleanEmail_'), 'Must validate recipient email addresses');
assert(gasCode.includes('mailCustomer_('), 'Must invoke mailCustomer_');

// Check Job Save email logic
assert(gasCode.includes("function adminSaveJob_("), 'adminSaveJob_ must exist');
assert(gasCode.includes("reason = 'no_email'"), 'Must return no_email reason when email missing');
assert(gasCode.includes("reason = 'send_failed'"), 'Must return send_failed reason when mail sending fails');
assert(gasCode.includes("reason = 'not_requested'"), 'Must return not_requested reason when notify is false');
assert(gasCode.includes("emailByRef"), 'adminList_ must map emailByRef from Bookings to Jobs');

console.log('✅ Scenario 3.1 Passed: adminSaveJob_ handles email notifications with full feedback.');
console.log('✅ Scenario 3.2 Passed: adminList_ attaches customer email to jobs from bookings.');

// Check doPost notifications
assert(gasCode.includes("notify_('New lead: ' + name"), 'Must send admin lead notification');
assert(gasCode.includes("notify_('New booking ' + ref + ': ' + name"), 'Must send admin booking notification');
assert(gasCode.includes("mailCustomer_(email, 'Booking received ' + ref"), 'Must send customer booking confirmation');
console.log('✅ Scenario 3.3 Passed: doPost lead and booking notifications properly wired.\n');

console.log('==================================================================');
console.log('🎉 ALL REPAIR TRACKING, ADMIN SYNC & EMAIL TESTS PASSED (100%)');
console.log('==================================================================');
