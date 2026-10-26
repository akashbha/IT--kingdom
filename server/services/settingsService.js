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
  heroTitle: 'Laptop Repair & Upgrades — Your Trusted Partner for Computer Services',
  heroSubtitle: 'Handled by Bengaluru’s Trusted IT Partner',
  heroDescription: 'Expert chip-level laptop repair with genuine laptop spares for all types of laptop issues. Complete enterprise hardware solutions for homes, fast-growing offices, and enterprises across Bengaluru.',
  trustBadge1: 'Chip-Level Lab Warranty',
  trustBadge2: 'Same-Day Dispatch',
  trustBadge3: '100% Genuine Spares',
  trustBadge4: '4.9★ Google Verified',
  servicesTitle: 'IT Services & Computer Repairs in Bengaluru',
  servicesDescription: 'Professional laptop and desktop repairs, chip-level motherboard diagnostics, genuine spare parts, and enterprise IT hardware solutions.',
  postalCode: '560060',
  streetAddress: '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle',
  latitude: '12.9258884',
  longitude: '77.4858055',
  googleBusinessUrl: 'https://maps.app.goo.gl/XBaCUKYwquSCyig57',
  googleMapsUrl: 'https://maps.app.goo.gl/XBaCUKYwquSCyig57',
  googleMapsEmbedUrl: 'https://maps.app.goo.gl/XBaCUKYwquSCyig57',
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
    if (memoryStore && memoryStore.settings) {
      for (const [k, v] of memoryStore.settings.entries()) {
        this.cache[k] = v;
      }
    }

    if (this.cache.hero_h1 && !this.cache.heroTitle) this.cache.heroTitle = this.cache.hero_h1;
    if (this.cache.heroTitle && !this.cache.hero_h1) this.cache.hero_h1 = this.cache.heroTitle;
    if (this.cache.hero_sub && !this.cache.heroSubtitle) this.cache.heroSubtitle = this.cache.hero_sub;
    if (this.cache.heroSubtitle && !this.cache.hero_sub) this.cache.hero_sub = this.cache.heroSubtitle;
    if (this.cache.trust_badge_1) this.cache.trustBadge1 = this.cache.trust_badge_1;
    if (this.cache.trust_badge_2) this.cache.trustBadge2 = this.cache.trust_badge_2;
    if (this.cache.trust_badge_3) this.cache.trustBadge3 = this.cache.trust_badge_3;
    if (this.cache.trust_badge_4) this.cache.trustBadge4 = this.cache.trust_badge_4;
    if (this.cache.trustBadge1 && !this.cache.trust_badge_1) this.cache.trust_badge_1 = this.cache.trustBadge1;
    if (this.cache.trustBadge2 && !this.cache.trust_badge_2) this.cache.trust_badge_2 = this.cache.trustBadge2;
    if (this.cache.trustBadge3 && !this.cache.trust_badge_3) this.cache.trust_badge_3 = this.cache.trustBadge3;
    if (this.cache.trustBadge4 && !this.cache.trust_badge_4) this.cache.trust_badge_4 = this.cache.trustBadge4;

    const publicSettings = { ...this.cache };
    delete publicSettings.admin_password_hash;
    delete publicSettings.ADMIN_PASSWORD_HASH;
    delete publicSettings.passwordHash;

    return {
      settings: publicSettings,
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

    // Bidirectional alias syncing for updates
    if (cleanPatch.hero_h1 !== undefined) {
      this.cache.heroTitle = cleanPatch.hero_h1;
      memoryStore.settings.set('heroTitle', cleanPatch.hero_h1);
    } else if (cleanPatch.heroTitle !== undefined) {
      this.cache.hero_h1 = cleanPatch.heroTitle;
      memoryStore.settings.set('hero_h1', cleanPatch.heroTitle);
      upsertRow('SiteSettings', 'hero_h1', { key: 'hero_h1', value: cleanPatch.heroTitle, updatedAt: new Date().toISOString() }).catch(() => {});
    }

    if (cleanPatch.hero_sub !== undefined) {
      this.cache.heroSubtitle = cleanPatch.hero_sub;
      memoryStore.settings.set('heroSubtitle', cleanPatch.hero_sub);
    } else if (cleanPatch.heroSubtitle !== undefined) {
      this.cache.hero_sub = cleanPatch.heroSubtitle;
      memoryStore.settings.set('hero_sub', cleanPatch.heroSubtitle);
      upsertRow('SiteSettings', 'hero_sub', { key: 'hero_sub', value: cleanPatch.heroSubtitle, updatedAt: new Date().toISOString() }).catch(() => {});
    }

    if (cleanPatch.trust_badge_1 !== undefined) {
      this.cache.trustBadge1 = cleanPatch.trust_badge_1;
    } else if (cleanPatch.trustBadge1 !== undefined) {
      this.cache.trust_badge_1 = cleanPatch.trustBadge1;
    }

    if (cleanPatch.trust_badge_2 !== undefined) {
      this.cache.trustBadge2 = cleanPatch.trust_badge_2;
    } else if (cleanPatch.trustBadge2 !== undefined) {
      this.cache.trust_badge_2 = cleanPatch.trustBadge2;
    }

    if (cleanPatch.trust_badge_3 !== undefined) {
      this.cache.trustBadge3 = cleanPatch.trust_badge_3;
    } else if (cleanPatch.trustBadge3 !== undefined) {
      this.cache.trust_badge_3 = cleanPatch.trustBadge3;
    }

    if (cleanPatch.trust_badge_4 !== undefined) {
      this.cache.trustBadge4 = cleanPatch.trust_badge_4;
    } else if (cleanPatch.trustBadge4 !== undefined) {
      this.cache.trust_badge_4 = cleanPatch.trust_badge_4;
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
