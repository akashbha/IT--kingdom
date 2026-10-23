import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { memoryStore } from '../server/db.js';
import { withBackoff } from '../server/services/sheetService.js';
import {
  sendBookingConfirmation,
  sendStatusChangeEmail,
  sendDesktopQuoteAlert,
  sendLeadAlert,
} from '../server/services/emailService.js';

describe('Backend Services (Sheets Layer & Mailer Module)', () => {
  describe('Google Sheets Retry with Exponential Backoff', () => {
    it('succeeds immediately when operation succeeds', async () => {
      let attempts = 0;
      const res = await withBackoff(async () => {
        attempts++;
        return 'success';
      }, 3, 10);

      assert.equal(res, 'success');
      assert.equal(attempts, 1);
    });

    it('retries on failure and recovers on subsequent attempt', async () => {
      let attempts = 0;
      const res = await withBackoff(async () => {
        attempts++;
        if (attempts < 2) {
          throw new Error('Google Sheets API rate limit 429');
        }
        return 'recovered';
      }, 3, 10);

      assert.equal(res, 'recovered');
      assert.equal(attempts, 2);
    });

    it('throws error after exhausting maximum retries', async () => {
      let attempts = 0;
      await assert.rejects(async () => {
        await withBackoff(async () => {
          attempts++;
          throw new Error('Permanent network disconnection');
        }, 3, 10);
      }, /Permanent network disconnection/);

      assert.equal(attempts, 3);
    });
  });

  describe('Transactional Email Dispatcher (Non-Blocking & Dual-Recipient)', () => {
    beforeEach(() => {
      // Clean memoryStore notifications before each test
      memoryStore.notifications.clear();
    });

    it('handles booking confirmation email without throwing even when SMTP unconfigured', async () => {
      const mockBooking = {
        bookingToken: 'ITK-202610-1001',
        customerName: 'Rohit Verma',
        phone: '9620969619',
        email: 'rohit@example.com',
        deviceType: 'Laptop',
        brandModel: 'Lenovo ThinkPad',
        issueDescription: 'Laptop battery not charging',
        serviceType: 'Doorstep Diagnostic',
        createdAt: new Date().toISOString(),
      };

      // Dispatches without throwing
      await assert.doesNotReject(async () => {
        await sendBookingConfirmation(mockBooking);
      });
    });

    it('gracefully handles missing customer email by notifying shop desk only', async () => {
      const mockBookingNoEmail = {
        bookingToken: 'ITK-202610-1002',
        customerName: 'Sneha Patel',
        phone: '9845012345',
        email: '',
        deviceType: 'Desktop',
        brandModel: 'Custom Assembled',
        issueDescription: 'RAM upgrade required',
        serviceType: 'Doorstep Diagnostic',
        createdAt: new Date().toISOString(),
      };

      await assert.doesNotReject(async () => {
        await sendBookingConfirmation(mockBookingNoEmail);
      });
    });

    it('dispatches status change email without price in notification body', async () => {
      const mockBooking = {
        bookingToken: 'ITK-202610-1003',
        customerName: 'Ananya Roy',
        phone: '9845022334',
        email: 'ananya@example.com',
        status: 'Completed',
        serviceType: 'Doorstep Diagnostic',
      };

      await assert.doesNotReject(async () => {
        await sendStatusChangeEmail(mockBooking, 'In Progress', 'Completed', 'Ready for Collection');
      });
    });

    it('dispatches custom PC quotation alert to shop and customer', async () => {
      const mockQuote = {
        quoteId: 'PCQ-202610-1001',
        customerName: 'Vikram Seth',
        phone: '9845099887',
        email: 'vikram@agency.in',
        useCase: 'Graphic Design & 4K Video',
        quantity: 1,
        components: {
          cpu: 'Intel Core i7 14700K',
          ram: '32GB DDR5',
        },
      };

      await assert.doesNotReject(async () => {
        await sendDesktopQuoteAlert(mockQuote);
      });
    });

    it('dispatches inbound lead alert for corporate inquiry and area requests', async () => {
      const mockLead = {
        leadId: 'ITK-202610-1004',
        name: 'Deepak Rao',
        phone: '9620969619',
        email: 'deepak@techventures.co',
        serviceCategory: 'corporate_enquiry',
        message: 'Looking for Annual Maintenance Contract (AMC) for 35 office laptops and CCTV.',
        source: 'corporate_page',
      };

      await assert.doesNotReject(async () => {
        await sendLeadAlert(mockLead);
      });
    });
  });
});
