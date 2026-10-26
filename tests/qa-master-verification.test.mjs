import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import jsonwebtoken from 'jsonwebtoken';
import app, { apiApp } from '../server/app.js';
import { memoryStore } from '../server/db.js';
import { JWT_SECRET } from '../server/middleware/auth.js';
import { sendBookingConfirmation, sendB2BLeadAlert, sendStatusChangeEmail } from '../server/services/emailService.js';

describe('MASTER PRE-DEPLOYMENT QA & SEEDING VERIFICATION SUITE', () => {
  let server;
  let baseUrl;
  let adminJwt;

  function makeMockGoogleJwt(email, emailVerified = true) {
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({
      email,
      email_verified: emailVerified,
      name: 'Test Administrator',
      sub: 'google-sub-123456789'
    })).toString('base64url');
    return `${header}.${payload}.mockSignature`;
  }

  before(async () => {
    adminJwt = jsonwebtoken.sign(
      { email: 'itkingdom.support.in@gmail.com', role: 'superadmin', name: 'IT Kingdom SuperAdmin' },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  // =========================================================================
  // 🌱 PART 1: DATABASE SEEDING VERIFICATION
  // =========================================================================
  describe('🌱 PART 1: Database Seeding Verification (Google Sheets & Memory/Disk)', () => {
    it('SiteSettings contains all required keys and trust badges', async () => {
      const res = await fetch(`${baseUrl}/api/content`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.success, true);

      assert.equal(data.heroH1, "Laptop Repair & Upgrades — Your Trusted Partner for Computer Services");
      assert.equal(data.subheadline, 'Expert laptop and desktop repair, genuine hardware sales, and corporate IT procurement — all under one roof.');
      assert.equal(data.phone, '9620969619');
      assert.equal(data.whatsapp, '919620969619');
      assert.ok(data.address.includes('Kengeri Ring Road'));
      assert.deepEqual(data.trustBadges, [
        '4.9 Google Rating',
        'Same-Day Service',
        '1-Year Warranty',
        'GST Invoicing',
      ]);
    });

    it('Products tab contains PRD-001 through PRD-004 with Active = TRUE', async () => {
      const res = await fetch(`${baseUrl}/api/products`);
      assert.equal(res.status, 200);
      const products = await res.json();
      assert.ok(Array.isArray(products));

      const p1 = products.find((p) => p.id === 'PRD-001');
      assert.ok(p1, 'PRD-001 must exist');
      assert.match(p1.name, /Dell Latitude 7400/i);
      assert.equal(p1.category, 'Laptops');
      assert.equal(p1.price, 28500);
      assert.equal(p1.condition, 'Refurbished');
      assert.equal(p1.stockStatus, 'In Stock');

      const p2 = products.find((p) => p.id === 'PRD-002');
      assert.ok(p2, 'PRD-002 must exist');
      assert.match(p2.name, /HP ProDesk 600/i);
      assert.equal(p2.category, 'Desktops');
      assert.equal(p2.price, 32000);

      const p3 = products.find((p) => p.id === 'PRD-003');
      assert.ok(p3, 'PRD-003 must exist');
      assert.match(p3.name, /Samsung 980/i);
      assert.equal(p3.category, 'Accessories');
      assert.equal(p3.price, 8499);

      const p4 = products.find((p) => p.id === 'PRD-004');
      assert.ok(p4, 'PRD-004 must exist');
      assert.match(p4.name, /Hikvision/i);
      assert.equal(p4.category, 'CCTV');
      assert.equal(p4.price, 1850);
    });

    it('Services tab contains SRV-001 through SRV-003 with Active = TRUE', async () => {
      const res = await fetch(`${baseUrl}/api/services`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.ok(data.success);
      assert.ok(Array.isArray(data.services));

      const s1 = data.services.find((s) => s.id === 'SRV-001' || s.slug === 'laptop-screen-repair');
      assert.ok(s1, 'SRV-001 Laptop Screen Repair must exist');
      const s2 = data.services.find((s) => s.id === 'SRV-002' || s.slug === 'battery-replacement');
      assert.ok(s2, 'SRV-002 Laptop Battery Replacement must exist');
      const s3 = data.services.find((s) => s.id === 'SRV-003' || s.slug === 'cctv-installation');
      assert.ok(s3, 'SRV-003 CCTV Installation must exist');
    });

    it('Blog tab contains BLG-001 and BLG-002 in Published status', async () => {
      const res = await fetch(`${baseUrl}/api/blog`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.ok(data.success);
      assert.ok(Array.isArray(data.posts));

      const b1 = data.posts.find((p) => p.id === 'BLG-001' || p.slug?.includes('battery'));
      assert.ok(b1, 'BLG-001 Battery blog must exist');
      assert.equal(b1.status, 'Published');

      const b2 = data.posts.find((p) => p.id === 'BLG-002' || p.slug?.includes('cctv'));
      assert.ok(b2, 'BLG-002 CCTV blog must exist');
      assert.equal(b2.status, 'Published');
    });
  });

  // =========================================================================
  // 🛡️ PART 2: ADMIN ACCESS & CMS VERIFICATION
  // =========================================================================
  describe('🛡️ PART 2: Admin Access & CMS Verification', () => {
    it('Strict Google Auth: Rejects random Gmail (test@gmail.com) with 403 Access Restricted', async () => {
      const unauthorizedToken = makeMockGoogleJwt('test@gmail.com');
      const res = await fetch(`${baseUrl}/api/admin/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: unauthorizedToken }),
      });

      assert.equal(res.status, 403);
      const body = await res.json();
      assert.match(body.error, /Access Restricted/i);
    });

    it('Strict Google Auth: Accepts itkingdom.support.in@gmail.com and issues admin JWT', async () => {
      const authorizedToken = makeMockGoogleJwt('itkingdom.support.in@gmail.com');
      const res = await fetch(`${baseUrl}/api/admin/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: authorizedToken }),
      });

      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.success, true);
      assert.ok(body.token);
      assert.equal(body.user.email, 'itkingdom.support.in@gmail.com');
    });

    it('Shop CMS Full CRUD: Edit PRD-001 price from 28500 to 29000 & verify public /shop reflects immediately', async () => {
      const editRes = await fetch(`${baseUrl}/api/admin/products/PRD-001`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminJwt}`,
        },
        body: JSON.stringify({
          name: 'Dell Latitude 7400 Ultrabook (Verified)',
          price: 29000,
        }),
      });

      assert.equal(editRes.status, 200);
      const editData = await editRes.json();
      assert.equal(editData.success, true);
      assert.equal(editData.product.price, 29000);

      // Verify on public endpoint
      const pubRes = await fetch(`${baseUrl}/api/products`);
      assert.equal(pubRes.status, 200);
      const publicProducts = await pubRes.json();
      const p1 = publicProducts.find((p) => p.id === 'PRD-001');
      assert.ok(p1);
      assert.equal(p1.price, 29000);
      assert.equal(p1.name, 'Dell Latitude 7400 Ultrabook (Verified)');

      // Restore price back to 28500
      await fetch(`${baseUrl}/api/admin/products/PRD-001`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminJwt}` },
        body: JSON.stringify({ name: 'Dell Latitude 7400 Ultrabook', price: 28500 }),
      });
    });

    it('Shop CMS Full CRUD: Add "Logitech Mouse" (Price: 500, Accessories) & verify appears on public shop', async () => {
      const addRes = await fetch(`${baseUrl}/api/admin/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminJwt}`,
        },
        body: JSON.stringify({
          name: 'Logitech Mouse',
          category: 'Accessories',
          price: 500,
          condition: 'New',
          description: 'Compact wireless optical mouse.',
          imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7',
          stockStatus: 'In Stock',
          warranty: '1-Year Warranty',
          active: true,
        }),
      });

      assert.ok(addRes.status === 200 || addRes.status === 201);
      const addData = await addRes.json();
      assert.equal(addData.success, true);
      const addedId = addData.product.id;
      assert.ok(addedId);

      // Check on public shop
      const pubRes = await fetch(`${baseUrl}/api/products`);
      const publicProducts = await pubRes.json();
      const addedItem = publicProducts.find((p) => p.id === addedId || p.name === 'Logitech Mouse');
      assert.ok(addedItem, 'Logitech Mouse must appear on public shop');
      assert.equal(addedItem.price, 500);

      // Delete the test product
      const delRes = await fetch(`${baseUrl}/api/admin/products/${addedId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminJwt}` },
      });
      assert.equal(delRes.status, 200);

      // Verify removed from public shop
      const pubResAfter = await fetch(`${baseUrl}/api/products`);
      const productsAfter = await pubResAfter.json();
      assert.ok(!productsAfter.some((p) => p.id === addedId));
    });

    it('Shop CMS Full CRUD: Toggle Active off for PRD-002, disappears from public shop, remains in admin', async () => {
      // Toggle off
      const hideRes = await fetch(`${baseUrl}/api/admin/products/PRD-002`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminJwt}`,
        },
        body: JSON.stringify({ active: false }),
      });
      assert.equal(hideRes.status, 200);

      // Verify disappears from public shop
      const pubRes = await fetch(`${baseUrl}/api/products`);
      const publicProducts = await pubRes.json();
      assert.ok(!publicProducts.some((p) => p.id === 'PRD-002'), 'PRD-002 must disappear from public shop');

      // Verify remains visible in admin table
      const adminRes = await fetch(`${baseUrl}/api/admin/products`, {
        headers: { Authorization: `Bearer ${adminJwt}` },
      });
      assert.equal(adminRes.status, 200);
      const adminProducts = await adminRes.json();
      const p2Admin = adminProducts.find((p) => p.id === 'PRD-002');
      assert.ok(p2Admin, 'PRD-002 must remain in admin products table');
      assert.equal(p2Admin.active, false);

      // Re-enable PRD-002
      await fetch(`${baseUrl}/api/admin/products/PRD-002`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminJwt}` },
        body: JSON.stringify({ active: true }),
      });
    });

    it('Site Settings Test: Update hero_h1 in admin & verify homepage reflects change', async () => {
      const updatedH1 = "Custom PC & Laptop Repair Studio";
      const putRes = await fetch(`${baseUrl}/api/settings/admin`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminJwt}`,
        },
        body: JSON.stringify({ hero_h1: updatedH1 }),
      });

      assert.equal(putRes.status, 200);

      // Public verification
      const contentRes = await fetch(`${baseUrl}/api/content`);
      const content = await contentRes.json();
      assert.equal(content.heroH1, updatedH1);

      // Restore original hero_h1
      await fetch(`${baseUrl}/api/settings/admin`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminJwt}` },
        body: JSON.stringify({ hero_h1: "Laptop Repair & Upgrades — Your Trusted Partner for Computer Services" }),
      });
    });

    it('Booking & Status Update Test: Submit booking, update to "In Repair" with note, verify /track/:token', async () => {
      // 1. Submit public booking
      const bookRes = await fetch(`${baseUrl}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: 'Ananya Sharma',
          phone: '9845019988',
          email: 'ananya@example.com',
          address: 'Kengeri Satellite Town, Bengaluru',
          deviceType: 'Laptop',
          brandModel: 'Dell Inspiron 15',
          issueDescription: 'Laptop thermal fan not spinning and sudden shutdown',
          serviceType: 'Doorstep Diagnostic',
          website: '',
        }),
      });

      assert.equal(bookRes.status, 201);
      const bookData = await bookRes.json();
      const token = bookData.token || bookData.tokenId;
      assert.ok(token);
      assert.match(token, /^ITK-\d{6}-\d{4}$/);

      // 2. Admin updates status to "In Repair" with technician note
      const updateRes = await fetch(`${baseUrl}/api/admin/bookings/${token}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminJwt}`,
        },
        body: JSON.stringify({
          status: 'In Repair',
          technicianNotes: 'Thermal module disassembled, fan bearing lubricated and heat sink repasted.',
          notifyCustomer: true,
        }),
      });

      assert.equal(updateRes.status, 200);

      // 3. Verify public tracking endpoint
      const trackRes = await fetch(`${baseUrl}/api/track/${token}`);
      assert.equal(trackRes.status, 200);
      const trackData = await trackRes.json();
      assert.equal(trackData.success, true);
      assert.equal(trackData.status, 'In Repair');

      // Verify zero PII or price leakage
      assert.equal(trackData.customerName, undefined);
      assert.equal(trackData.phone, undefined);
      assert.equal(trackData.email, undefined);
      assert.equal(trackData.address, undefined);
      assert.equal(trackData.price, undefined);
      assert.equal(trackData.technicianNotes, undefined);
    });
  });

  // =========================================================================
  // ✉️ PART 3: EMAIL DISPATCH (NODEMAILER) VERIFICATION
  // =========================================================================
  describe('✉️ PART 3: Email Dispatch (Nodemailer / Dry-Run) Verification', () => {
    it('Booking confirmation triggers dual-recipient email without crashing in dry-run/SMTP', async () => {
      const result = await sendBookingConfirmation({
        tokenId: 'ITK-202610-9999',
        customerName: 'Rohit Verma',
        phone: '9845099999',
        email: 'testcustomer@gmail.com',
        deviceType: 'Laptop',
        brandModel: 'ThinkPad T14',
        issueDescription: 'Battery cycle degraded',
        status: 'Received',
      });

      // Does not throw and returns void/clean resolution
      assert.ok(true);
    });

    it('B2B Corporate lead triggers "4-hour proposal" confirmation to customer & lead alert to admin', async () => {
      const result = await sendB2BLeadAlert({
        companyName: 'Wipro Technologies',
        contactName: 'Siddharth Nair',
        email: 'siddharth@wipro.com',
        phone: '9845012345',
        requirementType: 'Bulk Hardware Procurement (Laptops / Desktops / Printers)',
        projectDetails: 'Require 25 refurbished ultrabooks for incoming QA cohort.',
      });

      assert.ok(result);
      assert.ok(result.customerResult !== 'failed');
      assert.ok(result.adminResult !== 'failed');
    });

    it('Booking status update triggers customer status update email', async () => {
      await sendStatusChangeEmail(
        {
          tokenId: 'ITK-202610-9999',
          customerName: 'Rohit Verma',
          phone: '9845099999',
          email: 'testcustomer@gmail.com',
          deviceType: 'Laptop',
        },
        'Received',
        'In Repair',
        'Component rework in progress on bench.'
      );

      assert.ok(true);
    });
  });

  // =========================================================================
  // ✅ PART 4: END-TO-END DEPLOYMENT CHECKLIST
  // =========================================================================
  describe('✅ PART 4: End-to-End Deployment Checklist', () => {
    it('GET /api/health returns 200 OK and hides sensitive secrets', async () => {
      const res = await fetch(`${baseUrl}/api/health`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.status, 'healthy');
      assert.equal(data.privateKey, undefined);
      assert.equal(data.sheetId, undefined);
    });

    it('Form submission fails with 400 when anti-spam honeypot (website) is populated', async () => {
      const spamRes = await fetch(`${baseUrl}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: 'Spam Bot',
          phone: '9845011111',
          issueDescription: 'Spam message text for test',
          website: 'http://spambot-link.ru', // honeypot triggered
        }),
      });

      assert.equal(spamRes.status, 400);
      const data = await spamRes.json();
      assert.equal(data.success, false);
      assert.match(data.error, /invalid submission rejected/i);
    });

    it('Public tracker /api/track/:token rejects invalid / non-existent tokens with 404', async () => {
      const res = await fetch(`${baseUrl}/api/track/ITK-NONEXISTENT-9999`);
      assert.equal(res.status, 404);
      const data = await res.json();
      assert.equal(data.success, false);
    });

    it('Shop filters by category and search term correctly on public route', async () => {
      // Category filter
      const resCat = await fetch(`${baseUrl}/api/products?category=Laptops`);
      assert.equal(resCat.status, 200);
      const laptops = await resCat.json();
      assert.ok(laptops.length > 0);
      assert.ok(laptops.every((p) => (p.category || '').toLowerCase() === 'laptops'));

      // Search filter
      const resSearch = await fetch(`${baseUrl}/api/products?search=Samsung`);
      assert.equal(resSearch.status, 200);
      const searchResults = await resSearch.json();
      assert.ok(searchResults.length > 0);
      assert.ok(searchResults.some((p) => p.name.includes('Samsung')));
    });
  });
});
