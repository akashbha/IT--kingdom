import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BookingSchema,
  DesktopQuoteSchema,
  LeadSchema,
  LoginSchema,
  UpdateStatusSchema,
} from '../server/middleware/validate.js';

describe('Zod Validation Schemas', () => {
  describe('BookingSchema', () => {
    it('accepts valid booking request', () => {
      const valid = {
        customerName: 'Aarav Sharma',
        phone: '9845012345',
        email: 'aarav@example.com',
        address: 'Kengeri, Bengaluru',
        deviceType: 'Laptop',
        brandModel: 'Dell XPS 15',
        issueDescription: 'Laptop screen flickering and thermal shutdown after 10 mins',
        serviceType: 'Doorstep Diagnostic',
      };
      const result = BookingSchema.safeParse(valid);
      assert.equal(result.success, true);
    });

    it('rejects short issue description', () => {
      const invalid = {
        customerName: 'Aarav Sharma',
        phone: '9845012345',
        issueDescription: 'bad',
      };
      const result = BookingSchema.safeParse(invalid);
      assert.equal(result.success, false);
      assert.match(result.error.issues[0].message, /at least 5 characters/i);
    });

    it('rejects invalid phone number', () => {
      const invalid = {
        customerName: 'Aarav Sharma',
        phone: '123',
        issueDescription: 'Laptop keyboard keys not working properly',
      };
      const result = BookingSchema.safeParse(invalid);
      assert.equal(result.success, false);
    });
  });

  describe('DesktopQuoteSchema', () => {
    it('accepts valid desktop quote request', () => {
      const valid = {
        customerName: 'Pooja Hegde',
        phone: '9845098765',
        email: 'pooja@company.com',
        companyName: 'Studio Tech',
        location: 'RR Nagar 560098',
        useCase: 'Video Editing & 3D Rendering',
        quantity: 2,
        components: {
          cpu: 'AMD Ryzen 9 7900X',
          ram: '64GB DDR5',
          storage: '2TB NVMe Gen4',
        },
        specialRequirements: 'Need liquid cooling and ultra-silent cabinet fans',
      };
      const result = DesktopQuoteSchema.safeParse(valid);
      assert.equal(result.success, true);
    });

    it('rejects quote request without use case', () => {
      const invalid = {
        customerName: 'Pooja Hegde',
        phone: '9845098765',
        useCase: '',
      };
      const result = DesktopQuoteSchema.safeParse(invalid);
      assert.equal(result.success, false);
    });
  });

  describe('LeadSchema', () => {
    it('accepts valid general inquiry or area request', () => {
      const valid = {
        name: 'Karthik Rao',
        phone: '9620969619',
        email: 'karthik@example.com',
        serviceCategory: 'area_request',
        message: 'Please expand doorstep pickup service to Kengeri Satellite Town ward 159.',
        source: 'area_request_modal',
      };
      const result = LeadSchema.safeParse(valid);
      assert.equal(result.success, true);
    });

    it('rejects lead without minimum message', () => {
      const invalid = {
        name: 'Karthik Rao',
        phone: '9620969619',
        message: 'hi',
      };
      const result = LeadSchema.safeParse(invalid);
      assert.equal(result.success, false);
    });
  });

  describe('LoginSchema', () => {
    it('accepts email and password login', () => {
      const valid = {
        email: 'admin@itkingdom.in',
        password: 'SecurePassword123!',
      };
      const result = LoginSchema.safeParse(valid);
      assert.equal(result.success, true);
    });

    it('accepts Google credential token', () => {
      const valid = {
        googleCredential: 'mock-google-id-token-header-payload-signature',
      };
      const result = LoginSchema.safeParse(valid);
      assert.equal(result.success, true);
    });

    it('rejects empty credentials', () => {
      const invalid = {};
      const result = LoginSchema.safeParse(invalid);
      assert.equal(result.success, false);
    });
  });

  describe('UpdateStatusSchema', () => {
    it('accepts valid status change with notes and notify flag', () => {
      const valid = {
        status: 'In Progress',
        notes: 'Technician bench inspection started. Motherboard voltage rails nominal.',
        assignee: 'Senior Tech Anand',
        notifyCustomer: true,
      };
      const result = UpdateStatusSchema.safeParse(valid);
      assert.equal(result.success, true);
    });

    it('rejects missing status', () => {
      const invalid = {
        notes: 'Some notes',
      };
      const result = UpdateStatusSchema.safeParse(invalid);
      assert.equal(result.success, false);
    });
  });
});
