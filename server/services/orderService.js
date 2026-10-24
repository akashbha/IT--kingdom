import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { memoryStore } from '../db.js';
import { upsertRow, appendRow } from './sheetService.js';
import {
  createRazorpayOrder,
  verifyRazorpaySignature,
  getRazorpayPayment,
  getRazorpayConfig,
} from './razorpayService.js';
import { sendOrderPaymentEmails } from './emailService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CATALOG_FALLBACK_FILE = path.resolve(__dirname, '../data/catalog.fallback.json');
const ACCESSORIES_FILE = path.resolve(__dirname, '../data/accessories.json');

// Load fallback items once for lookup resilience
let fallbackCatalogCache = null;
function getFallbackCatalog() {
  if (!fallbackCatalogCache) {
    try {
      if (fs.existsSync(CATALOG_FALLBACK_FILE)) {
        fallbackCatalogCache = JSON.parse(fs.readFileSync(CATALOG_FALLBACK_FILE, 'utf8'));
      }
    } catch (e) {
      console.warn('[OrderService] Could not parse fallback catalog:', e.message);
      fallbackCatalogCache = { products: [], accessories: [] };
    }
  }
  return fallbackCatalogCache || { products: [], accessories: [] };
}

let accessoriesCache = null;
function getAccessoriesCatalog() {
  if (!accessoriesCache) {
    try {
      if (fs.existsSync(ACCESSORIES_FILE)) {
        accessoriesCache = JSON.parse(fs.readFileSync(ACCESSORIES_FILE, 'utf8'));
      }
    } catch (e) {
      console.warn('[OrderService] Could not parse accessories catalog:', e.message);
      accessoriesCache = [];
    }
  }
  return accessoriesCache || [];
}

/**
 * IT KINGDOM — Authoritative Order Management & Pricing Engine
 *
 * Requirements:
 * - Recalculates all order totals server-side using authoritative catalog pricing.
 * - Never trusts amounts or prices from browser client.
 * - Integer paise calculations for INR.
 * - Idempotent payment verification and recording.
 * - Persistence to Google Sheets Orders and Payments tabs.
 */


/**
 * Locate authoritative product from memory store or fallback files
 */
export function findAuthoritativeProduct(productId, variantSku) {
  if (!productId && !variantSku) return null;
  const cleanId = String(productId || '').trim();
  const cleanSku = String(variantSku || '').trim();

  // 1. Check variant SKU in memoryStore.products first
  if (cleanSku && memoryStore.products.has(cleanSku)) {
    const p = memoryStore.products.get(cleanSku);
    if (p.price || p.Price) {
      return {
        id: p.id || cleanSku,
        name: p.name || p.title || cleanSku,
        price: Number(p.price || p.Price),
        inStock: p.inStock !== false && p.stockStatus !== 'Out of Stock',
        category: p.category || 'Hardware',
        warranty: p.warranty || '',
      };
    }
  }

  // 2. Check productId in memoryStore.products
  if (cleanId && memoryStore.products.has(cleanId)) {
    const p = memoryStore.products.get(cleanId);
    if (cleanSku && Array.isArray(p.variants)) {
      const matchingVariant = p.variants.find((v) => v.sku === cleanSku);
      if (matchingVariant && matchingVariant.price) {
        return {
          id: matchingVariant.sku,
          name: matchingVariant.name || `${p.name} (${matchingVariant.sku})`,
          price: Number(matchingVariant.price),
          inStock: matchingVariant.inStock !== false && matchingVariant.stock > 0,
          category: p.category || 'Hardware',
          warranty: p.warranty || '',
        };
      }
    }

    if (p.price || p.Price) {
      return {
        id: p.id || cleanId,
        name: p.name || p.title || cleanId,
        price: Number(p.price || p.Price),
        inStock: p.inStock !== false && p.stockStatus !== 'Out of Stock',
        category: p.category || 'Hardware',
        warranty: p.warranty || '',
      };
    }
  }

  // 3. Check accessories.json directly as resilient fallback
  const accessories = getAccessoriesCatalog();
  const accFound = accessories.find(
    (item) =>
      item.id === cleanId ||
      item.code === cleanId ||
      (Array.isArray(item.variants) && item.variants.some((v) => v.sku === cleanSku || v.sku === cleanId))
  );

  if (accFound) {
    if (cleanSku && Array.isArray(accFound.variants)) {
      const v = accFound.variants.find((vr) => vr.sku === cleanSku);
      if (v) {
        const effectivePrice = (v.isSaleActive && v.salePrice && Number(v.salePrice) > 0)
          ? Number(v.salePrice)
          : Number(v.price || accFound.basePrice);
        return {
          id: v.sku,
          name: v.name || accFound.name,
          price: effectivePrice,
          regularPrice: Number(v.price || accFound.basePrice),
          mrp: Number(v.mrp || accFound.baseMrp || 0),
          isSaleActive: Boolean(v.isSaleActive),
          discountPercent: v.discountPercent || 0,
          inStock: v.inStock !== false && v.stock > 0,
          category: accFound.categoryName || 'Accessories',
          warranty: accFound.warranty || '',
        };
      }
    }

    const effectiveBasePrice = (accFound.isSaleActive && accFound.salePrice && Number(accFound.salePrice) > 0)
      ? Number(accFound.salePrice)
      : Number(accFound.basePrice || accFound.price || 0);

    if (effectiveBasePrice > 0) {
      return {
        id: accFound.id || cleanId,
        name: accFound.name || cleanId,
        price: effectiveBasePrice,
        regularPrice: Number(accFound.basePrice || accFound.price || 0),
        mrp: Number(accFound.baseMrp || 0),
        isSaleActive: Boolean(accFound.isSaleActive),
        discountPercent: accFound.discountPercent || 0,
        inStock: accFound.inStock !== false,
        category: accFound.categoryName || 'Accessories',
        warranty: accFound.warranty || '',
      };
    }
  }

  // 4. Check catalog fallback products & accessories
  const fb = getFallbackCatalog();
  const allItems = [...(fb.products || []), ...(fb.accessories || [])];
  const found = allItems.find(
    (item) =>
      item.id === cleanId ||
      item.code === cleanId ||
      item.sku === cleanId ||
      item.name?.toLowerCase() === cleanId.toLowerCase()
  );

  if (found && (found.price || found.Price)) {
    return {
      id: found.id || cleanId,
      name: found.name || cleanId,
      price: Number(found.price || found.Price),
      inStock: found.inStock !== false && found.stock !== 'Out of Stock',
      category: found.category || 'Accessories',
      warranty: found.warranty || '',
    };
  }

  return null;
}

/**
 * Calculate authoritative order totals server-side
 * @param {Array} rawItems - Array of { productId, quantity, variantSku }
 */
export function calculateAuthoritativeCart(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('CART_EMPTY: Cart is empty or items array is missing.');
  }

  if (rawItems.length > 50) {
    throw new Error('LIMIT_EXCEEDED: Maximum of 50 distinct items per order.');
  }

  let subtotal = 0;
  const sanitizedItems = [];

  for (const item of rawItems) {
    const productId = item.productId || item.id;
    const variantSku = item.variantSku || item.sku;
    const quantity = parseInt(item.quantity, 10);

    if (!productId && !variantSku) {
      throw new Error('INVALID_ITEM: Product identifier is missing.');
    }

    if (isNaN(quantity) || quantity <= 0 || quantity > 20) {
      throw new Error(`INVALID_QUANTITY: Quantity for product ${productId || variantSku} must be between 1 and 20.`);
    }

    const authProduct = findAuthoritativeProduct(productId, variantSku);
    if (!authProduct) {
      throw new Error(`PRODUCT_NOT_FOUND: Product "${productId || variantSku}" is not available in catalog.`);
    }

    if (!authProduct.inStock) {
      throw new Error(`OUT_OF_STOCK: Product "${authProduct.name}" is currently out of stock.`);
    }

    const unitPrice = authProduct.price;
    if (typeof unitPrice !== 'number' || isNaN(unitPrice) || unitPrice <= 0) {
      throw new Error(`INVALID_PRICE: Product "${authProduct.name}" has no valid purchase price.`);
    }

    const itemSubtotal = unitPrice * quantity;
    subtotal += itemSubtotal;

    sanitizedItems.push({
      productId: authProduct.id,
      productName: authProduct.name,
      variantSku: item.variantSku || authProduct.id,
      unitPrice,
      quantity,
      itemSubtotal,
      warranty: authProduct.warranty,
      selectedOptions: item.selectedOptions || {},
    });
  }

  // Delivery Policy: Free shipping on orders >= ₹999; ₹99 otherwise
  const shipping = subtotal >= 999 ? 0 : 99;
  const totalAmount = subtotal + shipping;

  if (totalAmount <= 0 || totalAmount > 500000) {
    throw new Error('INVALID_TOTAL: Total order amount must be between ₹1 and ₹5,00,000.');
  }

  const amountPaise = Math.round(totalAmount * 100);

  return {
    items: sanitizedItems,
    subtotal,
    shipping,
    totalAmount,
    amountPaise,
    currency: 'INR',
  };
}

/**
 * Generate a unique internal order reference (ITK-ORD-YYYYMM-NNNN)
 */
export function generateOrderId() {
  const d = new Date();
  const yearMonth = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;
  const cryptoToken = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `ITK-ORD-${yearMonth}-${cryptoToken}`;
}

/**
 * Create a new checkout order and initiate Razorpay test order
 */
export async function createOrder({ items, customer, notes = '' }) {
  // Validate customer inputs
  if (!customer || typeof customer !== 'object') {
    throw new Error('CUSTOMER_REQUIRED: Customer delivery information is required.');
  }

  const name = String(customer.name || '').trim();
  const email = String(customer.email || '').trim().toLowerCase();
  const phone = String(customer.phone || '').trim().replace(/\D/g, '');
  const address = String(customer.address || '').trim();
  const pincode = String(customer.pincode || '').trim().replace(/\D/g, '');
  const city = String(customer.city || 'Bengaluru').trim();
  const state = String(customer.state || 'Karnataka').trim();

  if (!name || name.length < 2) {
    throw new Error('VALIDATION_ERROR: Full customer name is required.');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    throw new Error('VALIDATION_ERROR: A valid email address is required for order delivery updates.');
  }

  if (phone.length < 10) {
    throw new Error('VALIDATION_ERROR: A valid 10-digit Indian mobile number is required.');
  }

  if (!address || address.length < 5) {
    throw new Error('VALIDATION_ERROR: A complete delivery address is required.');
  }

  if (pincode.length !== 6) {
    throw new Error('VALIDATION_ERROR: A valid 6-digit Indian PIN code is required.');
  }

  // Authoritative server-side price calculation
  const calculated = calculateAuthoritativeCart(items);
  const internalOrderId = generateOrderId();

  // Create order via Razorpay API in TEST mode
  const rzpOrder = await createRazorpayOrder({
    amountPaise: calculated.amountPaise,
    receipt: internalOrderId,
    notes: {
      orderId: internalOrderId,
      customerName: name,
      customerPhone: phone,
      deliveryPincode: pincode,
    },
  });

  const fullAddress = `${address}, ${city}, ${state} - ${pincode}`;
  const itemSummary = calculated.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ');

  const orderRecord = {
    orderId: internalOrderId,
    time: new Date().toISOString(),
    customerName: name,
    phone,
    email,
    address: fullAddress,
    pincode,
    itemSummary,
    itemsJson: JSON.stringify(calculated.items),
    subtotal: calculated.subtotal,
    shipping: calculated.shipping,
    totalAmount: calculated.totalAmount,
    currency: 'INR',
    paymentStatus: 'pending',
    fulfillmentStatus: 'Order Received',
    razorpayOrderId: rzpOrder.id,
    razorpayPaymentId: '',
    notes: String(notes || '').trim(),
    mode: 'test',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Save in memory store
  memoryStore.orders.set(internalOrderId, orderRecord);

  // Persist asynchronously to Google Sheets Orders tab
  upsertRow('Orders', internalOrderId, orderRecord).catch((err) => {
    console.error(`[OrderService] Failed to persist initial order ${internalOrderId} to Sheets:`, err.message);
  });

  return {
    success: true,
    orderId: internalOrderId,
    razorpayOrderId: rzpOrder.id,
    amount: calculated.amountPaise,
    subtotal: calculated.subtotal,
    shipping: calculated.shipping,
    totalAmount: calculated.totalAmount,
    currency: 'INR',
    keyId: rzpOrder.keyId,
    customer: {
      name,
      email,
      phone,
      address: fullAddress,
      pincode,
    },
    items: calculated.items,
  };
}

/**
 * Verify Razorpay payment, record transaction idempotently, and update order status
 */
export async function verifyPayment({ orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new Error('MISSING_FIELDS: All Razorpay verification parameters are required.');
  }

  // 1. Retrieve order from memory or persistence
  let order = memoryStore.orders.get(orderId);
  if (!order) {
    // Search by razorpay_order_id in memory
    for (const ord of memoryStore.orders.values()) {
      if (ord.razorpayOrderId === razorpay_order_id) {
        order = ord;
        break;
      }
    }
  }

  if (!order) {
    throw new Error(`ORDER_NOT_FOUND: No matching order found for order reference "${orderId}".`);
  }

  // 2. Idempotency Check: Already paid with same payment ID
  if (order.paymentStatus === 'paid') {
    if (order.razorpayPaymentId === razorpay_payment_id) {
      return {
        ok: true,
        success: true,
        verified: true,
        alreadyProcessed: true,
        alreadyVerified: true,
        orderId: order.orderId,
        paymentId: order.razorpayPaymentId,
        paymentStatus: 'paid',
        status: order.fulfillmentStatus,
        totalAmount: order.totalAmount,
        currency: order.currency || 'INR',
      };
    }
    throw new Error('ORDER_ALREADY_PAID: This order has already been verified and paid.');
  }

  // 3. Verify order ID association
  if (order.razorpayOrderId !== razorpay_order_id) {
    throw new Error('ORDER_MISMATCH: The Razorpay order ID does not match this internal order.');
  }

  // 4. Verify HMAC-SHA256 signature using timingSafeEqual
  const isValidSignature = verifyRazorpaySignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!isValidSignature) {
    console.warn(`[Security Alert] Signature mismatch for order ${orderId} (payment ${razorpay_payment_id})`);
    throw new Error('SIGNATURE_VERIFICATION_FAILED: The payment signature is invalid.');
  }

  // 5. Query Razorpay API for server-side verification and status check
  let paymentDetails = null;
  try {
    paymentDetails = await getRazorpayPayment(razorpay_payment_id);
  } catch (apiErr) {
    console.warn(`[OrderService] Could not reach Razorpay API for reconciliation: ${apiErr.message}. Trusting valid cryptographic HMAC.`);
  }

  if (paymentDetails) {
    const isSuccess = paymentDetails.status === 'captured' || paymentDetails.status === 'authorized';
    if (!isSuccess) {
      throw new Error(`PAYMENT_NOT_CAPTURED: Payment status is "${paymentDetails.status}". Cannot fulfill uncaptured payment.`);
    }

    const expectedPaise = Math.round(Number(order.totalAmount) * 100);
    if (paymentDetails.amount && paymentDetails.amount !== expectedPaise) {
      throw new Error(`AMOUNT_MISMATCH: Payment amount (${paymentDetails.amount} paise) does not match order amount (${expectedPaise} paise).`);
    }
  }

  // 6. Update order status to paid
  order.paymentStatus = 'paid';
  order.fulfillmentStatus = 'Processing / Ready for Delivery';
  order.razorpayPaymentId = razorpay_payment_id;
  order.updatedAt = new Date().toISOString();
  memoryStore.orders.set(order.orderId, order);

  // 7. Generate payment reference and append to Payments tab
  const paymentRef = `PAY-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
  const paymentRecord = {
    time: new Date().toISOString(),
    paymentRef,
    bookingRef: order.orderId,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    amount: order.totalAmount,
    currency: order.currency || 'INR',
    status: paymentDetails?.status || 'captured',
    environment: 'test',
    customerName: order.customerName,
    phone: order.phone,
    email: order.email,
    notes: `Items: ${order.itemSummary}`,
  };

  memoryStore.payments.set(paymentRef, paymentRecord);

  // Persist to Google Sheets Orders and Payments tabs
  try {
    await upsertRow('Orders', order.orderId, order);
    await appendRow('Payments', paymentRecord);
  } catch (persistErr) {
    console.error(`[OrderService] Google Sheets persistence warning for ${order.orderId}:`, persistErr.message);
  }

  // 8. Dispatch dual confirmation email notifications
  try {
    if (typeof sendOrderPaymentEmails === 'function') {
      sendOrderPaymentEmails({
        order,
        paymentId: razorpay_payment_id,
        paymentRef,
      }).catch((emailErr) => {
        console.warn(`[OrderService] Email dispatch note for ${order.orderId}:`, emailErr.message);
      });
    }
  } catch {}

  return {
    success: true,
    verified: true,
    orderId: order.orderId,
    paymentId: razorpay_payment_id,
    paymentRef,
    totalAmount: order.totalAmount,
    currency: order.currency || 'INR',
    fulfillmentStatus: order.fulfillmentStatus,
    customerName: order.customerName,
    email: order.email,
  };
}

/**
 * Retrieve public order status for customer tracking and checkout reconciliation
 */
export function getOrderById(orderId) {
  if (!orderId) return null;
  const cleanId = String(orderId).trim();
  const order = memoryStore.orders.get(cleanId);
  if (!order) return null;

  let parsedItems = [];
  try {
    if (order.itemsJson) {
      parsedItems = JSON.parse(order.itemsJson);
    }
  } catch {}

  return {
    orderId: order.orderId,
    time: order.time,
    customerName: order.customerName,
    itemSummary: order.itemSummary,
    items: parsedItems,
    subtotal: order.subtotal,
    shipping: order.shipping,
    totalAmount: order.totalAmount,
    currency: order.currency || 'INR',
    paymentStatus: order.paymentStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    razorpayPaymentId: order.razorpayPaymentId ? `${order.razorpayPaymentId.slice(0, 6)}...` : '',
    address: order.address,
    pincode: order.pincode,
  };
}
