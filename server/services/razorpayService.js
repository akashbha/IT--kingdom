import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config();

/**
 * IT KINGDOM — Razorpay Service (TEST MODE ONLY)
 *
 * Requirements:
 * - Enforce TEST mode strictly. Fail closed if not set to 'test'.
 * - Key ID must begin with 'rzp_test_'.
 * - Never log or expose secrets.
 * - Server-side HMAC-SHA256 verification using crypto.timingSafeEqual.
 * - Server-side payment reconciliation with Razorpay Orders & Payments API.
 */

export function getRazorpayConfig() {
  const mode = (process.env.RAZORPAY_MODE || '').trim().toLowerCase();
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();

  // Fail closed if mode is not explicitly 'test'
  if (mode !== 'test') {
    throw new Error('SECURITY_ERROR: Payment gateway must be explicitly configured in TEST mode (RAZORPAY_MODE=test). Live mode is disabled.');
  }

  // Key ID validation
  if (!keyId.startsWith('rzp_test_')) {
    throw new Error('CONFIG_ERROR: RAZORPAY_KEY_ID must be a valid Razorpay test key beginning with "rzp_test_".');
  }

  if (!keySecret) {
    throw new Error('CONFIG_ERROR: RAZORPAY_KEY_SECRET is required on the backend.');
  }

  return {
    mode: 'test',
    keyId,
    keySecret,
    webhookSecret,
    currency: 'INR',
  };
}

/**
 * Create order via Razorpay Orders API
 * @param {Object} params
 * @param {number} params.amountPaise - Amount in integer paise
 * @param {string} params.receipt - Internal order or receipt reference
 * @param {Object} params.notes - Metadata notes attached to the order
 */
export async function createRazorpayOrder({ amountPaise, receipt, notes = {} }) {
  const config = getRazorpayConfig();

  if (!Number.isInteger(amountPaise) || amountPaise < 100 || amountPaise > 50000000) {
    throw new Error('VALIDATION_ERROR: Order amount must be an integer between 100 paise (₹1) and 50000000 paise (₹5,00,000).');
  }

  const payload = {
    amount: amountPaise,
    currency: 'INR',
    receipt: receipt.slice(0, 40),
    notes: {
      portal: 'IT Kingdom Bengaluru',
      ...notes,
    },
  };

  const authHeader = 'Basic ' + Buffer.from(`${config.keyId}:${config.keySecret}`).toString('base64');

  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authHeader,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    const errorMsg = data?.error?.description || `Razorpay order creation failed (HTTP ${res.status})`;
    console.error('[Razorpay Order Creation Failed]', { status: res.status, error: errorMsg });
    throw new Error(errorMsg);
  }

  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency,
    receipt: data.receipt,
    status: data.status,
    keyId: config.keyId,
  };
}

export function isRazorpayTestMode() {
  return (process.env.RAZORPAY_MODE || '').trim().toLowerCase() === 'test';
}

/**
 * Verify Razorpay payment signature using HMAC-SHA256 and timingSafeEqual
 * Payload specification: `${orderId}|${paymentId}`
 * Supports both verifyRazorpaySignature({ orderId, paymentId, signature }) and verifyRazorpaySignature(orderId, paymentId, signature)
 */
export function verifyRazorpaySignature(arg1, arg2, arg3) {
  let orderId, paymentId, signature;
  if (typeof arg1 === 'object' && arg1 !== null) {
    ({ orderId, paymentId, signature } = arg1);
  } else {
    orderId = arg1;
    paymentId = arg2;
    signature = arg3;
  }

  if (!orderId || !paymentId || !signature) {
    return false;
  }

  const config = getRazorpayConfig();
  const textToSign = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', config.keySecret)
    .update(textToSign)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Fetch payment status from Razorpay API for server-side reconciliation
 */
export async function getRazorpayPayment(paymentId) {
  if (!paymentId) {
    throw new Error('Payment ID is required');
  }

  const config = getRazorpayConfig();
  const authHeader = 'Basic ' + Buffer.from(`${config.keyId}:${config.keySecret}`).toString('base64');

  const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    method: 'GET',
    headers: {
      Authorization: authHeader,
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to fetch payment details from Razorpay: HTTP ${res.status} ${errText}`);
  }

  return await res.json();
}

/**
 * Verify Webhook signature if configured
 */
export function verifyWebhookSignature({ rawBody, signature, webhookSecret }) {
  if (!rawBody || !signature) return false;
  const secret = webhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;

  const payloadData = Buffer.isBuffer(rawBody) || typeof rawBody === 'string'
    ? rawBody
    : JSON.stringify(rawBody);

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payloadData)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
