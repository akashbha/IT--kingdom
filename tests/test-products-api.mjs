import assert from 'assert';
import http from 'http';
import jwt from 'jsonwebtoken';
import { apiApp } from '../server/app.js';
import { JWT_SECRET } from '../server/middleware/auth.js';
import { memoryStore } from '../server/db.js';

let server;
let baseUrl;

async function startServer() {
  return new Promise((resolve) => {
    server = http.createServer(apiApp);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
}

async function closeServer() {
  return new Promise((resolve) => {
    if (server) server.close(resolve);
    else resolve();
  });
}

async function runTests() {
  console.log('--- STARTING REAL HTTP PRODUCTS API TESTS ---');
  await startServer();

  // Seed memoryStore with initial test items
  memoryStore.products.set('PRD-001', {
    id: 'PRD-001',
    name: 'Dell Latitude 7400 Business Ultrabook',
    category: 'Laptops',
    price: 28500,
    condition: 'Refurbished',
    description: 'Intel Core i5 8th Gen, 16GB RAM, 512GB NVMe SSD, 14" FHD.',
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45',
    stockStatus: 'In Stock',
    warranty: '1-Year Warranty',
    active: true,
  });

  memoryStore.products.set('PRD-005', {
    id: 'PRD-005',
    name: 'Lenovo ThinkCentre M720 Tiny',
    category: 'Desktops',
    price: 26500,
    condition: 'Refurbished',
    description: 'Intel Core i5 8th Gen, 16GB RAM, 256GB NVMe SSD, Ultra-compact.',
    imageUrl: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5',
    stockStatus: 'Out of Stock',
    warranty: '6-Month Warranty',
    active: true,
  });

  memoryStore.products.set('PRD-HIDDEN', {
    id: 'PRD-HIDDEN',
    name: 'Hidden Inactive Laptop',
    category: 'Laptops',
    price: 15000,
    condition: 'Refurbished',
    description: 'Not active',
    imageUrl: '',
    stockStatus: 'Out of Stock',
    warranty: 'None',
    active: false,
  });

  try {
    // 1. Test GET /api/products (Public)
    console.log('1. Testing Public GET /api/products...');
    const r1 = await fetch(`${baseUrl}/api/products`);
    assert.strictEqual(r1.status, 200, 'GET /api/products should return 200');
    const d1 = await r1.json();
    assert(Array.isArray(d1), 'Response should be an array of product objects');
    assert(d1.some((p) => p.id === 'PRD-001'), 'Should contain PRD-001');
    assert(!d1.some((p) => p.id === 'PRD-HIDDEN'), 'Should not contain inactive product');
    console.log('✅ Public GET /api/products returns array of active products');

    // 2. Test GET /api/products with query filters (?category=Laptops&condition=Refurbished&search=dell)
    console.log('2. Testing query filtering: ?category=Laptops&condition=Refurbished&search=dell...');
    const r2 = await fetch(`${baseUrl}/api/products?category=Laptops&condition=Refurbished&search=dell`);
    assert.strictEqual(r2.status, 200);
    const d2 = await r2.json();
    assert(Array.isArray(d2));
    assert.strictEqual(d2.length, 1);
    assert.strictEqual(d2[0].id, 'PRD-001');
    console.log('✅ Query filtering returns matching item');

    // 3. Test GET /api/products/:id
    console.log('3. Testing GET /api/products/PRD-001...');
    const r3 = await fetch(`${baseUrl}/api/products/PRD-001`);
    assert.strictEqual(r3.status, 200);
    const d3 = await r3.json();
    assert.strictEqual(d3.id, 'PRD-001');
    assert.strictEqual(d3.price, 28500);
    console.log('✅ GET /api/products/:id returns single product details');

    // 4. Test Admin Unauthorized without token
    console.log('4. Testing Admin GET /api/admin/products without token...');
    const r4 = await fetch(`${baseUrl}/api/admin/products`);
    assert.strictEqual(r4.status, 401, 'Should return 401 Unauthorized');
    console.log('✅ Missing token rejected with 401');

    // 5. Test Admin Forbidden with unauthorized email token
    console.log('5. Testing Admin with unauthorized email token...');
    const wrongToken = jwt.sign({ email: 'intruder@test.com', role: 'admin' }, JWT_SECRET);
    const r5 = await fetch(`${baseUrl}/api/admin/products`, {
      headers: { Authorization: `Bearer ${wrongToken}` },
    });
    assert.strictEqual(r5.status, 403, 'Should return 403 Forbidden');
    console.log('✅ Non-allowlisted email rejected with 403');

    // 6. Test Admin with valid itkingdom.support.in@gmail.com token
    console.log('6. Testing Admin with valid admin token...');
    const adminToken = jwt.sign(
      { email: 'itkingdom.support.in@gmail.com', role: 'superadmin' },
      JWT_SECRET
    );
    const r6 = await fetch(`${baseUrl}/api/admin/products`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(r6.status, 200);
    const d6 = await r6.json();
    assert(Array.isArray(d6));
    assert(d6.some((p) => p.id === 'PRD-HIDDEN'), 'Admin gets all products including inactive');
    console.log('✅ Authorized admin retrieves all products');

    // 7. Test Admin POST /api/admin/products
    console.log('7. Testing Admin POST /api/admin/products...');
    const newPayload = {
      name: 'MacBook Pro M2 14-inch',
      category: 'Laptops',
      price: 95000,
      condition: 'Refurbished',
      description: 'Apple Silicon M2 Pro, 16GB RAM, 512GB SSD.',
      imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8',
      stockStatus: 'In Stock',
      warranty: '1-Year Warranty',
    };
    const r7 = await fetch(`${baseUrl}/api/admin/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(newPayload),
    });
    assert.strictEqual(r7.status, 201);
    const d7 = await r7.json();
    assert(d7.product);
    assert(d7.product.id.startsWith('PRD-'));
    assert.strictEqual(d7.product.active, true);
    const createdId = d7.product.id;
    assert(memoryStore.products.has(createdId));
    console.log(`✅ Admin POST created ${createdId} with active=true`);

    // 8. Test Admin PATCH /api/admin/products/:id
    console.log(`8. Testing Admin PATCH /api/admin/products/${createdId}...`);
    const r8 = await fetch(`${baseUrl}/api/admin/products/${createdId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ price: 92000, active: false }),
    });
    assert.strictEqual(r8.status, 200);
    const d8 = await r8.json();
    assert.strictEqual(d8.product.price, 92000);
    assert.strictEqual(d8.product.active, false);
    assert.strictEqual(memoryStore.products.get(createdId).price, 92000);
    assert.strictEqual(memoryStore.products.get(createdId).active, false);
    console.log('✅ Admin PATCH successfully updated price and active state in memory');

    // 9. Verify Public API immediately reflects the inactive state
    console.log('9. Verifying public API does not return inactive item...');
    const r9 = await fetch(`${baseUrl}/api/products`);
    const d9 = await r9.json();
    assert(!d9.some((p) => p.id === createdId), 'Inactive item should not appear in public shop');
    console.log('✅ Inactive item immediately hidden from public shop');

    // 10. Test Admin DELETE /api/admin/products/:id
    console.log(`10. Testing Admin DELETE /api/admin/products/${createdId}...`);
    const r10 = await fetch(`${baseUrl}/api/admin/products/${createdId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(r10.status, 200);
    assert(!memoryStore.products.has(createdId));
    console.log('✅ Admin DELETE removed product from memoryStore');

    console.log('\n🎉 ALL REAL HTTP PRODUCTS API TESTS PASSED! 🎉');
  } finally {
    await closeServer();
  }
}

runTests().catch(async (err) => {
  console.error('Test failure:', err);
  await closeServer();
  process.exit(1);
});
