import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { memoryStore } from '../db.js';
import { upsertRow } from './sheetService.js';
import { mutationService } from './mutationService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const FALLBACK_FILE = path.join(DATA_DIR, 'settings.fallback.json');

if (!fs.existsSync(DATA_DIR)) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (err) {
    console.warn('[SettingsService] Could not create server/data directory:', err.message);
  }
}

export const DEFAULT_SITE_SETTINGS = {
  phone: '9620969619',
  whatsapp: '9620969619',
  whatsappNumber: '919620969619',
  hours: 'Mon–Sun · 10:00 AM–9:30 PM',
  address: '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060',
  email: 'itkingdom.support.in@gmail.com',
  notifyEmail: 'itkingdom.support.in@gmail.com',
  announcement: 'Service Area: Bengaluru — Kengeri, Ullal, RR Nagar, Gnana Bharathi, Nagarbhavi, Vijayanagar, Kumbalgodu, Bidadi',
  serviceAreas: 'Kengeri, Ullal, RR Nagar, Nagarbhavi, Vijayanagar, Gnana Bharathi, Kumbalgodu, Bidadi',
  shopCategories: 'Assembled Desktop, Refurbished, IT Accessories, Branded Laptop/Desktop',
  heroTitle: 'Laptop Repairs, Laptop Spares & Enterprise Hardware',
  heroSubtitle: 'Handled by Bengaluru’s Trusted IT Partner',
  heroDescription: 'Expert chip-level laptop repair with genuine laptop spares for all types of laptop issues. Complete enterprise hardware solutions for homes, fast-growing offices, and enterprises across Bengaluru.',
  servicesTitle: 'IT Services & Computer Repairs in Bengaluru',
  servicesDescription: 'Professional laptop and desktop repairs, chip-level motherboard diagnostics, genuine spare parts, and enterprise IT hardware solutions.',
  postalCode: '560060',
  streetAddress: '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle',
  latitude: '12.9258884',
  longitude: '77.4858055',
  googleBusinessUrl: 'https://maps.app.goo.gl/wJ53fGvQk3bZ9P547',
  googleMapsUrl: 'https://maps.app.goo.gl/wJ53fGvQk3bZ9P547',
  googleReviewsUrl: '',
  gstin: '29ABCDE1234F1Z5',
  facebookUrl: '',
  instagramUrl: '',
  linkedinUrl: '',
  youtubeUrl: '',
  twitterUrl: '',
  desktopQuoteGoogleFormUrl: '',
};

class SettingsService {
  constructor() {
    this.revision = 1;
    this.updatedAt = new Date();
    this.cache = { ...DEFAULT_SITE_SETTINGS };
    this.loadFromDisk();
  }

  loadFromDisk() {
    try {
      if (fs.existsSync(FALLBACK_FILE)) {
        const raw = fs.readFileSync(FALLBACK_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const loaded = parsed.settings || parsed;
          delete loaded.onlineSupportFee; // Ensure legacy fee is removed
          this.cache = { ...DEFAULT_SITE_SETTINGS, ...loaded };
          this.revision = typeof parsed.revision === 'number' ? parsed.revision : 1;
          this.updatedAt = parsed.updatedAt ? new Date(parsed.updatedAt) : new Date();
        }
      }
    } catch (err) {
      console.warn('[SettingsService] Could not read fallback file from disk:', err.message);
    }
  }

  getWhatsAppNumber() {
    const raw = this.cache.whatsappNumber || this.cache.whatsapp || '';
    const clean = String(raw).replace(/\D/g, '');
    if (!clean) return '919620969619';
    return clean.startsWith('91') && clean.length === 12 ? clean : clean.length === 10 ? `91${clean}` : clean;
  }

  saveToDisk() {
    try {
      const data = {
        revision: this.revision,
        updatedAt: this.updatedAt.toISOString(),
        settings: this.cache,
      };
      fs.writeFileSync(FALLBACK_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.warn('[SettingsService] Failed to persist fallback settings to disk:', err.message);
    }
  }

  getSettings() {
    return {
      settings: { ...this.cache },
      revision: this.revision,
      updatedAt: this.updatedAt.toISOString(),
    };
  }

  async updateSettings(patch = {}, actorEmail = 'admin@itkingdom.in') {
    if (!patch || typeof patch !== 'object' || Object.keys(patch).length === 0) {
      throw new Error('No settings updates provided');
    }

    const cleanPatch = {};
    for (const [k, v] of Object.entries(patch)) {
      if (k === 'onlineSupportFee') continue; // Reject legacy fee fields
      cleanPatch[k] = String(v ?? '').trim();
      this.cache[k] = cleanPatch[k];
      memoryStore.settings.set(k, cleanPatch[k]);
      upsertRow('SiteSettings', k, { key: k, value: cleanPatch[k], updatedAt: new Date().toISOString() }).catch(() => {});
    }

    this.revision += 1;
    this.updatedAt = new Date();
    this.saveToDisk();

    mutationService.logAudit({
      actorEmail,
      action: 'UPDATE_SETTINGS',
      entityType: 'SiteSetting',
      details: cleanPatch,
    }).catch(() => {});

    return {
      success: true,
      settings: { ...this.cache },
      revision: this.revision,
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}

export const settingsService = new SettingsService();

export function getWhatsAppNumber() {
  return settingsService.getWhatsAppNumber();
}
