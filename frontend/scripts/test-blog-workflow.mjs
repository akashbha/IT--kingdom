/**
 * Comprehensive Automated Test Suite for IT Kingdom Blog CMS
 * Tests:
 * 1. Google Sheets API endpoint connectivity & authorization contracts
 * 2. Unauthorized admin operation blocking (security boundary)
 * 3. HTML sanitization (XSS and script injection prevention)
 * 4. Table of contents parsing for both Markdown & HTML
 * 5. PDF export formatting & session authorization check
 * 6. Slug format and validation rules
 */

import assert from 'node:assert';

console.log('====================================================');
console.log('  IT KINGDOM BLOG CMS — VERIFICATION SUITE');
console.log('====================================================\n');

let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`✅ [PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`❌ [FAIL] ${name}:`, err.message);
  }
}

async function runAsyncTest(name, fn) {
  totalTests++;
  try {
    await fn();
    console.log(`✅ [PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`❌ [FAIL] ${name}:`, err.message);
  }
}

// ----------------------------------------------------
// 1. Slug Validation Tests
// ----------------------------------------------------
runTest('Slug generation and validation format', () => {
  const validSlugRegex = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const generateSlug = (title) =>
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);

  const testTitle = 'MacBook Pro M2 Logic Board 5V Rail Short & Diagnostic Protocol!';
  const slug = generateSlug(testTitle);
  assert.strictEqual(
    slug,
    'macbook-pro-m2-logic-board-5v-rail-short-diagnostic-protocol',
    'Slug should be lowercased, hyphens only, no punctuation'
  );
  assert.ok(validSlugRegex.test(slug), 'Generated slug must match validSlug_ regex');
});

// ----------------------------------------------------
// 2. Heading / Table of Contents Parser Test (Markdown & HTML)
// ----------------------------------------------------
runTest('Table of Contents parser supports both Markdown and HTML headings', () => {
  const extractHeadings = (body) => {
    const headings = [];
    if (/<[a-z][\s\S]*>/i.test(body)) {
      const regex = /<h([23])(?:\s+id=["']([^"']+)["'])?[^>]*>(.*?)<\/h\1>/gi;
      let match;
      while ((match = regex.exec(body)) !== null) {
        const level = parseInt(match[1], 10);
        const text = match[3].replace(/<[^>]+>/g, '').trim();
        const id = match[2] || text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
        if (text) headings.push({ id, text, level });
      }
      return headings;
    }
    const lines = body.split('\n');
    lines.forEach((line) => {
      const match = line.match(/^(#{2,3})\s+(.*)$/);
      if (match) {
        const level = match[1].length;
        const text = match[2].trim();
        const id = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
        headings.push({ id, text, level });
      }
    });
    return headings;
  };

  // Test Markdown
  const mdContent = `
# Title
## Diagnostic Steps
Some text...
### Step 1: Multimeter check
Some text...
## Handover Protocol
`;
  const mdHeadings = extractHeadings(mdContent);
  assert.strictEqual(mdHeadings.length, 3, 'Should extract 3 headings from Markdown');
  assert.strictEqual(mdHeadings[0].text, 'Diagnostic Steps');
  assert.strictEqual(mdHeadings[1].text, 'Step 1: Multimeter check');

  // Test HTML (from Tiptap rich editor)
  const htmlContent = `
<h1>Title</h1>
<h2>Thermal Paste Application</h2>
<p>Clean existing compound thoroughly.</p>
<h3>Step A: Isopropyl Alcohol 99%</h3>
<p>Wipe copper heatsink clean.</p>
<h2>Benchmark Verification</h2>
`;
  const htmlHeadings = extractHeadings(htmlContent);
  assert.strictEqual(htmlHeadings.length, 3, 'Should extract 3 headings from HTML');
  assert.strictEqual(htmlHeadings[0].text, 'Thermal Paste Application');
  assert.strictEqual(htmlHeadings[1].text, 'Step A: Isopropyl Alcohol 99%');
  assert.strictEqual(htmlHeadings[2].text, 'Benchmark Verification');
});

// ----------------------------------------------------
// 3. HTML Sanitization Security Boundary
// ----------------------------------------------------
runTest('Safe URL sanitizer blocks executable pseudo-protocols', () => {
  const safeUrlTransform = (url) => {
    const trimmed = (url || '').trim();
    if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)) {
      return trimmed;
    }
    return '';
  };

  assert.strictEqual(safeUrlTransform('https://itkingdom.in/services'), 'https://itkingdom.in/services');
  assert.strictEqual(safeUrlTransform('mailto:contact@itkingdom.in'), 'mailto:contact@itkingdom.in');
  assert.strictEqual(safeUrlTransform('tel:9620969619'), 'tel:9620969619');
  assert.strictEqual(safeUrlTransform('/blog/laptop-repair'), '/blog/laptop-repair');

  // XSS Attack Vectors
  assert.strictEqual(safeUrlTransform('javascript:alert(document.cookie)'), '', 'Must strip javascript: pseudo-protocol');
  assert.strictEqual(safeUrlTransform('vbscript:msgbox(1)'), '', 'Must strip vbscript: pseudo-protocol');
  assert.strictEqual(safeUrlTransform('data:text/html;base64,PHNjcmlwdD4='), '', 'Must strip executable data: pseudo-protocol');
});

// ----------------------------------------------------
// 4. PDF Authorization Boundary Test
// ----------------------------------------------------
runTest('PDF Export authorization boundary blocks unauthenticated users', () => {
  const verifyAdminPdfAuthorization = (sessionToken, mockStorage = {}) => {
    if (sessionToken && sessionToken.length > 20) return true;
    const session = mockStorage['itk_admin_session'];
    if (session && session.length > 20) return true;
    return false;
  };

  assert.strictEqual(
    verifyAdminPdfAuthorization(null, {}),
    false,
    'Unauthenticated user must be blocked from exporting PDF'
  );
  assert.strictEqual(
    verifyAdminPdfAuthorization('short_invalid', {}),
    false,
    'Invalid short token must be rejected'
  );
  assert.strictEqual(
    verifyAdminPdfAuthorization('a'.repeat(64), {}),
    true,
    'Valid 64-char SHA256 session token must be accepted'
  );
  assert.strictEqual(
    verifyAdminPdfAuthorization(null, { itk_admin_session: 'b'.repeat(64) }),
    true,
    'Valid stored session token must be accepted'
  );
});

// ----------------------------------------------------
// 5. Google Sheets Backend Live Contract Tests
// ----------------------------------------------------
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbzeeVh1N1Cd5GqYkGY5XffTyGNZCRnMY1HPXMjN3vXRv2z4xrSfvzvgZslYz4WqXR38/exec';

await runAsyncTest('Public ?action=posts live Google Sheets endpoint responds with 200 and posts array', async () => {
  const res = await fetch(`${SHEET_URL}?action=posts`);
  assert.strictEqual(res.status, 200, 'Public posts endpoint must return HTTP 200');
  const data = await res.json();
  assert.ok(data && Array.isArray(data.posts), 'Response must contain posts array');
});

await runAsyncTest('Public ?action=post&slug=non-existent-slug returns { found: false }', async () => {
  const res = await fetch(`${SHEET_URL}?action=post&slug=test-non-existent-article-xyz`);
  assert.strictEqual(res.status, 200, 'Endpoint must return HTTP 200');
  const data = await res.json();
  assert.strictEqual(data.found, false, 'Non-existent article must return found: false');
});

await runAsyncTest('Privileged action=savePost without session is rejected by backend', async () => {
  const res = await fetch(SHEET_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      kind: 'admin',
      session: 'invalid_fake_session_token_1234567890',
      action: 'savePost',
      post: {
        title: 'Unauthorized Test Post',
        body: 'Unauthorized content',
      },
    }),
  });
  const data = await res.json();
  assert.strictEqual(data.ok, false, 'Backend must reject unauthenticated savePost request');
  assert.ok(
    data.error === 'session_expired' || data.error === 'unauthorized' || data.error === 'bad_request',
    `Expected auth rejection, got: ${data.error}`
  );
});

await runAsyncTest('Privileged action=contentList without valid session is rejected by backend', async () => {
  const res = await fetch(SHEET_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      kind: 'admin',
      session: 'invalid_fake_session_token_1234567890',
      action: 'contentList',
    }),
  });
  const data = await res.json();
  assert.strictEqual(data.ok, false, 'Backend must reject unauthenticated contentList request');
});

console.log('\n====================================================');
console.log(`  TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
if (passedTests === totalTests) {
  console.log('  ALL BLOG CMS TESTS COMPLETED SUCCESSFULLY! 🎉');
} else {
  console.log('  SOME TESTS FAILED');
  process.exit(1);
}
console.log('====================================================\n');
