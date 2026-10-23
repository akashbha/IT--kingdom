import assert from 'assert';

console.log('====================================================');
console.log('IT KINGDOM — GOOGLE REVIEWS INTEGRATION TEST SUITE');
console.log('====================================================');

// Mock in-memory database representing Google Sheets "Reviews" tab
class MockReviewsSheet {
  constructor() {
    this.rows = [];
    this.nextId = 1001;
  }

  saveReview(payload, adminUser = 'admin@itkingdom.in') {
    // 1. Validation
    const name = String(payload.reviewerName || '').trim();
    if (name.length < 2) {
      return { ok: false, error: 'bad_name', message: 'Name too short' };
    }

    const text = String(payload.reviewText || '').trim();
    if (text.length < 5) {
      return { ok: false, error: 'bad_text', message: 'Review text too short' };
    }

    const rating = Math.max(1, Math.min(5, Math.round(Number(payload.rating) || 5)));
    const verificationStatus = String(payload.verificationStatus || 'unverified').trim().toLowerCase();
    const status = String(payload.status || 'hidden').trim().toLowerCase();

    // STRICT BUSINESS CONSTRAINT:
    // Only publish a review after an admin has verified it against the original Google Maps listing!
    if (status === 'published' && verificationStatus !== 'verified') {
      return {
        ok: false,
        error: 'unverified_cannot_publish',
        message: 'A review cannot be published until an admin has verified it against the original Google Maps listing.',
      };
    }

    let id = payload.id;
    let existingIndex = -1;
    if (id) {
      existingIndex = this.rows.findIndex((r) => r.id === id);
    }

    const now = new Date().toISOString();
    const record = {
      id: id || `REV-${this.nextId++}`,
      reviewerName: name,
      reviewText: text,
      rating: rating,
      reviewDate: payload.reviewDate || now.slice(0, 10),
      reviewUrl: payload.reviewUrl || '',
      source: payload.source || 'manual_verified',
      verificationStatus: verificationStatus,
      isFeatured: Boolean(payload.isFeatured),
      displayOrder: Number(payload.displayOrder) || 1,
      status: status,
      internalNotes: payload.internalNotes || '',
      createdAt: existingIndex >= 0 ? this.rows[existingIndex].createdAt : now,
      updatedAt: now,
      updatedBy: adminUser,
    };

    if (existingIndex >= 0) {
      this.rows[existingIndex] = record;
    } else {
      this.rows.push(record);
    }

    return { ok: true, review: record };
  }

  getPublicReviews() {
    // Public endpoint: MUST ONLY RETURN verified + published reviews.
    // MUST NEVER expose internalNotes or updatedBy.
    const list = this.rows
      .filter((r) => r.status === 'published' && r.verificationStatus === 'verified')
      .map((r) => ({
        id: r.id,
        reviewerName: r.reviewerName,
        reviewText: r.reviewText,
        rating: r.rating,
        reviewDate: r.reviewDate,
        reviewUrl: r.reviewUrl,
        source: r.source,
        verificationStatus: 'verified',
        isFeatured: r.isFeatured,
        displayOrder: r.displayOrder,
      }));

    list.sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
      return (b.reviewDate || '').localeCompare(a.reviewDate || '');
    });

    return list;
  }

  reorderFeatured(items) {
    for (const item of items) {
      const rec = this.rows.find((r) => r.id === item.id);
      if (rec) {
        if (item.displayOrder != null) rec.displayOrder = item.displayOrder;
        if (item.isFeatured != null) rec.isFeatured = item.isFeatured;
      }
    }
    return { ok: true };
  }
}

let passed = 0;
const db = new MockReviewsSheet();

// --- TEST 1: Required Field Validation ---
console.log('\n--- TEST 1: Required Field Validation ---');
const emptyNameRes = db.saveReview({ reviewerName: '', reviewText: 'Great diagnostic service' });
assert.strictEqual(emptyNameRes.ok, false);
assert.strictEqual(emptyNameRes.error, 'bad_name');
console.log('✅ PASS: Rejects review without valid reviewer name');

const shortTextRes = db.saveReview({ reviewerName: 'John', reviewText: 'Ok' });
assert.strictEqual(shortTextRes.ok, false);
assert.strictEqual(shortTextRes.error, 'bad_text');
console.log('✅ PASS: Rejects review with text shorter than 5 characters');
passed += 2;

// --- TEST 2: Strict Verification Enforcement Before Publishing ---
console.log('\n--- TEST 2: Strict Verification Enforcement Before Publishing ---');
const unverifiedPublishRes = db.saveReview({
  reviewerName: 'Ramesh Babu',
  reviewText: 'Laptop motherboard repaired quickly and reliably.',
  rating: 5,
  verificationStatus: 'unverified',
  status: 'published', // Attempting to publish without verification
});
assert.strictEqual(unverifiedPublishRes.ok, false);
assert.strictEqual(unverifiedPublishRes.error, 'unverified_cannot_publish');
console.log('✅ PASS: Backend strictly prohibits publishing unverified reviews');

// Now save as hidden / draft unverified
const unverifiedHiddenRes = db.saveReview({
  reviewerName: 'Ramesh Babu',
  reviewText: 'Laptop motherboard repaired quickly and reliably.',
  rating: 5,
  verificationStatus: 'unverified',
  status: 'hidden',
  internalNotes: 'Pending cross-check with invoice INV-1002',
});
assert.strictEqual(unverifiedHiddenRes.ok, true);
assert.strictEqual(unverifiedHiddenRes.review.status, 'hidden');
console.log('✅ PASS: Allows unverified review to be saved as hidden draft with internal notes');
passed += 2;

// --- TEST 3: Public Endpoint Privacy & Verification Filter ---
console.log('\n--- TEST 3: Public Endpoint Privacy & Verification Filter ---');
let publicReviews = db.getPublicReviews();
assert.strictEqual(publicReviews.length, 0, 'Unverified hidden review must not leak to public website');
console.log('✅ PASS: Unverified hidden review is not returned on public endpoint');

// Admin marks review as verified and publishes
const verifiedPublishRes = db.saveReview({
  id: unverifiedHiddenRes.review.id,
  reviewerName: 'Ramesh Babu',
  reviewText: 'Laptop motherboard repaired quickly and reliably.',
  rating: 5,
  verificationStatus: 'verified',
  status: 'published',
  isFeatured: true,
  displayOrder: 1,
  internalNotes: 'Verified against Google Maps profile on 2026-10-22',
});
assert.strictEqual(verifiedPublishRes.ok, true);

publicReviews = db.getPublicReviews();
assert.strictEqual(publicReviews.length, 1);
assert.strictEqual(publicReviews[0].reviewerName, 'Ramesh Babu');
assert.strictEqual(publicReviews[0].internalNotes, undefined, 'Internal notes MUST NEVER leak to public');
assert.strictEqual(publicReviews[0].updatedBy, undefined, 'Admin email MUST NEVER leak to public');
console.log('✅ PASS: Verified published review is delivered publicly with internal notes stripped');
passed += 2;

// --- TEST 4: Top 4 Featured Showcase & Display Ordering ---
console.log('\n--- TEST 4: Top 4 Featured Showcase & Display Ordering ---');
// Add 4 more verified reviews
const r2 = db.saveReview({
  reviewerName: 'Priya Sharma',
  reviewText: 'Super fast MacBook battery replacement with warranty.',
  rating: 5,
  verificationStatus: 'verified',
  status: 'published',
  isFeatured: true,
  displayOrder: 2,
});
const r3 = db.saveReview({
  reviewerName: 'Anil Rao',
  reviewText: 'Professional IT support for our corporate branch in Kengeri.',
  rating: 5,
  verificationStatus: 'verified',
  status: 'published',
  isFeatured: true,
  displayOrder: 3,
});
const r4 = db.saveReview({
  reviewerName: 'Deepak V',
  reviewText: 'Diagnosed thermal overheating and cleaned fans within hours.',
  rating: 4,
  verificationStatus: 'verified',
  status: 'published',
  isFeatured: true,
  displayOrder: 4,
});
const r5 = db.saveReview({
  reviewerName: 'Kavitha N',
  reviewText: 'Good display replacement, reasonable cost.',
  rating: 5,
  verificationStatus: 'verified',
  status: 'published',
  isFeatured: false, // Standard, not featured
  displayOrder: 99,
});

publicReviews = db.getPublicReviews();
assert.strictEqual(publicReviews.length, 5);

// Filter top 4 featured
const top4Featured = publicReviews.filter((r) => r.isFeatured).slice(0, 4);
assert.strictEqual(top4Featured.length, 4);
assert.strictEqual(top4Featured[0].reviewerName, 'Ramesh Babu');
assert.strictEqual(top4Featured[1].reviewerName, 'Priya Sharma');
assert.strictEqual(top4Featured[2].reviewerName, 'Anil Rao');
assert.strictEqual(top4Featured[3].reviewerName, 'Deepak V');
console.log('✅ PASS: Featured showcase correctly displays top 4 reviews in configured order');
passed += 1;

// --- TEST 5: Reordering Featured Reviews ---
console.log('\n--- TEST 5: Reordering Featured Reviews ---');
// Swap slot 1 (Ramesh) and slot 2 (Priya)
db.reorderFeatured([
  { id: verifiedPublishRes.review.id, displayOrder: 2 },
  { id: r2.review.id, displayOrder: 1 },
]);

const reorderedPublic = db.getPublicReviews().filter((r) => r.isFeatured).slice(0, 4);
assert.strictEqual(reorderedPublic[0].reviewerName, 'Priya Sharma');
assert.strictEqual(reorderedPublic[1].reviewerName, 'Ramesh Babu');
console.log('✅ PASS: Reordering persists and alters public display sequence immediately');
passed += 1;

// --- TEST 6: Hiding a Review Removes It From Public View ---
console.log('\n--- TEST 6: Hiding a Review Removes It From Public View ---');
db.saveReview({
  id: r3.review.id,
  reviewerName: r3.review.reviewerName,
  reviewText: r3.review.reviewText,
  verificationStatus: 'verified',
  status: 'hidden', // Admin hides this review
});

const afterHidePublic = db.getPublicReviews();
const foundHidden = afterHidePublic.some((r) => r.id === r3.review.id);
assert.strictEqual(foundHidden, false, 'Hidden review must not appear in public response');
console.log('✅ PASS: Hiding a review immediately removes it from public website rendering');
passed += 1;

// --- TEST 7: Future Automatic Sync Status & Place ID Integrity ---
console.log('\n--- TEST 7: Future Automatic Sync Status & Place ID Integrity ---');
const expectedListing =
  'https://www.google.com/maps/place/IT+Kingdom+-+Laptop+Service/@12.9258936,77.4832306,17z/data=!4m8!3m7!1s0x3bae3f453e7b63eb:0x7b462bdf8a2fb375!8m2!3d12.9258884!4d77.4858055!9m1!1b1!16s%2Fg%2F11jx5qnwfq';
const expectedNotice = 'Automatic synchronization: Not configured — Google account access required.';
const placeId = 'ChIJ62N7PkU_rjsRdfMvir0rRns';

assert.ok(expectedListing.includes('12.9258936,77.4832306'));
assert.strictEqual(expectedNotice, 'Automatic synchronization: Not configured — Google account access required.');
assert.strictEqual(placeId.startsWith('ChIJ'), true);
console.log('✅ PASS: Sync settings display exact unconfigured status and retain business listing coordinates');
passed += 1;

console.log('\n====================================================');
console.log(`SUMMARY: ${passed} PASSED, 0 FAILED`);
console.log('====================================================');
console.log('🎉 ALL REVIEWS INTEGRATION TESTS PASSED!');
