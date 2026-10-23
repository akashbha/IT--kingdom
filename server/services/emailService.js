import nodemailer from 'nodemailer';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'itkingdom.support.in@gmail.com';
const SENDER_EMAIL = process.env.SENDER_EMAIL || 'noreply@itkingdom.in';
const SITE_URL = (process.env.VITE_SITE_URL || 'https://itkingdom.in').replace(/\/+$/, '');

// Create SMTP transporter if configured
let smtpTransporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  try {
    smtpTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } catch (err) {
    console.warn('[Email] Failed to initialize SMTP transporter:', err.message);
  }
}

/**
 * Core sendEmail dispatcher with priority:
 * 1. Resend API
 * 2. SendGrid API
 * 3. Nodemailer SMTP
 * 4. Development dry-run logger
 */
export async function sendEmail({ to, subject, html, text }) {
  if (!to) {
    return { success: false, error: 'Recipient email is missing' };
  }

  // 1. Resend API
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
        console.info(`✅ [Email] Sent via Resend to ${to} (ID: ${data.id})`);
        return { success: true, provider: 'resend', id: data.id };
      }
      console.warn('⚠️ [Email] Resend API error:', data);
    } catch (err) {
      console.warn('⚠️ [Email] Resend API request failed:', err.message);
    }
  }

  // 2. SendGrid API
  if (process.env.SENDGRID_API_KEY) {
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
        console.info(`✅ [Email] Sent via SendGrid to ${to}`);
        return { success: true, provider: 'sendgrid' };
      }
    } catch (err) {
      console.warn('⚠️ [Email] SendGrid API request failed:', err.message);
    }
  }

  // 3. SMTP Transport
  if (smtpTransporter) {
    try {
      const info = await smtpTransporter.sendMail({
        from: `"IT Kingdom Bengaluru" <${SENDER_EMAIL}>`,
        to,
        subject,
        html,
        text,
      });
      console.info(`✅ [Email] Sent via SMTP to ${to} (MessageId: ${info.messageId})`);
      return { success: true, provider: 'smtp', id: info.messageId };
    } catch (err) {
      console.warn('⚠️ [Email] SMTP send failed:', err.message);
    }
  }

  // 4. Safe dry-run fallback (Dev & unconfigured provider)
  console.info(`[Email Dry-Run] To: ${to} | Subject: "${subject}"`);
  return { success: true, provider: 'dry-run', note: 'Email simulated (no credentials configured)' };
}

/**
 * Customer Repair Booking Confirmation
 */
export async function sendBookingConfirmation(booking) {
  const trackingUrl = `${SITE_URL}/?track=${booking.tokenId}`;
  const subject = `[IT Kingdom] Service Token ${booking.tokenId} Confirmed`;
  const html = `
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

  if (booking.email) {
    await sendEmail({ to: booking.email, subject, html });
  }

  // Admin alert
  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `🚨 [New Booking] ${booking.tokenId} - ${booking.customerName} (${booking.deviceType})`,
    html: `
      <div style="font-family: sans-serif; padding: 16px;">
        <h3>New Repair Booking Submitted</h3>
        <p><strong>Token:</strong> ${booking.tokenId}</p>
        <p><strong>Customer:</strong> ${booking.customerName} (${booking.phone})</p>
        <p><strong>Email:</strong> ${booking.email || 'None'}</p>
        <p><strong>Address:</strong> ${booking.address || 'N/A'}</p>
        <p><strong>Device:</strong> ${booking.deviceType} - ${booking.brandModel}</p>
        <p><strong>Issue:</strong> ${booking.issueDescription}</p>
        <p><strong>Service Mode:</strong> ${booking.serviceType}</p>
      </div>
    `,
  });
}

/**
 * Customer Repair Status Transition Notification
 */
export async function sendStatusChangeEmail(booking, oldStatus, newStatus, note = '') {
  if (!booking.email) return;

  const trackingUrl = `${SITE_URL}/?track=${booking.tokenId}`;
  const subject = `[IT Kingdom] Update on Service Token ${booking.tokenId}: ${newStatus}`;
  const html = `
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
          View Full Timeline &rarr;
        </a>
      </div>
    </div>
  `;

  await sendEmail({ to: booking.email, subject, html });
}

/**
 * Custom Desktop PC Quotation Alerts
 */
export async function sendDesktopQuoteAlert(quote) {
  // Alert Customer
  if (quote.email) {
    await sendEmail({
      to: quote.email,
      subject: `[IT Kingdom] Custom PC Quotation Request #${quote.quoteId} Received`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0059bb;">IT Kingdom Bengaluru</h2>
          <p>Hello <strong>${quote.customerName}</strong>,</p>
          <p>Thank you for submitting your custom PC build quotation request <strong>#${quote.quoteId}</strong>.</p>
          <p>Our hardware engineering desk is reviewing component compatibility, stock availability, and current wholesale pricing. We will contact you shortly with your finalized quotation and GST invoice estimate.</p>
          <p><strong>Primary Use Case:</strong> ${quote.useCase || 'Custom Rig'}</p>
          <p><strong>Budget Tier:</strong> ${quote.budgetTier || quote.budgetRange || 'Custom'}</p>
        </div>
      `,
    });
  }

  // Alert Admin
  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `🖥️ [New PC Quote Request] ${quote.quoteId} - ${quote.customerName} (${quote.budgetRange})`,
    html: `
      <div style="font-family: sans-serif; padding: 16px;">
        <h3>New Assembled PC Build Request</h3>
        <p><strong>Quote ID:</strong> ${quote.quoteId}</p>
        <p><strong>Customer:</strong> ${quote.customerName} (${quote.phone})</p>
        <p><strong>Email:</strong> ${quote.email}</p>
        <p><strong>Company/Location:</strong> ${quote.companyName || 'Individual'} · ${quote.location}</p>
        <p><strong>Use Case:</strong> ${quote.useCase}</p>
        <p><strong>Budget:</strong> ${quote.budgetRange}</p>
        <p><strong>Special Requirements:</strong> ${quote.specialRequirements || 'None'}</p>
      </div>
    `,
  });
}

/**
 * Lead / Contact Form Admin Alert
 */
export async function sendLeadAlert(lead) {
  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `📩 [New Lead] ${lead.name} - ${lead.serviceCategory}`,
    html: `
      <div style="font-family: sans-serif; padding: 16px;">
        <h3>New Customer Enquiry</h3>
        <p><strong>Name:</strong> ${lead.name}</p>
        <p><strong>Phone:</strong> ${lead.phone}</p>
        <p><strong>Email:</strong> ${lead.email || 'N/A'}</p>
        <p><strong>Category:</strong> ${lead.serviceCategory}</p>
        <p><strong>Source:</strong> ${lead.source}</p>
        <p><strong>Message:</strong></p>
        <blockquote style="background: #f8fafc; padding: 12px; border-left: 4px solid #0059bb;">${lead.message}</blockquote>
      </div>
    `,
  });
}
