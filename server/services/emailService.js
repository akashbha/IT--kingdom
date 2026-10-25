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

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import { mutationService } from './mutationService.js';

const __emailFilename = fileURLToPath(import.meta.url);
const __emailDirname = path.dirname(__emailFilename);

dotenv.config({ path: path.resolve(__emailDirname, '..', '..', '.env') });
dotenv.config({ path: path.resolve(__emailDirname, '..', '..', 'frontend', '.env') });
dotenv.config();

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

export function isTestEnvironment() {
  return Boolean(
    process.env.NODE_ENV === 'test' ||
    process.env.MOCK_EMAIL === 'true' ||
    process.execArgv.some((a) => a.includes('--test')) ||
    process.argv.some((a) => a.includes('test') || a.includes('.test.'))
  );
}

export function initializeTransporter() {
  if (isTestEnvironment()) {
    emailDiagnosis.driver = 'dry-run';
    smtpTransporter = null;
    return;
  }

  if (process.env.RESEND_API_KEY) {
    emailDiagnosis.driver = 'resend';
    emailDiagnosis.smtpConnected = true;
    console.info('✅ [Email] Resend HTTPS API configured and ready for delivery.');
    return;
  }

  if (process.env.BREVO_API_KEY) {
    emailDiagnosis.driver = 'brevo';
    emailDiagnosis.smtpConnected = true;
    console.info('✅ [Email] Brevo HTTPS API configured and ready for delivery.');
    return;
  }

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
  if (isTestEnvironment()) {
    if (!to || (Array.isArray(to) && to.length === 0)) {
      return { success: false, error: 'Recipient email missing' };
    }
    const recipients = Array.isArray(to) ? to : [to];
    return {
      success: true,
      provider: 'dry-run',
      note: 'Simulated send in test environment',
    };
  }

  if (process.env.RESEND_API_KEY) {
    emailDiagnosis.driver = 'resend';
  } else if (process.env.BREVO_API_KEY) {
    emailDiagnosis.driver = 'brevo';
  } else if (!smtpTransporter && (process.env.SMTP_PASS || process.env.SMTP_USER)) {
    initializeTransporter();
  }

  if (!to || (Array.isArray(to) && to.length === 0)) {
    return { success: false, error: 'Recipient email missing' };
  }

  const recipients = Array.isArray(to) ? to : [to];

  async function attemptSend() {
    // 1. Resend HTTPS API (Port 443 — never blocked by cloud firewalls)
    if (process.env.RESEND_API_KEY) {
      const fromAddress = process.env.RESEND_FROM || 'IT Kingdom Bengaluru <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: recipients,
          reply_to: replyTo || SENDER_EMAIL,
          subject,
          html,
          text: text || '',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || `Resend API error (${res.status})`);
      }
      return { success: true, provider: 'resend', id: data.id };
    }

    // 2. Brevo HTTPS API (Port 443)
    if (process.env.BREVO_API_KEY) {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'IT Kingdom Bengaluru', email: SENDER_EMAIL },
          to: recipients.map((email) => ({ email })),
          replyTo: { email: replyTo || SENDER_EMAIL },
          subject,
          htmlContent: html,
          textContent: text || '',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Brevo API error (${res.status})`);
      }
      return { success: true, provider: 'brevo', id: data.messageId };
    }

    // 3. Fallback to direct SMTP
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
      note: 'Simulated send (Configure SMTP or RESEND_API_KEY in .env for live dispatch)',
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
 * 1. Repair Booking Created - Dual Email Dispatch
 */
export async function sendBookingConfirmation(booking) {
  const token = booking.tokenId || booking.Token || booking.bookingToken;
  const trackingUrl = `${SITE_URL}/track/${token}`;
  const subjectCustomer = `Booking Confirmed: ${token} — IT Kingdom Bengaluru`;
  const subjectOwner = `🚨 NEW BOOKING: ${token} — ${booking.customerName}`;
  const cleanPhone = String(booking.phone || '').replace(/\D/g, '').slice(-10);
  const deviceName = `${booking.deviceBrand || ''} ${booking.deviceType || 'Laptop'} ${booking.deviceModel || ''}`.trim() || booking.brandModel || 'Laptop';
  const issueSummary = booking.issueDescription || booking.symptoms || booking.serviceIssue || 'Hardware Diagnostic';

  // Professional Navy (#0A192F) & Brass (#D4AF37) Template
  const customerHtml = `
    <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.06);">
      <!-- Navy Header with Brass Accent -->
      <div style="background-color: #0A192F; padding: 28px 24px; text-align: center; border-bottom: 3px solid #D4AF37;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px;">IT KINGDOM BENGALURU</h1>
        <p style="color: #D4AF37; margin: 6px 0 0 0; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px;">Precision Hardware &amp; Chip-Level Diagnostics</p>
      </div>

      <div style="padding: 28px 24px;">
        <p style="font-size: 16px; color: #0A192F; margin-top: 0;">Hello <strong>${booking.customerName}</strong>,</p>
        <p style="font-size: 14px; color: #475569; line-height: 1.6;">
          Your repair booking has been successfully confirmed. Our diagnostic team has queued your ticket for bench evaluation. Below are your service details:
        </p>

        <!-- Brass & Navy Token Badge -->
        <div style="background: #F8F9FA; border: 2px dashed #D4AF37; border-radius: 8px; padding: 18px; text-align: center; margin: 24px 0;">
          <span style="display: block; font-size: 12px; color: #64748B; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">Service Tracking Token</span>
          <span style="display: block; font-size: 28px; font-weight: 800; color: #0A192F; font-family: 'Consolas', 'Courier New', monospace; margin-top: 6px; letter-spacing: 1px;">${token}</span>
        </div>

        <!-- Device & Issue Info Table -->
        <table style="width: 100%; font-size: 14px; color: #334155; margin-bottom: 24px; border-collapse: collapse;">
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 10px 0; color: #64748B; font-weight: 500; width: 35%;">Device:</td>
            <td style="padding: 10px 0; font-weight: 600; color: #0A192F;">${deviceName}</td>
          </tr>
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 10px 0; color: #64748B; font-weight: 500;">Issue Summary:</td>
            <td style="padding: 10px 0; color: #1E293B;">${issueSummary}</td>
          </tr>
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 10px 0; color: #64748B; font-weight: 500;">Service Mode:</td>
            <td style="padding: 10px 0; color: #1E293B;">${booking.serviceType || 'Doorstep Diagnostic'}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #64748B; font-weight: 500;">Current Status:</td>
            <td style="padding: 10px 0; font-weight: 700; color: #0059BB;">${booking.status || 'Received'}</td>
          </tr>
        </table>

        <!-- Track Your Repair CTA -->
        <div style="text-align: center; margin: 30px 0;">
          <a href="${trackingUrl}" style="background-color: #0A192F; color: #D4AF37; border: 2px solid #D4AF37; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 15px; display: inline-block; letter-spacing: 0.5px;">
            Track Your Repair &rarr;
          </a>
        </div>

        <p style="font-size: 13px; color: #64748B; text-align: center; line-height: 1.5;">
          Have questions or need emergency assistance? Our workshop desk is here to help.
        </p>
      </div>

      <!-- Navy & Brass Footer -->
      <div style="background-color: #F8FAFC; border-top: 1px solid #E2E8F0; padding: 20px 24px; text-align: center; font-size: 12px; color: #64748B; line-height: 1.6;">
        <p style="margin: 0 0 6px 0; font-weight: 600; color: #0A192F;">IT KINGDOM BENGALURU</p>
        <p style="margin: 0 0 6px 0;">4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060</p>
        <p style="margin: 0;">WhatsApp / Phone: <a href="https://wa.me/919620969619" style="color: #0059BB; text-decoration: none; font-weight: 600;">+91 9620969619</a> · Mon–Sun 10:00 AM – 9:30 PM</p>
      </div>
    </div>
  `;

  const customerText = `IT Kingdom Bengaluru - Booking Confirmed: ${token}\n\nHello ${booking.customerName},\nYour repair booking has been confirmed.\n\nToken: ${token}\nDevice: ${deviceName}\nIssue: ${issueSummary}\nStatus: ${booking.status || 'Received'}\n\nTrack your repair: ${trackingUrl}\n\nAddress: 4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru 560060\nWhatsApp: +91 9620969619`;

  // Action-Oriented Admin Template with Call & WhatsApp Buttons
  const ownerHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 2px solid #E2E8F0; border-radius: 10px; overflow: hidden; background: #ffffff;">
      <div style="background-color: #0B1B3D; color: #ffffff; padding: 18px 20px;">
        <span style="background: #E11D48; color: #fff; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;">NEW BOOKING ALERT</span>
        <h2 style="margin: 8px 0 0 0; font-size: 20px; color: #ffffff;">Token: ${token}</h2>
        <p style="margin: 4px 0 0 0; font-size: 14px; color: #CBD5E1;">Customer: <strong>${booking.customerName}</strong></p>
      </div>

      <div style="padding: 20px;">
        <!-- Prominent Call & WhatsApp Buttons -->
        <div style="margin-bottom: 20px; display: flex; gap: 10px;">
          <a href="tel:${cleanPhone}" style="flex: 1; background-color: #0284C7; color: #ffffff; padding: 12px 16px; border-radius: 6px; text-decoration: none; font-weight: bold; text-align: center; display: inline-block;">
            📞 Call Customer (${booking.phone})
          </a>
          &nbsp;&nbsp;
          <a href="https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(booking.customerName)}%2C%20this%20is%20IT%20Kingdom%20regarding%20your%20repair%20token%20${encodeURIComponent(token)}" style="flex: 1; background-color: #16A34A; color: #ffffff; padding: 12px 16px; border-radius: 6px; text-decoration: none; font-weight: bold; text-align: center; display: inline-block;">
            💬 WhatsApp Customer
          </a>
        </div>

        <table style="width: 100%; font-size: 13px; color: #334155; border-collapse: collapse; margin-bottom: 20px;">
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 6px 0; color: #64748B;">Device:</td><td style="padding: 6px 0; font-weight: 600;">${deviceName}</td></tr>
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 6px 0; color: #64748B;">Issue:</td><td style="padding: 6px 0;">${issueSummary}</td></tr>
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 6px 0; color: #64748B;">Email:</td><td style="padding: 6px 0;">${booking.email || 'None'}</td></tr>
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 6px 0; color: #64748B;">Address:</td><td style="padding: 6px 0;">${booking.address || 'N/A'}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Mode:</td><td style="padding: 6px 0;">${booking.serviceType || 'Doorstep Diagnostic'}</td></tr>
        </table>

        <div style="text-align: center; border-top: 1px solid #f1f5f9; padding-top: 16px;">
          <a href="${SITE_URL}/admin/bookings/${token}" style="background-color: #0A192F; color: #ffffff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-size: 13px; font-weight: 600; display: inline-block;">
            Open in Admin Dashboard (/admin/bookings/${token}) &rarr;
          </a>
        </div>
      </div>
    </div>
  `;

  const ownerText = `NEW BOOKING: ${token}\nCustomer: ${booking.customerName} (${booking.phone})\nDevice: ${deviceName}\nIssue: ${issueSummary}\nAdmin: ${SITE_URL}/admin/bookings/${token}`;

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
      entityId: token,
      details: { token, phone: booking.phone },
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
  const token = booking.tokenId || booking.Token || booking.bookingToken;
  const trackingUrl = `${SITE_URL}/track/${token}`;
  const deviceName = `${booking.deviceBrand || ''} ${booking.deviceType || 'Device'} ${booking.deviceModel || ''}`.trim() || booking.brandModel || 'Device';
  const subjectCustomer = `Status Update: Your ${booking.deviceType || 'Device'} is now ${newStatus}`;
  const subjectOwner = `ℹ️ [Status Update] ${token}: ${oldStatus} ➔ ${newStatus}`;
  const cleanPhone = String(booking.phone || '').replace(/\D/g, '').slice(-10);

  const customerHtml = `
    <div style="font-family: 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
      <div style="background-color: #0A192F; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; border-bottom: 3px solid #D4AF37;">
        <h2 style="color: #ffffff; margin: 0; font-size: 20px;">IT Kingdom Bench Status Update</h2>
      </div>

      <div style="padding: 20px 0;">
        <p style="font-size: 15px; color: #1e293b;">Hello <strong>${booking.customerName}</strong>,</p>
        <p style="font-size: 14px; color: #475569;">
          Your service ticket <strong>${token}</strong> (${deviceName}) has been updated:
        </p>

        <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 18px; margin: 20px 0; text-align: center;">
          <span style="font-size: 12px; color: #3b82f6; text-transform: uppercase; font-weight: 700;">Current Status</span>
          <h3 style="margin: 6px 0 0 0; color: #1e40af; font-size: 22px;">${newStatus}</h3>
          ${note ? `<p style="margin: 10px 0 0 0; font-size: 13px; color: #1e3a8a; text-align: left; background: #fff; padding: 10px; border-radius: 6px; border: 1px solid #dbeafe;"><strong>Technician Note:</strong> ${note}</p>` : ''}
        </div>

        <div style="text-align: center; margin: 26px 0;">
          <a href="${trackingUrl}" style="background: #0A192F; color: #D4AF37; border: 1px solid #D4AF37; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block;">
            View Repair Timeline &rarr;
          </a>
        </div>

        <p style="font-size: 13px; color: #475569; text-align: center;">
          Need assistance? Call or WhatsApp us at +91 9620969619.
        </p>
      </div>

      <div style="border-top: 1px solid #f1f5f9; padding-top: 14px; font-size: 11px; color: #94a3b8; text-align: center;">
        IT Kingdom · Hoysala Circle, Kengeri, Bengaluru 560060 · Mon–Sun 10:00–21:30
      </div>
    </div>
  `;

  const customerText = `Status Update: Your ${booking.deviceType || 'Device'} is now ${newStatus}\n\nToken: ${token}\nStatus: ${newStatus}\n${note ? `Note: ${note}\n` : ''}\nTrack online: ${trackingUrl}\nPhone: +91 9620969619`;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">Booking Status Updated</h3>
      <p><strong>Token:</strong> ${token}</p>
      <p><strong>Customer:</strong> ${booking.customerName} (<a href="tel:${cleanPhone}">Call ${booking.phone}</a> | <a href="https://wa.me/91${cleanPhone}">WhatsApp</a>)</p>
      <p><strong>Transition:</strong> ${oldStatus} &rarr; <strong>${newStatus}</strong></p>
      ${note ? `<p><strong>Note:</strong> ${note}</p>` : ''}
      <p><a href="${SITE_URL}/admin/bookings/${token}">View in Admin Dashboard</a></p>
    </div>
  `;

  const ownerText = `Status Update: ${token}\n${oldStatus} -> ${newStatus}\nCustomer: ${booking.customerName} (${booking.phone})`;

  if (booking.email) {
    sendEmail({
      to: booking.email,
      subject: subjectCustomer,
      html: customerHtml,
      text: customerText,
      template: 'STATUS_CHANGE_CUSTOMER',
    }).catch(() => {});
  }

  sendEmail({
    to: getShopNotifyEmails(),
    subject: subjectOwner,
    html: ownerHtml,
    text: ownerText,
    replyTo: booking.email || undefined,
    template: 'STATUS_CHANGE_OWNER',
  }).catch(() => {});
}

/**
 * 3. Desktop Quote Submitted
 */
export function getDesktopCategoryTitle(slugOrCat) {
  const s = String(slugOrCat || '').toLowerCase();
  if (s.includes('game') || s === 'gaming-pc') return 'Gaming PCs';
  if (s.includes('design') || s.includes('workstation') || s === 'design-workstation') return 'Design & Workstations';
  if (s.includes('bulk') || s.includes('corporate') || s === 'bulk-corporate') return 'Bulk Corporate Orders';
  return 'Office & Business PCs';
}

export async function sendDesktopQuoteAlert(quote) {
  const categoryTitle = getDesktopCategoryTitle(quote.category || quote.useCase);
  const subjectOwner = `New ${categoryTitle} Desktop Quote — ${quote.quoteId}`;
  const subjectCustomer = `IT Kingdom — Your Desktop Quote Request [${quote.quoteId}]`;
  const cleanPhone = String(quote.phone || '').replace(/\D/g, '').slice(-10);
  const waUrl = `https://wa.me/919620969619?text=${encodeURIComponent(`Hi IT Kingdom, regarding my desktop quote ${quote.quoteId}`)}`;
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
        Thank you for choosing IT Kingdom Bengaluru. We have received your desktop quotation request for <strong>${categoryTitle}</strong>.
        Our hardware engineers are actively reviewing your component specifications, checking verified socket compatibility and distributor availability.
      </p>

      <div style="background: #f8fafc; border: 2px dashed #0059bb; border-radius: 10px; padding: 20px; text-align: center; margin: 24px 0;">
        <span style="font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600;">Your Quote Reference</span>
        <h1 style="margin: 8px 0; color: #0059bb; font-size: 28px; font-family: monospace;">${quote.quoteId}</h1>
        <p style="font-size: 12px; color: #0059bb; margin: 4px 0 0 0; font-weight: 600;">${categoryTitle}</p>
      </div>

      <div style="background: #f1f5f9; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
        <h4 style="margin: 0 0 10px 0; color: #0f172a; font-size: 14px;">Build Overview</h4>
        <p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Category:</strong> ${categoryTitle}</p>
        <p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Primary Workload:</strong> ${quote.useCase}</p>
        ${quote.budget ? `<p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Budget Preference:</strong> ${quote.budget}</p>` : ''}
        <p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Quantity:</strong> ${quote.quantity || 1} Unit(s)</p>
        ${quote.warranty ? `<p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Warranty:</strong> ${quote.warranty}</p>` : ''}
        ${quote.delivery ? `<p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Fulfillment / Delivery:</strong> ${quote.delivery}</p>` : ''}
        ${compItems ? `<ul style="margin: 10px 0 0 0; padding-left: 20px; font-size: 13px; color: #475569;">${compItems}</ul>` : ''}
      </div>

      <div style="background: #eef2ff; border-left: 4px solid #4f46e5; padding: 12px 16px; border-radius: 4px; margin-bottom: 20px;">
        <p style="margin: 0; font-size: 13px; color: #312e81; line-height: 1.5;">
          <strong>Expected Next Step:</strong> IT Kingdom hardware engineers will review your configuration, check wholesale distributor stock, and prepare an official quotation with warranty details.
        </p>
      </div>

      <div style="text-align: center; margin: 24px 0;">
        <a href="${waUrl}" style="background: #25D366; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; margin-right: 10px;">
          💬 Message Shop on WhatsApp
        </a>
        <a href="${trackUrl}" style="background: #0059bb; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px; display: inline-block;">
          Track Quote &rarr;
        </a>
      </div>

      <div style="border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 12px; color: #64748b; text-align: center;">
        <p style="margin: 0 0 4px 0;"><strong>IT Kingdom Bengaluru</strong> — No. 43, Ground Floor, 1st Cross, Sampige Road, Malleshwaram, Bengaluru 560003</p>
        <p style="margin: 0;">Direct Phone & WhatsApp: +91 9620969619 | Email: itkingdom.support.in@gmail.com</p>
      </div>
    </div>
  `;

  const customerText = `IT Kingdom Bengaluru - ${categoryTitle} Quote ${quote.quoteId}\n\nHello ${quote.customerName},\nThank you for choosing IT Kingdom Bengaluru. We have received your desktop quotation request.\n\nQuote Reference: ${quote.quoteId}\nCategory: ${categoryTitle}\nUse Case: ${quote.useCase}\nQuantity: ${quote.quantity || 1}\n\nTrack: ${trackUrl}\nWhatsApp: +91 9620969619\nEmail: itkingdom.support.in@gmail.com`;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">New ${categoryTitle} Desktop Quote: ${quote.quoteId}</h3>
      <p><strong>Reference Number:</strong> ${quote.quoteId}</p>
      <p><strong>Category:</strong> ${categoryTitle} (<code>${quote.category || 'office-business'}</code>)</p>
      <p><strong>Customer:</strong> ${quote.customerName} (<a href="tel:${cleanPhone}">Call ${quote.phone}</a> | <a href="https://wa.me/91${cleanPhone}">WhatsApp</a>)</p>
      <p><strong>Email:</strong> ${quote.email || 'None'}</p>
      <p><strong>Company:</strong> ${quote.companyName || 'Individual'}</p>
      <p><strong>Location:</strong> ${quote.location || 'Bengaluru'}</p>
      <p><strong>GSTIN:</strong> ${quote.gstin || 'None'}</p>
      <p><strong>Use Case:</strong> ${quote.useCase}</p>
      <p><strong>Budget Preference:</strong> ${quote.budget || 'Flexible / Recommend'}</p>
      <p><strong>Quantity:</strong> ${quote.quantity || 1} Unit(s)</p>
      <p><strong>Warranty:</strong> ${quote.warranty || 'Standard'}</p>
      <p><strong>Fulfillment / Delivery:</strong> ${quote.delivery || 'Standard'}</p>
      <p><strong>Special Requirements:</strong> ${quote.specialRequirements || 'None'}</p>
      <h4>Specifications:</h4>
      <ul>${compItems || '<li>Recommendation requested.</li>'}</ul>
      <p style="margin-top: 20px;"><a href="${adminUrl}" style="background: #0059bb; color: #fff; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-weight: bold;">View Full Request in Admin Dashboard</a></p>
    </div>
  `;

  const ownerText = `New ${categoryTitle} Desktop Quote — ${quote.quoteId}\nCustomer: ${quote.customerName} (${quote.phone})\nCategory: ${categoryTitle}\nUse Case: ${quote.useCase}\nAdmin: ${adminUrl}`;

  let customerResult = 'not_provided';
  if (quote.email) {
    try {
      const sent = await sendEmail({
        to: quote.email,
        subject: subjectCustomer,
        html: customerHtml,
        text: customerText,
        template: 'QUOTE_CUSTOMER',
      });
      customerResult = sent?.success ? 'sent' : 'failed';
    } catch {
      customerResult = 'failed';
    }
  } else {
    mutationService.logAudit({
      actorEmail: SENDER_EMAIL,
      action: 'customer_email_missing',
      entityType: 'DesktopQuote',
      entityId: quote.quoteId,
      details: { quoteId: quote.quoteId },
    }).catch(() => {});
  }

  let adminResult = 'sent';
  try {
    const adminSent = await sendEmail({
      to: getShopNotifyEmails(),
      subject: subjectOwner,
      html: ownerHtml,
      text: ownerText,
      replyTo: quote.email || undefined,
      template: 'QUOTE_OWNER',
    });
    adminResult = adminSent?.success ? 'sent' : 'failed';
  } catch {
    adminResult = 'failed';
  }

  return {
    adminStatus: adminResult,
    customerStatus: customerResult,
  };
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
  const isShopEnquiry = lead.source === 'shop_enquiry' || lead.source === 'product';
  const subjectCustomer = isShopEnquiry
    ? `We've received your hardware enquiry — IT Kingdom Bengaluru`
    : `[IT Kingdom] We Received Your Inquiry`;
  const subjectOwner = isShopEnquiry
    ? `New Hardware Enquiry: ${lead.name} — ${lead.serviceCategory || 'Product Quote'}`
    : `📩 [New Lead] ${lead.name} - ${lead.serviceCategory || 'General Inquiry'}`;
  const cleanPhone = String(lead.phone || '').replace(/\D/g, '').slice(-10);

  const customerHtml = `
    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; max-width: 600px; margin: 0 auto;">
      <h3 style="color: #0059bb; margin-top: 0;">${isShopEnquiry ? 'Thank You for Your Hardware Enquiry' : 'Thank You for Contacting IT Kingdom Bengaluru'}</h3>
      <p>Hello <strong>${lead.name}</strong>,</p>
      <p>We have received your enquiry regarding <strong>${lead.serviceCategory || 'Hardware Services'}</strong>.</p>
      ${token ? `<p>Your reference token is: <strong>${token}</strong></p>` : ''}
      <p>${isShopEnquiry ? 'Our enterprise sales desk will provide an itemized proposal with GST invoicing within business hours.' : 'Our team will contact you shortly to assist with your requirements.'}</p>
      <p style="margin-top: 20px; font-size: 13px; color: #64748b;">
        IT Kingdom · Kengeri, Bengaluru 560060 · Call / WhatsApp: +91 9620969619
      </p>
    </div>
  `;

  const customerText = `Thank you for contacting IT Kingdom Bengaluru.\n\nHello ${lead.name},\nWe have received your enquiry regarding ${lead.serviceCategory || 'Hardware Services'}.\nOur team will contact you shortly with quotation details.\n\nPhone/WhatsApp: +91 9620969619`;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0059bb; margin-top: 0;">${isShopEnquiry ? '🛒 New Hardware Enquiry' : 'New Customer Lead / Inquiry'}</h3>
      ${token ? `<p><strong>Token:</strong> <code>${token}</code></p>` : ''}
      <p><strong>Name:</strong> ${lead.name} (<a href="tel:${cleanPhone}">Call ${lead.phone}</a> | <a href="https://wa.me/91${cleanPhone}">WhatsApp</a>)</p>
      <p><strong>Email:</strong> ${lead.email || 'None'}</p>
      <p><strong>Category:</strong> ${lead.serviceCategory || 'General'}</p>
      <p><strong>Source:</strong> ${lead.source || 'website'}</p>
      <p><strong>Message / Items:</strong></p>
      <blockquote style="background: #f8fafc; padding: 12px; border-left: 4px solid #0059bb;">${lead.message}</blockquote>
      <p><a href="${SITE_URL}/admin?tab=leads">Open in Admin Leads Workbench</a></p>
    </div>
  `;

  const ownerText = `${isShopEnquiry ? 'New Hardware Enquiry' : 'New Lead'}: ${lead.name} (${lead.phone})\nCategory: ${lead.serviceCategory}\nMessage: ${lead.message}\nAdmin: ${SITE_URL}/admin`;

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
 * 6. B2B Corporate Consultation Dual Dispatch
 */
export async function sendB2BLeadAlert({
  lead,
  companyName,
  contactName,
  email,
  phone,
  requirementType,
  projectDetails,
}) {
  const token = lead?.tokenId || lead?._id || `LEAD-B2B-${Date.now()}`;
  const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);
  const corporateUrl = `${SITE_URL}/corporate`;
  const adminUrl = `${SITE_URL}/admin?tab=leads`;
  const waCustomerUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
    `Hello ${contactName}, thank you for reaching out to IT Kingdom regarding ${requirementType} for ${companyName}.`
  )}`;

  // Email 1: Customer Confirmation (From itkingdom.support.in@gmail.com)
  const subjectCustomer = `We've received your B2B enquiry — IT Kingdom Bengaluru`;
  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e1da; border-radius: 14px; overflow: hidden;">
      <div style="background: #1A2B3C; padding: 24px 28px; text-align: left; border-bottom: 3px solid #C49A4A;">
        <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-family: Georgia, 'Playfair Display', serif; font-weight: 700;">
          IT Kingdom <span style="color: #C49A4A;">Corporate</span>
        </h1>
        <p style="margin: 4px 0 0 0; color: #E5E1DA; font-size: 13px;">
          Enterprise Hardware Procurement, AMC &amp; IT Lifecycle Solutions
        </p>
      </div>

      <div style="padding: 28px;">
        <p style="font-size: 16px; color: #11181E; font-family: Georgia, 'Playfair Display', serif; margin-top: 0;">
          Dear <strong>${contactName}</strong>,
        </p>

        <p style="font-size: 14px; color: #3D4F5F; line-height: 1.6;">
          Thank you for reaching out to IT Kingdom. We have received your enquiry regarding <strong>${requirementType}</strong> for <strong>${companyName}</strong>.
        </p>

        <div style="background: #FAF8F5; border-left: 4px solid #C49A4A; padding: 14px 18px; border-radius: 6px; margin: 20px 0;">
          <p style="margin: 0; font-size: 13px; color: #1A2B3C; line-height: 1.5;">
            <strong>Next Steps:</strong> Our enterprise team is actively reviewing your requirements and will provide an itemized proposal within <strong>4 business hours</strong>.
          </p>
        </div>

        <h4 style="margin: 20px 0 10px 0; color: #1A2B3C; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">
          Summary of Your Enquiry
        </h4>

        <table style="width: 100%; border-collapse: collapse; font-size: 13px; color: #3D4F5F; margin-bottom: 24px; background: #ffffff; border: 1px solid #E5E1DA; border-radius: 8px;">
          <tr style="border-bottom: 1px solid #E5E1DA;">
            <td style="padding: 10px 14px; font-weight: 600; width: 35%; color: #1A2B3C; background: #FAF8F5;">Company Name:</td>
            <td style="padding: 10px 14px;">${companyName}</td>
          </tr>
          <tr style="border-bottom: 1px solid #E5E1DA;">
            <td style="padding: 10px 14px; font-weight: 600; color: #1A2B3C; background: #FAF8F5;">Contact Person:</td>
            <td style="padding: 10px 14px;">${contactName}</td>
          </tr>
          <tr style="border-bottom: 1px solid #E5E1DA;">
            <td style="padding: 10px 14px; font-weight: 600; color: #1A2B3C; background: #FAF8F5;">Requirement:</td>
            <td style="padding: 10px 14px; font-weight: 600; color: #C49A4A;">${requirementType}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; font-weight: 600; color: #1A2B3C; background: #FAF8F5; vertical-align: top;">Project Details:</td>
            <td style="padding: 10px 14px; white-space: pre-wrap;">${projectDetails}</td>
          </tr>
        </table>

        <div style="text-align: center; margin: 28px 0;">
          <a href="${corporateUrl}" style="background: #C49A4A; color: #1A2B3C; padding: 12px 28px; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; border: 1px solid #B38938;">
            Browse Corporate Solutions &rarr;
          </a>
        </div>

        <div style="border-top: 1px solid #E5E1DA; padding-top: 20px; font-size: 12px; color: #6B7A88; text-align: center; line-height: 1.5;">
          <p style="margin: 0 0 4px 0;"><strong>IT Kingdom Bengaluru</strong> — Enterprise IT Sales, Diagnostics &amp; AMC</p>
          <p style="margin: 0 0 4px 0;">Hoysala Circle, Kengeri, Bengaluru 560060</p>
          <p style="margin: 0;">Phone: +91 9620969619 | Email: itkingdom.support.in@gmail.com</p>
        </div>
      </div>
    </div>
  `;

  const customerText = `IT Kingdom Bengaluru — B2B Consultation Enquiry\n\nDear ${contactName},\nThank you for reaching out to IT Kingdom. We have received your enquiry regarding ${requirementType} for ${companyName}.\n\nOur enterprise team will provide an itemized proposal within 4 business hours.\n\nSummary:\n- Company: ${companyName}\n- Contact: ${contactName}\n- Requirement: ${requirementType}\n- Details: ${projectDetails}\n\nPhone: +91 9620969619\nVisit: ${corporateUrl}`;

  // Email 2: Internal Notification (To itkingdom.support.in@gmail.com)
  const subjectOwner = `🚨 NEW B2B LEAD: ${companyName} — ${requirementType}`;
  const ownerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e1da; border-radius: 12px; overflow: hidden;">
      <div style="background: #1A2B3C; padding: 16px 20px; border-left: 6px solid #C49A4A;">
        <span style="display: inline-block; background: #C49A4A; color: #1A2B3C; font-weight: 800; font-size: 11px; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">
          NEW B2B ENQUIRY
        </span>
        <h2 style="margin: 8px 0 0 0; color: #ffffff; font-size: 18px;">
          ${companyName} &mdash; ${requirementType}
        </h2>
      </div>

      <div style="padding: 20px;">
        <div style="margin-bottom: 20px;">
          <a href="mailto:${email}?subject=Re:%20IT%20Kingdom%20B2B%20Enquiry%20-%20${encodeURIComponent(companyName)}" style="background: #1A2B3C; color: #ffffff; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 13px; display: inline-block; margin-right: 8px;">
            ✉️ Reply to Customer
          </a>
          <a href="${waCustomerUrl}" style="background: #25D366; color: #ffffff; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 13px; display: inline-block;">
            💬 WhatsApp Customer
          </a>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 13px; color: #3D4F5F; margin-bottom: 20px; border: 1px solid #E5E1DA;">
          <tr style="border-bottom: 1px solid #E5E1DA;">
            <td style="padding: 8px 12px; font-weight: 600; width: 35%; background: #FAF8F5;">Company Name:</td>
            <td style="padding: 8px 12px; font-weight: bold; color: #11181E;">${companyName}</td>
          </tr>
          <tr style="border-bottom: 1px solid #E5E1DA;">
            <td style="padding: 8px 12px; font-weight: 600; background: #FAF8F5;">Contact Person:</td>
            <td style="padding: 8px 12px;">${contactName}</td>
          </tr>
          <tr style="border-bottom: 1px solid #E5E1DA;">
            <td style="padding: 8px 12px; font-weight: 600; background: #FAF8F5;">Phone:</td>
            <td style="padding: 8px 12px;"><a href="tel:${cleanPhone}" style="color: #0059bb; font-weight: bold;">${phone}</a></td>
          </tr>
          <tr style="border-bottom: 1px solid #E5E1DA;">
            <td style="padding: 8px 12px; font-weight: 600; background: #FAF8F5;">Email:</td>
            <td style="padding: 8px 12px;"><a href="mailto:${email}" style="color: #0059bb;">${email}</a></td>
          </tr>
          <tr style="border-bottom: 1px solid #E5E1DA;">
            <td style="padding: 8px 12px; font-weight: 600; background: #FAF8F5;">Requirement Type:</td>
            <td style="padding: 8px 12px; font-weight: bold; color: #C49A4A;">${requirementType}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; font-weight: 600; background: #FAF8F5; vertical-align: top;">Project Details:</td>
            <td style="padding: 8px 12px; white-space: pre-wrap;">${projectDetails}</td>
          </tr>
        </table>

        <div style="margin-top: 20px; text-align: left;">
          <a href="${adminUrl}" style="color: #1A2B3C; font-weight: bold; font-size: 13px; text-decoration: underline;">
            View Lead in Admin Dashboard &rarr;
          </a>
        </div>
      </div>
    </div>
  `;

  const ownerText = `🚨 NEW B2B LEAD: ${companyName}\nRequirement: ${requirementType}\nContact: ${contactName} (${phone})\nEmail: ${email}\nDetails:\n${projectDetails}\n\nAdmin: ${adminUrl}`;

  // Dispatch customer confirmation email
  if (email) {
    sendEmail({
      to: email,
      subject: subjectCustomer,
      html: customerHtml,
      text: customerText,
      template: 'B2B_CUSTOMER_CONFIRMATION',
    }).catch((err) => console.warn('⚠️ [B2B Email] Customer send warning:', err.message));
  }

  // Dispatch admin notification email
  sendEmail({
    to: getShopNotifyEmails(),
    subject: subjectOwner,
    html: ownerHtml,
    text: ownerText,
    replyTo: email || undefined,
    template: 'B2B_ADMIN_ALERT',
  }).catch((err) => console.warn('⚠️ [B2B Email] Admin alert warning:', err.message));

  return { customerSent: Boolean(email), adminSent: true };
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

/**
 * Online Store Order Paid - Dual Transactional Email Dispatcher
 */
export async function sendOrderPaymentEmails({ order, paymentId, paymentRef }) {
  if (!order) return;

  const orderId = order.orderId;
  const customerEmail = (order.email || '').trim().toLowerCase();
  const customerName = order.customerName || 'Customer';
  const itemSummary = order.itemSummary || 'Hardware Order';
  const address = order.address || 'Bengaluru';
  const trackingUrl = `${SITE_URL}/order-confirmation/${orderId}`;

  const customerSubject = `Order Confirmed: ${orderId} · IT Kingdom Bengaluru`;
  const ownerSubject = `🛒 NEW ORDER PAID: ${orderId} — ${customerName}`;

  const customerHtml = `
    <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.06);">
      <div style="background-color: #0A192F; padding: 28px 24px; text-align: center; border-bottom: 3px solid #D4AF37;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px;">IT KINGDOM BENGALURU</h1>
        <p style="color: #D4AF37; margin: 6px 0 0 0; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px;">Hardware &amp; IT Accessories Store</p>
      </div>

      <div style="padding: 28px 24px;">
        <p style="font-size: 16px; color: #0A192F; margin-top: 0;">Hello <strong>${customerName}</strong>,</p>
        <p style="font-size: 14px; color: #475569; line-height: 1.6;">
          Your order payment has been successfully verified and confirmed. Our fulfillment team is preparing your hardware items for dispatch with verified GST tax invoice.
        </p>

        <div style="background: #F8F9FA; border: 2px dashed #D4AF37; border-radius: 8px; padding: 18px; text-align: center; margin: 24px 0;">
          <span style="display: block; font-size: 12px; color: #64748B; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">Order Reference</span>
          <span style="display: block; font-size: 26px; font-weight: 800; color: #0A192F; font-family: 'Consolas', 'Courier New', monospace; margin-top: 6px;">${orderId}</span>
          <span style="display: block; font-size: 11px; color: #10B981; font-weight: 600; margin-top: 4px;">Payment Verified (Ref: ${paymentRef || paymentId})</span>
        </div>

        <table style="width: 100%; font-size: 14px; color: #334155; margin-bottom: 24px; border-collapse: collapse;">
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 10px 0; color: #64748B; font-weight: 500; width: 35%;">Purchased Items:</td>
            <td style="padding: 10px 0; font-weight: 600; color: #0A192F;">${itemSummary}</td>
          </tr>
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 10px 0; color: #64748B; font-weight: 500;">Delivery Address:</td>
            <td style="padding: 10px 0; color: #1E293B;">${address}</td>
          </tr>
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 10px 0; color: #64748B; font-weight: 500;">Fulfillment Status:</td>
            <td style="padding: 10px 0; color: #10B981; font-weight: 600;">Processing / Ready for Delivery</td>
          </tr>
        </table>

        <div style="text-align: center; margin-top: 30px;">
          <a href="${trackingUrl}" style="background-color: #0059bb; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
            View Order Receipt
          </a>
        </div>
      </div>
    </div>
  `;

  const ownerHtml = `
    <div style="font-family: sans-serif; padding: 20px; max-width: 600px;">
      <h2>🛒 New Online Order Paid</h2>
      <p><strong>Order ID:</strong> ${orderId}</p>
      <p><strong>Customer:</strong> ${customerName} (${order.phone}, ${order.email})</p>
      <p><strong>Items:</strong> ${itemSummary}</p>
      <p><strong>Shipping Address:</strong> ${address}</p>
      <p><strong>Payment ID:</strong> ${paymentId} (${paymentRef})</p>
      <p><strong>Payment Status:</strong> Captured (Razorpay Test Mode)</p>
    </div>
  `;

  if (customerEmail) {
    sendEmail({
      to: customerEmail,
      subject: customerSubject,
      html: customerHtml,
      text: `Order Confirmed: ${orderId}. Items: ${itemSummary}. Delivery Address: ${address}.`,
      template: 'ORDER_CUSTOMER_CONFIRMATION',
    }).catch(() => {});
  }

  sendEmail({
    to: getShopNotifyEmails(),
    subject: ownerSubject,
    html: ownerHtml,
    text: `New Online Order Paid: ${orderId} by ${customerName}. Items: ${itemSummary}.`,
    replyTo: customerEmail || undefined,
    template: 'ORDER_OWNER_ALERT',
  }).catch(() => {});
}
