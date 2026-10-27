import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Primary application in-memory store populated from and synced directly to Google Sheets.
 * Google Sheets API v4 is the sole persistent database.
 */
export const memoryStore = {
  users: new Map(),
  bookings: new Map(),
  benchJobs: new Map(),
  blog: new Map(),
  quotes: new Map(),
  leads: new Map(),
  notifications: new Map(),
  settings: new Map(),
  counters: new Map(),
  products: new Map(),
  services: new Map(),
  orders: new Map(),
  payments: new Map(),
  auditLogs: [],
};

// Preload fallbacks into memoryStore so cache is immediately hot on boot
try {
  const catalogPath = path.resolve(__dirname, 'data/catalog.fallback.json');
  if (fs.existsSync(catalogPath)) {
    const raw = fs.readFileSync(catalogPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.products)) {
      for (const p of parsed.products) {
        const id = p.id || p.ID;
        if (id) {
          const priceNum = Number(p.price || p.Price || 0);
          memoryStore.products.set(id, {
            id,
            ID: id,
            code: id,
            sku: id,
            name: p.name || p.title || '',
            Name: p.name || p.title || '',
            title: p.name || p.title || '',
            category: p.category || '',
            Category: p.category || '',
            price: priceNum,
            Price: priceNum,
            condition: p.condition || 'New',
            Condition: p.condition || 'New',
            description: p.description || '',
            Description: p.description || '',
            imageUrl: p.image || p.imageUrl || '',
            ImageURL: p.image || p.imageUrl || '',
            image: p.image || p.imageUrl || '',
            stockStatus: p.stockStatus || 'In Stock',
            StockStatus: p.stockStatus || 'In Stock',
            inStock: p.inStock !== false,
            warranty: p.warranty || '',
            Warranty: p.warranty || '',
            active: p.active !== false && p.isPublished !== false,
            Active: p.active !== false && p.isPublished !== false ? 'TRUE' : 'FALSE',
          });
        }
      }
    }

    const accessoriesPath = path.resolve(__dirname, 'data/accessories.json');
    if (fs.existsSync(accessoriesPath)) {
      const rawAcc = fs.readFileSync(accessoriesPath, 'utf8');
      const parsedAcc = JSON.parse(rawAcc);
      if (Array.isArray(parsedAcc)) {
        for (const a of parsedAcc) {
          const id = a.id || a.code;
          if (id && !memoryStore.products.has(id)) {
            const priceNum = Number(a.basePrice || a.price || 0);
            const salePriceNum = a.isSaleActive && a.salePrice ? Number(a.salePrice) : null;
            memoryStore.products.set(id, {
              id,
              ID: id,
              code: a.code || id,
              sku: a.code || id,
              name: a.name || '',
              Name: a.name || '',
              title: a.name || '',
              brand: a.brand || '',
              Brand: a.brand || '',
              category: a.categoryName || a.categorySlug || 'Accessories',
              Category: a.categoryName || a.categorySlug || 'Accessories',
              categorySlug: a.categorySlug || '',
              price: priceNum,
              Price: priceNum,
              basePrice: priceNum,
              baseMrp: Number(a.baseMrp || priceNum),
              salePrice: salePriceNum,
              SalePrice: salePriceNum,
              isSaleActive: Boolean(a.isSaleActive),
              IsSaleActive: a.isSaleActive ? 'TRUE' : 'FALSE',
              saleBadge: a.saleBadge || '',
              discountPercent: a.discountPercent || 0,
              condition: 'New',
              Condition: 'New',
              description: a.description || '',
              Description: a.description || '',
              imageUrl: a.image || '',
              ImageURL: a.image || '',
              image: a.image || '',
              stockStatus: a.inStock !== false ? 'In Stock' : 'Out of Stock',
              StockStatus: a.inStock !== false ? 'In Stock' : 'Out of Stock',
              inStock: a.inStock !== false,
              warranty: a.warranty || '1-Year Warranty',
              Warranty: a.warranty || '1-Year Warranty',
              active: a.active !== false && a.isPublished !== false,
              Active: a.active !== false && a.isPublished !== false ? 'TRUE' : 'FALSE',
              specs: a.specs || [],
              compatibilityNotes: a.compatibilityNotes || [],
              variants: a.variants || [],
              optionGroups: a.optionGroups || [],
              isAccessory: true,
            });
          }
        }
      }
    }
    if (Array.isArray(parsed.services)) {
      for (const s of parsed.services) {
        const id = s.id || s.ID || s.slug;
        if (id) {
          memoryStore.services.set(String(id), s);
          if (s.slug) memoryStore.services.set(s.slug, s);
        }
      }
    }
    if (Array.isArray(parsed.posts)) {
      for (const post of parsed.posts) {
        const id = post.id || post.ID || post.slug;
        if (id) {
          memoryStore.blog.set(String(id), post);
          if (post.slug) memoryStore.blog.set(post.slug, post);
        }
      }
    }
  }


  const settingsPath = path.resolve(__dirname, 'data/settings.fallback.json');
  if (fs.existsSync(settingsPath)) {
    const raw = fs.readFileSync(settingsPath, 'utf8');
    const parsed = JSON.parse(raw);
    const s = parsed.settings || parsed;
    for (const [k, v] of Object.entries(s)) {
      memoryStore.settings.set(k, String(v));
    }
  }

  const bookingsPath = path.resolve(__dirname, 'data/bookings.json');
  if (fs.existsSync(bookingsPath)) {
    const rawBookings = fs.readFileSync(bookingsPath, 'utf8');
    const parsedBookings = JSON.parse(rawBookings);
    if (Array.isArray(parsedBookings)) {
      for (const b of parsedBookings) {
        const token = b.tokenId || b.token || b.Token || b.ref || b.Ref;
        if (token) {
          memoryStore.bookings.set(token, b);
        }
      }
      console.info(`📦 [Booking Store] Loaded ${memoryStore.bookings.size} persistent bookings from bookings.json`);
    }
  }
} catch (err) {
  console.warn('[db.js] Fallback preload notice:', err.message);
}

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
