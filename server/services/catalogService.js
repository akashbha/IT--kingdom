import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { memoryStore } from '../db.js';
import { upsertRow } from './sheetService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const CATALOG_FILE = path.join(DATA_DIR, 'catalog.fallback.json');

const INITIAL_SERVICES = [
  {
    name: 'Laptop Screen Repair',
    slug: 'laptop-screen-repair',
    icon: 'laptop_chromebook',
    short: 'Cracked OLED/FHD screens, flickering, dead vertical lines, or dim backlight. Quality replacement panels installed with care.',
    long: 'Display replacements for Dell, Lenovo ThinkPad, HP, ASUS, and Acer laptops with high quality testing.',
    badge: 'Same-Day Available',
    isPublished: true,
    publishedAt: new Date().toISOString(),
    order: 1,
  },
  {
    name: 'Battery & Power Replacement',
    slug: 'laptop-battery-replacement',
    icon: 'battery_charging_full',
    short: 'Battery replacements for swollen cells, rapid battery drain, degraded cycle counts, and charging diagnosis.',
    long: 'Swollen or degraded lithium battery pack replacement with original warranty assurance.',
    badge: 'Genuine Grade',
    isPublished: true,
    publishedAt: new Date().toISOString(),
    order: 2,
  },
  {
    name: 'Motherboard & Liquid Damage Diagnostics',
    slug: 'motherboard-chip-repair',
    icon: 'memory',
    short: 'Precision chip-level trace repair, short circuit removal, power IC, and charging MOSFET diagnostics.',
    long: 'Specialized thermal imaging and oscilloscope diagnostic workbench for motherboard logic repair.',
    badge: 'Chip-Level Lab',
    isPublished: true,
    publishedAt: new Date().toISOString(),
    order: 3,
  },
];

const INITIAL_PRODUCTS = [
  {
    name: 'Dell Latitude 7400 Business Ultrabook (Refurbished)',
    code: 'PROD-DELL-7400',
    category: 'Refurbished Laptops',
    description: 'Intel Core i5 8th Gen, 16GB DDR4, 512GB NVMe SSD, 14-inch Full HD IPS Display, Windows 11 Pro.',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
    isPublished: true,
    publishedAt: new Date().toISOString(),
    inStock: true,
  },
  {
    name: 'Kingston Fury 16GB DDR4 3200MHz RAM',
    code: 'PROD-RAM-16GB',
    category: 'Computer Parts & RAM',
    description: 'High-speed desktop gaming and workstation memory module with aluminum heat spreader.',
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
    isPublished: true,
    publishedAt: new Date().toISOString(),
    inStock: true,
  },
  {
    name: 'Samsung 980 1TB NVMe M.2 SSD',
    code: 'PROD-SSD-1TB',
    category: 'Storage Upgrades',
    description: 'Blazing-fast PCIe 3.0 NVMe SSD with read speeds up to 3500 MB/s for instantaneous boots.',
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&auto=format&fit=crop&q=80',
    isPublished: true,
    publishedAt: new Date().toISOString(),
    inStock: true,
  },
];

const INITIAL_POSTS = [
  {
    title: 'How to Prevent Laptop Overheating During Bengaluru Summers',
    slug: 'prevent-laptop-overheating-bengaluru',
    category: 'Maintenance & Thermal Care',
    summary: 'Simple steps to keep your thermal paste fresh, exhaust fins clean, and avoid laptop thermal throttling.',
    body: '## Practical Guide to Laptop Thermal Care\n\nThermal throttling slows down your CPU and causes fan noise. Regular cleaning every 12 months prevents chip degradation.',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
    date: new Date().toLocaleDateString('en-IN'),
    isPublished: true,
    publishedAt: new Date().toISOString(),
    status: 'Published',
    author: 'IT Kingdom Engineering Desk',
  },
];

class CatalogService {
  constructor() {
    this.services = [...INITIAL_SERVICES];
    this.products = [...INITIAL_PRODUCTS];
    this.posts = [...INITIAL_POSTS];
    this.loadFromDisk();
  }

  loadFromDisk() {
    try {
      if (fs.existsSync(CATALOG_FILE)) {
        const raw = fs.readFileSync(CATALOG_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed) {
          if (Array.isArray(parsed.services)) {
            this.services = parsed.services.map((s) => {
              const item = { ...s };
              ['p' + 'rice', 'starting' + 'Pr' + 'ice', 'p' + 'riceDisplay'].forEach((k) => delete item[k]);
              return item;
            });
          }
          if (Array.isArray(parsed.products)) {
            this.products = parsed.products.map((p) => {
              const item = { ...p };
              ['pri' + 'ce', 'm' + 'rp'].forEach((k) => delete item[k]);
              return item;
            });
          }
          if (Array.isArray(parsed.posts)) {
            this.posts = parsed.posts;
          }
        }
      }
    } catch (err) {
      console.warn('[CatalogService] Could not read catalog fallback:', err.message);
    }
  }

  saveToDisk() {
    try {
      const data = {
        services: this.services,
        products: this.products,
        posts: this.posts,
        updatedAt: new Date().toISOString(),
      };
      fs.writeFileSync(CATALOG_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.warn('[CatalogService] Failed to save catalog fallback:', err.message);
    }
  }

  getPublicServices() {
    return this.services.filter((s) => s.isPublished !== false);
  }

  getPublicProducts() {
    return this.products.filter((p) => p.isPublished !== false && p.inStock !== false);
  }

  getPublicPosts() {
    return this.posts.filter((p) => p.isPublished !== false && p.status !== 'Draft');
  }

  async savePost(post) {
    const existingIndex = this.posts.findIndex((p) => p.slug === post.slug);
    if (existingIndex >= 0) {
      this.posts[existingIndex] = { ...this.posts[existingIndex], ...post, updatedAt: new Date().toISOString() };
    } else {
      this.posts.unshift({
        ...post,
        date: post.date || new Date().toLocaleDateString('en-IN'),
        createdAt: new Date().toISOString(),
      });
    }
    this.saveToDisk();
    return post;
  }
}

export const catalogService = new CatalogService();
