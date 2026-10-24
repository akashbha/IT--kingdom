import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogService } from '../server/services/catalogService.js';

test('GET /api/accessories - Data validation and category filtering', async (t) => {
  const accessories = catalogService.getPublicAccessories();
  assert.ok(Array.isArray(accessories), 'Accessories must be an array');
  assert.ok(accessories.length >= 15, `Expected at least 15 accessories, found ${accessories.length}`);

  const requiredCategories = ['Storage', 'Memory', 'Peripherals', 'Cables & Adapters', 'Power', 'Hubs & Docks'];
  for (const cat of requiredCategories) {
    const matching = accessories.filter((a) => a.category?.toLowerCase() === cat.toLowerCase());
    assert.ok(matching.length > 0, `Category ${cat} must contain at least 1 item, found ${matching.length}`);
  }

  // Validate item shape
  const sample = accessories[0];
  assert.ok(sample.id, 'Item must have id');
  assert.ok(sample.name, 'Item must have name');
  assert.ok(sample.category, 'Item must have category');
  assert.ok(typeof sample.price === 'number', 'Item price must be a number');
  assert.ok(sample.stock, 'Item must have stock status');
  assert.ok(sample.brand, 'Item must have brand');
});
