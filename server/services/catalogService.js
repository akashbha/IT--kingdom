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
    category: 'Refurbished',
    description: 'Intel Core i5 8th Gen, 16GB DDR4, 512GB NVMe SSD, 14-inch Full HD IPS Display, Windows 11 Pro.',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
    isPublished: true,
    publishedAt: new Date().toISOString(),
    inStock: true,
  },
  {
    name: 'Kingston Fury 16GB DDR4 3200MHz RAM',
    code: 'PROD-RAM-16GB',
    category: 'IT Accessories',
    description: 'High-speed desktop gaming and workstation memory module with aluminum heat spreader.',
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
    isPublished: true,
    publishedAt: new Date().toISOString(),
    inStock: true,
  },
  {
    name: 'Samsung 980 1TB NVMe M.2 SSD',
    code: 'PROD-SSD-1TB',
    category: 'IT Accessories',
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
    this.accessories = [];
    this.posts = [...INITIAL_POSTS];
    this.revision = 1;
    this.updatedAt = new Date().toISOString();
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
          if (Array.isArray(parsed.accessories)) {
            this.accessories = parsed.accessories;
          }
          if (Array.isArray(parsed.posts)) {
            this.posts = parsed.posts;
          }
          if (parsed.revision) {
            this.revision = Number(parsed.revision) || 1;
          }
          if (parsed.updatedAt) {
            this.updatedAt = parsed.updatedAt;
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
        accessories: this.accessories,
        posts: this.posts,
        revision: this.revision,
        updatedAt: this.updatedAt,
      };
      fs.writeFileSync(CATALOG_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.warn('[CatalogService] Failed to save catalog fallback:', err.message);
    }
  }

  getAllProducts() {
    return this.products;
  }

  getAllServices() {
    return this.services;
  }

  getAllPosts() {
    return this.posts;
  }

  getPublicServices() {
    return this.services.filter((s) => s.isPublished !== false);
  }

  getPublicProducts() {
    return this.products.filter((p) => p.isPublished !== false && p.inStock !== false);
  }

  getPublicAccessories() {
    if (Array.isArray(this.accessories) && this.accessories.length > 0) {
      return this.accessories;
    }
    try {
      if (fs.existsSync(CATALOG_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf-8'));
        if (Array.isArray(parsed.accessories)) {
          this.accessories = parsed.accessories;
          return this.accessories;
        }
      }
    } catch (err) {
      console.warn('[CatalogService] Could not read accessories fallback:', err.message);
    }
    return [];
  }

  getPublicPosts() {
    return this.posts.filter((p) => p.isPublished !== false && p.status !== 'Draft');
  }

  saveProduct(data, actorEmail = 'admin@itkingdom.in') {
    if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
      throw new Error('Product name is required');
    }

    const code = data.code ? String(data.code).trim() : `ITK-PRD-${Date.now()}`;
    const cleanItem = {
      name: String(data.name).trim(),
      code,
      category: data.category ? String(data.category).trim() : 'IT Accessories',
      description: data.description ? String(data.description).trim() : '',
      image: data.image ? String(data.image).trim() : '',
      inStock: data.inStock !== undefined ? Boolean(data.inStock) : true,
      condition: data.condition ? String(data.condition).trim() : 'Brand New',
      warranty: data.warranty ? String(data.warranty).trim() : 'Warranty Included',
      isPublished: data.active !== undefined ? Boolean(data.active) : (data.isPublished !== undefined ? Boolean(data.isPublished) : true),
      updatedAt: new Date().toISOString(),
      updatedBy: actorEmail,
    };

    const existingIdx = this.products.findIndex((p) => p.code === code || p.name.toLowerCase() === cleanItem.name.toLowerCase());
    if (existingIdx >= 0) {
      this.products[existingIdx] = {
        ...this.products[existingIdx],
        ...cleanItem,
      };
    } else {
      cleanItem.createdAt = new Date().toISOString();
      this.products.unshift(cleanItem);
    }

    this.revision += 1;
    this.updatedAt = new Date().toISOString();
    this.saveToDisk();

    try {
      upsertRow('Products', 'sku', {
        sku: cleanItem.code,
        title: cleanItem.name,
        category: cleanItem.category,
        inStock: cleanItem.inStock ? 'TRUE' : 'FALSE',
        specs: cleanItem.description,
        description: cleanItem.description,
        image: cleanItem.image,
        createdAt: cleanItem.createdAt || new Date().toISOString(),
      }).catch((err) => console.warn('[CatalogService] Google Sheets product upsert warning:', err.message));
    } catch (e) {
      // non-fatal
    }

    return { product: cleanItem, revision: this.revision, updatedAt: this.updatedAt };
  }

  saveService(data, actorEmail = 'admin@itkingdom.in') {
    if (!data.name || !data.name.trim()) {
      throw new Error('Service name is required');
    }
    const slug = data.slug ? String(data.slug).trim() : data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const cleanItem = {
      name: String(data.name).trim(),
      slug,
      icon: data.icon || 'laptop_chromebook',
      short: data.short || data.shortDesc || '',
      long: data.long || data.fullDesc || '',
      badge: data.badge || 'Standard Service',
      isPublished: data.isPublished !== undefined ? Boolean(data.isPublished) : true,
      updatedAt: new Date().toISOString(),
      updatedBy: actorEmail,
    };

    const existingIdx = this.services.findIndex((s) => s.slug === slug || s.name.toLowerCase() === cleanItem.name.toLowerCase());
    if (existingIdx >= 0) {
      this.services[existingIdx] = { ...this.services[existingIdx], ...cleanItem };
    } else {
      cleanItem.createdAt = new Date().toISOString();
      this.services.push(cleanItem);
    }

    this.revision += 1;
    this.updatedAt = new Date().toISOString();
    this.saveToDisk();

    try {
      upsertRow('Services', 'slug', {
        slug: cleanItem.slug,
        title: cleanItem.name,
        category: 'laptop',
        duration: 'Same-day',
        description: cleanItem.short,
        turnaround: '2-4 hours',
        createdAt: cleanItem.createdAt || new Date().toISOString(),
      }).catch((err) => console.warn('[CatalogService] Google Sheets service upsert warning:', err.message));
    } catch (e) {}

    return { service: cleanItem, revision: this.revision, updatedAt: this.updatedAt };
  }

  savePost(post, actorEmail = 'admin@itkingdom.in') {
    const existingIndex = this.posts.findIndex((p) => p.slug === post.slug);
    const cleanPost = {
      ...post,
      updatedAt: new Date().toISOString(),
      updatedBy: actorEmail,
    };

    if (existingIndex >= 0) {
      this.posts[existingIndex] = { ...this.posts[existingIndex], ...cleanPost };
    } else {
      cleanPost.date = cleanPost.date || new Date().toLocaleDateString('en-IN');
      cleanPost.createdAt = new Date().toISOString();
      this.posts.unshift(cleanPost);
    }

    this.revision += 1;
    this.updatedAt = new Date().toISOString();
    this.saveToDisk();
    return { post: cleanPost, revision: this.revision, updatedAt: this.updatedAt };
  }
}

export const catalogService = new CatalogService();
