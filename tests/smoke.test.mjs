import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../server/app.js';
import { memoryStore } from '../server/db.js';

describe('End-to-End Form Smoke Tests & Public Tracker', () => {
  let server;
  let baseUrl;

  before(async () => {
    // Start server on ephemeral port for tests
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

  it('GET /api/health returns safe health payload without exposing secrets or sheet IDs', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.status, 'healthy');
    assert.equal(body.db, 'Google Sheets API v4');
    assert.equal(typeof body.sheetConfigured, 'boolean');
    assert.equal(typeof body.memoryCache, 'object');
    // Ensure secrets are never exposed in healthcheck
    assert.equal(body.sheetId, undefined);
    assert.equal(body.privateKey, undefined);
    assert.equal(body.credentials, undefined);
  });

  describe('Form 1: repair_booking (POST /api/bookings)', () => {
    it('saves booking, generates ITK- token, and stores in database', async () => {
      const payload = {
        customerName: 'Sanjay Dutt',
        phone: '9845011223',
        email: 'sanjay@example.com',
        address: 'Kengeri Satellite Town, Bengaluru 560060',
        deviceType: 'Laptop',
        brandModel: 'Dell Inspiron 15',
        issueDescription: 'Laptop keyboard keys sticking and thermal fan high pitch noise',
        serviceType: 'Doorstep Diagnostic',
        website: '', // honeypot empty
      };

      const res = await fetch(`${baseUrl}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.match(data.bookingToken, /^ITK-\d{6}-\d{4}$/);

      // Verify saved in memory store
      const saved = memoryStore.bookings.get(data.bookingToken);
      assert.ok(saved);
      assert.equal(saved.customerName, 'Sanjay Dutt');
      assert.equal(saved.status, 'New');
    });

    it('rejects spam bot submissions when honeypot field is filled', async () => {
      const botPayload = {
        customerName: 'Spam Bot',
        phone: '9845011223',
        issueDescription: 'Spam issue message for diagnostic test',
        website: 'https://spam-marketing-url.com',
      };

      const res = await fetch(`${baseUrl}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(botPayload),
      });

      assert.equal(res.status, 400);
      const data = await res.json();
      assert.equal(data.success, false);
      assert.match(data.error, /invalid submission/i);
    });
  });

  describe('Form 2: desktop_quote (POST /api/desktop-quotes)', () => {
    it('saves custom PC quotation request and returns PCQ- token', async () => {
      const payload = {
        customerName: 'Meera Nambiar',
        phone: '9620969619',
        email: 'meera@architects.in',
        companyName: 'Nambiar Design Studio',
        location: 'Ullal 560056',
        useCase: 'AutoCAD & 3D Architectural Rendering',
        quantity: 3,
        components: {
          cpu: 'AMD Ryzen 9 7900X',
          ram: '64GB DDR5',
          storage: '2TB NVMe',
          gpu: 'NVIDIA RTX 4070 12GB',
        },
        specialRequirements: 'Need dual HDMI display outputs and 3-year on-site component warranty',
        website: '',
      };

      const res = await fetch(`${baseUrl}/api/desktop-quotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.match(data.quoteId, /^PCQ-\d{6}-\d{4}$/);

      // Verify saved in memory store
      const saved = memoryStore.quotes.get(data.quoteId);
      assert.ok(saved);
      assert.equal(saved.customerName, 'Meera Nambiar');
      assert.equal(saved.status, 'Under Review');
    });
  });

  describe('Form 3: corporate_enquiry (POST /api/leads)', () => {
    it('saves corporate enquiry and returns ITK- tracking token', async () => {
      const payload = {
        name: 'Arjun Menon',
        phone: '9845077665',
        email: 'arjun@techstart.io',
        serviceCategory: 'corporate_enquiry',
        message: 'Requesting Annual Maintenance Contract (AMC) for 25 developer workstations.',
        source: 'corporate_page',
        website: '',
      };

      const res = await fetch(`${baseUrl}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.match(data.leadId, /^(ITK-\d{6}-\d{4}|LEAD-B2B-\d+)$/);
    });
  });

  describe('Form 4: area_request (POST /api/leads)', () => {
    it('saves unlisted service area coverage request', async () => {
      const payload = {
        name: 'Farhan Akhtar',
        phone: '9845055443',
        email: 'farhan@example.com',
        serviceCategory: 'area_request',
        message: 'Please provide doorstep laptop pickup service in Kumbalgodu Industrial Area 560074.',
        source: 'area_request_modal',
        website: '',
      };

      const res = await fetch(`${baseUrl}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.equal(data.success, true);
    });
  });

  describe('Form 5: contact_message (POST /api/leads)', () => {
    it('saves general customer contact inquiry', async () => {
      const payload = {
        name: 'Geetha Swaminathan',
        phone: '9620969619',
        email: 'geetha@example.com',
        serviceCategory: 'contact_message',
        message: 'Inquiring about CCTV installation and remote mobile viewing setup for independent house in Nagarabhavi.',
        source: 'contact_page',
        website: '',
      };

      const res = await fetch(`${baseUrl}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.equal(data.success, true);
    });
  });

  describe('Form 6: quote_request (POST /api/leads)', () => {
    it('saves product hardware quotation request', async () => {
      const payload = {
        name: 'Naveen Kumar',
        phone: '9845033221',
        email: 'naveen@example.com',
        serviceCategory: 'quote_request',
        message: 'Product inquiry for 32GB DDR4 SO-DIMM RAM and 1TB NVMe Gen4 SSD.',
        source: 'shop_modal',
        website: '',
      };

      const res = await fetch(`${baseUrl}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.equal(data.success, true);
    });
  });

  describe('Public Tracker: GET /api/bookings/track/:token', () => {
    it('returns public timeline ONLY: zero price, zero internal notes, zero customer PII', async () => {
      // Create a booking with technician notes and customer details
      const token = 'ITK-202610-9999';
      memoryStore.bookings.set(token, {
        bookingToken: token,
        customerName: 'Private Customer Full Name',
        phone: '9845099887',
        email: 'confidential@customer.com',
        deviceType: 'Laptop',
        brandModel: 'MacBook Air M2',
        issueDescription: 'Battery service warning',
        serviceType: 'Doorstep Diagnostic',
        status: 'In Progress',
        technicianNotes: 'Secret internal bench diagnostic note: power rail flux cleaned',
        statusHistory: [
          { status: 'Received', at: new Date().toISOString() },
          { status: 'In Progress', at: new Date().toISOString(), note: 'Diagnostic assessment underway' },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const res = await fetch(`${baseUrl}/api/bookings/track/${token}`);
      assert.equal(res.status, 200);
      const data = await res.json();

      assert.equal(data.success, true);
      assert.equal(data.bookingToken, token);
      assert.equal(data.status, 'In Progress');
      assert.equal(data.deviceType, 'Laptop');
      assert.ok(Array.isArray(data.timeline));

      // STRICT PRIVACY & NO-PRICE VERIFICATION:
      // Price fields must be completely absent or undefined
      assert.equal(data.price, undefined);
      assert.equal(data.estimatedTotal, undefined);
      assert.equal(data.estimatedCost, undefined);
      assert.equal(data.finalCost, undefined);
      assert.equal(data.amount, undefined);

      // Customer PII must be completely absent or redacted
      assert.equal(data.customerName, undefined);
      assert.equal(data.email, undefined);
      assert.equal(data.phone, undefined);
      assert.equal(data.address, undefined);

      // Internal technician bench notes must never leak
      assert.equal(data.technicianNotes, undefined);
    });

    it('verifies optional 4-digit mobile verification when provided', async () => {
      const token = 'ITK-202610-9999';
      // 9845099887 ends with 9887
      const resMatch = await fetch(`${baseUrl}/api/bookings/track/${token}?phoneLast4=9887`);
      assert.equal(resMatch.status, 200);

      // Incorrect 4 digits rejected
      const resMismatch = await fetch(`${baseUrl}/api/bookings/track/${token}?phoneLast4=1111`);
      assert.equal(resMismatch.status, 403);
    });
  });
});
