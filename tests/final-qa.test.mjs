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

async function runQA() {
  console.log('========================================================');
  console.log('🧪 RUNNING PART 6: FINAL QA VERIFICATION SUITE');
  console.log('========================================================\n');

  await startServer();

  const adminToken = jwt.sign(
    { email: 'itkingdom.support.in@gmail.com', role: 'superadmin' },
    JWT_SECRET
  );

  try {
    // ---------------------------------------------------------
    // STEP 1: Verify Initial Public Shop State
    // ---------------------------------------------------------
    console.log('Step 1: Fetching Public Shop items (GET /api/products)...');
    const r1 = await fetch(`${baseUrl}/api/products`);
    assert.strictEqual(r1.status, 200);
    const initialShopItems = await r1.json();
    assert(Array.isArray(initialShopItems), 'Public /api/products must return array');
    console.log(`Found ${initialShopItems.length} active products on public shop.`);

    const prd1 = initialShopItems.find((p) => p.id === 'PRD-001');
    assert(prd1, 'PRD-001 must exist initially on public shop');
    console.log(`PRD-001 initial price: ₹${prd1.price}`);

    // ---------------------------------------------------------
    // STEP 2: Change a price in Admin -> Ensure new price on Shop
    // ---------------------------------------------------------
    console.log('\nStep 2: Changing price of PRD-001 to ₹29,999 via Admin PATCH API...');
    const patchRes = await fetch(`${baseUrl}/api/admin/products/PRD-001`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ price: 29999 }),
    });
    assert.strictEqual(patchRes.status, 200);
    const patchData = await patchRes.json();
    assert.strictEqual(patchData.product.price, 29999, 'Admin PATCH must return updated price');
    console.log('✅ Admin PATCH response confirmed price update to 29999.');

    console.log('Refreshing Public Shop page (GET /api/products)...');
    const r2 = await fetch(`${baseUrl}/api/products`);
    const refreshedShopItems = await r2.json();
    const updatedPrd1 = refreshedShopItems.find((p) => p.id === 'PRD-001');
    assert(updatedPrd1, 'PRD-001 must still exist on public shop');
    assert.strictEqual(updatedPrd1.price, 29999, 'Public shop must immediately render new price ₹29,999');
    console.log('✅ QA PASS: Refreshing Shop page displays the new price ₹29,999!');

    // ---------------------------------------------------------
    // STEP 3: Toggle Active to FALSE in Admin -> Ensure disappears from Shop
    // ---------------------------------------------------------
    console.log('\nStep 3: Toggling Active to FALSE for PRD-001 via Admin PATCH API...');
    const toggleRes = await fetch(`${baseUrl}/api/admin/products/PRD-001`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ active: false }),
    });
    assert.strictEqual(toggleRes.status, 200);
    const toggleData = await toggleRes.json();
    assert.strictEqual(toggleData.product.active, false);
    console.log('✅ Admin PATCH set active to false.');

    console.log('Refreshing Public Shop page (GET /api/products)...');
    const r3 = await fetch(`${baseUrl}/api/products`);
    const shopItemsAfterHide = await r3.json();
    const hiddenItem = shopItemsAfterHide.find((p) => p.id === 'PRD-001');
    assert(!hiddenItem, 'PRD-001 must NOT appear in public shop when active is false');
    console.log('✅ QA PASS: Item disappeared immediately from public Shop!');

    // ---------------------------------------------------------
    // STEP 4: Add a new product in Admin -> Ensure it appears in Shop
    // ---------------------------------------------------------
    console.log('\nStep 4: Adding a new product via Admin POST API...');
    const newProductData = {
      name: 'Dell Precision 5550 Mobile Workstation',
      category: 'Laptops',
      price: 85000,
      condition: 'Refurbished',
      description: 'Intel Core i7 10th Gen, 32GB RAM, 1TB NVMe SSD, NVIDIA Quadro T1000.',
      imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45',
      stockStatus: 'In Stock',
      warranty: '1-Year Warranty',
    };

    const createRes = await fetch(`${baseUrl}/api/admin/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(newProductData),
    });
    assert.strictEqual(createRes.status, 201);
    const createData = await createRes.json();
    assert(createData.product && createData.product.id);
    const newId = createData.product.id;
    console.log(`✅ Admin POST created product ID: ${newId} (Name: ${createData.product.name})`);

    console.log('Refreshing Public Shop page (GET /api/products)...');
    const r4 = await fetch(`${baseUrl}/api/products`);
    const shopItemsAfterAdd = await r4.json();
    const createdItemOnShop = shopItemsAfterAdd.find((p) => p.id === newId);
    assert(createdItemOnShop, `Newly added product ${newId} must appear on public shop`);
    assert.strictEqual(createdItemOnShop.price, 85000);
    assert.strictEqual(createdItemOnShop.name, 'Dell Precision 5550 Mobile Workstation');
    console.log('✅ QA PASS: New product appears immediately in public Shop!');

    // ---------------------------------------------------------
    // STEP 5: Category & Filter Verification
    // ---------------------------------------------------------
    console.log('\nStep 5: Testing Category API filtering (/api/products?category=Laptops)...');
    const rCat = await fetch(`${baseUrl}/api/products?category=Laptops`);
    const laptopItems = await rCat.json();
    assert(laptopItems.length > 0);
    assert(laptopItems.every((p) => p.category.toLowerCase() === 'laptops'), 'Only Laptops returned');
    console.log(`✅ Category filter returned ${laptopItems.length} laptops.`);

    console.log('Testing Condition API filtering (/api/products?condition=New)...');
    const rCond = await fetch(`${baseUrl}/api/products?condition=New`);
    const newItems = await rCond.json();
    assert(newItems.every((p) => p.condition.toLowerCase() === 'new'), 'Only New items returned');
    console.log(`✅ Condition filter returned ${newItems.length} New items.`);

    // ---------------------------------------------------------
    // STEP 6: Clean Up Test Data
    // ---------------------------------------------------------
    console.log('\nStep 6: Cleaning up test product...');
    await fetch(`${baseUrl}/api/admin/products/${newId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    // Restore PRD-001 to active true and price 28500
    await fetch(`${baseUrl}/api/admin/products/PRD-001`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ active: true, price: 28500 }),
    });

    console.log('\n========================================================');
    console.log('🎉 ALL FINAL QA CHECKS PASSED WITH 100% SUCCESS!');
    console.log('========================================================');
  } finally {
    await closeServer();
  }
}

runQA().catch(async (err) => {
  console.error('QA Failure:', err);
  await closeServer();
  process.exit(1);
});
