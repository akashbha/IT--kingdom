import express from 'express';
import rateLimit from 'express-rate-limit';
import { memoryStore } from '../db.js';
import { upsertRow, appendRow } from '../services/sheetService.js';
import { sendOrderPaymentEmails } from '../services/emailService.js';
import {
  createOrder,
  verifyPayment,
  getOrderById,
} from '../services/orderService.js';
import {
  getRazorpayConfig,
  verifyWebhookSignature,
} from '../services/razorpayService.js';

const router = express.Router();

/**
 * Cache of processed webhook event IDs to prevent duplicate processing (Idempotency)
 */
const processedWebhookEvents = new Set();

/**
 * Strict Rate Limiter for payment creation (20 requests per 15 minutes per IP)
 */
const paymentOrderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: { success: false, error: 'Payment rate limit exceeded. Please try again shortly.' },
});

/**
 * Rate Limiter for payment verification attempts (30 requests per 15 minutes per IP)
 */
const paymentVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: { success: false, error: 'Verification rate limit reached. Please wait a moment.' },
});

/**
 * GET /api/payments/config
 * Public endpoint to fetch active test mode public key ID and configuration (Never exposes secrets)
 */
router.get('/config', (req, res) => {
  try {
    const config = getRazorpayConfig();
    res.json({
      ok: true,
      success: true,
      mode: config.mode,
      keyId: config.keyId,
      currency: config.currency,
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      success: false,
      error: 'gateway_config_error',
      message: err.message,
    });
  }
});

/**
 * POST /api/payments/create-order
 * Recalculates authoritative order totals server-side and creates Razorpay test order
 */
router.post('/create-order', paymentOrderLimiter, async (req, res) => {
  try {
    const { items, customer, notes } = req.body || {};

    // Spam honeypot detection
    if (customer?.website || req.body?.website) {
      return res.status(400).json({
        ok: false,
        success: false,
        error: 'spam_rejected',
        message: 'Spam submission rejected.',
      });
    }

    if (!items || !customer) {
      return res.status(400).json({
        ok: false,
        success: false,
        error: 'missing_parameters',
        message: 'Order items and customer details are required.',
      });
    }

    const orderResult = await createOrder({ items, customer, notes });
    res.status(201).json({
      ok: true,
      success: true,
      ...orderResult,
    });
  } catch (err) {
    console.error('[Payment Create Order Error]', err.message);
    const status = err.message.startsWith('VALIDATION_') || err.message.startsWith('CART_') || err.message.startsWith('CUSTOMER_') ? 400 : 500;
    res.status(status).json({
      ok: false,
      success: false,
      error: 'order_creation_failed',
      message: err.message,
    });
  }
});

/**
 * POST /api/payments/verify
 * Verifies Razorpay HMAC-SHA256 signature and records payment idempotently
 */
router.post('/verify', paymentVerifyLimiter, async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body || {};

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        ok: false,
        success: false,
        error: 'missing_verification_tokens',
        message: 'All Razorpay payment verification parameters are required.',
      });
    }

    const verifyResult = await verifyPayment({
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    res.json({
      ok: true,
      success: true,
      ...verifyResult,
    });
  } catch (err) {
    console.error('[Payment Verify Error]', err.message);
    const status = err.message.includes('SIGNATURE_VERIFICATION_FAILED') ? 400 : 500;
    res.status(status).json({
      ok: false,
      success: false,
      error: 'payment_verification_failed',
      message: err.message,
    });
  }
});

/**
 * GET /api/payments/order/:orderId
 * Fetches order receipt details for confirmation screen & browser reconciliation
 */
router.get('/order/:orderId', (req, res) => {
  try {
    const order = getOrderById(req.params.orderId);
    if (!order) {
      return res.status(404).json({
        ok: false,
        success: false,
        error: 'Order not found',
        message: `Order reference ${req.params.orderId} could not be found.`,
      });
    }

    res.json({
      ok: true,
      success: true,
      order,
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      success: false,
      error: 'order_lookup_error',
      message: err.message,
    });
  }
});

/**
 * POST /api/payments/webhook
 * Razorpay Webhook listener for background payment events
 */
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (webhookSecret) {
      if (!signature) {
        console.warn('[Webhook Warning] Razorpay webhook missing x-razorpay-signature header.');
        return res.status(400).json({ ok: false, success: false, error: 'missing_signature' });
      }

      const isValid = verifyWebhookSignature({
        rawBody: req.body,
        signature,
        webhookSecret,
      });

      if (!isValid) {
        console.warn('[Webhook Warning] Razorpay webhook signature mismatch.');
        return res.status(400).json({ ok: false, success: false, error: 'invalid_signature' });
      }
    } else if (process.env.NODE_ENV === 'production') {
      console.warn('[Webhook Warning] RAZORPAY_WEBHOOK_SECRET is not configured in production.');
      return res.status(500).json({ ok: false, success: false, error: 'webhook_unconfigured' });
    }

    let payload = req.body;
    if (Buffer.isBuffer(payload)) {
      try {
        payload = JSON.parse(payload.toString('utf8'));
      } catch {}
    }

    const event = payload?.event;
    const eventId = payload?.event_id || payload?.id;

    // PAY-08: Deduplicate repeated webhook deliveries
    if (eventId && processedWebhookEvents.has(eventId)) {
      return res.status(200).json({ ok: true, success: true, alreadyProcessed: true, event });
    }
    if (eventId) {
      if (processedWebhookEvents.size > 2000) processedWebhookEvents.clear();
      processedWebhookEvents.add(eventId);
    }

    console.info(`[Razorpay Webhook Event] Received: ${event}`);

    // Reconcile order state on payment capture (safeguards against browser dropouts)
    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = payload?.payload?.payment?.entity;
      const rzpOrderId = paymentEntity?.order_id || payload?.payload?.order?.entity?.id;
      const paymentId = paymentEntity?.id;

      if (rzpOrderId && paymentId) {
        for (const order of memoryStore.orders.values()) {
          if (order.razorpayOrderId === rzpOrderId && order.paymentStatus === 'pending') {
            order.paymentStatus = 'paid';
            order.fulfillmentStatus = 'Processing / Ready for Delivery';
            order.razorpayPaymentId = paymentId;
            order.updatedAt = new Date().toISOString();
            memoryStore.orders.set(order.orderId, order);

            // Persist order update
            upsertRow('Orders', order.orderId, order).catch((err) => {
              console.warn(`[Webhook Sync] Sheets order update note:`, err.message);
            });

            const paymentRef = `PAY-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
            const paymentRecord = {
              time: new Date().toISOString(),
              paymentRef,
              bookingRef: order.orderId,
              razorpayOrderId: rzpOrderId,
              razorpayPaymentId: paymentId,
              amount: order.totalAmount,
              currency: order.currency || 'INR',
              status: 'captured',
              environment: process.env.RAZORPAY_MODE || 'test',
              customerName: order.customerName,
              phone: order.phone,
              email: order.email,
              notes: `Auto-reconciled via Webhook (${event}). Items: ${order.itemSummary}`,
            };

            memoryStore.payments.set(paymentRef, paymentRecord);
            appendRow('Payments', paymentRecord).catch((err) => {
              console.warn(`[Webhook Sync] Sheets payment record note:`, err.message);
            });

            // Dispatch customer confirmation emails
            try {
              if (typeof sendOrderPaymentEmails === 'function') {
                sendOrderPaymentEmails({ order, paymentId, paymentRef }).catch(() => {});
              }
            } catch {}

            console.info(`[Webhook Auto-Reconciled] Order ${order.orderId} marked paid from payment ${paymentId}`);
            break;
          }
        }
      }
    }

    // Acknowledge receipt promptly
    res.status(200).json({ ok: true, success: true, received: true, event });
  } catch (err) {
    console.error('[Razorpay Webhook Error]', err.message);
    res.status(500).json({ ok: false, success: false, error: 'webhook_processing_failed' });
  }
});

export default router;
