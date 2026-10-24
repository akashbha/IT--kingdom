import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'crypto';
import app from '../server/app.js';
import { memoryStore } from '../server/db.js';
import { calculateAuthoritativeCart } from '../server/services/orderService.js';
import { verifyRazorpaySignature, isRazorpayTestMode } from '../server/services/razorpayService.js';

describe('Razorpay Standard Checkout & Payment Flow Tests', () => {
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

  // -------------------------------------------------------------
  // TEST 1: Mode enforcement & Public Config Security Gate
  // -------------------------------------------------------------
  describe('Mode Enforcement & Public Config (GET /api/payments/config)', () => {
    it('enforces TEST MODE strictly and returns only public test key ID', async () => {
      assert.equal(isRazorpayTestMode(), true, 'isRazorpayTestMode must return true in test environment');

      const res = await fetch(`${baseUrl}/api/payments/config`);
      assert.equal(res.status, 200);
      const data = await res.json();

      assert.equal(data.ok, true);
      assert.equal(data.mode, 'test');
      assert.ok(data.keyId.startsWith('rzp_test_'), 'keyId must strictly begin with rzp_test_');
      assert.equal(data.currency, 'INR');

      // CRITICAL SECURITY ASSERTION: Zero secrets exposed in public config
      const serialized = JSON.stringify(data);
      assert.equal(serialized.includes('secret'), false, 'Response must never contain the word secret');
      assert.equal(data.keySecret, undefined);
      assert.equal(data.webhookSecret, undefined);
    });
  });

  // -------------------------------------------------------------
  // TEST 2: Authoritative Server-Side Price Recalculation
  // -------------------------------------------------------------
  describe('Server-Side Price Calculation & Anti-Tampering', () => {
    it('calculates authoritative total from server catalog and rejects client price tampering', () => {
      const products = Array.from(memoryStore.products.values());
      const product = products.find((p) => p.inStock && Number(p.price) > 0);
      assert.ok(product, 'Must have at least one valid product in memoryStore');

      const expectedUnitPrice = Math.round(Number(product.price));
      const quantity = 2;
      const expectedSubtotal = expectedUnitPrice * quantity;
      const expectedShipping = expectedSubtotal >= 999 ? 0 : 99;
      const expectedTotal = expectedSubtotal + expectedShipping;

      // Attempt client tampering: Client claims unit price is ₹1
      const tamperedItems = [
        {
          id: product.id,
          name: product.name,
          price: 1, // TAMPERED!
          quantity: quantity,
        },
      ];

      const calculated = calculateAuthoritativeCart(tamperedItems);
      assert.equal(calculated.subtotal, expectedSubtotal, 'Subtotal must be recalculated using server catalog price');
      assert.equal(calculated.shipping, expectedShipping, 'Shipping fee must adhere to authoritative thresholds');
      assert.equal(calculated.totalAmount, expectedTotal, 'Total must strictly equal authoritative subtotal + shipping');
      assert.equal(calculated.items[0].unitPrice, expectedUnitPrice, 'Item price must be reset to server catalog price');
    });

    it('rejects empty or unstocked carts', () => {
      assert.throws(() => {
        calculateAuthoritativeCart([]);
      }, /Cart is empty/);

      assert.throws(() => {
        calculateAuthoritativeCart([{ id: 'NON_EXISTENT_PRD', quantity: 1 }]);
      }, /not available in catalog/);
    });
  });

  // -------------------------------------------------------------
  // TEST 3: Order Creation Endpoint (POST /api/payments/create-order)
  // -------------------------------------------------------------
  describe('Create Payment Order (POST /api/payments/create-order)', () => {
    it('rejects order if required customer delivery fields are missing', async () => {
      const res = await fetch(`${baseUrl}/api/payments/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: 'Test Buyer',
            // missing phone, address, pincode
          },
          items: [{ productId: 'PRD-001', quantity: 1 }],
        }),
      });

      assert.equal(res.status, 400);
      const data = await res.json();
      assert.equal(data.ok, false);
      assert.ok(data.error);
    });

    it('rejects bot submission when honeypot website field is filled', async () => {
      const res = await fetch(`${baseUrl}/api/payments/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: 'Spam Bot',
            phone: '9845011223',
            email: 'bot@spam.com',
            address: '123 Fake Street',
            pincode: '560001',
            website: 'http://spam.ru', // honeypot
          },
          items: [{ productId: 'PRD-001', quantity: 1 }],
        }),
      });

      assert.equal(res.status, 400);
      const data = await res.json();
      assert.equal(data.ok, false);
      assert.equal(data.error, 'spam_rejected');
    });

    it('creates an internal order and a Razorpay order with test credentials', async () => {
      const products = Array.from(memoryStore.products.values());
      const validProduct = products.find((p) => p.inStock && Number(p.price) > 0);
      assert.ok(validProduct, 'Valid product required');

      const payload = {
        customer: {
          name: 'Rahul Sharma',
          phone: '9876543210',
          email: 'rahul.test@example.com',
          address: 'Flat 402, Green Glen Layout, Bellandur, Bengaluru',
          pincode: '560103',
          city: 'Bengaluru',
          state: 'Karnataka',
        },
        notes: 'Please ring the doorbell upon arrival',
        items: [
          {
            productId: validProduct.id,
            quantity: 1,
          },
        ],
      };

      const res = await fetch(`${baseUrl}/api/payments/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.equal(data.ok, true);
      assert.ok(data.orderId.startsWith('ITK-ORD-'), `orderId must start with ITK-ORD-, got ${data.orderId}`);
      assert.ok(data.razorpayOrderId.startsWith('order_'), `razorpayOrderId must start with order_, got ${data.razorpayOrderId}`);
      assert.ok(data.amount > 0);
      assert.equal(data.currency, 'INR');

      // Verify internal memory store received the created order
      const storedOrder = memoryStore.orders.get(data.orderId);
      assert.ok(storedOrder, 'Created order must exist in memoryStore.orders');
      assert.equal(storedOrder.paymentStatus, 'pending');
      assert.equal(storedOrder.customerName, 'Rahul Sharma');
    });
  });

  // -------------------------------------------------------------
  // TEST 4: HMAC-SHA256 Signature Verification & Idempotent Verification
  // -------------------------------------------------------------
  describe('Signature Verification & Payment Confirmation (POST /api/payments/verify)', () => {
    it('cryptographic HMAC verification accepts exact signature and rejects tampered data', () => {
      const secret = process.env.RAZORPAY_KEY_SECRET;
      const orderId = 'order_test_12345';
      const paymentId = 'pay_test_67890';
      const validSignature = crypto
        .createHmac('sha256', secret)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      // Valid check
      const isValid = verifyRazorpaySignature(orderId, paymentId, validSignature);
      assert.equal(isValid, true, 'Valid HMAC signature must verify successfully');

      // Tampered payment ID
      const isTampered = verifyRazorpaySignature(orderId, 'pay_tampered_999', validSignature);
      assert.equal(isTampered, false, 'Tampered payment ID must fail verification');

      // Invalid signature string
      const isBadSig = verifyRazorpaySignature(orderId, paymentId, 'deadbeef123456');
      assert.equal(isBadSig, false, 'Corrupted signature must fail verification');
    });

    it('processes verified payment, updates order to paid, and handles idempotency', async () => {
      // 1. Create a fresh order first
      const products = Array.from(memoryStore.products.values());
      const validProduct = products.find((p) => p.inStock && Number(p.price) > 0);
      const createRes = await fetch(`${baseUrl}/api/payments/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: 'Ananya Roy',
            phone: '9845112233',
            email: 'ananya.roy@example.com',
            address: 'Villa 12, Palm Meadows, Whitefield, Bengaluru',
            pincode: '560066',
          },
          items: [{ productId: validProduct.id, quantity: 1 }],
        }),
      });
      assert.equal(createRes.status, 201);
      const orderData = await createRes.json();

      // 2. Generate valid test HMAC signature
      const secret = process.env.RAZORPAY_KEY_SECRET;
      const testPaymentId = `pay_test_${Date.now()}`;
      const validSignature = crypto
        .createHmac('sha256', secret)
        .update(`${orderData.razorpayOrderId}|${testPaymentId}`)
        .digest('hex');

      // 3. Post verification
      const verifyRes = await fetch(`${baseUrl}/api/payments/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: orderData.orderId,
          razorpay_order_id: orderData.razorpayOrderId,
          razorpay_payment_id: testPaymentId,
          razorpay_signature: validSignature,
        }),
      });

      assert.equal(verifyRes.status, 200);
      const verifyData = await verifyRes.json();
      assert.equal(verifyData.ok, true);
      assert.equal(verifyData.verified, true);
      assert.equal(verifyData.orderId, orderData.orderId);

      // Confirm order in memory store is marked paid
      const updatedOrder = memoryStore.orders.get(orderData.orderId);
      assert.equal(updatedOrder.paymentStatus, 'paid');
      assert.equal(updatedOrder.razorpayPaymentId, testPaymentId);

      // Confirm payment record exists in memoryStore.payments
      const allPayments = Array.from(memoryStore.payments.values());
      const matchingPayments = allPayments.filter((p) => p.razorpayPaymentId === testPaymentId);
      assert.equal(matchingPayments.length, 1, 'Payment record must be created');

      // 4. Test Idempotency: Re-posting the exact same payment must succeed without duplicate payment rows
      const duplicateRes = await fetch(`${baseUrl}/api/payments/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: orderData.orderId,
          razorpay_order_id: orderData.razorpayOrderId,
          razorpay_payment_id: testPaymentId,
          razorpay_signature: validSignature,
        }),
      });

      assert.equal(duplicateRes.status, 200);
      const duplicateData = await duplicateRes.json();
      assert.equal(duplicateData.ok, true);
      assert.equal(duplicateData.alreadyVerified, true);

      const afterPayments = Array.from(memoryStore.payments.values()).filter((p) => p.razorpayPaymentId === testPaymentId);
      assert.equal(afterPayments.length, 1, 'Idempotent verification must NOT create duplicate rows');
    });
  });

  // -------------------------------------------------------------
  // TEST 5: Public Order Retrieval (GET /api/payments/order/:orderId)
  // -------------------------------------------------------------
  describe('Order Receipt Retrieval (GET /api/payments/order/:orderId)', () => {
    it('retrieves verified order receipt for confirmation screen', async () => {
      const orders = Array.from(memoryStore.orders.values());
      const paidOrder = orders.find((o) => o.paymentStatus === 'paid');
      assert.ok(paidOrder, 'Must have a paid order');

      const res = await fetch(`${baseUrl}/api/payments/order/${paidOrder.orderId}`);
      assert.equal(res.status, 200);
      const data = await res.json();

      assert.equal(data.ok, true);
      assert.equal(data.order.orderId, paidOrder.orderId);
      assert.equal(data.order.paymentStatus, 'paid');
      assert.ok(Array.isArray(data.order.items));
      assert.ok(data.order.totalAmount > 0);
    });

    it('returns 404 for unknown orderId', async () => {
      const res = await fetch(`${baseUrl}/api/payments/order/ITK-ORD-UNKNOWN-9999`);
      assert.equal(res.status, 404);
      const data = await res.json();
      assert.equal(data.ok, false);
      assert.equal(data.error, 'Order not found');
    });
  });

  // -------------------------------------------------------------
  // TEST 6: Webhook Endpoint (POST /api/payments/webhook)
  // -------------------------------------------------------------
  describe('Webhook Ingestion (POST /api/payments/webhook)', () => {
    it('acknowledges webhook events cleanly', async () => {
      const payload = {
        entity: 'event',
        event: 'payment.captured',
        payload: {
          payment: {
            entity: {
              id: 'pay_test_wh_123',
              order_id: 'order_test_wh_456',
              amount: 50000,
              currency: 'INR',
              status: 'captured',
            },
          },
        },
      };

      const res = await fetch(`${baseUrl}/api/payments/webhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.ok, true);
      assert.equal(data.received, true);
    });

    it('rejects webhook with missing or invalid signature when secret is configured', async () => {
      process.env.RAZORPAY_WEBHOOK_SECRET = 'wh_test_secret_12345';
      const payloadString = JSON.stringify({ entity: 'event', event: 'payment.captured' });

      // 1. Missing signature
      const resNoSig = await fetch(`${baseUrl}/api/payments/webhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payloadString,
      });
      assert.equal(resNoSig.status, 400);
      const dataNoSig = await resNoSig.json();
      assert.equal(dataNoSig.error, 'missing_signature');

      // 2. Tampered signature
      const resBadSig = await fetch(`${baseUrl}/api/payments/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-razorpay-signature': 'forged_deadbeef_signature',
        },
        body: payloadString,
      });
      assert.equal(resBadSig.status, 400);
      const dataBadSig = await resBadSig.json();
      assert.equal(dataBadSig.error, 'invalid_signature');

      // 3. Exact matching HMAC signature
      const validHmac = crypto
        .createHmac('sha256', 'wh_test_secret_12345')
        .update(payloadString)
        .digest('hex');

      const resGoodSig = await fetch(`${baseUrl}/api/payments/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-razorpay-signature': validHmac,
        },
        body: payloadString,
      });
      assert.equal(resGoodSig.status, 200);
      const dataGoodSig = await resGoodSig.json();
      assert.equal(dataGoodSig.ok, true);

      // Clean up test env
      delete process.env.RAZORPAY_WEBHOOK_SECRET;
    });
  });
});
