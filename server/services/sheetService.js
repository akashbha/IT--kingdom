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

import dotenv from 'dotenv';
dotenv.config();

import { google } from 'googleapis';
import { sheetQueue } from './sheetQueue.js';
import { memoryStore } from '../db.js';

export const SHEET_TABS = {
  Users: ['email', 'name', 'role', 'isActive', 'lastLogin', 'createdAt'],
  Bookings: [
    'tokenId',
    'customerName',
    'phone',
    'email',
    'address',
    'deviceType',
    'brandModel',
    'issueDescription',
    'serviceType',
    'status',
    'technicianNotes',
    'createdAt',
    'updatedAt',
  ],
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
  ],
  Leads: ['_id', 'tokenId', 'name', 'phone', 'email', 'serviceCategory', 'message', 'source', 'status', 'notes', 'createdAt'],
  Notifications: ['_id', 'recipientRole', 'title', 'message', 'type', 'link', 'isRead', 'createdAt'],
  AuditLogs: ['_id', 'actorEmail', 'action', 'entityType', 'entityId', 'details', 'ipAddress', 'createdAt'],
  SiteSettings: ['key', 'value', 'description', 'updatedAt'],
  Products: ['sku', 'title', 'category', 'inStock', 'specs', 'description', 'image', 'createdAt'],
  Services: ['slug', 'title', 'category', 'duration', 'description', 'turnaround', 'createdAt'],
  SyncLog: ['entity', 'key', 'action', 'status', 'error', 'at'],
};

export const TAB_KEY_FIELDS = {
  Bookings: 'tokenId',
  DesktopQuotes: 'quoteId',
  Users: 'email',
  Leads: '_id',
  Notifications: '_id',
  Products: 'sku',
  Services: 'slug',
  SiteSettings: 'key',
  AuditLogs: '_id',
  SyncLog: 'key',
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
  return rawKey.replace(/\\n/g, '\n');
}

/**
 * Returns an authenticated Google Sheets v4 API instance using
 * service account email + key or GOOGLE_APPLICATION_CREDENTIALS.
 */
function getSheetsClient() {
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

function objectToRowValues(tabName, obj) {
  const headers = SHEET_TABS[tabName] || [];
  return headers.map((header) => {
    const val = obj[header];
    if (val === undefined || val === null) return '';
    if (val instanceof Date) return val.toISOString();
    if (typeof val === 'object') {
      try {
        return JSON.stringify(val);
      } catch {
        return String(val);
      }
    }
    return String(val);
  });
}

/**
 * Retry helper with exponential backoff
 */
export async function withBackoff(fn, maxRetries = 3, baseDelayMs = 500) {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      return await fn();
    } catch (err) {
      attempt++;
      if (attempt >= maxRetries) throw err;
      const delay = baseDelayMs * Math.pow(2, attempt - 1);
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
    const keyField = TAB_KEY_FIELDS[tab] || 'tokenId';
    const rowValues = objectToRowValues(tab, obj);
    const headers = SHEET_TABS[tab] || [];
    const keyColIdx = headers.indexOf(keyField);

    const colLetter = String.fromCharCode(65 + (keyColIdx >= 0 ? keyColIdx : 0));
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
    const rowValues = objectToRowValues(tab, obj);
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

        if (tab === 'Bookings' && obj.tokenId) {
          memoryStore.bookings.set(obj.tokenId, obj);
          tabCount++;
        } else if (tab === 'DesktopQuotes' && obj.quoteId) {
          memoryStore.quotes.set(obj.quoteId, obj);
          tabCount++;
        } else if (tab === 'Leads' && obj._id) {
          memoryStore.leads.set(obj._id, obj);
          tabCount++;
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
        } else if (tab === 'AuditLogs' && obj._id) {
          memoryStore.auditLogs.push(obj);
          tabCount++;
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
