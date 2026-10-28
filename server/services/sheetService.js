/**
 * IT Kingdom Bengaluru — Google Sheets Live Database Engine
 *
 * Architecture:
 * - Google Sheets API v4 is the sole persistent database.
 * - In-memory cache provides sub-millisecond reads with immediate write-through.
 * - Auto-provisions tabs and frozen row-1 headers on boot.
 * - Exponential backoff on transient errors.
 * - Zero prices or sensitive credentials exposed.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

import { google } from 'googleapis';
import { sheetQueue } from './sheetQueue.js';
import { memoryStore } from '../db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const SHEET_TABS = {
  Users: ['email', 'name', 'role', 'isActive', 'lastLogin', 'createdAt', 'passwordHash'],
  SiteSettings: ['key', 'value', 'description', 'updatedAt'],
  Services: ['ID', 'Title', 'Slug', 'Category', 'Description', 'FullDescription', 'IconName', 'ImageURL', 'ImageAlt', 'Badge', 'Status', 'FeaturedOnHome', 'DisplayOrder', 'WhatWeFix', 'Active', 'UpdatedAt'],
  Products: ['ID', 'Name', 'Category', 'Price', 'Condition', 'Description', 'ImageURL', 'StockStatus', 'Warranty', 'Active', 'CreatedAt'],
  Blog: ['ID', 'Title', 'Slug', 'Category', 'Content', 'CoverImage', 'Author', 'Published', 'Status'],
  Leads: ['Timestamp', 'LeadID', 'Name', 'Email', 'Phone', 'Company', 'RequirementType', 'Message', 'Source', 'Status'],
  Bookings: [
    'Token',
    'Timestamp',
    'CustomerName',
    'Phone',
    'Email',
    'DeviceBrand',
    'DeviceType',
    'DeviceModel',
    'ServiceIssue',
    'Symptoms',
    'Status',
    'TechnicianNotes',
  ],
  BenchJobs: ['Token', 'DateIn', 'Technician', 'Device', 'Issue', 'Status', 'DateOut'],
  AuditLogs: ['Timestamp', 'ActorEmail', 'Action', 'EntityType', 'EntityId', 'Details', 'IPAddress'],
  DesktopQuotes: [
    'quoteId',
    'customerName',
    'phone',
    'email',
    'companyName',
    'location',
    'useCase',
    'quantity',
    'components',
    'specialRequirements',
    'gstin',
    'status',
    'adminNotes',
    'createdAt',
    'updatedAt',
    'category',
    'budget',
    'warranty',
    'delivery',
    'adminNotificationStatus',
    'customerNotificationStatus',
  ],
  Notifications: ['_id', 'recipientRole', 'title', 'message', 'type', 'link', 'isRead', 'createdAt'],
  SyncLog: ['entity', 'key', 'action', 'status', 'error', 'at'],
  Orders: [
    'OrderID',
    'Time',
    'CustomerName',
    'Phone',
    'Email',
    'Address',
    'Pincode',
    'ItemSummary',
    'ItemsJSON',
    'Subtotal',
    'Shipping',
    'TotalAmount',
    'PaymentStatus',
    'FulfillmentStatus',
    'RazorpayPaymentID',
    'Notes',
  ],
  Payments: [
    'Time',
    'PaymentRef',
    'BookingRef',
    'RazorpayOrderID',
    'RazorpayPaymentID',
    'Amount',
    'Currency',
    'Status',
    'Environment',
    'CustomerName',
    'Phone',
    'Email',
    'Notes',
  ],
};

export const TAB_KEY_FIELDS = {
  Bookings: 'Token',
  BenchJobs: 'Token',
  Blog: 'ID',
  Services: 'ID',
  Products: 'ID',
  Leads: 'LeadID',
  DesktopQuotes: 'quoteId',
  Users: 'email',
  Notifications: '_id',
  SiteSettings: 'key',
  AuditLogs: 'Timestamp',
  SyncLog: 'key',
  Orders: 'OrderID',
  Payments: 'PaymentRef',
};

const syncState = {
  lastSync: null,
  activeMode: 'uninitialized',
  perTab: Object.keys(SHEET_TABS).reduce((acc, tab) => {
    acc[tab] = { rows: 0, lastWrite: null, status: 'pending' };
    return acc;
  }, {}),
  failures: [],
};

let sheetsClient = null;

function getNormalizedPrivateKey() {
  const rawKey = process.env.GOOGLE_PRIVATE_KEY || '';
  if (!rawKey) return '';
  let cleaned = rawKey.trim();
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned.replace(/\\n/g, '\n');
}

/**
 * Returns an authenticated Google Sheets v4 API instance using
 * service account email + key or GOOGLE_APPLICATION_CREDENTIALS.
 */
export function isTestEnvironment() {
  return Boolean(
    process.env.NODE_ENV === 'test' ||
    process.env.NODE_TEST_CONTEXT ||
    process.execArgv.some((a) => a.includes('--test')) ||
    (process.argv.length > 2 && process.argv.slice(2).some((a) => a === 'test' || a.endsWith('.test.js') || a.endsWith('.test.mjs') || a.endsWith('.spec.js')))
  );
}

function getSheetsClient() {
  if (isTestEnvironment()) return null;
  if (sheetsClient) return sheetsClient;

  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = getNormalizedPrivateKey();

  if (clientEmail && privateKey) {
    try {
      const auth = new google.auth.JWT({
        email: clientEmail,
        key: privateKey,
        scopes: [
          'https://www.googleapis.com/auth/spreadsheets',
          'https://www.googleapis.com/auth/drive.file',
        ],
      });
      sheetsClient = google.sheets({ version: 'v4', auth });
      return sheetsClient;
    } catch (err) {
      console.warn('[SheetService] Error initializing JWT Google Auth:', err.message);
    }
  }

  // Fallback to GOOGLE_APPLICATION_CREDENTIALS path if set
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      const auth = new google.auth.GoogleAuth({
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });
      sheetsClient = google.sheets({ version: 'v4', auth });
      return sheetsClient;
    } catch (err) {
      console.warn('[SheetService] Error initializing GoogleAuth from path:', err.message);
    }
  }

  return null;
}

export function colIndexToA1(index) {
  let temp = index;
  let letter = '';
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

const sheetHeadersCache = {};

export async function getTabHeaders(tabName) {
  if (sheetHeadersCache[tabName] && sheetHeadersCache[tabName].length > 0) {
    return sheetHeadersCache[tabName];
  }
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const client = getSheetsClient();
  if (client && spreadsheetId) {
    try {
      const res = await withBackoff(() =>
        client.spreadsheets.values.get({ spreadsheetId, range: `${tabName}!1:1` })
      );
      const existing = res.data?.values?.[0] || [];
      if (existing.length > 0) {
        sheetHeadersCache[tabName] = existing;
        return existing;
      }
    } catch {
      // ignore
    }
  }
  return SHEET_TABS[tabName] || [];
}

function getFieldCaseInsensitive(obj, header) {
  if (!obj || typeof obj !== 'object') return '';
  if (obj[header] !== undefined) return obj[header];

  const lowerHeader = String(header || '').trim().toLowerCase();
  for (const k of Object.keys(obj)) {
    if (k.toLowerCase() === lowerHeader && obj[k] !== undefined) return obj[k];
  }

  const aliases = {
    Token: ['tokenId', 'bookingToken', 'token', 'ref', 'Ref', 'quoteId', 'leadId', 'id', '_id'],
    Ref: ['tokenId', 'bookingToken', 'token', 'ref', 'Ref', 'quoteId', 'leadId', 'id', '_id'],
    LeadID: ['_id', 'leadId', 'id', 'tokenId', 'ref', 'Ref'],
    ID: ['_id', 'id', 'slug', 'sku', 'code', 'quoteId', 'leadId', 'token', 'ref', 'Ref'],
    Timestamp: ['createdAt', 'timestamp', 'time', 'date', 'updatedAt', 'received', 'Received'],
    Received: ['createdAt', 'timestamp', 'time', 'date', 'updatedAt', 'received', 'Received'],
    Time: ['time', 'createdAt', 'timestamp', 'date'],
    Title: ['name', 'title'],
    Name: ['customerName', 'name', 'contactName', 'reviewerName'],
    'Customer Name': ['customerName', 'name', 'contactName', 'reviewerName'],
    CustomerName: ['customerName', 'name', 'contactName', 'reviewerName'],
    Phone: ['phone', 'mobile', 'telephone', 'customerPhone'],
    Email: ['email', 'customerEmail', 'mail'],
    Area: ['area', 'serviceArea', 'locality', 'location'],
    Address: ['address', 'customerAddress', 'hubLocation', 'location'],
    Devices: ['devices', 'deviceBrand', 'brandModel', 'deviceType', 'brand', 'device'],
    Problem: ['problem', 'issueDescription', 'symptoms', 'detailedSymptoms', 'message', 'issue'],
    Type: ['type', 'serviceType', 'mode', 'serviceMode'],
    Service: ['service', 'serviceType', 'serviceIssue', 'issue'],
    Date: ['date', 'bookingDate', 'scheduledDate', 'createdAt'],
    'Time window': ['slot', 'timeSlot', 'timeWindow', 'time'],
    TimeWindow: ['slot', 'timeSlot', 'timeWindow', 'time'],
    Status: ['status', 'Status', 'statusText'],
    Source: ['source', 'page', 'serviceCategory'],
    Message: ['message', 'details', 'problem', 'symptoms', 'issueDescription'],
    Page: ['page', 'source', 'url'],
    Company: ['company', 'companyName'],
    TechnicianNotes: ['technicianNotes', 'notes', 'adminNotes', 'note'],
    'Note (shown to customer)': ['technicianNotes', 'notes', 'adminNotes', 'note'],
    IconName: ['icon', 'iconName'],
    Active: ['isActive', 'active', 'isPublished'],
    Features: ['features', 'featuresJson'],
    ImageURL: ['image', 'imageUrl', 'coverImage', 'photo'],
    'Image URL': ['image', 'imageUrl', 'coverImage', 'photo'],
    CoverImage: ['coverImage', 'image', 'imageUrl'],
    'Cover image URL': ['coverImage', 'image', 'imageUrl'],
    Content: ['content', 'body', 'markdown'],
    RequirementType: ['serviceCategory', 'requirementType', 'requirement', 'service'],
    ServiceIssue: ['serviceType', 'issue', 'service', 'serviceIssue', 'issueDescription'],
    Symptoms: ['issueDescription', 'symptoms', 'message', 'details', 'problem'],
    DeviceBrand: ['brand', 'deviceBrand', 'brandModel'],
    DeviceModel: ['model', 'deviceModel', 'brandModel'],
    DeviceType: ['deviceType', 'type', 'device'],
    StockStatus: ['inStock', 'stockStatus', 'stock'],
    ActorEmail: ['actorEmail', 'admin', 'user'],
    EntityType: ['entityType', 'type'],
    EntityId: ['entityId', 'id'],
    IPAddress: ['ipAddress', 'ip'],
    DateIn: ['dateIn', 'createdAt', 'timestamp'],
    DateOut: ['dateOut', 'completedAt'],
    Technician: ['technician', 'assignee', 'tech'],
    Device: ['device', 'deviceType', 'brandModel', 'devices'],
    Issue: ['issue', 'issueDescription', 'problem', 'symptoms'],
    OrderID: ['orderId', 'id', '_id', 'token'],
    'Order ID': ['orderId', 'id', '_id', 'token'],
    PaymentRef: ['paymentRef', 'ref', 'paymentId', '_id'],
    'Payment Ref': ['paymentRef', 'ref', 'paymentId', '_id'],
    TotalAmount: ['totalAmount', 'total', 'amount'],
    'Total Amount': ['totalAmount', 'total', 'amount'],
    PaymentStatus: ['paymentStatus', 'status'],
    'Payment Status': ['paymentStatus', 'status'],
    RazorpayPaymentID: ['razorpayPaymentId', 'razorpay_payment_id', 'paymentId'],
    'Razorpay Payment ID': ['razorpayPaymentId', 'razorpay_payment_id', 'paymentId'],
    RazorpayOrderID: ['razorpayOrderId', 'razorpay_order_id', 'orderId'],
    'Razorpay Order ID': ['razorpayOrderId', 'razorpay_order_id', 'orderId'],
    BookingRef: ['bookingRef', 'orderId', 'refNumber', 'ref'],
    'Booking Ref': ['bookingRef', 'orderId', 'refNumber', 'ref'],
  };

  if (aliases[header]) {
    for (const alias of aliases[header]) {
      if (obj[alias] !== undefined) return obj[alias];
    }
  }

  // Also try trimmed lowercase key match
  for (const k of Object.keys(obj)) {
    if (k.trim().toLowerCase() === lowerHeader && obj[k] !== undefined) {
      return obj[k];
    }
  }

  return '';
}

function objectToRowValues(tabName, obj, explicitHeaders = null) {
  const headers = explicitHeaders || sheetHeadersCache[tabName] || SHEET_TABS[tabName] || [];
  return headers.map((header) => {
    let val = getFieldCaseInsensitive(obj, header);
    if (header === 'Active') {
      if (typeof val === 'boolean') {
        val = val ? 'TRUE' : 'FALSE';
      } else if (typeof val === 'string') {
        val = val.toUpperCase() === 'TRUE' ? 'TRUE' : (val.toUpperCase() === 'FALSE' ? 'FALSE' : val);
      }
    }
    if (val === undefined || val === null) return '';
    if (val instanceof Date) return val.toISOString();
    if (typeof val === 'object') {
      try {
        return JSON.stringify(val);
      } catch {
        return String(val);
      }
    }
    const str = String(val);
    if (/^[=+\-@]/.test(str)) {
      return "'" + str;
    }
    return str;
  });
}

/**
 * Retry helper with exponential backoff & rate limit handling
 */
export async function withBackoff(fn, maxRetries = 4, baseDelayMs = 1000) {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      return await fn();
    } catch (err) {
      attempt++;
      if (attempt >= maxRetries) throw err;
      const isRateLimit =
        err?.status === 429 ||
        err?.code === 429 ||
        String(err?.message || '').includes('Quota exceeded') ||
        String(err?.message || '').includes('RESOURCE_EXHAUSTED');
      const delay = isRateLimit ? 2500 * attempt : baseDelayMs * Math.pow(2, attempt - 1);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

async function recordSyncLog(entity, key, action, status, error = '') {
  const at = new Date().toISOString();
  const logObj = { entity, key: String(key || ''), action, status, error: String(error || ''), at };

  if (syncState.perTab[entity]) {
    syncState.perTab[entity].lastWrite = at;
    syncState.perTab[entity].status = status === 'ok' ? 'ok' : 'error';
    if (status === 'ok') syncState.perTab[entity].rows += 1;
  }
  syncState.lastSync = at;

  if (status !== 'ok') {
    syncState.failures.unshift({ entity, key, error, at });
    if (syncState.failures.length > 50) syncState.failures.pop();
  }

  const client = getSheetsClient();
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (client && spreadsheetId && entity !== 'SyncLog') {
    try {
      const row = objectToRowValues('SyncLog', logObj);
      await client.spreadsheets.values.append({
        spreadsheetId,
        range: 'SyncLog!A:F',
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [row] },
      });
    } catch {
      // Ignore SyncLog append failures
    }
  }
}

/**
 * Programmatically create missing tabs & set frozen row 1 headers
 */
export async function ensureTabs() {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const client = getSheetsClient();

  if (!spreadsheetId || !client) {
    syncState.activeMode = 'in_memory_only';
    console.info(`[SheetService] Active database mode: IN-MEMORY (Google Service Account credentials pending in .env).`);
    Object.keys(SHEET_TABS).forEach((tab) => {
      syncState.perTab[tab].status = 'ok';
    });
    return { success: true, mode: syncState.activeMode };
  }

  try {
    syncState.activeMode = 'google_sheets_live';

    // Fetch existing sheets metadata with retry
    const meta = await withBackoff(() => client.spreadsheets.get({ spreadsheetId }));
    const existingSheets = (meta.data.sheets || []).map((s) => s.properties?.title);

    const requests = [];
    const tabsToCreate = Object.keys(SHEET_TABS).filter((tab) => !existingSheets.includes(tab));

    for (const tab of tabsToCreate) {
      requests.push({
        addSheet: {
          properties: {
            title: tab,
            gridProperties: {
              frozenRowCount: 1,
            },
          },
        },
      });
    }

    if (requests.length > 0) {
      await withBackoff(() =>
        client.spreadsheets.batchUpdate({
          spreadsheetId,
          requestBody: { requests },
        })
      );
    }

    // Populate frozen row 1 headers for all tabs
    for (const [tab, headers] of Object.entries(SHEET_TABS)) {
      const headerRange = `${tab}!1:1`;
      const current = await client.spreadsheets.values
        .get({ spreadsheetId, range: headerRange })
        .catch(() => null);

      const existingHeader = current?.data?.values?.[0] || [];
      if (existingHeader.length === 0) {
        await withBackoff(() =>
          client.spreadsheets.values.update({
            spreadsheetId,
            range: `${tab}!A1`,
            valueInputOption: 'USER_ENTERED',
            requestBody: { values: [headers] },
          })
        );
        sheetHeadersCache[tab] = headers;
      } else {
        sheetHeadersCache[tab] = existingHeader;
      }
      syncState.perTab[tab].status = 'ok';
    }

    console.info(`✅ [SheetService] Verified tabs in Google Sheets.`);
    return { success: true, mode: 'google_sheets_live', tabs: Object.keys(SHEET_TABS) };
  } catch (err) {
    console.warn('[SheetService] Tab verification warning:', err.message);
    syncState.failures.push({ entity: 'init', error: err.message, at: new Date().toISOString() });
    return { success: false, error: err.message };
  }
}

/**
 * Keyed upsert into a specific Google Sheet tab
 */
export async function upsertRow(tab, key, obj) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const client = getSheetsClient();

  if (!client || !spreadsheetId) {
    await recordSyncLog(tab, key, 'upsert', 'ok', 'Buffered in memory');
    return { success: true, mirrored: true, mode: syncState.activeMode };
  }

  try {
    const headers = await getTabHeaders(tab);
    const rowValues = objectToRowValues(tab, obj, headers);
    const keyField = TAB_KEY_FIELDS[tab] || 'tokenId';

    let keyColIdx = headers.findIndex((h) => {
      const lh = String(h || '').trim().toLowerCase();
      const kf = String(keyField).trim().toLowerCase();
      if (lh === kf) return true;
      if (tab === 'Bookings' && (lh === 'ref' || lh === 'token' || lh === 'tokenid')) return true;
      if (tab === 'Leads' && (lh === 'leadid' || lh === 'id' || lh === 'ref' || lh === 'token')) return true;
      if (lh === 'id' || lh === '_id' || lh === 'quoteid' || lh === 'order id' || lh === 'payment ref') return true;
      return false;
    });
    if (keyColIdx < 0) keyColIdx = 0;

    const colLetter = colIndexToA1(keyColIdx);
    const range = `${tab}!${colLetter}:${colLetter}`;

    const colRes = await withBackoff(() =>
      client.spreadsheets.values.get({ spreadsheetId, range })
    );
    const colValues = colRes.data.values || [];

    const stringKey = String(key || '').trim().toLowerCase();
    let rowIndex = -1;

    for (let i = 1; i < colValues.length; i++) {
      const cellVal = String(colValues[i]?.[0] || '').trim().toLowerCase();
      if (cellVal && cellVal === stringKey) {
        rowIndex = i + 1;
        break;
      }
    }

    if (rowIndex > 1) {
      await withBackoff(() =>
        client.spreadsheets.values.update({
          spreadsheetId,
          range: `${tab}!A${rowIndex}`,
          valueInputOption: 'USER_ENTERED',
          requestBody: { values: [rowValues] },
        })
      );
    } else {
      await withBackoff(() =>
        client.spreadsheets.values.append({
          spreadsheetId,
          range: `${tab}!A:A`,
          valueInputOption: 'USER_ENTERED',
          requestBody: { values: [rowValues] },
        })
      );
    }

    await recordSyncLog(tab, key, 'upsert', 'ok');

    sheetQueue.flush(async (queued) => {
      await upsertRow(queued.tab, queued.key, queued.obj);
    }).catch(() => {});

    return { success: true, tab, key };
  } catch (err) {
    console.error(`❌ [SheetService] Error upserting [${tab} / ${key}]:`, err.message);
    await recordSyncLog(tab, key, 'upsert', 'error', err.message);
    sheetQueue.enqueue({ tab, key, obj });
    return { success: false, error: err.message };
  }
}

/**
 * Append row (for append-only tabs like AuditLogs)
 */
export async function appendRow(tab, obj) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const client = getSheetsClient();

  if (!client || !spreadsheetId) {
    await recordSyncLog(tab, obj._id || 'log', 'append', 'ok', 'Appended to memory');
    return { success: true, mirrored: true };
  }

  try {
    const headers = await getTabHeaders(tab);
    const rowValues = objectToRowValues(tab, obj, headers);
    await withBackoff(() =>
      client.spreadsheets.values.append({
        spreadsheetId,
        range: `${tab}!A:A`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [rowValues] },
      })
    );

    await recordSyncLog(tab, obj._id || 'log', 'append', 'ok');
    return { success: true, tab };
  } catch (err) {
    console.error(`❌ [SheetService] Error appending to ${tab}:`, err.message);
    await recordSyncLog(tab, obj._id || 'log', 'append', 'error', err.message);
    sheetQueue.enqueue({ tab, key: obj._id, obj, isAppend: true });
    return { success: false, error: err.message };
  }
}

/**
 * Delete row matching key from a specific Google Sheet tab
 */
export async function deleteRowFromSheet(tab, key) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const client = getSheetsClient();

  if (!client || !spreadsheetId) {
    await recordSyncLog(tab, key, 'delete', 'ok', 'Deleted from memory');
    return { success: true, mirrored: true };
  }

  try {
    const headers = await getTabHeaders(tab);
    const keyField = TAB_KEY_FIELDS[tab] || 'ID';
    let keyColIdx = headers.findIndex((h) => {
      const lh = String(h || '').trim().toLowerCase();
      const kf = String(keyField).trim().toLowerCase();
      if (lh === kf) return true;
      if (tab === 'Bookings' && (lh === 'ref' || lh === 'token' || lh === 'tokenid')) return true;
      if (tab === 'Leads' && (lh === 'leadid' || lh === 'id' || lh === 'ref' || lh === 'token')) return true;
      if (lh === 'id' || lh === '_id' || lh === 'quoteid' || lh === 'order id' || lh === 'payment ref') return true;
      return false;
    });
    if (keyColIdx < 0) keyColIdx = 0;

    const colLetter = colIndexToA1(keyColIdx);
    const range = `${tab}!${colLetter}:${colLetter}`;

    const colRes = await withBackoff(() =>
      client.spreadsheets.values.get({ spreadsheetId, range })
    );
    const colValues = colRes.data.values || [];
    const stringKey = String(key || '').trim().toLowerCase();
    let rowIndex = -1;

    for (let i = 1; i < colValues.length; i++) {
      const cellVal = String(colValues[i]?.[0] || '').trim().toLowerCase();
      if (cellVal && cellVal === stringKey) {
        rowIndex = i; // 0-based row index in sheet grid
        break;
      }
    }

    // Secondary lookup: if not found in primary ID column, search Slug / Title column
    if (rowIndex < 1 && (tab === 'Blog' || tab === 'Services' || tab === 'Products')) {
      const altColIdx = headers.findIndex((h) => {
        const lh = String(h || '').trim().toLowerCase();
        return lh === 'slug' || lh === 'title' || lh === 'name';
      });
      if (altColIdx >= 0 && altColIdx !== keyColIdx) {
        const altColLetter = colIndexToA1(altColIdx);
        const altRange = `${tab}!${altColLetter}:${altColLetter}`;
        const altColRes = await withBackoff(() =>
          client.spreadsheets.values.get({ spreadsheetId, range: altRange })
        );
        const altValues = altColRes.data.values || [];
        for (let i = 1; i < altValues.length; i++) {
          const cellVal = String(altValues[i]?.[0] || '').trim().toLowerCase();
          if (cellVal && (cellVal === stringKey || decodeURIComponent(cellVal) === stringKey)) {
            rowIndex = i;
            break;
          }
        }
      }
    }

    if (rowIndex >= 1) {
      const meta = await withBackoff(() => client.spreadsheets.get({ spreadsheetId }));
      const sheet = (meta.data.sheets || []).find((s) => s.properties?.title === tab);
      if (sheet && sheet.properties?.sheetId !== undefined) {
        const sheetId = sheet.properties.sheetId;
        await withBackoff(() =>
          client.spreadsheets.batchUpdate({
            spreadsheetId,
            requestBody: {
              requests: [
                {
                  deleteDimension: {
                    range: {
                      sheetId: sheetId,
                      dimension: 'ROWS',
                      startIndex: rowIndex,
                      endIndex: rowIndex + 1,
                    },
                  },
                },
              ],
            },
          })
        );
        await recordSyncLog(tab, key, 'delete', 'ok');
        return { success: true, deletedRow: rowIndex + 1 };
      }
    }

    return { success: true, message: 'Row not found on sheet' };
  } catch (err) {
    console.error(`❌ [SheetService] Error deleting row from ${tab} [${key}]:`, err.message);
    await recordSyncLog(tab, key, 'delete', 'error', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Push all in-memory records to Google Sheets
 */
export async function fullSync() {
  await ensureTabs();

  const bookings = Array.from(memoryStore.bookings.values());
  const quotes = Array.from(memoryStore.quotes.values());
  const leads = Array.from(memoryStore.leads.values());
  const users = Array.from(memoryStore.users.values());
  const notifications = Array.from(memoryStore.notifications.values());
  const settings = Array.from(memoryStore.settings.entries()).map(([k, v]) => ({ key: k, value: v, updatedAt: new Date().toISOString() }));

  for (const b of bookings) await upsertRow('Bookings', b.tokenId, b);
  for (const q of quotes) await upsertRow('DesktopQuotes', q.quoteId, q);
  for (const l of leads) await upsertRow('Leads', l._id, l);
  for (const u of users) await upsertRow('Users', u.email, u);
  for (const n of notifications) await upsertRow('Notifications', n._id, n);
  for (const s of settings) await upsertRow('SiteSettings', s.key, s);

  return {
    success: true,
    syncedCounts: {
      bookings: bookings.length,
      quotes: quotes.length,
      leads: leads.length,
      users: users.length,
      notifications: notifications.length,
      settings: settings.length,
    },
    lastSync: syncState.lastSync,
  };
}

/**
 * Pull all data from Google Sheets into the in-memory store on boot
 */
export async function loadAllFromSheetsToMemory() {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const client = getSheetsClient();

  if (!client || !spreadsheetId) {
    return { success: false, error: 'credentials_missing' };
  }

  const counts = {};

  for (const tab of Object.keys(SHEET_TABS)) {
    if (tab === 'SyncLog') continue;
    try {
      const res = await withBackoff(() =>
        client.spreadsheets.values.get({
          spreadsheetId,
          range: `${tab}!A1:Z`,
        })
      );
      const rows = res.data.values || [];
      if (rows.length <= 1) {
        counts[tab] = 0;
        continue;
      }

      // Clear memory collections for this tab so deletions in Google Sheets are immediately honored
      if (tab === 'Bookings') memoryStore.bookings.clear();
      else if (tab === 'BenchJobs') memoryStore.benchJobs.clear();
      else if (tab === 'Leads') memoryStore.leads.clear();
      else if (tab === 'DesktopQuotes') memoryStore.quotes.clear();
      else if (tab === 'Orders') memoryStore.orders.clear();
      else if (tab === 'Payments') memoryStore.payments.clear();

      const headers = rows[0].map((h) => String(h || '').trim());
      let tabCount = 0;

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0 || !row[0]) continue;

        const obj = {};
        headers.forEach((h, colIdx) => {
          let val = row[colIdx] !== undefined ? row[colIdx] : '';
          if (typeof val === 'string' && (val.startsWith('{') || val.startsWith('['))) {
            try {
              val = JSON.parse(val);
            } catch {}
          }
          obj[h] = val;
        });

        if (tab === 'Bookings') {
          const token = obj.Token || obj.tokenId || obj.bookingToken || obj.Ref || obj.ref;
          if (token) {
            obj.tokenId = token;
            obj.token = token;
            obj.customerName = obj.CustomerName || obj.customerName || obj.Name || obj.name || '';
            obj.phone = obj.Phone || obj.phone || '';
            obj.email = obj.Email || obj.email || '';
            obj.deviceBrand = obj.DeviceBrand || obj.deviceBrand || obj.Devices || obj.devices || '';
            obj.deviceType = obj.DeviceType || obj.deviceType || 'Laptop';
            obj.deviceModel = obj.DeviceModel || obj.deviceModel || '';
            obj.brandModel = obj.brandModel || obj.Devices || [obj.deviceBrand, obj.deviceModel].filter(Boolean).join(' ') || '';
            obj.serviceIssue = obj.ServiceIssue || obj.serviceType || obj.serviceIssue || obj.Service || obj.service || '';
            obj.serviceType = obj.serviceType || obj.serviceIssue || obj.Service || 'Doorstep Diagnostic';
            obj.symptoms = obj.Symptoms || obj.issueDescription || obj.symptoms || obj.Problem || obj.problem || '';
            obj.issueDescription = obj.issueDescription || obj.symptoms || obj.Problem || '';
            obj.area = obj.Area || obj.area || '';
            obj.address = obj.Address || obj.address || '';
            obj.date = obj.Date || obj.date || '';
            obj.slot = obj['Time window'] || obj.slot || obj.timeSlot || '';
            obj.status = obj.Status || obj.status || 'Received';
            obj.technicianNotes = obj.TechnicianNotes || obj.technicianNotes || '';
            obj.createdAt = obj.Timestamp || obj.createdAt || obj.Received || new Date().toISOString();
            obj.updatedAt = obj.updatedAt || obj.createdAt;
            memoryStore.bookings.set(token, obj);
            tabCount++;
          }
        } else if (tab === 'BenchJobs') {
          const benchToken = obj.Token || obj.token || obj.tokenId;
          if (benchToken) {
            obj.token = benchToken;
            obj.tokenId = benchToken;
            obj.dateIn = obj.DateIn || obj.dateIn || new Date().toISOString();
            obj.technician = obj.Technician || obj.technician || 'Unassigned';
            obj.device = obj.Device || obj.device || '';
            obj.issue = obj.Issue || obj.issue || '';
            obj.status = obj.Status || obj.status || 'Pending';
            obj.dateOut = obj.DateOut || obj.dateOut || '';
            memoryStore.benchJobs.set(benchToken, obj);
            tabCount++;
          }
        } else if (tab === 'Blog') {
          const blogId = obj.ID || obj.id || obj.slug;
          if (blogId) {
            obj.id = String(blogId);
            obj.title = obj.Title || obj.title || '';
            obj.slug = obj.Slug || obj.slug || '';
            obj.category = obj.Category || obj.category || 'General';
            obj.content = obj.Content || obj.content || obj.body || '';
            obj.body = obj.body || obj.content;
            obj.coverImage = obj.CoverImage || obj.coverImage || obj.image || '';
            obj.image = obj.coverImage;
            obj.author = obj.Author || obj.author || 'IT Kingdom Desk';
            obj.published = obj.Published || obj.published || obj.date || new Date().toISOString();
            obj.date = obj.published;
            obj.status = obj.Status || obj.status || 'Published';
            obj.isPublished = obj.status === 'Published';
            memoryStore.blog.set(String(blogId), obj);
            if (obj.slug) memoryStore.blog.set(obj.slug, obj);
            tabCount++;
          }
        } else if (tab === 'Services') {
          const serviceId = obj.ID || obj.id || obj.slug;
          if (serviceId) {
            obj.id = String(serviceId);
            obj.title = obj.Title || obj.title || obj.name || '';
            obj.name = obj.title;
            obj.slug = obj.Slug || obj.slug || '';
            obj.category = obj.Category || obj.category || 'Laptop Repair';
            obj.description = obj.Description || obj.description || obj.short || '';
            obj.short = obj.description;
            obj.shortDesc = obj.description;
            obj.long = obj.FullDescription || obj.long || obj.description;
            obj.fullDesc = obj.long;
            obj.iconName = obj.IconName || obj.iconName || obj.icon || 'laptop_chromebook';
            obj.icon = obj.iconName;
            obj.image = obj.ImageURL || obj.image || '';
            obj.alt = obj.ImageAlt || obj.alt || `${obj.name} - IT Kingdom Bengaluru`;
            obj.badge = obj.Badge || obj.badge || 'Verified Service';
            obj.status = obj.Status || (obj.Active === true || obj.Active === 'TRUE' || obj.Active === 'true' ? 'Published' : 'Draft');
            obj.active = obj.status === 'Published' || obj.Active === true || obj.Active === 'true' || obj.Active === 'TRUE' || obj.Active === 1;
            obj.isPublished = obj.active;
            obj.featuredOnHome = obj.FeaturedOnHome === true || obj.FeaturedOnHome === 'TRUE' || obj.FeaturedOnHome === 'true';
            obj.order = Number(obj.DisplayOrder || obj.order || 99);
            obj.whatWeFix = Array.isArray(obj.WhatWeFix) ? obj.WhatWeFix : (typeof obj.WhatWeFix === 'string' && obj.WhatWeFix.startsWith('[') ? JSON.parse(obj.WhatWeFix || '[]') : []);
            obj.updatedAt = obj.UpdatedAt || obj.updatedAt || new Date().toISOString();

            memoryStore.services.set(String(serviceId), obj);
            if (obj.slug) memoryStore.services.set(obj.slug, obj);

            // Synchronize with catalogService
            import('./catalogService.js').then(({ catalogService }) => {
              const exIdx = catalogService.services.findIndex((s) => s.id === obj.id || s.slug === obj.slug);
              if (exIdx >= 0) {
                catalogService.services[exIdx] = { ...catalogService.services[exIdx], ...obj };
              } else {
                catalogService.services.push(obj);
              }
            }).catch(() => {});

            tabCount++;
          }
        } else if (tab === 'Products') {
          const productId = obj.ID || obj.id || obj.sku || obj.code;
          const nameVal = obj.Name || obj.name || obj.title || '';
          if (productId && String(productId).trim() && String(productId).trim().toUpperCase() !== 'FALSE' && nameVal.trim()) {
            const cleanId = String(productId).trim();
            const activeRaw = obj.Active !== undefined ? obj.Active : obj.active;
            const isActive = activeRaw === true || String(activeRaw).toUpperCase() === 'TRUE' || activeRaw === 1 || activeRaw === '1';
            const priceNum = Number(obj.Price !== undefined && obj.Price !== '' ? obj.Price : (obj.price !== undefined ? obj.price : 0)) || 0;
            const stock = obj.StockStatus || obj.stockStatus || 'In Stock';
            const item = {
              id: cleanId,
              ID: cleanId,
              code: cleanId,
              sku: cleanId,
              name: obj.Name || obj.name || obj.title || '',
              Name: obj.Name || obj.name || obj.title || '',
              title: obj.Name || obj.name || obj.title || '',
              category: obj.Category || obj.category || '',
              Category: obj.Category || obj.category || '',
              price: priceNum,
              Price: priceNum,
              condition: obj.Condition || obj.condition || 'New',
              Condition: obj.Condition || obj.condition || 'New',
              description: obj.Description || obj.description || '',
              Description: obj.Description || obj.description || '',
              imageUrl: obj.ImageURL || obj.imageUrl || obj.image || '',
              ImageURL: obj.ImageURL || obj.imageUrl || obj.image || '',
              image: obj.ImageURL || obj.imageUrl || obj.image || '',
              stockStatus: stock,
              StockStatus: stock,
              inStock: stock !== 'Out of Stock',
              warranty: obj.Warranty || obj.warranty || '',
              Warranty: obj.Warranty || obj.warranty || '',
              active: isActive,
              Active: isActive ? 'TRUE' : 'FALSE',
              createdAt: obj.CreatedAt || obj.createdAt || new Date().toISOString(),
              CreatedAt: obj.CreatedAt || obj.createdAt || new Date().toISOString(),
            };
            memoryStore.products.set(cleanId, item);
            tabCount++;
          }
        } else if (tab === 'DesktopQuotes' && obj.quoteId) {
          memoryStore.quotes.set(obj.quoteId, obj);
          tabCount++;
        } else if (tab === 'Leads') {
          const leadId = obj.LeadID || obj._id || obj.leadId || obj.Ref || obj.Token;
          if (leadId) {
            obj._id = String(leadId);
            obj.leadId = obj._id;
            obj.createdAt = obj.Timestamp || obj.createdAt || obj.Received || new Date().toISOString();
            obj.name = obj.Name || obj.name || '';
            obj.email = obj.Email || obj.email || '';
            obj.phone = obj.Phone || obj.phone || '';
            obj.company = obj.Company || obj.company || '';
            obj.requirementType = obj.RequirementType || obj.requirementType || obj.serviceCategory || '';
            obj.serviceCategory = obj.requirementType;
            obj.message = obj.Message || obj.message || '';
            obj.source = obj.Source || obj.source || 'Contact';
            obj.status = obj.Status || obj.status || 'New';
            memoryStore.leads.set(String(leadId), obj);
            tabCount++;
          }
        } else if (tab === 'Users' && obj.email) {
          memoryStore.users.set(obj.email.toLowerCase().trim(), obj);
          tabCount++;
        } else if (tab === 'Notifications' && obj._id) {
          memoryStore.notifications.set(obj._id, {
            ...obj,
            isRead: obj.isRead === true || obj.isRead === 'true',
          });
          tabCount++;
        } else if (tab === 'SiteSettings' && obj.key) {
          memoryStore.settings.set(obj.key, obj.value);
          tabCount++;
        } else if (tab === 'Orders') {
          const orderId = obj.OrderID || obj.orderId || obj.id;
          if (orderId) {
            obj.orderId = String(orderId);
            obj.id = String(orderId);
            memoryStore.orders.set(String(orderId), obj);
            tabCount++;
          }
        } else if (tab === 'Payments') {
          const paymentRef = obj.PaymentRef || obj.paymentRef || obj.paymentId;
          if (paymentRef) {
            obj.paymentRef = String(paymentRef);
            memoryStore.payments.set(String(paymentRef), obj);
            tabCount++;
          }
        } else if (tab === 'AuditLogs') {
          const logId = obj.Timestamp ? `audit-${new Date(obj.Timestamp).getTime()}` : obj._id || `audit-${Date.now()}`;
          memoryStore.auditLogs.push({ ...obj, _id: logId });
          tabCount++;
        }
      }

      if (tab === 'Bookings' && tabCount > 0) {
        try {
          const bookingsPath = path.resolve(__dirname, '../data/bookings.json');
          const list = Array.from(memoryStore.bookings.values());
          fs.writeFileSync(bookingsPath, JSON.stringify(list, null, 2), 'utf8');
        } catch (e) {
          console.warn('[SheetService] Bookings disk sync warning:', e.message);
        }
      }

      counts[tab] = tabCount;
      if (syncState.perTab[tab]) {
        syncState.perTab[tab].rows = tabCount;
        syncState.perTab[tab].status = 'ok';
      }
    } catch (err) {
      console.warn(`[SheetService] Notice loading tab ${tab}:`, err.message);
      counts[tab] = 0;
    }
  }

  console.info('✅ [SheetService] Loaded persistent records from Google Sheets into memory.');
  return { success: true, counts };
}

/**
 * Diagnostic status for admin health check
 */
export function getSyncStatus() {
  return {
    success: true,
    tabs: Object.keys(SHEET_TABS),
    lastSync: syncState.lastSync,
    activeMode: syncState.activeMode,
    perTab: syncState.perTab,
    failures: syncState.failures,
    queue: sheetQueue.getStatus(),
  };
}

export async function testSheetSync() {
  const testKey = `TEST-${Date.now()}`;
  const testObj = {
    tokenId: testKey,
    customerName: 'IT Kingdom Sync Diagnostics Bot',
    phone: '9620969619',
    email: 'itkingdom.support.in@gmail.com',
    serviceType: 'Doorstep Diagnostic',
    status: 'New',
    issueDescription: 'Automated Sheet Write-Through Verification Probe',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const writeRes = await upsertRow('Bookings', testKey, testObj);
  return {
    success: writeRes.success,
    testKey,
    timestamp: new Date().toISOString(),
  };
}

export async function pullFromSheet() {
  return loadAllFromSheetsToMemory();
}
