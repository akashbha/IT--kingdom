/**
 * IT Kingdom Bengaluru — Dual-Recipient Transactional Email Engine
 *
 * Rules:
 * 1. For every event: send branded HTML + text to customer AND alert to SHOP_NOTIFY_EMAILS.
 * 2. If customer has no email, notify shop and log 'customer_email_missing'.
 * 3. Save to database/Sheets FIRST, email SECOND. Email failure NEVER blocks or fails requests.
 * 4. Retry once on failure; log each attempt to AuditLogs.
 * 5. NO PRICES ANYWHERE in customer or admin email bodies.
 */

import nodemailer from 'nodemailer';
import { mutationService } from './mutationService.js';

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'itkingdom.support.in@gmail.com';
export const SENDER_EMAIL = process.env.SENDER_EMAIL || 'itkingdom.support.in@gmail.com';
const SITE_URL = (process.env.VITE_SITE_URL || process.env.SITE_URL || 'https://itkingdom.in').replace(/\/+$/, '');

export function getShopNotifyEmails() {
  const envEmails = process.env.SHOP_NOTIFY_EMAILS || process.env.ADMIN_EMAIL || 'itkingdom.support.in@gmail.com';
  return envEmails
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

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

  if (host && user && pass) {
    emailDiagnosis.driver = 'smtp';
    try {
      smtpTransporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
        tls: { rejectUnauthorized: false },
      });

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
    }
  } else {
    emailDiagnosis.driver = 'dry-run';
  }
}

initializeTransporter();

/**
 * Underlying single email dispatch with one retry on failure
 */
export async function sendEmail({ to, subject, html, text, replyTo, template = 'GENERAL' }) {
  if (!to || (Array.isArray(to) && to.length === 0)) {
    return { success: false, error: 'Recipient email missing' };
  }

  const recipients = Array.isArray(to) ? to : [to];

  async function attemptSend() {
    if (emailDiagnosis.driver === 'smtp' && smtpTransporter) {
      const info = await smtpTransporter.sendMail({
        from: `"IT Kingdom Bengaluru" <${SENDER_EMAIL}>`,
        to: recipients.join(', '),
        replyTo: replyTo || SENDER_EMAIL,
        subject,
        html,
        text: text || '',
      });
      return { success: true, provider: 'smtp', id: info.messageId };
    }

    // Simulated / dry-run dispatch
    console.info(`[Email Dry-Run] To: ${recipients.join(', ')} | Subject: "${subject}"`);
    return {
      success: true,
      provider: 'dry-run',
      note: 'Simulated send (Configure SMTP in .env for live dispatch)',
    };
  }

  let result = null;
  try {
    result = await attemptSend();
  } catch (firstErr) {
    console.warn(`[Email] First attempt failed for [${template} to ${recipients.join(', ')}], retrying once:`, firstErr.message);
    try {
      await new Promise((r) => setTimeout(r, 1000));
      result = await attemptSend();
    } catch (retryErr) {
      result = { success: false, provider: emailDiagnosis.driver, error: retryErr.message };
    }
  }

  if (result.success) {
    emailDiagnosis.lastSuccessfulSend = { to: recipients, template, at: new Date().toISOString() };
  } else {
    emailDiagnosis.lastFailure = { to: recipients, template, error: result.error, at: new Date().toISOString() };
  }

  mutationService.logAudit({
    actorEmail: SENDER_EMAIL,
    action: 'EMAIL_SEND',
    entityType: 'Email',
    entityId: recipients.join(', '),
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
 * 1. Repair Booking Created
 */
export async function sendBookingConfirmation(booking) {
  const trackingUrl = `${SITE_URL}/track/${booking.tokenId}`;
  const subjectCustomer = `[IT Kingdom] Service Token ${booking.tokenId} Confirmed`;
  const subjectOwner = `🚨 [New Repair Booking] ${booking.tokenId} - ${booking.customerName} (${booking.deviceType})`;
  const cleanPhone = String(booking.phone || '').replace(/\D/g, '').slice(-10);

  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
      <div style="border-bottom: 2px solid #0059bb; padding-bottom: 16px; margin-bottom: 20px;">
        <h2 style="color: #0059bb; margin: 0; font-size: 22px;">IT Kingdom Bengaluru</h2>
        <p style="color: #64748b; margin: 4px 0 0 0; font-size: 13px;">Hardware Repair &amp; Chip-Level Diagnostics Desk</p>
      </div>

      <p style="font-size: 15px; color: #1e293b;">Hello <strong>${booking.customerName}</strong>,</p>
      <p style="font-size: 14px; color: #475569; line-height: 1.6;">
        Your service request has been registered on our bench workbench. Our team will contact you shortly to coordinate diagnostics and pickup.
      </p>

      <div style="background: #f8fafc; border: 1px dashed #0059bb; border-radius: 8px; padding: 16px; text-align: center; margin: 24px 0;">
        <span style="display: block; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 1px;">Service Tracking Token</span>
        <span style="display: block; font-size: 26px; font-weight: 800; color: #0059bb; font-family: monospace; margin-top: 6px;">${booking.tokenId}</span>
      </div>

      <table style="width: 100%; font-size: 13px; color: #334155; margin-bottom: 24px; border-collapse: collapse;">
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;">Device:</td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600;">${booking.deviceType} ${booking.brandModel ? `(${booking.brandModel})` : ''}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;">Reported Issue:</td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">${booking.issueDescription}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;">Service Mode:</td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">${booking.serviceType}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Status:</td><td style="padding: 8px 0; font-weight: 700; color: #0284c7;">${booking.status || 'New'}</td></tr>
      </table>

      <div style="text-align: center; margin: 24px 0;">
        <a href="${trackingUrl}" style="background: #0059bb; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 14px; display: inline-block;">
          Track Status Online &rarr;
        </a>
      </div>

      <p style="font-size: 13px; color: #475569; text-align: center;">
        Our team will contact you shortly. Need quick support? Call or WhatsApp us at +91 9620969619.
      </p>

      <p style="font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 16px; margin-top: 30px;">
        IT Kingdom · Hoysala Circle, Kengeri, Bengaluru 560060 · Mon-Sun 10:00-21:30
      </p>
    </div>
  `;

  const customerText = `IT Kingdom Bengaluru - Service Token ${booking.tokenId}\n\nHello ${booking.customerName},\nYour service request has been logged. Our team will contact you shortly.\n\nToken: ${booking.tokenId}\nDevice: ${booking.deviceType} (${booking.brandModel || ''})\nIssue: ${booking.issueDescription}\nTrack online: ${trackingUrl}\nPhone/WhatsApp: +91 9620969619`;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">New Repair Booking Submitted</h3>
      <p><strong>Token:</strong> <code>${booking.tokenId}</code></p>
      <p><strong>Customer:</strong> ${booking.customerName} (<a href="tel:${cleanPhone}">Call ${booking.phone}</a> | <a href="https://wa.me/91${cleanPhone}">WhatsApp Customer</a>)</p>
      <p><strong>Email:</strong> ${booking.email || 'None Provided'}</p>
      <p><strong>Address:</strong> ${booking.address || 'N/A'}</p>
      <p><strong>Device:</strong> ${booking.deviceType} - ${booking.brandModel || 'Unspecified'}</p>
      <p><strong>Issue:</strong> ${booking.issueDescription}</p>
      <p><strong>Service Mode:</strong> ${booking.serviceType}</p>
      <p><a href="${SITE_URL}/admin?tab=repairs&token=${booking.tokenId}" style="background: #0059bb; color: #fff; padding: 8px 16px; border-radius: 4px; text-decoration: none;">Open in Admin Workbench</a></p>
    </div>
  `;

  const ownerText = `New Repair Booking: ${booking.tokenId}\nCustomer: ${booking.customerName} (${booking.phone})\nDevice: ${booking.deviceType} - ${booking.brandModel}\nIssue: ${booking.issueDescription}\nAdmin: ${SITE_URL}/admin`;

  if (booking.email) {
    sendEmail({
      to: booking.email,
      subject: subjectCustomer,
      html: customerHtml,
      text: customerText,
      template: 'BOOKING_CUSTOMER',
    }).catch(() => {});
  } else {
    mutationService.logAudit({
      actorEmail: SENDER_EMAIL,
      action: 'customer_email_missing',
      entityType: 'Booking',
      entityId: booking.tokenId,
      details: { token: booking.tokenId, phone: booking.phone },
    }).catch(() => {});
  }

  sendEmail({
    to: getShopNotifyEmails(),
    subject: subjectOwner,
    html: ownerHtml,
    text: ownerText,
    replyTo: booking.email || undefined,
    template: 'BOOKING_OWNER',
  }).catch(() => {});
}

/**
 * 2. Status Change Email
 */
export async function sendStatusChangeEmail(booking, oldStatus, newStatus, note = '') {
  const trackingUrl = `${SITE_URL}/track/${booking.tokenId}`;
  const subjectCustomer = `[IT Kingdom] Update on Service Token ${booking.tokenId}: ${newStatus}`;
  const subjectOwner = `ℹ️ [Status Update] ${booking.tokenId}: ${oldStatus} ➔ ${newStatus}`;
  const cleanPhone = String(booking.phone || '').replace(/\D/g, '').slice(-10);

  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
      <div style="border-bottom: 2px solid #0059bb; padding-bottom: 12px; margin-bottom: 16px;">
        <h2 style="color: #0059bb; margin: 0; font-size: 20px;">IT Kingdom Bench Update</h2>
      </div>

      <p style="font-size: 14px; color: #1e293b;">Hello <strong>${booking.customerName}</strong>,</p>
      <p style="font-size: 14px; color: #475569;">
        Your service ticket <strong>${booking.tokenId}</strong> (${booking.deviceType}) has a status update:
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

      <p style="font-size: 13px; color: #475569; text-align: center;">
        Our team will contact you shortly. Reach us at +91 9620969619 for queries.
      </p>
    </div>
  `;

  const customerText = `IT Kingdom Bench Update: Token ${booking.tokenId}\n\nStatus: ${newStatus}\n${note ? `Note: ${note}\n` : ''}Track live: ${trackingUrl}\nPhone/WhatsApp: +91 9620969619`;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">Booking Status Updated</h3>
      <p><strong>Token:</strong> ${booking.tokenId}</p>
      <p><strong>Customer:</strong> ${booking.customerName} (<a href="tel:${cleanPhone}">Call ${booking.phone}</a> | <a href="https://wa.me/91${cleanPhone}">WhatsApp</a>)</p>
      <p><strong>Transition:</strong> ${oldStatus} &rarr; <strong>${newStatus}</strong></p>
      ${note ? `<p><strong>Note:</strong> ${note}</p>` : ''}
      <p><a href="${SITE_URL}/admin?tab=repairs&token=${booking.tokenId}">Open in Admin</a></p>
    </div>
  `;

  if (booking.email) {
    sendEmail({
      to: booking.email,
      subject: subjectCustomer,
      html: customerHtml,
      text: customerText,
      template: 'STATUS_CHANGE_CUSTOMER',
    }).catch(() => {});
  } else {
    mutationService.logAudit({
      actorEmail: SENDER_EMAIL,
      action: 'customer_email_missing',
      entityType: 'BookingStatus',
      entityId: booking.tokenId,
      details: { token: booking.tokenId, status: newStatus },
    }).catch(() => {});
  }

  sendEmail({
    to: getShopNotifyEmails(),
    subject: subjectOwner,
    html: ownerHtml,
    text: `Booking ${booking.tokenId} changed to ${newStatus}`,
    replyTo: booking.email || undefined,
    template: 'STATUS_CHANGE_OWNER',
  }).catch(() => {});
}

/**
 * 3. Desktop Quote Submitted
 */
export async function sendDesktopQuoteAlert(quote) {
  const subjectCustomer = `We received your custom PC request — ${quote.quoteId}`;
  const subjectOwner = `New PC quote — ${quote.quoteId} — ${quote.customerName}`;
  const cleanPhone = String(quote.phone || '').replace(/\D/g, '').slice(-10);
  const waUrl = `https://wa.me/919620969619?text=${encodeURIComponent(`Hi IT Kingdom, regarding my custom PC quote ${quote.quoteId}`)}`;
  const trackUrl = `${SITE_URL}/track/${quote.quoteId}`;
  const adminUrl = `${SITE_URL}/admin?tab=quotes&id=${quote.quoteId}`;

  const comps = quote.components || {};
  const compItems = Object.entries(comps)
    .filter(([_, val]) => Boolean(val && String(val).trim()))
    .map(([key, val]) => `<li style="margin-bottom: 4px;"><strong>${key.toUpperCase()}:</strong> ${val}</li>`)
    .join('');

  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
      <div style="border-bottom: 2px solid #0059bb; padding-bottom: 16px; margin-bottom: 20px;">
        <h2 style="color: #0059bb; margin: 0; font-size: 22px;">IT Kingdom Bengaluru</h2>
        <p style="color: #64748b; margin: 4px 0 0 0; font-size: 13px;">Custom Desktop Engineering Desk</p>
      </div>

      <p style="font-size: 15px; color: #1e293b;">Hello <strong>${quote.customerName}</strong>,</p>
      <p style="font-size: 14px; color: #475569; line-height: 1.6;">
        We have received your custom desktop specification. Our hardware engineers are actively verifying component compatibility and component options. Our team will contact you shortly.
      </p>

      <div style="background: #f8fafc; border: 2px dashed #0059bb; border-radius: 10px; padding: 20px; text-align: center; margin: 24px 0;">
        <span style="font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600;">Your Quote Reference</span>
        <h1 style="margin: 8px 0; color: #0059bb; font-size: 28px; font-family: monospace;">${quote.quoteId}</h1>
      </div>

      <div style="background: #f1f5f9; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
        <h4 style="margin: 0 0 10px 0; color: #0f172a; font-size: 14px;">Build Overview</h4>
        <p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Use Case:</strong> ${quote.useCase}</p>
        <p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Quantity:</strong> ${quote.quantity || 1}</p>
        ${compItems ? `<ul style="margin: 10px 0 0 0; padding-left: 20px; font-size: 13px; color: #475569;">${compItems}</ul>` : ''}
      </div>

      <div style="text-align: center; margin: 24px 0;">
        <a href="${waUrl}" style="background: #25D366; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; margin-right: 10px;">
          💬 Message Shop on WhatsApp
        </a>
        <a href="${trackUrl}" style="background: #0059bb; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px; display: inline-block;">
          Track Quote &rarr;
        </a>
      </div>

      <p style="font-size: 13px; color: #475569; text-align: center;">
        Our team will contact you shortly. Call or WhatsApp: +91 9620969619.
      </p>
    </div>
  `;

  const customerText = `IT Kingdom Bengaluru - Custom PC Quote ${quote.quoteId}\n\nHello ${quote.customerName},\nYour request has been received. Our team will contact you shortly.\n\nQuote Reference: ${quote.quoteId}\nUse Case: ${quote.useCase}\nQuantity: ${quote.quantity || 1}\n\nTrack: ${trackUrl}\nWhatsApp: +91 9620969619`;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">New Custom Desktop Quote Request: ${quote.quoteId}</h3>
      <p><strong>Customer:</strong> ${quote.customerName} (<a href="tel:${cleanPhone}">Call ${quote.phone}</a> | <a href="https://wa.me/91${cleanPhone}">WhatsApp</a>)</p>
      <p><strong>Email:</strong> ${quote.email || 'None'}</p>
      <p><strong>Company:</strong> ${quote.companyName || 'Individual'}</p>
      <p><strong>Location:</strong> ${quote.location || 'Bengaluru'}</p>
      <p><strong>GSTIN:</strong> ${quote.gstin || 'None'}</p>
      <p><strong>Use Case:</strong> ${quote.useCase}</p>
      <p><strong>Quantity:</strong> ${quote.quantity || 1}</p>
      <p><strong>Special Requirements:</strong> ${quote.specialRequirements || 'None'}</p>
      <ul>${compItems || '<li>Recommendation requested.</li>'}</ul>
      <p><a href="${adminUrl}" style="background: #0059bb; color: #fff; padding: 8px 16px; border-radius: 4px; text-decoration: none;">Open in Admin</a></p>
    </div>
  `;

  const ownerText = `New PC Quote ${quote.quoteId}\nCustomer: ${quote.customerName} (${quote.phone})\nUse Case: ${quote.useCase}\nAdmin: ${adminUrl}`;

  if (quote.email) {
    sendEmail({
      to: quote.email,
      subject: subjectCustomer,
      html: customerHtml,
      text: customerText,
      template: 'QUOTE_CUSTOMER',
    }).catch(() => {});
  } else {
    mutationService.logAudit({
      actorEmail: SENDER_EMAIL,
      action: 'customer_email_missing',
      entityType: 'DesktopQuote',
      entityId: quote.quoteId,
      details: { quoteId: quote.quoteId },
    }).catch(() => {});
  }

  sendEmail({
    to: getShopNotifyEmails(),
    subject: subjectOwner,
    html: ownerHtml,
    text: ownerText,
    replyTo: quote.email || undefined,
    template: 'QUOTE_OWNER',
  }).catch(() => {});
}

/**
 * 4. Desktop Quote Status Change
 */
export async function sendDesktopQuoteStatusChangeEmail(quote, oldStatus, newStatus, note = '') {
  const subjectCustomer = `Update on your custom PC quotation — ${quote.quoteId}`;
  const subjectOwner = `Quote ${quote.quoteId} updated to ${newStatus}`;
  const cleanPhone = String(quote.phone || '').replace(/\D/g, '').slice(-10);
  const trackUrl = `${SITE_URL}/track/${quote.quoteId}`;
  const waUrl = `https://wa.me/919620969619?text=${encodeURIComponent(`Hi IT Kingdom, regarding quotation ${quote.quoteId}`)}`;

  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
      <h2 style="color: #0059bb; margin: 0 0 16px 0; font-size: 20px;">IT Kingdom Custom PC Desk</h2>
      <p style="font-size: 15px; color: #1e293b;">Hello <strong>${quote.customerName}</strong>,</p>
      <p style="font-size: 14px; color: #475569;">
        Your custom PC request <strong>${quote.quoteId}</strong> status has been updated:
      </p>

      <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 18px; margin: 20px 0;">
        <span style="font-size: 11px; color: #2563eb; text-transform: uppercase; font-weight: 700;">Current Status</span>
        <h3 style="margin: 4px 0 0 0; color: #1e40af; font-size: 20px;">${newStatus}</h3>
        ${note ? `<p style="margin: 8px 0 0 0; font-size: 13px; color: #1e3a8a;"><strong>Technician Note:</strong> ${note}</p>` : ''}
      </div>

      <div style="text-align: center; margin: 24px 0;">
        <a href="${waUrl}" style="background: #25D366; color: #ffffff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 13px; display: inline-block; margin-right: 8px;">
          💬 Message Shop on WhatsApp
        </a>
        <a href="${trackUrl}" style="background: #0059bb; color: #ffffff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 13px; display: inline-block;">
          View Online Timeline &rarr;
        </a>
      </div>

      <p style="font-size: 13px; color: #475569; text-align: center;">
        Our team will contact you shortly. Reach us at +91 9620969619.
      </p>
    </div>
  `;

  const customerText = `IT Kingdom Bengaluru - Quote Update ${quote.quoteId}\n\nStatus: ${newStatus}\n${note ? `Note: ${note}\n` : ''}Track: ${trackUrl}\nWhatsApp: +91 9620969619`;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">PC Quote Updated: ${quote.quoteId}</h3>
      <p><strong>Customer:</strong> ${quote.customerName} (<a href="tel:${cleanPhone}">Call ${quote.phone}</a> | <a href="https://wa.me/91${cleanPhone}">WhatsApp</a>)</p>
      <p><strong>Status Transition:</strong> ${oldStatus} &rarr; <strong>${newStatus}</strong></p>
      ${note ? `<p><strong>Note:</strong> ${note}</p>` : ''}
      <p><a href="${SITE_URL}/admin?tab=quotes&id=${quote.quoteId}">Open in Admin</a></p>
    </div>
  `;

  if (quote.email) {
    sendEmail({
      to: quote.email,
      subject: subjectCustomer,
      html: customerHtml,
      text: customerText,
      template: 'QUOTE_STATUS_CUSTOMER',
    }).catch(() => {});
  }

  sendEmail({
    to: getShopNotifyEmails(),
    subject: subjectOwner,
    html: ownerHtml,
    text: `PC Quote Updated ${quote.quoteId}: ${oldStatus} -> ${newStatus}`,
    replyTo: quote.email || undefined,
    template: 'QUOTE_STATUS_OWNER',
  }).catch(() => {});
}

/**
 * 5. General Lead / Contact / Area / Corporate Inquiry
 */
export async function sendLeadAlert(lead) {
  const token = lead.tokenId || lead._id;
  const subjectCustomer = `[IT Kingdom] We Received Your Inquiry`;
  const subjectOwner = `📩 [New Lead] ${lead.name} - ${lead.serviceCategory || 'General Inquiry'}`;
  const cleanPhone = String(lead.phone || '').replace(/\D/g, '').slice(-10);

  const customerHtml = `
    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; max-width: 600px; margin: 0 auto;">
      <h3 style="color: #0059bb; margin-top: 0;">Thank You for Contacting IT Kingdom Bengaluru</h3>
      <p>Hello <strong>${lead.name}</strong>,</p>
      <p>We have received your enquiry regarding <strong>${lead.serviceCategory || 'Hardware Services'}</strong>.</p>
      ${token ? `<p>Your reference token is: <strong>${token}</strong></p>` : ''}
      <p>Our team will contact you shortly to assist with your requirements.</p>
      <p style="margin-top: 20px; font-size: 13px; color: #64748b;">
        IT Kingdom · Kengeri, Bengaluru 560060 · Call / WhatsApp: +91 9620969619
      </p>
    </div>
  `;

  const customerText = `Thank you for contacting IT Kingdom Bengaluru.\n\nHello ${lead.name},\nWe have received your enquiry regarding ${lead.serviceCategory || 'Hardware Services'}.\nOur team will contact you shortly.\n\nPhone/WhatsApp: +91 9620969619`;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">New Customer Lead / Inquiry</h3>
      ${token ? `<p><strong>Token:</strong> <code>${token}</code></p>` : ''}
      <p><strong>Name:</strong> ${lead.name} (<a href="tel:${cleanPhone}">Call ${lead.phone}</a> | <a href="https://wa.me/91${cleanPhone}">WhatsApp</a>)</p>
      <p><strong>Email:</strong> ${lead.email || 'None'}</p>
      <p><strong>Category:</strong> ${lead.serviceCategory || 'General'}</p>
      <p><strong>Source:</strong> ${lead.source || 'website'}</p>
      <p><strong>Message:</strong></p>
      <blockquote style="background: #f8fafc; padding: 12px; border-left: 4px solid #0059bb;">${lead.message}</blockquote>
      <p><a href="${SITE_URL}/admin?tab=leads">Open in Admin Leads Workbench</a></p>
    </div>
  `;

  const ownerText = `New Lead: ${lead.name} (${lead.phone})\nCategory: ${lead.serviceCategory}\nMessage: ${lead.message}\nAdmin: ${SITE_URL}/admin`;

  if (lead.email) {
    sendEmail({
      to: lead.email,
      subject: subjectCustomer,
      html: customerHtml,
      text: customerText,
      template: 'LEAD_CUSTOMER',
    }).catch(() => {});
  } else {
    mutationService.logAudit({
      actorEmail: SENDER_EMAIL,
      action: 'customer_email_missing',
      entityType: 'Lead',
      entityId: lead._id,
      details: { phone: lead.phone, name: lead.name },
    }).catch(() => {});
  }

  sendEmail({
    to: getShopNotifyEmails(),
    subject: subjectOwner,
    html: ownerHtml,
    text: ownerText,
    replyTo: lead.email || undefined,
    template: 'LEAD_OWNER',
  }).catch(() => {});
}

/**
 * 6. Bench Job Notification
 */
export async function sendBenchJobNotification(booking, stage, benchNotes = '') {
  const subjectCustomer = `[IT Kingdom] Bench Job Update for Token ${booking.tokenId}: ${stage}`;
  const subjectOwner = `🔧 [Bench Job] ${booking.tokenId} - Stage: ${stage}`;
  const cleanPhone = String(booking.phone || '').replace(/\D/g, '').slice(-10);

  const customerHtml = `
    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">Bench Workshop Update</h3>
      <p>Hello <strong>${booking.customerName}</strong>,</p>
      <p>Your repair service token <strong>${booking.tokenId}</strong> is at bench stage: <strong>${stage}</strong>.</p>
      ${benchNotes ? `<p><strong>Technician Observations:</strong> ${benchNotes}</p>` : ''}
      <p>Our team will contact you shortly.</p>
      <p><a href="${SITE_URL}/track/${booking.tokenId}">Track Progress Online</a></p>
    </div>
  `;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">Bench Job Action</h3>
      <p><strong>Token:</strong> ${booking.tokenId}</p>
      <p><strong>Customer:</strong> ${booking.customerName} (<a href="tel:${cleanPhone}">Call</a> | <a href="https://wa.me/91${cleanPhone}">WhatsApp</a>)</p>
      <p><strong>Stage:</strong> ${stage}</p>
      <p><strong>Bench Notes:</strong> ${benchNotes || 'None'}</p>
    </div>
  `;

  if (booking.email) {
    sendEmail({
      to: booking.email,
      subject: subjectCustomer,
      html: customerHtml,
      text: `Bench stage update for token ${booking.tokenId}: ${stage}`,
      template: 'BENCH_JOB_CUSTOMER',
    }).catch(() => {});
  }

  sendEmail({
    to: getShopNotifyEmails(),
    subject: subjectOwner,
    html: ownerHtml,
    text: `Bench Job ${booking.tokenId} updated to ${stage}`,
    replyTo: booking.email || undefined,
    template: 'BENCH_JOB_OWNER',
  }).catch(() => {});
}

/**
 * Test runner: Exercises email templates for admin verification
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

  const r1 = await sendEmail({
    to: testRecipient,
    subject: '[IT Kingdom Verification] Test Booking Confirmation',
    html: `<p>Verification test for booking ${dummyBooking.tokenId}. Our team will contact you shortly.</p>`,
    text: `Verification test for booking ${dummyBooking.tokenId}. Our team will contact you shortly.`,
    template: 'TEST_BOOKING',
  });
  results.push({ template: 'BOOKING_CONFIRMATION', ...r1 });

  const r2 = await sendEmail({
    to: testRecipient,
    subject: '[IT Kingdom Verification] Test Status Change',
    html: `<p>Verification test for status change: Under Inspection &rarr; Completed</p>`,
    text: `Verification test for status change: Under Inspection -> Completed`,
    template: 'TEST_STATUS',
  });
  results.push({ template: 'STATUS_CHANGE', ...r2 });

  const r3 = await sendEmail({
    to: getShopNotifyEmails(),
    subject: '🚨 [IT Kingdom Verification] Test Owner Alert Probe',
    html: `<p>Admin owner alert probe sent to ${getShopNotifyEmails().join(', ')}</p>`,
    text: `Admin owner alert probe sent to ${getShopNotifyEmails().join(', ')}`,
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
    shopNotifyEmails: getShopNotifyEmails(),
  };
}
