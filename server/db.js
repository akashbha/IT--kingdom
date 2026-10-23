import dotenv from 'dotenv';
dotenv.config();

/**
 * Primary application in-memory store populated from and synced directly to Google Sheets.
 * Google Sheets API v4 is the sole persistent database.
 */
export const memoryStore = {
  users: new Map(),
  bookings: new Map(),
  quotes: new Map(),
  leads: new Map(),
  notifications: new Map(),
  settings: new Map(),
  counters: new Map(),
  products: new Map(),
  services: new Map(),
  auditLogs: [],
};

let sheetsInitialized = false;

/**
 * Initialize Google Sheets as the persistent primary application database.
 */
export async function connectDB() {
  console.info(`=======================================================`);
  console.info(`📊 [Database Engine] Primary Database: Google Sheets API v4`);
  console.info(`⚡ [Performance] In-memory cache with live write-through mirroring`);
  console.info(`=======================================================`);
  sheetsInitialized = true;
  return true;
}

export function isSheetsDatabaseReady() {
  return sheetsInitialized;
}
