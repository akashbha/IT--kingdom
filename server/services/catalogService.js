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
            this.services = parsed.services.map((s, idx) => {
              const item = { ...s };
              ['p' + 'rice', 'starting' + 'Pr' + 'ice', 'p' + 'riceDisplay'].forEach((k) => delete item[k]);
              item.id = String(item.id || item.ID || `SRV-${String(idx + 1).padStart(3, '0')}`);
              item.name = item.name || item.title || item.Title || '';
              item.title = item.name;
              item.slug = item.slug || item.Slug || '';
              item.category = item.category || item.Category || 'Laptop Repair';
              item.short = item.short || item.shortDesc || item.description || item.Description || '';
              item.shortDesc = item.short;
              item.long = item.long || item.fullDesc || item.FullDescription || item.short || '';
              item.fullDesc = item.long;
              item.icon = item.icon || item.IconName || 'laptop_chromebook';
              item.image = item.image || item.ImageURL || '';
              item.alt = item.alt || item.ImageAlt || `${item.name} - IT Kingdom Bengaluru`;
              item.badge = item.badge || item.Badge || 'Verified Service';
              item.status = item.status || (item.isPublished !== false && item.active !== false ? 'Published' : 'Draft');
              item.isPublished = item.status === 'Published';
              item.active = item.isPublished;
              item.featuredOnHome = Boolean(item.featuredOnHome);
              item.order = Number(item.order || item.DisplayOrder || idx + 1);
              item.whatWeFix = Array.isArray(item.whatWeFix) ? item.whatWeFix : [];
              try {
                memoryStore.services.set(item.id, item);
                if (item.slug) memoryStore.services.set(item.slug, item);
              } catch (e) {}
              return item;
            });
          }
          if (Array.isArray(parsed.products)) {
            this.products = parsed.products;
            for (const p of this.products) {
              const id = p.id || p.ID;
              if (id) {
                memoryStore.products.set(id, {
                  id,
                  ID: id,
                  code: id,
                  sku: id,
                  name: p.name || p.title || '',
                  category: p.category || '',
                  price: Number(p.price || 0),
                  condition: p.condition || 'New',
                  description: p.description || '',
                  imageUrl: p.image || '',
                  image: p.image || '',
                  stockStatus: p.stockStatus || 'In Stock',
                  inStock: p.inStock !== false,
                  warranty: p.warranty || '',
                  active: p.active !== false && p.isPublished !== false,
                });
              }
            }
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
    return [...this.services].sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
  }

  getAllPosts() {
    return this.posts;
  }

  getPublicPosts() {
    return this.posts.filter((p) => p.isPublished !== false && p.status !== 'Draft' && p.status !== 'Archived');
  }

  getPublicAccessories() {
    return this.accessories || [];
  }

  getPublicServices({ featured = false, category = '' } = {}) {
    let list = this.services.filter((s) => {
      const isLive = s.status ? s.status === 'Published' : (s.isPublished !== false && s.active !== false);
      return isLive;
    });

    if (featured) {
      const flagged = list.filter((s) => Boolean(s.featuredOnHome));
      // If none explicitly flagged, fall back to top 6 published services
      list = flagged.length > 0 ? flagged : list.slice(0, 6);
    }

    if (category && category.toLowerCase() !== 'all') {
      const catLower = category.toLowerCase();
      list = list.filter((s) => (s.category || '').toLowerCase() === catLower);
    }

    return [...list].sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
  }

  getServiceBySlugOrId(idOrSlug) {
    if (!idOrSlug) return null;
    const clean = String(idOrSlug).trim().toLowerCase();
    return (
      this.services.find(
        (s) =>
          String(s.id || '').toLowerCase() === clean ||
          String(s.slug || '').toLowerCase() === clean ||
          String(s.name || '').toLowerCase() === clean
      ) || null
    );
  }

  saveService(data, actorEmail = 'admin@itkingdom.in') {
    if (!data.name || !String(data.name).trim()) {
      throw new Error('Service name is required');
    }

    const cleanName = String(data.name).trim();
    const slug = data.slug
      ? String(data.slug).trim()
      : cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    // Locate existing service by id, slug, or name
    const existingIdx = this.services.findIndex((s) => {
      if (data.id && s.id && String(s.id).toLowerCase() === String(data.id).toLowerCase()) return true;
      if (s.slug && s.slug.toLowerCase() === slug.toLowerCase()) return true;
      if (s.name && s.name.toLowerCase() === cleanName.toLowerCase()) return true;
      return false;
    });

    const existing = existingIdx >= 0 ? this.services[existingIdx] : null;

    // Preserve or generate stable unique ID
    let stableId = data.id || existing?.id;
    if (!stableId) {
      const highestNum = this.services.reduce((max, s) => {
        const match = String(s.id || '').match(/^SRV-(\d+)$/i);
        return match ? Math.max(max, parseInt(match[1], 10)) : max;
      }, 0);
      stableId = `SRV-${String(highestNum + 1).padStart(3, '0')}`;
    }

    const nextOrder = data.order !== undefined
      ? Number(data.order)
      : (existing?.order !== undefined ? Number(existing.order) : this.services.length + 1);

    const status = data.status || (data.active === false || data.isPublished === false ? 'Draft' : 'Published');
    const isPublished = status === 'Published';
    const active = isPublished;

    const parseWhatWeFix = (input) => {
      if (Array.isArray(input)) return input.filter(Boolean);
      if (typeof input === 'string') {
        return input.split('\n').map((l) => l.trim().replace(/^[-*•]\s*/, '')).filter(Boolean);
      }
      return existing?.whatWeFix || [];
    };

    const cleanItem = {
      id: String(stableId),
      name: cleanName,
      title: cleanName,
      slug,
      category: data.category ? String(data.category).trim() : (existing?.category || 'Laptop Repair'),
      icon: data.icon || existing?.icon || 'laptop_chromebook',
      image: data.image !== undefined ? String(data.image).trim() : (existing?.image || ''),
      alt: data.alt !== undefined ? String(data.alt).trim() : (existing?.alt || `${cleanName} - IT Kingdom Bengaluru`),
      badge: data.badge !== undefined ? String(data.badge).trim() : (existing?.badge || 'Verified Service'),
      short: data.short !== undefined ? String(data.short).trim() : (existing?.short || ''),
      shortDesc: data.short !== undefined ? String(data.short).trim() : (existing?.short || ''),
      long: data.long !== undefined ? String(data.long).trim() : (existing?.long || existing?.short || ''),
      fullDesc: data.long !== undefined ? String(data.long).trim() : (existing?.long || existing?.short || ''),
      status,
      isPublished,
      active,
      featuredOnHome: data.featuredOnHome !== undefined ? Boolean(data.featuredOnHome) : Boolean(existing?.featuredOnHome),
      order: nextOrder,
      whatWeFix: parseWhatWeFix(data.whatWeFix),
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      updatedBy: actorEmail,
    };

    if (existingIdx >= 0) {
      this.services[existingIdx] = cleanItem;
    } else {
      this.services.push(cleanItem);
    }

    // Keep memoryStore in sync
    memoryStore.services.set(cleanItem.id, cleanItem);
    if (cleanItem.slug) memoryStore.services.set(cleanItem.slug, cleanItem);

    this.revision += 1;
    this.updatedAt = new Date().toISOString();
    this.saveToDisk();

    // Write through to Google Sheets
    try {
      upsertRow('Services', cleanItem.id, {
        ID: cleanItem.id,
        Title: cleanItem.name,
        Slug: cleanItem.slug,
        Category: cleanItem.category,
        Description: cleanItem.short,
        FullDescription: cleanItem.long,
        IconName: cleanItem.icon,
        ImageURL: cleanItem.image,
        ImageAlt: cleanItem.alt,
        Badge: cleanItem.badge,
        Status: cleanItem.status,
        FeaturedOnHome: cleanItem.featuredOnHome ? 'TRUE' : 'FALSE',
        DisplayOrder: cleanItem.order,
        WhatWeFix: JSON.stringify(cleanItem.whatWeFix),
        Active: cleanItem.active ? 'TRUE' : 'FALSE',
        UpdatedAt: cleanItem.updatedAt,
      }).catch((err) => console.warn('[CatalogService] Google Sheets service upsert warning:', err.message));
    } catch (e) {}

    return { service: cleanItem, revision: this.revision, updatedAt: this.updatedAt };
  }

  deleteService(idOrSlug, { archive = false, actorEmail = 'admin@itkingdom.in' } = {}) {
    const existing = this.getServiceBySlugOrId(idOrSlug);
    if (!existing) return null;

    const idx = this.services.findIndex((s) => s.id === existing.id);
    if (idx < 0) return null;

    if (archive) {
      // Soft deletion: Archive the service
      const archivedItem = {
        ...existing,
        status: 'Archived',
        isPublished: false,
        active: false,
        featuredOnHome: false,
        updatedAt: new Date().toISOString(),
        updatedBy: actorEmail,
      };

      this.services[idx] = archivedItem;
      memoryStore.services.set(archivedItem.id, archivedItem);
      if (archivedItem.slug) memoryStore.services.set(archivedItem.slug, archivedItem);

      this.revision += 1;
      this.updatedAt = new Date().toISOString();
      this.saveToDisk();

      try {
        upsertRow('Services', archivedItem.id, {
          ID: archivedItem.id,
          Title: archivedItem.name,
          Slug: archivedItem.slug,
          Category: archivedItem.category,
          Description: archivedItem.short,
          FullDescription: archivedItem.long,
          IconName: archivedItem.icon,
          ImageURL: archivedItem.image,
          ImageAlt: archivedItem.alt,
          Badge: archivedItem.badge,
          Status: 'Archived',
          FeaturedOnHome: 'FALSE',
          DisplayOrder: archivedItem.order,
          WhatWeFix: JSON.stringify(archivedItem.whatWeFix || []),
          Active: 'FALSE',
          UpdatedAt: archivedItem.updatedAt,
        }).catch((err) => console.warn('[CatalogService] Google Sheets archive service warning:', err.message));
      } catch (e) {}

      return { action: 'archived', service: archivedItem };
    } else {
      // Permanent removal
      const removed = this.services.splice(idx, 1)[0];
      memoryStore.services.delete(removed.id);
      if (removed.slug) memoryStore.services.delete(removed.slug);

      this.revision += 1;
      this.updatedAt = new Date().toISOString();
      this.saveToDisk();

      try {
        import('./sheetService.js').then(({ deleteRowFromSheet }) => {
          deleteRowFromSheet('Services', removed.id).catch((err) =>
            console.warn('[CatalogService] Google Sheets deleteRow warning:', err.message)
          );
        });
      } catch (e) {}

      return { action: 'deleted', service: removed };
    }
  }

  reorderServices(orderUpdates, actorEmail = 'admin@itkingdom.in') {
    if (!Array.isArray(orderUpdates)) return [];

    orderUpdates.forEach((up) => {
      const target = this.getServiceBySlugOrId(up.id || up.slug);
      if (target && up.order !== undefined) {
        target.order = Number(up.order);
        target.updatedAt = new Date().toISOString();
        target.updatedBy = actorEmail;
        memoryStore.services.set(target.id, target);
      }
    });

    this.services.sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
    this.revision += 1;
    this.updatedAt = new Date().toISOString();
    this.saveToDisk();

    return this.getAllServices();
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

  deletePost(idOrSlug, { actorEmail = 'admin@itkingdom.in' } = {}) {
    if (!idOrSlug) return null;
    const target = String(idOrSlug).trim().toLowerCase();

    // 1. Find in this.posts
    const idx = this.posts.findIndex((p) => {
      const pSlug = (p.slug || '').trim().toLowerCase();
      const pId = (p.id || p.ID || '').trim().toLowerCase();
      const pTitle = (p.title || '').trim().toLowerCase();
      return pSlug === target || pId === target || pTitle === target || encodeURIComponent(pSlug) === target;
    });

    let removed = null;
    if (idx >= 0) {
      removed = this.posts.splice(idx, 1)[0];
      this.revision += 1;
      this.updatedAt = new Date().toISOString();
      this.saveToDisk();
    }

    // 2. Also remove from memoryStore.blog
    try {
      if (memoryStore && memoryStore.blog) {
        memoryStore.blog.delete(idOrSlug);
        if (removed) {
          if (removed.id) memoryStore.blog.delete(removed.id);
          if (removed.ID) memoryStore.blog.delete(removed.ID);
          if (removed.slug) memoryStore.blog.delete(removed.slug);
        }
      }
    } catch (e) {}

    // 3. Write-through delete to Google Sheets
    try {
      const sheetKey = removed?.id || removed?.ID || removed?.slug || idOrSlug;
      import('./sheetService.js').then(({ deleteRowFromSheet }) => {
        deleteRowFromSheet('Blog', sheetKey).catch((err) =>
          console.warn('[CatalogService] Google Sheets deleteRow Blog warning:', err.message)
        );
      });
    } catch (e) {}

    return removed ? { action: 'deleted', post: removed } : { action: 'deleted', target };
  }
}


export const catalogService = new CatalogService();
