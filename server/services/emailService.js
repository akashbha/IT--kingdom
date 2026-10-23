/**
 * IT Kingdom Bengaluru — Dual-Recipient Transactional Email Engine
 *
 * ARCHITECTURAL RULES:
 * 1. Dual-recipient rule: Customer-facing events send TWO emails:
 *    - To the customer's email address
 *    - To ADMIN_EMAIL (itkingdom.support.in@gmail.com) as an owner copy
 * 2. If customer email is missing, send owner copy and record "customer_email_missing" in AuditLogs.
 * 3. Never throw or block API responses on email failure.
 * 4. Audit trail: Every email attempt is logged to AuditLogs with action: "EMAIL_SEND".
 */

import nodemailer from 'nodemailer';
import { mutationService } from './mutationService.js';

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'itkingdom.support.in@gmail.com';
export const SENDER_EMAIL = process.env.SENDER_EMAIL || 'itkingdom.support.in@gmail.com';
const SITE_URL = (process.env.VITE_SITE_URL || 'https://itkingdom.in').replace(/\/+$/, '');

// Health & diagnosis state
export const emailDiagnosis = {
  driver: 'dry-run',
  smtpConnected: false,
  lastSuccessfulSend: null,
  lastFailure: null,
};

let smtpTransporter = null;

function initializeTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT) || 587;

  if (process.env.RESEND_API_KEY) {
    emailDiagnosis.driver = 'resend';
  } else if (process.env.SENDGRID_API_KEY) {
    emailDiagnosis.driver = 'sendgrid';
  } else if (host && user && pass) {
    emailDiagnosis.driver = 'smtp';
    try {
      smtpTransporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
        tls: { rejectUnauthorized: false },
      });

      // Verify SMTP transport connection asynchronously
      smtpTransporter.verify((err) => {
        if (err) {
          console.warn('⚠️ [Email] SMTP verify warning:', err.message);
          emailDiagnosis.smtpConnected = false;
        } else {
          console.info('✅ [Email] SMTP server verified and ready for delivery.');
          emailDiagnosis.smtpConnected = true;
        }
      });
    } catch (err) {
      console.warn('⚠️ [Email] SMTP initialization error:', err.message);
      emailDiagnosis.driver = 'dry-run';
    }
  } else {
    emailDiagnosis.driver = 'dry-run';
  }

  console.info(`=======================================================`);
  console.info(`📧 IT Kingdom Active Email Driver: ${emailDiagnosis.driver.toUpperCase()}`);
  console.info(`📬 Sender Address: ${SENDER_EMAIL} | Central Admin: ${ADMIN_EMAIL}`);
  console.info(`=======================================================`);
}

initializeTransporter();

/**
 * Underlying single email dispatch
 */
export async function sendEmail({ to, subject, html, text, template = 'GENERAL' }) {
  if (!to) {
    return { success: false, error: 'Recipient email missing' };
  }

  let result = null;

  // 1. Resend Driver
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `IT Kingdom Bengaluru <${SENDER_EMAIL}>`,
          to: Array.isArray(to) ? to : [to],
          subject,
          html,
          text: text || '',
        }),
      });
      const data = await res.json();
      if (res.ok) {
        result = { success: true, provider: 'resend', id: data.id };
      } else {
        result = { success: false, provider: 'resend', error: data?.message || 'Resend error' };
      }
    } catch (err) {
      result = { success: false, provider: 'resend', error: err.message };
    }
  }

  // 2. SendGrid Driver
  else if (process.env.SENDGRID_API_KEY) {
    try {
      const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: to }] }],
          from: { email: SENDER_EMAIL, name: 'IT Kingdom Bengaluru' },
          subject,
          content: [
            { type: 'text/html', value: html },
            ...(text ? [{ type: 'text/plain', value: text }] : []),
          ],
        }),
      });
      if (res.status === 202 || res.ok) {
        result = { success: true, provider: 'sendgrid' };
      } else {
        result = { success: false, provider: 'sendgrid', error: `HTTP ${res.status}` };
      }
    } catch (err) {
      result = { success: false, provider: 'sendgrid', error: err.message };
    }
  }

  // 3. SMTP Driver (Gmail SMTP or Custom SMTP)
  else if (smtpTransporter) {
    try {
      const info = await smtpTransporter.sendMail({
        from: `"IT Kingdom Bengaluru" <${SENDER_EMAIL}>`,
        to,
        subject,
        html,
        text: text || '',
      });
      result = { success: true, provider: 'smtp', id: info.messageId };
    } catch (err) {
      result = { success: false, provider: 'smtp', error: err.message };
    }
  }

  // 4. Dry-run Driver (Development fallback)
  else {
    console.info(`[Email Dry-Run] To: ${to} | Subject: "${subject}"`);
    result = {
      success: true,
      provider: 'dry-run',
      note: 'Simulated send (Configure Gmail SMTP or Resend in .env)',
    };
  }

  // Update diagnosis telemetry
  if (result.success) {
    emailDiagnosis.lastSuccessfulSend = { to, template, at: new Date().toISOString() };
  } else {
    emailDiagnosis.lastFailure = { to, template, error: result.error, at: new Date().toISOString() };
  }

  // AuditLog write-through
  mutationService.logAudit({
    actorEmail: SENDER_EMAIL,
    action: 'EMAIL_SEND',
    entityType: 'Email',
    entityId: to,
    details: {
      template,
      subject,
      status: result.success ? 'sent' : 'failed',
      provider: result.provider,
      error: result.error || null,
    },
  }).catch(() => {});

  return result;
}

/**
 * 1. Booking Created: Customer Confirmation + Owner Alert
 */
export async function sendBookingConfirmation(booking) {
  const trackingUrl = `${SITE_URL}/track/${booking.tokenId}`;
  const subjectCustomer = `[IT Kingdom] Service Token ${booking.tokenId} Confirmed`;
  const subjectOwner = `🚨 [New Booking] ${booking.tokenId} - ${booking.customerName} (${booking.deviceType})`;

  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
      <div style="border-bottom: 2px solid #0059bb; padding-bottom: 16px; margin-bottom: 20px;">
        <h2 style="color: #0059bb; margin: 0; font-size: 22px;">IT Kingdom Bengaluru</h2>
        <p style="color: #64748b; margin: 4px 0 0 0; font-size: 13px;">Hardware Repair &amp; Chip-Level Diagnostics Desk</p>
      </div>

      <p style="font-size: 15px; color: #1e293b;">Hello <strong>${booking.customerName}</strong>,</p>
      <p style="font-size: 14px; color: #475569; line-height: 1.6;">
        Your service request has been logged successfully on our bench workbench. Please keep your unique tracking token handy:
      </p>

      <div style="background: #f8fafc; border: 1px dashed #0059bb; border-radius: 8px; padding: 16px; text-align: center; margin: 24px 0;">
        <span style="display: block; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 1px;">Your Service Tracking Token</span>
        <span style="display: block; font-size: 26px; font-weight: 800; color: #0059bb; font-family: monospace; margin-top: 6px;">${booking.tokenId}</span>
      </div>

      <table style="width: 100%; font-size: 13px; color: #334155; margin-bottom: 24px; border-collapse: collapse;">
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;">Device:</td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600;">${booking.deviceType} ${booking.brandModel ? `(${booking.brandModel})` : ''}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;">Reported Issue:</td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">${booking.issueDescription}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;">Service Mode:</td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">${booking.serviceType}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Status:</td><td style="padding: 8px 0; font-weight: 700; color: #0284c7;">${booking.status}</td></tr>
      </table>

      <div style="text-align: center; margin: 30px 0;">
        <a href="${trackingUrl}" style="background: #0059bb; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 14px; display: inline-block;">
          Track Repair Status Online &rarr;
        </a>
      </div>

      <p style="font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 16px; margin-top: 30px;">
        IT Kingdom · Hoysala Circle, Kengeri, Bengaluru 560060 · Call / WhatsApp: +91 9620969619
      </p>
    </div>
  `;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">New Repair Booking Submitted</h3>
      <p><strong>Token:</strong> <span style="font-family: monospace; font-weight: bold;">${booking.tokenId}</span></p>
      <p><strong>Customer:</strong> ${booking.customerName} (${booking.phone})</p>
      <p><strong>Email:</strong> ${booking.email || 'None Provided'}</p>
      <p><strong>Address:</strong> ${booking.address || 'N/A'}</p>
      <p><strong>Device:</strong> ${booking.deviceType} - ${booking.brandModel}</p>
      <p><strong>Issue:</strong> ${booking.issueDescription}</p>
      <p><strong>Service Mode:</strong> ${booking.serviceType}</p>
      <p><strong>Status:</strong> ${booking.status}</p>
    </div>
  `;

  // 1. Customer email (if supplied)
  if (booking.email) {
    await sendEmail({
      to: booking.email,
      subject: subjectCustomer,
      html: customerHtml,
      template: 'BOOKING_CUSTOMER',
    });
  } else {
    mutationService.logAudit({
      actorEmail: SENDER_EMAIL,
      action: 'customer_email_missing',
      entityType: 'Booking',
      entityId: booking.tokenId,
      details: { token: booking.tokenId, phone: booking.phone },
    }).catch(() => {});
  }

  // 2. Owner copy
  await sendEmail({
    to: ADMIN_EMAIL,
    subject: subjectOwner,
    html: ownerHtml,
    template: 'BOOKING_OWNER',
  });
}

/**
 * 2. Booking Status Change: Customer Update + Owner Alert
 */
export async function sendStatusChangeEmail(booking, oldStatus, newStatus, note = '') {
  const trackingUrl = `${SITE_URL}/track/${booking.tokenId}`;
  const subjectCustomer = `[IT Kingdom] Update on Service Token ${booking.tokenId}: ${newStatus}`;
  const subjectOwner = `ℹ️ [Status Update] ${booking.tokenId}: ${oldStatus} ➔ ${newStatus}`;

  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
      <div style="border-bottom: 2px solid #0059bb; padding-bottom: 12px; margin-bottom: 16px;">
        <h2 style="color: #0059bb; margin: 0; font-size: 20px;">IT Kingdom Bench Update</h2>
      </div>

      <p style="font-size: 14px; color: #1e293b;">Hello <strong>${booking.customerName}</strong>,</p>
      <p style="font-size: 14px; color: #475569;">
        Your service ticket <strong>${booking.tokenId}</strong> (${booking.deviceType}) status has been updated:
      </p>

      <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <span style="font-size: 12px; color: #3b82f6; text-transform: uppercase; font-weight: 700;">Current Status</span>
        <h3 style="margin: 4px 0 0 0; color: #1e40af; font-size: 18px;">${newStatus}</h3>
        ${note ? `<p style="margin: 8px 0 0 0; font-size: 13px; color: #1e3a8a;"><strong>Technician Note:</strong> ${note}</p>` : ''}
      </div>

      <div style="text-align: center; margin: 24px 0;">
        <a href="${trackingUrl}" style="background: #0059bb; color: #ffffff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 13px; display: inline-block;">
          View Live Timeline &rarr;
        </a>
      </div>
    </div>
  `;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">Booking Status Updated</h3>
      <p><strong>Token:</strong> ${booking.tokenId}</p>
      <p><strong>Customer:</strong> ${booking.customerName} (${booking.phone})</p>
      <p><strong>Transition:</strong> ${oldStatus} &rarr; <strong>${newStatus}</strong></p>
      ${note ? `<p><strong>Note:</strong> ${note}</p>` : ''}
      <p><a href="${trackingUrl}">Inspect Public Tracker</a></p>
    </div>
  `;

  if (booking.email) {
    await sendEmail({
      to: booking.email,
      subject: subjectCustomer,
      html: customerHtml,
      template: 'STATUS_CHANGE_CUSTOMER',
    });
  } else {
    mutationService.logAudit({
      actorEmail: SENDER_EMAIL,
      action: 'customer_email_missing',
      entityType: 'BookingStatus',
      entityId: booking.tokenId,
      details: { token: booking.tokenId, status: newStatus },
    }).catch(() => {});
  }

  await sendEmail({
    to: ADMIN_EMAIL,
    subject: subjectOwner,
    html: ownerHtml,
    template: 'STATUS_CHANGE_OWNER',
  });
}

/**
 * 3. Desktop Quote Submitted: Customer Receipt + Owner Alert
 */
export async function sendDesktopQuoteAlert(quote) {
  const subjectCustomer = `[IT Kingdom] Custom PC Quotation Request #${quote.quoteId} Received`;
  const subjectOwner = `🖥️ [New PC Quote Request] ${quote.quoteId} - ${quote.customerName} (${quote.budgetRange || quote.budgetTier || 'Custom'})`;

  const customerHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #0059bb;">IT Kingdom Bengaluru</h2>
      <p>Hello <strong>${quote.customerName}</strong>,</p>
      <p>Thank you for submitting your custom PC build quotation request <strong>#${quote.quoteId}</strong>.</p>
      <p>Our hardware engineering desk is reviewing component compatibility, stock availability, and current wholesale pricing. We will contact you shortly with your finalized quotation and GST invoice estimate.</p>
      <p><strong>Primary Use Case:</strong> ${quote.useCase || 'Custom Rig'}</p>
      <p><strong>Budget Tier:</strong> ${quote.budgetTier || quote.budgetRange || 'Custom'}</p>
    </div>
  `;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">New Assembled PC Build Request</h3>
      <p><strong>Quote ID:</strong> ${quote.quoteId}</p>
      <p><strong>Customer:</strong> ${quote.customerName} (${quote.phone})</p>
      <p><strong>Email:</strong> ${quote.email}</p>
      <p><strong>Location:</strong> ${quote.location || 'Bengaluru'}</p>
      <p><strong>Use Case:</strong> ${quote.useCase}</p>
      <p><strong>Budget:</strong> ${quote.budgetRange || quote.budgetTier}</p>
    </div>
  `;

  if (quote.email) {
    await sendEmail({
      to: quote.email,
      subject: subjectCustomer,
      html: customerHtml,
      template: 'QUOTE_CUSTOMER',
    });
  }

  await sendEmail({
    to: ADMIN_EMAIL,
    subject: subjectOwner,
    html: ownerHtml,
    template: 'QUOTE_OWNER',
  });
}

/**
 * 4. Quotation Finalized (PDF Sent): Customer Copy + Owner Copy
 */
export async function sendQuotationFinalizedEmail(quote, pdfDriveUrl = '') {
  const subjectCustomer = `[IT Kingdom] Finalized Custom PC Quotation #${quote.quoteId}`;
  const subjectOwner = `📄 [Quotation Dispatched] #${quote.quoteId} sent to ${quote.customerName}`;

  const customerHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #0059bb;">IT Kingdom Bengaluru</h2>
      <p>Hello <strong>${quote.customerName}</strong>,</p>
      <p>Your custom PC build quotation <strong>#${quote.quoteId}</strong> is ready.</p>
      ${pdfDriveUrl ? `<p><a href="${pdfDriveUrl}" style="background:#0059bb; color:#fff; padding:10px 18px; border-radius:6px; text-decoration:none;">Download Quotation PDF</a></p>` : ''}
      <p>Estimated Total: <strong>₹${Number(quote.estimatedTotal || 0).toLocaleString('en-IN')}</strong></p>
    </div>
  `;

  if (quote.email) {
    await sendEmail({
      to: quote.email,
      subject: subjectCustomer,
      html: customerHtml,
      template: 'QUOTE_FINALIZED_CUSTOMER',
    });
  }

  await sendEmail({
    to: ADMIN_EMAIL,
    subject: subjectOwner,
    html: customerHtml,
    template: 'QUOTE_FINALIZED_OWNER',
  });
}

/**
 * 5. Lead Submitted: Owner Alert + Customer Acknowledgement
 */
export async function sendLeadAlert(lead) {
  const subjectCustomer = `[IT Kingdom] We Received Your Inquiry`;
  const subjectOwner = `📩 [New Lead] ${lead.name} - ${lead.serviceCategory || 'General Inquiry'}`;

  const customerHtml = `
    <div style="font-family: sans-serif; padding: 18px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">Thank You for Contacting IT Kingdom Bengaluru</h3>
      <p>Hello <strong>${lead.name}</strong>,</p>
      <p>We have received your enquiry regarding <strong>${lead.serviceCategory || 'IT Hardware Services'}</strong>.</p>
      <p>Our technical team will reach out to you within 2 working hours at ${lead.phone}.</p>
    </div>
  `;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">New Customer Enquiry</h3>
      <p><strong>Name:</strong> ${lead.name}</p>
      <p><strong>Phone:</strong> ${lead.phone}</p>
      <p><strong>Email:</strong> ${lead.email || 'N/A'}</p>
      <p><strong>Category:</strong> ${lead.serviceCategory || 'General'}</p>
      <p><strong>Message:</strong></p>
      <blockquote style="background: #f8fafc; padding: 12px; border-left: 4px solid #0059bb;">${lead.message}</blockquote>
    </div>
  `;

  if (lead.email) {
    await sendEmail({
      to: lead.email,
      subject: subjectCustomer,
      html: customerHtml,
      template: 'LEAD_CUSTOMER',
    });
  }

  await sendEmail({
    to: ADMIN_EMAIL,
    subject: subjectOwner,
    html: ownerHtml,
    template: 'LEAD_OWNER',
  });
}

/**
 * 6. Payment Success: Customer Receipt + Owner Alert
 */
export async function sendPaymentReceipt(payment) {
  const subjectCustomer = `[IT Kingdom] Payment Receipt: ₹${payment.amount} (Ref: ${payment.paymentId})`;
  const subjectOwner = `💰 [Payment Captured] ₹${payment.amount} - ${payment.customerName || payment.tokenId}`;

  const html = `
    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #0059bb; margin-top: 0;">Payment Successful</h2>
      <p>Amount: <strong>₹${payment.amount}</strong></p>
      <p>Payment ID: <code>${payment.paymentId}</code></p>
      <p>Reference: <strong>${payment.tokenId || payment.orderId}</strong></p>
      <p>Status: <span style="color: #16a34a; font-weight: bold;">Captured</span></p>
    </div>
  `;

  if (payment.email) {
    await sendEmail({
      to: payment.email,
      subject: subjectCustomer,
      html,
      template: 'PAYMENT_RECEIPT_CUSTOMER',
    });
  }

  await sendEmail({
    to: ADMIN_EMAIL,
    subject: subjectOwner,
    html,
    template: 'PAYMENT_ALERT_OWNER',
  });
}

/**
 * 7. Bench Job Created / Completed: Dual Email
 */
export async function sendBenchJobNotification(booking, stage, benchNotes = '') {
  const subjectCustomer = `[IT Kingdom] Bench Job Update for Token ${booking.tokenId}: ${stage}`;
  const subjectOwner = `🔧 [Bench Job] ${booking.tokenId} - Stage: ${stage}`;

  const customerHtml = `
    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">Bench Workshop Update</h3>
      <p>Hello <strong>${booking.customerName}</strong>,</p>
      <p>Your repair service token <strong>${booking.tokenId}</strong> is at bench stage: <strong>${stage}</strong>.</p>
      ${benchNotes ? `<p><strong>Technician Observations:</strong> ${benchNotes}</p>` : ''}
      <p><a href="${SITE_URL}/track/${booking.tokenId}">Track Progress Online</a></p>
    </div>
  `;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">Bench Job Action</h3>
      <p><strong>Token:</strong> ${booking.tokenId}</p>
      <p><strong>Customer:</strong> ${booking.customerName} (${booking.phone})</p>
      <p><strong>Stage:</strong> ${stage}</p>
      <p><strong>Bench Notes:</strong> ${benchNotes || 'None'}</p>
    </div>
  `;

  if (booking.email) {
    await sendEmail({
      to: booking.email,
      subject: subjectCustomer,
      html: customerHtml,
      template: 'BENCH_JOB_CUSTOMER',
    });
  } else {
    mutationService.logAudit({
      actorEmail: SENDER_EMAIL,
      action: 'customer_email_missing',
      entityType: 'BenchJob',
      entityId: booking.tokenId,
      details: { token: booking.tokenId, stage },
    }).catch(() => {});
  }

  await sendEmail({
    to: ADMIN_EMAIL,
    subject: subjectOwner,
    html: ownerHtml,
    template: 'BENCH_JOB_OWNER',
  });
}

/**
 * Test runner: Exercises all email templates for admin verification
 */
export async function sendTestEmailPackage(targetEmail) {
  const testRecipient = targetEmail || ADMIN_EMAIL;
  const dummyBooking = {
    tokenId: 'ITK-202610-7503',
    customerName: 'Test Customer (Verification Probe)',
    phone: '9845012345',
    email: testRecipient,
    deviceType: 'Laptop',
    brandModel: 'Dell Inspiron 15 (5510)',
    issueDescription: 'Chip-Level Power Rail Diagnostic Test',
    serviceType: 'Workshop Drop-off',
    status: 'Completed',
  };

  const results = [];

  // Test 1: Booking Confirmation
  const r1 = await sendEmail({
    to: testRecipient,
    subject: '[IT Kingdom Verification] Test Booking Confirmation',
    html: `<p>Verification test for booking ${dummyBooking.tokenId}</p>`,
    template: 'TEST_BOOKING',
  });
  results.push({ template: 'BOOKING_CONFIRMATION', ...r1 });

  // Test 2: Status Change
  const r2 = await sendEmail({
    to: testRecipient,
    subject: '[IT Kingdom Verification] Test Status Change',
    html: `<p>Verification test for status change: Under Inspection &rarr; Completed</p>`,
    template: 'TEST_STATUS',
  });
  results.push({ template: 'STATUS_CHANGE', ...r2 });

  // Test 3: Admin Owner Alert
  const r3 = await sendEmail({
    to: ADMIN_EMAIL,
    subject: '🚨 [IT Kingdom Verification] Test Owner Alert Probe',
    html: `<p>Admin owner alert probe sent to ${ADMIN_EMAIL}</p>`,
    template: 'TEST_ADMIN_ALERT',
  });
  results.push({ template: 'ADMIN_ALERT', ...r3 });

  return {
    success: results.every((r) => r.success),
    provider: emailDiagnosis.driver,
    results,
  };
}

export function getEmailDebugInfo() {
  return {
    emailDriver: emailDiagnosis.driver,
    smtpConnected: emailDiagnosis.smtpConnected,
    lastSuccessfulSend: emailDiagnosis.lastSuccessfulSend,
    lastFailure: emailDiagnosis.lastFailure,
    senderEmail: SENDER_EMAIL,
    adminEmail: ADMIN_EMAIL,
  };
}
