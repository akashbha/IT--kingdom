import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateTokenId as generateAtomicBookingToken } from '../server/routes/bookingRoutes.js';
import { generateAtomicQuoteId } from '../server/routes/quoteRoutes.js';
import { generateAtomicLeadId } from '../server/routes/leadRoutes.js';

describe('Token Generation Module', () => {
  it('generates booking tokens matching ITK-YYYYMM-NNNN format', () => {
    const token1 = generateAtomicBookingToken();
    const token2 = generateAtomicBookingToken();

    const regex = /^ITK-\d{6}-\d{4}$/;
    assert.match(token1, regex);
    assert.match(token2, regex);

    // Verify sequential incrementing
    const seq1 = parseInt(token1.split('-')[2], 10);
    const seq2 = parseInt(token2.split('-')[2], 10);
    assert.equal(seq2, seq1 + 1);
  });

  it('generates custom PC quotation tokens matching PCQ-YYYYMM-NNNN format', () => {
    const token1 = generateAtomicQuoteId();
    const token2 = generateAtomicQuoteId();

    const regex = /^PCQ-\d{6}-\d{4}$/;
    assert.match(token1, regex);
    assert.match(token2, regex);

    const seq1 = parseInt(token1.split('-')[2], 10);
    const seq2 = parseInt(token2.split('-')[2], 10);
    assert.equal(seq2, seq1 + 1);
  });

  it('generates lead tokens matching ITK-YYYYMM-NNNN format', () => {
    const token = generateAtomicLeadId();
    const regex = /^ITK-\d{6}-\d{4}$/;
    assert.match(token, regex);
  });

  it('ensures collision-safe token generation across rapid calls', () => {
    const generated = new Set();
    for (let i = 0; i < 50; i++) {
      const t = generateAtomicBookingToken();
      assert.equal(generated.has(t), false, `Token collision detected: ${t}`);
      generated.add(t);
    }
    assert.equal(generated.size, 50);
  });
});
