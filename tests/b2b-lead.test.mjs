import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../server/app.js';
import { memoryStore } from '../server/db.js';
import { B2BLeadSchema } from '../server/middleware/validate.js';
import { sendB2BLeadAlert } from '../server/services/emailService.js';

describe('Corporate B2B Consultation & Lead Integration', () => {
  let server;
  let baseUrl;

  before(async () => {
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

  describe('B2BLeadSchema Validation', () => {
    it('validates a complete and correct B2B submission payload', () => {
      const validPayload = {
        companyName: 'Infosys BPM Limited',
        contactName: 'Naveen Rao',
        email: 'naveen.rao@infosys.com',
        phone: '9845012345',
        requirementType: 'Bulk Hardware Procurement (Laptops / Desktops / Printers)',
        projectDetails: 'Need 50 ThinkPad T14 Gen 4 laptops for newly hired engineering team.',
        website: '',
      };

      const result = B2BLeadSchema.safeParse(validPayload);
      assert.equal(result.success, true);
    });

    it('rejects short company name or short contact name', () => {
      const invalid = {
        companyName: 'A',
        contactName: 'B',
        email: 'naveen@example.com',
        phone: '9845012345',
        requirementType: 'IT Asset Management',
        projectDetails: 'Need certified recycling for 20 old desktop systems.',
      };

      const result = B2BLeadSchema.safeParse(invalid);
      assert.equal(result.success, false);
      const errors = result.error.issues.map((i) => i.path[0]);
      assert.ok(errors.includes('companyName'));
      assert.ok(errors.includes('contactName'));
    });

    it('rejects non-10-digit phone number', () => {
      const invalid = {
        companyName: 'Acme Pvt Ltd',
        contactName: 'Rajesh Kumar',
        email: 'rajesh@acme.com',
        phone: '98450', // only 5 digits
        requirementType: 'Annual Maintenance Contracts (AMC)',
        projectDetails: 'Annual maintenance required for 40 office PCs and 3 network printers.',
      };

      const result = B2BLeadSchema.safeParse(invalid);
      assert.equal(result.success, false);
      assert.equal(result.error.issues[0].path[0], 'phone');
    });

    it('rejects short project details (< 10 chars)', () => {
      const invalid = {
        companyName: 'Acme Pvt Ltd',
        contactName: 'Rajesh Kumar',
        email: 'rajesh@acme.com',
        phone: '9845012345',
        requirementType: 'Annual Maintenance Contracts (AMC)',
        projectDetails: 'AMC need', // < 10 chars
      };

      const result = B2BLeadSchema.safeParse(invalid);
      assert.equal(result.success, false);
      assert.equal(result.error.issues[0].path[0], 'projectDetails');
    });
  });

  describe('POST /api/leads (with source: corporate_b2b)', () => {
    it('creates lead with LEAD-B2B- token, saves to memoryStore, and returns 201', async () => {
      const phone = `98${Math.floor(10000000 + Math.random() * 90000000)}`;
      const payload = {
        companyName: 'Wipro Digital Enterprises',
        contactName: 'Priya Sundaram',
        name: 'Priya Sundaram',
        email: 'priya.sundaram@wipro.com',
        phone,
        requirementType: 'Annual Maintenance Contracts (AMC)',
        serviceCategory: 'Annual Maintenance Contracts (AMC)',
        projectDetails: 'Comprehensive AMC requested for 80 developer workstations in Koramangala.',
        message: 'Comprehensive AMC requested for 80 developer workstations in Koramangala.',
        source: 'corporate_b2b',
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
      assert.ok(data.leadId.startsWith('LEAD-B2B-'));
      assert.ok(data.message.includes('4 business hours'));

      // Check in-memory store Map
      const stored = Array.from(memoryStore.leads.values()).find((l) => l.tokenId === data.leadId);
      assert.ok(stored, 'Lead should be saved in memoryStore.leads');
      assert.equal(stored.source, 'corporate_b2b');
      assert.equal(stored.company, 'Wipro Digital Enterprises');
      assert.equal(stored.name, 'Priya Sundaram');
      assert.equal(stored.status, 'New');

      // Check notification created in memoryStore Map
      const notif = Array.from(memoryStore.notifications.values()).find((n) => n.title.includes(data.leadId));
      assert.ok(notif, 'Notification should be created for admin');
      assert.equal(notif.recipientRole, 'admin');
    });
  });

  describe('POST /api/leads/b2b (Direct Endpoint)', () => {
    it('successfully processes direct B2B lead submission', async () => {
      const phone = `97${Math.floor(10000000 + Math.random() * 90000000)}`;
      const payload = {
        companyName: 'Razorpay Software',
        contactName: 'Harish Varma',
        email: 'harish.varma@razorpay.com',
        phone,
        requirementType: 'IT Asset Management',
        projectDetails: 'End of lifecycle decommission and NIST-compliant wiping for 35 MacBooks.',
        website: '',
      };

      const res = await fetch(`${baseUrl}/api/leads/b2b`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.ok(data.leadId.startsWith('LEAD-B2B-'));

      const stored = Array.from(memoryStore.leads.values()).find((l) => l.tokenId === data.leadId);
      assert.ok(stored);
      assert.equal(stored.serviceCategory, 'IT Asset Management');
    });
  });

  describe('POST /api/b2b-lead (Alias Endpoint)', () => {
    it('accepts submission at alias endpoint route', async () => {
      const phone = `96${Math.floor(10000000 + Math.random() * 90000000)}`;
      const payload = {
        companyName: 'Flipkart Logistics Hub',
        contactName: 'Anil Desai',
        name: 'Anil Desai',
        email: 'anil.desai@flipkart.com',
        phone,
        requirementType: 'Bulk Hardware Procurement (Laptops / Desktops / Printers)',
        projectDetails: 'Procurement of 15 barcode thermal printers and 10 desktop setups.',
        source: 'corporate_b2b',
        website: '',
      };

      const res = await fetch(`${baseUrl}/api/b2b-lead`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.ok(data.leadId.startsWith('LEAD-B2B-'));
    });
  });

  describe('Dual Email Dispatch Service', () => {
    it('sendB2BLeadAlert executes cleanly without uncaught exception', async () => {
      const testLead = {
        _id: 'lead-test-b2b',
        tokenId: 'LEAD-B2B-9999',
        name: 'Enterprise Client',
        company: 'Test Org Pvt Ltd',
        phone: '9845099999',
        email: 'client@example.com',
        serviceCategory: 'Bulk Hardware Procurement (Laptops / Desktops / Printers)',
        message: 'Test requirement',
      };

      // Ensure calling the dual mailer doesn't crash even when SMTP is unconfigured or in test mode
      const result = await sendB2BLeadAlert({
        lead: testLead,
        companyName: testLead.company,
        contactName: testLead.name,
        email: testLead.email,
        phone: testLead.phone,
        requirementType: testLead.serviceCategory,
        projectDetails: 'Need 20 high-performance workstations with 32GB RAM.',
      });

      assert.ok(result);
      assert.equal(result.customerSent, true);
      assert.equal(result.adminSent, true);
    });
  });

  describe('Lead Status Mutation Lookup Flexibility', () => {
    it('updates lead status by phone number, tokenId, or _id without 404', async () => {
      const { mutationService } = await import('../server/services/mutationService.js');

      const lead = await mutationService.saveLead({
        _id: 'lead-b2b-status-test',
        tokenId: 'LEAD-B2B-1234',
        name: 'Status Test User',
        company: 'Flexible Lookups Ltd',
        phone: '9845011223',
        email: 'test@flexible.com',
        serviceCategory: 'IT Asset Management',
        message: 'Status check inquiry',
        status: 'New',
      });

      assert.ok(lead);
      assert.equal(lead.status, 'New');

      // Update via phone number
      const updatedByPhone = await mutationService.updateLead('9845011223', { status: 'In Review' });
      assert.ok(updatedByPhone, 'Lead should be found by phone number');
      assert.equal(updatedByPhone.status, 'In Review');

      // Update via tokenId
      const updatedByToken = await mutationService.updateLead('LEAD-B2B-1234', { status: 'Proposal Sent' });
      assert.ok(updatedByToken, 'Lead should be found by tokenId');
      assert.equal(updatedByToken.status, 'Proposal Sent');

      // Update via internal _id
      const updatedById = await mutationService.updateLead('lead-b2b-status-test', { status: 'Closed' });
      assert.ok(updatedById, 'Lead should be found by _id');
      assert.equal(updatedById.status, 'Closed');
    });
  });
});
