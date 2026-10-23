import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SiteSetting } from '../models/SiteSetting.js';
import { isDbConnected } from '../db.js';
import { syncDocumentToSheet } from './googleSyncService.js';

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
    price: '₹1,499 - ₹4,999',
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
    price: '₹1,299 - ₹3,499',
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
    price: '₹1,899 - ₹5,999',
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
    price: '₹24,500',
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
    price: '₹3,200',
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
    price: '₹6,499',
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
    this.revision = 1;
    this.updatedAt = new Date();
    this.loadFromDisk();
  }

  loadFromDisk() {
    try {
      if (fs.existsSync(CATALOG_FILE)) {
        const raw = fs.readFileSync(CATALOG_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed.services) this.services = parsed.services;
        if (parsed.products) this.products = parsed.products;
        if (parsed.posts) this.posts = parsed.posts;
        if (parsed.revision) this.revision = parsed.revision;
        if (parsed.updatedAt) this.updatedAt = new Date(parsed.updatedAt);
      }
    } catch (e) {
      console.warn('[CatalogService] Could not read disk fallback:', e.message);
    }
  }

  saveToDisk() {
    try {
      const data = {
        revision: this.revision,
        updatedAt: this.updatedAt.toISOString(),
        services: this.services,
        products: this.products,
        posts: this.posts,
      };
      fs.writeFileSync(CATALOG_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.warn('[CatalogService] Could not write disk fallback:', e.message);
    }
  }

  getPublicServices() {
    return this.services.filter((s) => s.isPublished !== false && s.active !== false);
  }

  getPublicProducts() {
    return this.products.filter((p) => p.isPublished !== false && p.active !== false && p.inStock !== false);
  }

  getPublicPosts() {
    return this.posts.filter((b) => (b.status || '').toLowerCase() === 'published' && b.isPublished !== false);
  }

  getAllServices() {
    return this.services;
  }

  getAllProducts() {
    return this.products;
  }

  getAllPosts() {
    return this.posts;
  }

  saveProduct(product, actorEmail = 'admin@itkingdom.in') {
    const idx = this.products.findIndex((p) => p.code === product.code || (product.row && p.row === product.row));
    const now = new Date();
    const cleanProduct = {
      ...product,
      isPublished: product.isPublished !== undefined ? product.isPublished : (product.active !== false),
      publishedAt: product.isPublished ? (product.publishedAt || now.toISOString()) : null,
      updatedAt: now.toISOString(),
    };

    if (idx >= 0) {
      this.products[idx] = { ...this.products[idx], ...cleanProduct };
    } else {
      this.products.unshift(cleanProduct);
    }

    this.revision += 1;
    this.updatedAt = now;
    this.saveToDisk();

    syncDocumentToSheet('Products', cleanProduct).catch(() => {});
    return { success: true, product: cleanProduct, revision: this.revision, updatedAt: this.updatedAt.toISOString() };
  }

  saveService(service, actorEmail = 'admin@itkingdom.in') {
    const idx = this.services.findIndex((s) => s.slug === service.slug || (service.row && s.row === service.row));
    const now = new Date();
    const cleanService = {
      ...service,
      isPublished: service.isPublished !== undefined ? service.isPublished : (service.active !== false),
      publishedAt: service.isPublished ? (service.publishedAt || now.toISOString()) : null,
      updatedAt: now.toISOString(),
    };

    if (idx >= 0) {
      this.services[idx] = { ...this.services[idx], ...cleanService };
    } else {
      this.services.unshift(cleanService);
    }

    this.revision += 1;
    this.updatedAt = now;
    this.saveToDisk();

    syncDocumentToSheet('Services', cleanService).catch(() => {});
    return { success: true, service: cleanService, revision: this.revision, updatedAt: this.updatedAt.toISOString() };
  }

  savePost(post, actorEmail = 'admin@itkingdom.in') {
    const idx = this.posts.findIndex((p) => p.slug === post.slug || (post.row && p.row === post.row));
    const now = new Date();
    const isPub = (post.status || '').toLowerCase() === 'published';
    const cleanPost = {
      ...post,
      isPublished: isPub,
      publishedAt: isPub ? (post.publishedAt || now.toISOString()) : null,
      updatedAt: now.toISOString(),
    };

    if (idx >= 0) {
      this.posts[idx] = { ...this.posts[idx], ...cleanPost };
    } else {
      this.posts.unshift(cleanPost);
    }

    this.revision += 1;
    this.updatedAt = now;
    this.saveToDisk();

    syncDocumentToSheet('BlogPosts', cleanPost).catch(() => {});
    return { success: true, post: cleanPost, revision: this.revision, updatedAt: this.updatedAt.toISOString() };
  }
}

export const catalogService = new CatalogService();
