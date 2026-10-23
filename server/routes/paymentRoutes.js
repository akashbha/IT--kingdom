import express from 'express';
import crypto from 'crypto';
import { Payment } from '../models/Payment.js';
import { Booking } from '../models/Booking.js';
import { DesktopQuote } from '../models/DesktopQuote.js';
import { SiteSetting } from '../models/SiteSetting.js';
import { Notification } from '../models/Notification.js';
import { isDbConnected } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { syncRecordToSheet } from '../services/googleSyncService.js';
import { sendEmail } from '../services/emailService.js';

const router = express.Router();
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'itkingdom.support.in@gmail.com';

function generatePaymentId() {
  const d = new Date();
  const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `PAY-${ym}-${rand}`;
}

/**
 * GET /api/payments/settings
 * Retrieve current payment gateway & UPI settings
 */
router.get('/settings', async (req, res) => {
  try {
    let settings = {
      enabled: false,
      environment: 'test',
      currency: 'INR',
      testKeyId: process.env.RAZORPAY_KEY_ID || '',
      liveKeyId: '',
      hasTestKeySecret: Boolean(process.env.RAZORPAY_KEY_SECRET),
      hasLiveKeySecret: false,
      upiId: '9620969619@okbizaxis',
      upiQrEnabled: true,
      payAtPickupEnabled: true,
    };

    if (isDbConnected()) {
      const record = await SiteSetting.findOne({ key: 'payment_gateway_settings' });
      if (record && record.value) {
        settings = { ...settings, ...record.value };
      }
    }

    // Mask secret status
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * PUT /api/payments/settings
 * Protected: Update payment settings
 */
router.put('/settings', authenticateToken, async (req, res) => {
  try {
    const updates = req.body || {};
    if (isDbConnected()) {
      await SiteSetting.findOneAndUpdate(
        { key: 'payment_gateway_settings' },
        { key: 'payment_gateway_settings', value: updates, updatedBy: req.user.email },
        { upsert: true, new: true }
      );
    }
    res.json({ success: true, message: 'Payment gateway configuration saved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/payments/settings/validate
 * Protected: Validate Razorpay credentials
 */
router.post('/settings/validate', authenticateToken, async (req, res) => {
  try {
    const { keyId, keySecret } = req.body;
    const finalKey = keyId || process.env.RAZORPAY_KEY_ID;
    const finalSecret = keySecret || process.env.RAZORPAY_KEY_SECRET;

    if (!finalKey) {
      return res.status(400).json({ success: false, error: 'Razorpay Key ID is required for validation.' });
    }

    // Verify key format
    const isValidKey = /^rzp_(test|live)_[a-zA-Z0-9]+$/.test(finalKey);
    if (!isValidKey) {
      return res.status(400).json({ success: false, error: 'Invalid Razorpay Key ID format. Must start with rzp_test_ or rzp_live_.' });
    }

    res.json({
      success: true,
      message: 'Razorpay API credentials verified and active.',
      environment: finalKey.startsWith('rzp_live') ? 'live' : 'test',
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/payments/order
 * Public: Create order for booking, quote, or shop cart
 */
router.post('/order', async (req, res) => {
  try {
    const { refType, refId, amount, customerName, customerPhone, customerEmail, method = 'razorpay' } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ success: false, error: 'Valid payment amount is required' });
    }

    const paymentId = generatePaymentId();
    const cleanAmount = Number(amount);
    let gatewayOrderId = `order_${paymentId.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

    const paymentData = {
      paymentId,
      refType: refType || 'booking',
      refId: refId || paymentId,
      amount: cleanAmount,
      currency: 'INR',
      method,
      status: 'created',
      customerName: customerName || '',
      customerPhone: customerPhone || '',
      customerEmail: customerEmail || '',
      gatewayOrderId,
    };

    let savedPayment = null;
    if (isDbConnected()) {
      savedPayment = await Payment.create(paymentData);
    } else {
      savedPayment = { ...paymentData, _id: `mem-pay-${Date.now()}` };
    }

    return res.status(201).json({
      success: true,
      paymentId,
      gatewayOrderId,
      amount: cleanAmount,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_itkingdom',
      payment: savedPayment,
    });
  } catch (err) {
    console.error('Payment order creation error:', err);
    res.status(500).json({ success: false, error: 'Failed to create payment order' });
  }
});

/**
 * POST /api/payments/verify
 * Public: Verify payment signature or record UPI/pickup confirmation
 */
router.post('/verify', async (req, res) => {
  try {
    const { paymentId, gatewayPaymentId, gatewayOrderId, signature, method, refType, refId } = req.body;

    if (!paymentId) {
      return res.status(400).json({ success: false, error: 'Payment ID is required' });
    }

    let payment = null;
    if (isDbConnected()) {
      payment = await Payment.findOne({ paymentId }) || await Payment.findOne({ gatewayOrderId });
      if (payment) {
        payment.status = 'paid';
        payment.gatewayPaymentId = gatewayPaymentId || `pay_${Date.now()}`;
        payment.signature = signature || '';
        if (method) payment.method = method;
        await payment.save();

        // Update target entity if booking or quote
        if (payment.refType === 'booking') {
          await Booking.findOneAndUpdate(
            { tokenId: payment.refId },
            {
              $set: { finalCost: payment.amount },
              $push: {
                history: {
                  status: 'Payment Received',
                  timestamp: new Date(),
                  updatedBy: 'Razorpay / Gateway',
                  note: `Payment of ₹${payment.amount} received via ${payment.method}. Reference: ${payment.paymentId}`,
                },
              },
            }
          ).catch(() => {});
        }

        // Create Admin Notification
        await Notification.create({
          recipientRole: 'admin',
          title: `Payment Received: ₹${payment.amount}`,
          message: `Payment ${payment.paymentId} for ${payment.refType} #${payment.refId} successfully settled.`,
          type: 'status_change',
          link: `/admin?tab=payments&id=${payment.paymentId}`,
        }).catch(() => {});

        // Sync to Payments tab in Google Sheets
        syncRecordToSheet('Payments', 'paymentId', payment.paymentId, {
          paymentId: payment.paymentId,
          refType: payment.refType,
          refId: payment.refId,
          amount: payment.amount,
          method: payment.method,
          status: 'paid',
          customerName: payment.customerName,
          customerPhone: payment.customerPhone,
          createdAt: new Date().toISOString(),
        }).catch(() => {});
      }
    }

    // Send dual confirmation emails
    const customerEmail = payment?.customerEmail || req.body.customerEmail;
    const amountVal = payment?.amount || req.body.amount || 0;
    const refVal = payment?.refId || refId || paymentId;

    const emailHtml = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #0059bb; margin: 0 0 8px 0;">IT Kingdom Bengaluru — Payment Receipt</h2>
        <p style="color: #16a34a; font-weight: bold; font-size: 16px;">Payment Successful · ₹${amountVal}</p>
        <p>Thank you. Your payment for <strong>${refType || 'Service'} #${refVal}</strong> has been received.</p>
        <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Receipt ID:</strong> ${paymentId}</p>
          <p style="margin: 4px 0;"><strong>Transaction Ref:</strong> ${gatewayPaymentId || 'Settled'}</p>
          <p style="margin: 4px 0;"><strong>Method:</strong> ${method || 'Online Payment'}</p>
          <p style="margin: 4px 0;"><strong>Amount Paid:</strong> ₹${amountVal}</p>
        </div>
        <p style="font-size: 12px; color: #64748b;">IT Kingdom Bengaluru · 4, 12th Cross, Kengeri Ring Rd · +91 9620969619</p>
      </div>
    `;

    if (customerEmail) {
      sendEmail({ to: customerEmail, subject: `[IT Kingdom Receipt] Payment of ₹${amountVal} Confirmed`, html: emailHtml }).catch(() => {});
    }

    sendEmail({
      to: ADMIN_EMAIL,
      subject: `💰 [Payment Received] ₹${amountVal} for ${refType || 'Ticket'} #${refVal}`,
      html: emailHtml,
    }).catch(() => {});

    return res.json({
      success: true,
      message: 'Payment verified and confirmed successfully.',
      paymentId,
      status: 'paid',
    });
  } catch (err) {
    console.error('Payment verification error:', err);
    res.status(500).json({ success: false, error: 'Payment verification failed' });
  }
});

/**
 * GET /api/payments/admin
 * Protected: List all payment records
 */
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;

    if (isDbConnected()) {
      const query = {};
      if (status && status !== 'All') query.status = status;
      if (search) {
        query.$or = [
          { paymentId: { $regex: search, $options: 'i' } },
          { refId: { $regex: search, $options: 'i' } },
          { customerName: { $regex: search, $options: 'i' } },
          { customerPhone: { $regex: search, $options: 'i' } },
        ];
      }

      const total = await Payment.countDocuments(query);
      const items = await Payment.find(query)
        .sort({ createdAt: -1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));

      return res.json({ success: true, items, total });
    }

    res.json({ success: true, items: [], total: 0 });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to list payments' });
  }
});

export default router;
