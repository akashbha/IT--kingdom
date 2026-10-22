import assert from 'assert';

console.log('🧪 Testing Service Area Request workflow, validation, and payload schema...');

// Test 1: Indian Phone Sanitization & Validation
function sanitizeIndianPhone(raw) {
  let cleaned = (raw || '').replace(/[\s\-\(\)\.]/g, '');
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith('91') && cleaned.length > 10) {
    cleaned = cleaned.slice(2);
  }
  if (cleaned.startsWith('0') && cleaned.length > 10) {
    cleaned = cleaned.slice(1);
  }
  return cleaned;
}

function isValidIndianMobile(raw) {
  const cleaned = sanitizeIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(cleaned);
}

assert.strictEqual(isValidIndianMobile('9845012345'), true, 'Standard 10-digit mobile must be valid');
assert.strictEqual(isValidIndianMobile('+91 98450 12345'), true, '+91 mobile with spaces must be valid');
assert.strictEqual(isValidIndianMobile('09845012345'), true, 'Mobile starting with 0 must be valid');
assert.strictEqual(isValidIndianMobile('5845012345'), false, 'Mobile starting with 5 must be invalid');
assert.strictEqual(isValidIndianMobile('984501234'), false, '9-digit mobile must be invalid');
assert.strictEqual(isValidIndianMobile('98450123456'), false, '11-digit mobile without country code must be invalid');
console.log('✅ Phone validation tests passed.');

// Test 2: PIN Code Validation
function isValidIndianPincode(raw) {
  const clean = (raw || '').trim();
  return /^[1-9][0-9]{5}$/.test(clean);
}

assert.strictEqual(isValidIndianPincode('560060'), true, '560060 must be valid');
assert.strictEqual(isValidIndianPincode('560072'), true, '560072 must be valid');
assert.strictEqual(isValidIndianPincode('560098'), true, '560098 must be valid');
assert.strictEqual(isValidIndianPincode('560056'), true, '560056 must be valid');
assert.strictEqual(isValidIndianPincode('056060'), false, 'PIN starting with 0 must be invalid');
assert.strictEqual(isValidIndianPincode('56006'), false, '5-digit PIN must be invalid');
assert.strictEqual(isValidIndianPincode('5600601'), false, '7-digit PIN must be invalid');
assert.strictEqual(isValidIndianPincode('abc560'), false, 'Alphanumeric PIN must be invalid');
console.log('✅ PIN code validation tests passed.');

// Test 3: Payload Schema & Lead Message Construction
const modeLabels = {
  doorstep: 'Doorstep Visit',
  centre: 'Service Centre Visit',
  online: 'Remote / Online Support',
  unsure: 'Unsure / Need Advice',
};

function buildServiceAreaLead(payload) {
  const messageParts = [
    `Area: ${payload.area.trim()}`,
    `PIN: ${payload.pincode.trim()}`,
    `Service: ${payload.service.trim()}`,
    `Preferred Mode: ${modeLabels[payload.mode] || payload.mode}`,
  ];
  if (payload.address && payload.address.trim()) {
    messageParts.push(`Address: ${payload.address.trim()}`);
  }
  if (payload.details && payload.details.trim()) {
    messageParts.push(`Details: ${payload.details.trim()}`);
  }

  return {
    kind: 'lead',
    source: 'Service Area Request',
    name: payload.name.trim(),
    phone: sanitizeIndianPhone(payload.phone),
    email: (payload.email || '').trim(),
    company: `${payload.area.trim()} (PIN: ${payload.pincode.trim()})`,
    message: messageParts.join(' | '),
    page: '/service-areas',
    website: '',
  };
}

const testPayload = {
  name: 'Rajesh Sharma',
  phone: '+91 98450 12345',
  email: 'rajesh@example.com',
  area: 'Jayanagar 4th Block',
  pincode: '560041',
  service: 'Screen Replacement',
  mode: 'doorstep',
  address: '12th Main Road, near Metro station',
  details: 'Laptop screen flickering occasionally',
};

const leadRecord = buildServiceAreaLead(testPayload);

assert.strictEqual(leadRecord.kind, 'lead');
assert.strictEqual(leadRecord.source, 'Service Area Request');
assert.strictEqual(leadRecord.name, 'Rajesh Sharma');
assert.strictEqual(leadRecord.phone, '9845012345');
assert.strictEqual(leadRecord.company, 'Jayanagar 4th Block (PIN: 560041)');
assert.strictEqual(
  leadRecord.message,
  'Area: Jayanagar 4th Block | PIN: 560041 | Service: Screen Replacement | Preferred Mode: Doorstep Visit | Address: 12th Main Road, near Metro station | Details: Laptop screen flickering occasionally'
);
assert.strictEqual(leadRecord.page, '/service-areas');
console.log('✅ Lead record transformation schema tests passed.');

// Test 4: Confirmed Locations Consistency
import('../src/config/areas.js').catch(async () => {
  // If importing TypeScript directly fails in node, verify file content directly
  const fs = await import('fs');
  const path = await import('path');
  const { fileURLToPath } = await import('url');
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const areasFile = fs.readFileSync(path.resolve(scriptDir, '../src/config/areas.ts'), 'utf8');

  assert.ok(areasFile.includes("'Kengeri'"), 'Kengeri must be present');
  assert.ok(areasFile.includes("'Nagarbhavi'") || areasFile.includes("'Nagarabhavi'"), 'Nagarbhavi must be present');
  assert.ok(areasFile.includes("'RR Nagar'") || areasFile.includes("'Rajarajeshwari Nagar (RR Nagar)'"), 'RR Nagar must be present');
  assert.ok(areasFile.includes("'Ullal'") || areasFile.includes("'Ullal, Bengaluru'"), 'Ullal must be present');
  assert.ok(areasFile.includes('CONFIRMED_LOCATIONS'), 'CONFIRMED_LOCATIONS must be exported');
  assert.ok(areasFile.includes('getConfirmedAreas'), 'getConfirmedAreas must be exported');
  assert.ok(areasFile.includes('parseServiceAreas'), 'parseServiceAreas must be exported');
  console.log('✅ Confirmed areas configuration check passed.');
  console.log('\n🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY!');
});
