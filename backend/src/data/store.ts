import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  DatabaseSchema,
  RepairBooking,
  ProductItem,
  BlogPost,
  ServiceItem,
  HubCoverage,
  ReviewItem,
  ContactInquiry,
  Order,
  LeadItem,
  Quotation,
  StockMovement,
  AdminAuditLog,
  HubSettings,
  CustomerProfile,
  DriveCloudState,
  AdminCredentials,
} from '../types.js';
import { getInitialDatabase } from './initialData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDataPath = path.resolve(__dirname, '../../data/db.json');
const rootDataPath = path.resolve(__dirname, '../../../data/db.json');
const DB_PATH = fs.existsSync(backendDataPath)
  ? backendDataPath
  : (fs.existsSync(rootDataPath) ? rootDataPath : backendDataPath);

export interface AdminSession {
  token: string;
  email: string;
  expiresAt: number;
  createdAt: number;
}

const DEFAULT_SETTINGS: HubSettings = {
  businessName: 'IT Kingdom Bengaluru',
  supportPhone: '+91 96209 69619',
  supportEmail: 'support@itkingdom.in',
  whatsappPhone: '919620969619',
  headquartersAddress: '#42, 1st Main, Chandra Layout, Vijayanagar, Bengaluru, Karnataka 560040',
  gstin: '29ABCDE1234F1Z5',
  emergencySlaMinutes: 120,
  lowStockGlobalThreshold: 3,
  maintenanceMode: false,
  announcementBanner: 'Bengaluru Express Dispatch: Same-day doorstep diagnostics active across all 5 zones.',
};

class DataStore {
  private db: DatabaseSchema;
  private filePath: string;
  private sessions: Map<string, AdminSession> = new Map();

  constructor(filePath: string = DB_PATH) {
    this.filePath = filePath;
    this.db = this.load();
    this.normalizeSchema();
  }

  private load(): DatabaseSchema {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        return parsed;
      }
    } catch (err) {
      console.error('[Store] Error loading db.json, generating default database:', err);
    }

    const initial = getInitialDatabase();
    this.save(initial);
    return initial;
  }

  private normalizeSchema(): void {
    let changed = false;

    if (!this.db.leads) {
      this.db.leads = [
        {
          id: 'lead-101',
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
          name: 'Vikramaditya Rao',
          phone: '9845012345',
          email: 'vikram.rao@techblr.io',
          company: 'TechBlr Solutions Pvt Ltd',
          source: 'web_rfp',
          serviceCategory: 'amc',
          status: 'IN_PROGRESS',
          priority: 'HIGH',
          followUpDate: new Date(Date.now() + 3600000 * 24).toISOString().split('T')[0],
          assignedTo: 'Suresh Kumar (B2B Lead)',
          notes: 'Requested 50-workstation annual maintenance contract proposal for Indiranagar office.',
          estimatedValue: 185000,
        },
        {
          id: 'lead-102',
          createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
          name: 'Dr. Ananya Hegde',
          phone: '9740088991',
          email: 'ananya.hegde@apollohealth.org',
          source: 'doorstep',
          serviceCategory: 'laptop',
          status: 'NEW',
          priority: 'URGENT',
          followUpDate: new Date().toISOString().split('T')[0],
          assignedTo: 'Darshan V. (Rapid Dispatch)',
          notes: 'MacBook Air M2 logic board liquid spill. Emergency diagnostic pickup required at Jayanagar.',
          estimatedValue: 8500,
        },
        {
          id: 'lead-103',
          createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
          name: 'Karthik Narayanan',
          phone: '9900234567',
          email: 'karthik.n@nexusdesign.in',
          company: 'Nexus Creative Studio',
          source: 'quote_request',
          serviceCategory: 'hardware',
          status: 'CONTACTED',
          priority: 'NORMAL',
          followUpDate: new Date(Date.now() + 3600000 * 48).toISOString().split('T')[0],
          assignedTo: 'Admin Desk',
          notes: 'Enquired about 4x Refurbished ThinkPad T14 units for new design interns.',
          estimatedValue: 186000,
        },
      ];
      changed = true;
    }

    if (!this.db.quotes) {
      this.db.quotes = [
        {
          id: 'QT-2026-0042',
          createdAt: new Date(Date.now() - 3600000 * 36).toISOString(),
          validUntil: new Date(Date.now() + 3600000 * 24 * 14).toISOString().split('T')[0],
          customerName: 'TechBlr Solutions Pvt Ltd (Attn: Vikramaditya Rao)',
          customerPhone: '9845012345',
          customerEmail: 'vikram.rao@techblr.io',
          company: 'TechBlr Solutions Pvt Ltd',
          items: [
            {
              id: 'q-line-1',
              description: 'Annual Maintenance Contract (50 Workstations & Servers) - Tier 1 Gold SLA',
              quantity: 1,
              unitPrice: 150000,
              amount: 150000,
            },
            {
              id: 'q-line-2',
              description: 'Cisco Gigabit 24-Port Managed PoE Switch Setup & Structured Cat6 Cabling',
              quantity: 2,
              unitPrice: 14500,
              amount: 29000,
            },
          ],
          subtotal: 179000,
          gstRate: 18,
          gstAmount: 32220,
          totalAmount: 211220,
          status: 'SENT',
          notes: 'Quotation includes quarterly preventive thermal repasting, OS patch deployment, and 2-hr emergency technician dispatch.',
        },
        {
          id: 'QT-2026-0043',
          createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
          validUntil: new Date(Date.now() + 3600000 * 24 * 7).toISOString().split('T')[0],
          customerName: 'Karthik Narayanan (Nexus Creative)',
          customerPhone: '9900234567',
          customerEmail: 'karthik.n@nexusdesign.in',
          company: 'Nexus Creative Studio',
          items: [
            {
              id: 'q-line-3',
              description: 'Lenovo ThinkPad T14 Gen 3 (Core i7 / 16GB / 512GB SSD) Grade A+ Refurbished',
              quantity: 4,
              unitPrice: 46500,
              amount: 186000,
            },
          ],
          subtotal: 186000,
          gstRate: 18,
          gstAmount: 33480,
          totalAmount: 219480,
          status: 'DRAFT',
          notes: 'Includes 1-Year hardware warranty and complimentary laptop bags.',
        },
      ];
      changed = true;
    }

    if (!this.db.stockMovements) {
      this.db.stockMovements = [
        {
          id: 'mov-1',
          timestamp: new Date(Date.now() - 3600000 * 72).toISOString(),
          productId: 'p1',
          productName: 'Lenovo ThinkPad T14 Gen 3',
          sku: 'ITK-THINKPAD-T14-G3',
          delta: 10,
          previousStock: 0,
          newStock: 10,
          reason: 'PROCUREMENT',
          notes: 'Batch procurement from OEM certified leasing partner.',
          adminUser: 'Admin Superuser',
        },
        {
          id: 'mov-2',
          timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
          productId: 'p1',
          productName: 'Lenovo ThinkPad T14 Gen 3',
          sku: 'ITK-THINKPAD-T14-G3',
          delta: -2,
          previousStock: 10,
          newStock: 8,
          reason: 'CUSTOMER_SALE',
          notes: 'Order fulfillment ITK-ORD-84920',
          adminUser: 'System Automation',
        },
      ];
      changed = true;
    }

    if (!this.db.auditLogs) {
      this.db.auditLogs = [
        {
          id: 'audit-001',
          timestamp: new Date(Date.now() - 3600000 * 48).toISOString(),
          adminEmail: 'rachutinexit4545@gmail.com',
          action: 'LOGIN',
          entityType: 'SETTINGS',
          entityId: 'admin-auth',
          details: 'Admin superuser logged into IT Kingdom Control Hub.',
        },
        {
          id: 'audit-002',
          timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
          adminEmail: 'rachutinexit4545@gmail.com',
          action: 'STOCK_ADJUST',
          entityType: 'INVENTORY',
          entityId: 'p1',
          details: 'Initial procurement intake of 10x Lenovo ThinkPad T14 laptops.',
        },
      ];
      changed = true;
    }

    if (!this.db.settings) {
      this.db.settings = { ...DEFAULT_SETTINGS };
      changed = true;
    }

    // Ensure all products have SKU, stockQuantity, published, and lowStockThreshold
    if (this.db.products && this.db.products.length > 0) {
      this.db.products.forEach((p, idx) => {
        if (!p.sku) {
          p.sku = `ITK-${(p.brand || 'GEN').slice(0, 3).toUpperCase()}-${p.id.toUpperCase()}`;
          changed = true;
        }
        if (p.stockQuantity === undefined) {
          // Give some items low stock (e.g. 2) and others good stock (e.g. 8-15) for testing
          p.stockQuantity = idx % 5 === 0 ? 2 : 8 + (idx % 7);
          changed = true;
        }
        if (p.lowStockThreshold === undefined) {
          p.lowStockThreshold = 3;
          changed = true;
        }
        if (p.published === undefined) {
          p.published = true;
          changed = true;
        }
      });
    }

    // Ensure services have slug, published
    if (this.db.services && this.db.services.length > 0) {
      this.db.services.forEach((s) => {
        if (!s.slug) {
          s.slug = s.id;
          changed = true;
        }
        if (s.published === undefined) {
          s.published = true;
          changed = true;
        }
      });
    }

    // Ensure blogs have status, slug
    if (this.db.blogs && this.db.blogs.length > 0) {
      this.db.blogs.forEach((b) => {
        if (!b.status) {
          b.status = 'Published';
          changed = true;
        }
        if (!b.slug) {
          b.slug = b.id;
          changed = true;
        }
      });
    }

    if (changed) {
      this.save();
    }
  }

  private save(data: DatabaseSchema = this.db): void {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[Store] Error saving db.json:', err);
    }
  }

  // ==========================================
  // AUTH & SESSIONS
  // ==========================================
  public createSession(email: string): AdminSession {
    const token = `itk_sec_${crypto.randomBytes(32).toString('hex')}`;
    const session: AdminSession = {
      token,
      email,
      createdAt: Date.now(),
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    };
    this.sessions.set(token, session);
    this.logAuditEvent({
      adminEmail: email,
      action: 'LOGIN',
      entityType: 'SETTINGS',
      entityId: 'session',
      details: `Admin user logged in from verified portal session.`,
    });
    return session;
  }

  public verifySession(token: string): AdminSession | null {
    if (!token) return null;
    const cleanToken = token.startsWith('Bearer ') ? token.slice(7).trim() : token.trim();
    const session = this.sessions.get(cleanToken);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      this.sessions.delete(cleanToken);
      return null;
    }
    return session;
  }

  public invalidateSession(token: string): boolean {
    const cleanToken = token.startsWith('Bearer ') ? token.slice(7).trim() : token.trim();
    return this.sessions.delete(cleanToken);
  }

  public getAdminAuth(): AdminCredentials {
    const configuredEmail = process.env.ADMIN_EMAIL || '';
    const configuredPassword = process.env.ADMIN_PASSWORD || '';
    if (!this.db.admin || !this.db.admin.email) {
      this.db.admin = {
        email: configuredEmail,
        passwordHash: configuredPassword,
        lastUpdated: 'Initial Provisioning',
      };
      this.save();
    }
    return {
      email: this.db.admin.email || configuredEmail,
      passwordHash: this.db.admin.passwordHash || configuredPassword,
      lastUpdated: this.db.admin.lastUpdated || 'Current',
    };
  }

  public verifyAdminCredentials(email: string, password: string): boolean {
    const admin = this.getAdminAuth();
    const envPassword = process.env.ADMIN_PASSWORD || '';
    if (!admin.email || (!admin.passwordHash && !envPassword)) {
      return false;
    }
    const matchEmail = email.trim().toLowerCase() === admin.email.toLowerCase();
    const matchPassword = (admin.passwordHash && password === admin.passwordHash) || (envPassword && password === envPassword);
    return Boolean(matchEmail && matchPassword);
  }

  public updateAdminPassword(newPassword: string, adminUser: string = 'Admin'): boolean {
    if (!this.db.admin) {
      this.db.admin = {
        email: process.env.ADMIN_EMAIL || '',
        passwordHash: newPassword,
        lastUpdated: new Date().toISOString(),
      };
    } else {
      this.db.admin.passwordHash = newPassword;
      this.db.admin.lastUpdated = new Date().toISOString();
    }
    this.save();
    this.logAuditEvent({
      adminEmail: adminUser,
      action: 'SETTINGS_UPDATE',
      entityType: 'SETTINGS',
      entityId: 'admin_password',
      details: 'Administrator password successfully updated.',
    });
    return true;
  }

  // ==========================================
  // AUDIT LOGS
  // ==========================================
  public getAuditLogs(): AdminAuditLog[] {
    return this.db.auditLogs || [];
  }

  public logAuditEvent(entry: Omit<AdminAuditLog, 'id' | 'timestamp'>): AdminAuditLog {
    if (!this.db.auditLogs) this.db.auditLogs = [];
    const log: AdminAuditLog = {
      id: `audit-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.db.auditLogs.unshift(log);
    // keep maximum 500 audit records
    if (this.db.auditLogs.length > 500) {
      this.db.auditLogs = this.db.auditLogs.slice(0, 500);
    }
    this.save();
    return log;
  }

  // ==========================================
  // BOOKINGS (REPAIR TOKENS)
  // ==========================================
  public getBookings(): RepairBooking[] {
    return this.db.bookings || [];
  }

  public getBookingById(id: string): RepairBooking | undefined {
    return (this.db.bookings || []).find(
      (b) => b.id.toLowerCase() === id.toLowerCase()
    );
  }

  public createBooking(booking: RepairBooking, adminEmail?: string): RepairBooking {
    if (!this.db.bookings) this.db.bookings = [];
    const existingIndex = this.db.bookings.findIndex((b) => b.id === booking.id);
    if (existingIndex >= 0) {
      this.db.bookings[existingIndex] = booking;
    } else {
      this.db.bookings.unshift(booking);
    }
    this.save();
    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'CREATE',
        entityType: 'BOOKING',
        entityId: booking.id,
        details: `Created new repair token ${booking.id} for ${booking.customerName} (${booking.deviceModel})`,
      });
    }
    return booking;
  }

  public updateBooking(id: string, updates: Partial<RepairBooking>, adminEmail?: string): RepairBooking | null {
    const booking = this.getBookingById(id);
    if (!booking) return null;
    const oldStatus = booking.status;
    Object.assign(booking, updates);

    // Auto-compute statusStep from status if not explicitly overridden
    if (updates.status && updates.statusStep === undefined) {
      if (['Pending Dispatch', 'Technician Assigned'].includes(updates.status)) {
        booking.statusStep = 1;
      } else if (['Device Received in Lab', 'BGA Diagnostics in Progress'].includes(updates.status)) {
        booking.statusStep = 2;
      } else if (['Awaiting OEM Parts', 'Quality Testing & QC'].includes(updates.status)) {
        booking.statusStep = 3;
      } else if (['Ready for Delivery'].includes(updates.status)) {
        booking.statusStep = 4;
      } else if (['Completed & Invoiced', 'Completed & Closed'].includes(updates.status)) {
        booking.statusStep = 5;
      }
    }

    this.save();
    if (adminEmail) {
      const details = updates.status && updates.status !== oldStatus
        ? `Status updated from "${oldStatus}" to "${updates.status}"`
        : `Updated booking details: ${Object.keys(updates).join(', ')}`;
      this.logAuditEvent({
        adminEmail,
        action: 'UPDATE',
        entityType: 'BOOKING',
        entityId: id,
        details,
      });
    }
    return booking;
  }

  public deleteBooking(id: string, adminEmail?: string): boolean {
    if (!this.db.bookings) return false;
    const before = this.db.bookings.length;
    this.db.bookings = this.db.bookings.filter((b) => b.id.toLowerCase() !== id.toLowerCase());
    const deleted = this.db.bookings.length < before;
    if (deleted) {
      this.save();
      if (adminEmail) {
        this.logAuditEvent({
          adminEmail,
          action: 'DELETE',
          entityType: 'BOOKING',
          entityId: id,
          details: `Deleted booking ticket ${id}`,
        });
      }
    }
    return deleted;
  }

  // ==========================================
  // PRODUCTS & HARDWARE INVENTORY
  // ==========================================
  public getProducts(): ProductItem[] {
    return this.db.products || [];
  }

  public getProductById(id: string): ProductItem | undefined {
    return (this.db.products || []).find((p) => p.id === id);
  }

  public createProduct(product: ProductItem, adminEmail?: string): ProductItem {
    if (!this.db.products) this.db.products = [];
    if (!product.id) {
      product.id = `prod-${Date.now()}`;
    }
    if (!product.sku) {
      product.sku = `ITK-${(product.brand || 'GEN').slice(0, 3).toUpperCase()}-${product.id.slice(-6).toUpperCase()}`;
    }
    if (product.stockQuantity === undefined) product.stockQuantity = 5;
    if (product.lowStockThreshold === undefined) product.lowStockThreshold = 3;
    if (product.published === undefined) product.published = true;

    this.db.products.unshift(product);
    this.save();

    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'CREATE',
        entityType: 'PRODUCT',
        entityId: product.id,
        details: `Created new product ${product.name} (SKU: ${product.sku}, Price: ₹${product.price})`,
      });
    }
    return product;
  }

  public updateProduct(id: string, updates: Partial<ProductItem>, adminEmail?: string): ProductItem | null {
    const product = this.getProductById(id);
    if (!product) return null;
    Object.assign(product, updates);
    this.save();
    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'UPDATE',
        entityType: 'PRODUCT',
        entityId: id,
        details: `Updated product ${product.name} [Fields: ${Object.keys(updates).join(', ')}]`,
      });
    }
    return product;
  }

  public deleteProduct(id: string, adminEmail?: string): boolean {
    if (!this.db.products) return false;
    const prod = this.getProductById(id);
    const before = this.db.products.length;
    this.db.products = this.db.products.filter((p) => p.id !== id);
    const deleted = this.db.products.length < before;
    if (deleted) {
      this.save();
      if (adminEmail) {
        this.logAuditEvent({
          adminEmail,
          action: 'DELETE',
          entityType: 'PRODUCT',
          entityId: id,
          details: `Deleted product ${prod?.name || id}`,
        });
      }
    }
    return deleted;
  }

  // Stock Adjustments
  public adjustStock(
    productId: string,
    delta: number,
    reason: StockMovement['reason'],
    notes: string,
    adminEmail: string = 'Admin Desk'
  ): { product: ProductItem; movement: StockMovement } | null {
    const product = this.getProductById(productId);
    if (!product) return null;

    const previousStock = product.stockQuantity ?? 0;
    const newStock = Math.max(0, previousStock + delta);
    product.stockQuantity = newStock;
    product.inStock = newStock > 0;

    const movement: StockMovement = {
      id: `mov-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toISOString(),
      productId: product.id,
      productName: product.name,
      sku: product.sku || product.id,
      delta,
      previousStock,
      newStock,
      reason,
      notes,
      adminUser: adminEmail,
    };

    if (!this.db.stockMovements) this.db.stockMovements = [];
    this.db.stockMovements.unshift(movement);
    this.save();

    this.logAuditEvent({
      adminEmail,
      action: 'STOCK_ADJUST',
      entityType: 'INVENTORY',
      entityId: product.id,
      details: `Stock adjusted by ${delta > 0 ? '+' + delta : delta} units (${reason}). New stock: ${newStock}`,
    });

    return { product, movement };
  }

  public getStockMovements(): StockMovement[] {
    return this.db.stockMovements || [];
  }

  // ==========================================
  // SERVICES CATALOG
  // ==========================================
  public getServices(): ServiceItem[] {
    return this.db.services || [];
  }

  public getServiceById(id: string): ServiceItem | undefined {
    return (this.db.services || []).find((s) => s.id === id || s.slug === id);
  }

  public createService(service: ServiceItem, adminEmail?: string): ServiceItem {
    if (!this.db.services) this.db.services = [];
    if (!service.id) {
      service.id = (service.title || 'service').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
    if (!service.slug) service.slug = service.id;
    if (service.published === undefined) service.published = true;

    this.db.services.unshift(service);
    this.save();

    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'CREATE',
        entityType: 'SERVICE',
        entityId: service.id,
        details: `Created new service catalog item: ${service.title} (${service.category})`,
      });
    }
    return service;
  }

  public updateService(id: string, updates: Partial<ServiceItem>, adminEmail?: string): ServiceItem | null {
    const service = this.getServiceById(id);
    if (!service) return null;
    Object.assign(service, updates);
    this.save();
    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'UPDATE',
        entityType: 'SERVICE',
        entityId: id,
        details: `Updated service ${service.title} [Fields: ${Object.keys(updates).join(', ')}]`,
      });
    }
    return service;
  }

  public deleteService(id: string, adminEmail?: string): boolean {
    if (!this.db.services) return false;
    const svc = this.getServiceById(id);
    const before = this.db.services.length;
    this.db.services = this.db.services.filter((s) => s.id !== id && s.slug !== id);
    const deleted = this.db.services.length < before;
    if (deleted) {
      this.save();
      if (adminEmail) {
        this.logAuditEvent({
          adminEmail,
          action: 'DELETE',
          entityType: 'SERVICE',
          entityId: id,
          details: `Deleted service ${svc?.title || id}`,
        });
      }
    }
    return deleted;
  }

  // ==========================================
  // BLOG POSTS & CMS
  // ==========================================
  public getBlogs(): BlogPost[] {
    return this.db.blogs || [];
  }

  public getBlogById(id: string): BlogPost | undefined {
    return (this.db.blogs || []).find((b) => b.id === id || b.slug === id);
  }

  public createBlog(post: BlogPost, adminEmail?: string): BlogPost {
    if (!this.db.blogs) this.db.blogs = [];
    if (!post.id) {
      post.id = (post.title || 'post').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
    if (!post.slug) post.slug = post.id;
    if (!post.status) post.status = 'Draft';
    if (!post.date) post.date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    this.db.blogs.unshift(post);
    this.save();

    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'CREATE',
        entityType: 'BLOG',
        entityId: post.id,
        details: `Authored new technical article: "${post.title}" (Status: ${post.status})`,
      });
    }
    return post;
  }

  public updateBlog(id: string, updates: Partial<BlogPost>, adminEmail?: string): BlogPost | null {
    const post = this.getBlogById(id);
    if (!post) return null;
    Object.assign(post, updates);
    this.save();
    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'UPDATE',
        entityType: 'BLOG',
        entityId: id,
        details: `Updated blog article "${post.title}" [Status: ${post.status}]`,
      });
    }
    return post;
  }

  public deleteBlog(id: string, adminEmail?: string): boolean {
    if (!this.db.blogs) return false;
    const post = this.getBlogById(id);
    const before = this.db.blogs.length;
    this.db.blogs = this.db.blogs.filter((b) => b.id !== id && b.slug !== id);
    const deleted = this.db.blogs.length < before;
    if (deleted) {
      this.save();
      if (adminEmail) {
        this.logAuditEvent({
          adminEmail,
          action: 'DELETE',
          entityType: 'BLOG',
          entityId: id,
          details: `Deleted blog article "${post?.title || id}"`,
        });
      }
    }
    return deleted;
  }

  // ==========================================
  // LEADS & ENQUIRIES
  // ==========================================
  public getLeads(): LeadItem[] {
    return this.db.leads || [];
  }

  public getLeadById(id: string): LeadItem | undefined {
    return (this.db.leads || []).find((l) => l.id === id);
  }

  public createLead(lead: Omit<LeadItem, 'id' | 'createdAt'>, adminEmail?: string): LeadItem {
    if (!this.db.leads) this.db.leads = [];
    const newLead: LeadItem = {
      id: `lead-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: new Date().toISOString(),
      ...lead,
    };
    this.db.leads.unshift(newLead);
    this.save();
    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'CREATE',
        entityType: 'LEAD',
        entityId: newLead.id,
        details: `Created lead for ${newLead.name} (${newLead.company || 'Individual'})`,
      });
    }
    return newLead;
  }

  public updateLead(id: string, updates: Partial<LeadItem>, adminEmail?: string): LeadItem | null {
    const lead = this.getLeadById(id);
    if (!lead) return null;
    const oldStatus = lead.status;
    Object.assign(lead, updates);
    this.save();
    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'UPDATE',
        entityType: 'LEAD',
        entityId: id,
        details: updates.status && updates.status !== oldStatus
          ? `Lead status changed from ${oldStatus} to ${updates.status}`
          : `Updated lead details for ${lead.name}`,
      });
    }
    return lead;
  }

  public deleteLead(id: string, adminEmail?: string): boolean {
    if (!this.db.leads) return false;
    const before = this.db.leads.length;
    this.db.leads = this.db.leads.filter((l) => l.id !== id);
    const deleted = this.db.leads.length < before;
    if (deleted) {
      this.save();
      if (adminEmail) {
        this.logAuditEvent({
          adminEmail,
          action: 'DELETE',
          entityType: 'LEAD',
          entityId: id,
          details: `Deleted lead record ${id}`,
        });
      }
    }
    return deleted;
  }

  // ==========================================
  // QUOTATIONS
  // ==========================================
  public getQuotes(): Quotation[] {
    return this.db.quotes || [];
  }

  public getQuoteById(id: string): Quotation | undefined {
    return (this.db.quotes || []).find((q) => q.id === id);
  }

  public createQuote(quoteData: Omit<Quotation, 'id' | 'createdAt'>, adminEmail?: string): Quotation {
    if (!this.db.quotes) this.db.quotes = [];
    const quote: Quotation = {
      id: `QT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      ...quoteData,
    };
    this.db.quotes.unshift(quote);
    this.save();
    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'CREATE',
        entityType: 'QUOTE',
        entityId: quote.id,
        details: `Generated quotation ${quote.id} for ${quote.customerName} (Total: ₹${quote.totalAmount.toLocaleString()})`,
      });
    }
    return quote;
  }

  public updateQuote(id: string, updates: Partial<Quotation>, adminEmail?: string): Quotation | null {
    const quote = this.getQuoteById(id);
    if (!quote) return null;
    const oldStatus = quote.status;
    Object.assign(quote, updates);
    this.save();
    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'UPDATE',
        entityType: 'QUOTE',
        entityId: id,
        details: updates.status && updates.status !== oldStatus
          ? `Quote status changed from ${oldStatus} to ${updates.status}`
          : `Updated quotation ${id}`,
      });
    }
    return quote;
  }

  public convertQuoteToOrder(quoteId: string, adminEmail: string = 'Admin'): Order | null {
    const quote = this.getQuoteById(quoteId);
    if (!quote) return null;

    quote.status = 'ACCEPTED';

    const order: Order = {
      id: `ITK-ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: new Date().toISOString(),
      customerName: quote.customerName,
      customerPhone: quote.customerPhone,
      customerEmail: quote.customerEmail,
      address: quote.company || 'Bangalore Office Address',
      items: quote.items.map((item) => ({
        product: {
          id: `item-${item.id}`,
          name: item.description,
          category: 'Quotation Order',
          brand: 'IT Kingdom',
          price: item.unitPrice,
          mrp: item.unitPrice,
          condition: 'Brand New',
          warranty: 'Standard Warranty',
          inStock: true,
          hubLocation: 'Chandra Layout Super Hub (HQ)',
          specs: [item.description],
          gstRate: quote.gstRate || 18,
          icon: 'computer',
        },
        quantity: item.quantity,
      })),
      subtotal: quote.subtotal,
      gstAmount: quote.gstAmount,
      totalAmount: quote.totalAmount,
      paymentStatus: 'PAID_NEFT',
      fulfillmentStatus: 'PROCESSING',
      notes: `Converted from accepted quotation ${quote.id}.`,
    };

    if (!this.db.orders) this.db.orders = [];
    this.db.orders.unshift(order);
    quote.convertedOrderId = order.id;
    this.save();

    this.logAuditEvent({
      adminEmail,
      action: 'CREATE',
      entityType: 'SALE',
      entityId: order.id,
      details: `Converted accepted quote ${quote.id} into confirmed Sales Order ${order.id}`,
    });

    return order;
  }

  public deleteQuote(id: string, adminEmail?: string): boolean {
    if (!this.db.quotes) return false;
    const before = this.db.quotes.length;
    this.db.quotes = this.db.quotes.filter((q) => q.id !== id);
    const deleted = this.db.quotes.length < before;
    if (deleted) {
      this.save();
      if (adminEmail) {
        this.logAuditEvent({
          adminEmail,
          action: 'DELETE',
          entityType: 'QUOTE',
          entityId: id,
          details: `Deleted quotation ${id}`,
        });
      }
    }
    return deleted;
  }

  // ==========================================
  // ORDERS & SALES
  // ==========================================
  public getOrders(): Order[] {
    return this.db.orders || [];
  }

  public getOrderById(id: string): Order | undefined {
    return (this.db.orders || []).find((o) => o.id === id);
  }

  public createOrder(orderData: Omit<Order, 'id' | 'createdAt'>, adminEmail?: string): Order {
    if (!this.db.orders) this.db.orders = [];
    const newOrder: Order = {
      id: `ITK-ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: new Date().toISOString(),
      ...orderData,
      paymentStatus: orderData.paymentStatus || 'UNPAID',
      fulfillmentStatus: orderData.fulfillmentStatus || 'PENDING_CONFIRMATION',
    };
    this.db.orders.unshift(newOrder);

    // Auto decrement inventory for genuine orders
    if (newOrder.items && Array.isArray(newOrder.items)) {
      newOrder.items.forEach((item) => {
        const prodId = item.product?.id || (item as any).productId;
        if (prodId) {
          this.adjustStock(
            prodId,
            -(item.quantity || 1),
            'CUSTOMER_SALE',
            `Auto inventory deduction for order ${newOrder.id}`,
            adminEmail || 'E-Commerce System'
          );
        }
      });
    }

    this.save();
    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'CREATE',
        entityType: 'SALE',
        entityId: newOrder.id,
        details: `Recorded sales order ${newOrder.id} for ${newOrder.customerName} (₹${newOrder.totalAmount})`,
      });
    }
    return newOrder;
  }

  public updateOrder(id: string, updates: Partial<Order>, adminEmail?: string): Order | null {
    const order = this.getOrderById(id);
    if (!order) return null;
    Object.assign(order, updates);
    this.save();
    if (adminEmail) {
      this.logAuditEvent({
        adminEmail,
        action: 'UPDATE',
        entityType: 'SALE',
        entityId: id,
        details: `Updated sales record ${id} [Payment: ${order.paymentStatus}, Fulfillment: ${order.fulfillmentStatus}]`,
      });
    }
    return order;
  }

  public deleteOrder(id: string, adminEmail?: string): boolean {
    if (!this.db.orders) return false;
    const before = this.db.orders.length;
    this.db.orders = this.db.orders.filter((o) => o.id !== id);
    const deleted = this.db.orders.length < before;
    if (deleted) {
      this.save();
      if (adminEmail) {
        this.logAuditEvent({
          adminEmail,
          action: 'DELETE',
          entityType: 'SALE',
          entityId: id,
          details: `Deleted sales order ${id}`,
        });
      }
    }
    return deleted;
  }

  // ==========================================
  // CUSTOMERS INTELLIGENCE (AGGREGATED)
  // ==========================================
  public getCustomers(): CustomerProfile[] {
    const customerMap = new Map<string, CustomerProfile>();

    // 1. Ingest from Bookings
    (this.db.bookings || []).forEach((b) => {
      const cleanPhone = (b.customerPhone || '').replace(/\D/g, '').slice(-10);
      if (!cleanPhone) return;

      const existing = customerMap.get(cleanPhone) || {
        phone: cleanPhone,
        name: b.customerName || 'Valued Customer',
        email: b.customerEmail,
        address: b.address,
        totalBookings: 0,
        totalOrders: 0,
        totalSpend: 0,
        lastActive: b.createdAt,
        devices: [],
        history: [],
      };

      existing.totalBookings += 1;
      if (b.deviceModel && !existing.devices.includes(b.deviceModel)) {
        existing.devices.push(b.deviceModel);
      }
      if (b.customerEmail && !existing.email) existing.email = b.customerEmail;
      if (b.address && !existing.address) existing.address = b.address;

      // Parse estimated cost if numeric
      const costMatch = (b.estimatedCost || '').match(/\d[\d,]*/);
      const cost = costMatch ? parseInt(costMatch[0].replace(/,/g, ''), 10) : 0;
      if (b.status === 'Completed & Invoiced' || b.status === 'Completed & Closed') {
        existing.totalSpend += cost;
      }

      existing.history.push({
        type: 'BOOKING',
        id: b.id,
        date: b.createdAt,
        title: `${b.deviceModel} (${b.issueType})`,
        amount: cost > 0 ? cost : undefined,
        status: b.status,
      });

      customerMap.set(cleanPhone, existing);
    });

    // 2. Ingest from Orders
    (this.db.orders || []).forEach((o) => {
      const cleanPhone = (o.customerPhone || '').replace(/\D/g, '').slice(-10);
      if (!cleanPhone) return;

      const existing = customerMap.get(cleanPhone) || {
        phone: cleanPhone,
        name: o.customerName || 'Valued Customer',
        email: o.customerEmail,
        address: o.address,
        totalBookings: 0,
        totalOrders: 0,
        totalSpend: 0,
        lastActive: o.createdAt,
        devices: [],
        history: [],
      };

      existing.totalOrders += 1;
      if (o.paymentStatus !== 'REFUNDED') {
        existing.totalSpend += o.totalAmount || 0;
      }
      if (o.customerEmail && !existing.email) existing.email = o.customerEmail;
      if (o.address && !existing.address) existing.address = o.address;

      existing.history.push({
        type: 'ORDER',
        id: o.id,
        date: o.createdAt,
        title: `Hardware Purchase (${o.items?.length || 1} items)`,
        amount: o.totalAmount,
        status: o.fulfillmentStatus || 'DELIVERED',
      });

      customerMap.set(cleanPhone, existing);
    });

    return Array.from(customerMap.values()).sort((a, b) => b.totalSpend - a.totalSpend);
  }

  // ==========================================
  // REAL-DATA ANALYTICS & OVERVIEW
  // ==========================================
  public getAnalyticsOverview(): {
    totalRevenue: number;
    completedRepairsRevenue: number;
    hardwareSalesRevenue: number;
    activeBookingsCount: number;
    pendingBookingsCount: number;
    lowStockCount: number;
    openQuotesCount: number;
    activeLeadsCount: number;
    totalCustomersCount: number;
    recentBookings: RepairBooking[];
    recentSales: Order[];
    recentAuditLogs: AdminAuditLog[];
    categoryBreakdown: { category: string; count: number; value: number }[];
  } {
    const bookings = this.getBookings();
    const orders = this.getOrders();
    const products = this.getProducts();
    const quotes = this.getQuotes();
    const leads = this.getLeads();
    const auditLogs = this.getAuditLogs();
    const customers = this.getCustomers();

    // Calculate actual revenue from invoiced bookings and paid sales
    let completedRepairsRevenue = 0;
    bookings.forEach((b) => {
      if (b.status === 'Completed & Invoiced' || b.status === 'Completed & Closed') {
        const costMatch = (b.estimatedCost || '').match(/\d[\d,]*/);
        if (costMatch) {
          completedRepairsRevenue += parseInt(costMatch[0].replace(/,/g, ''), 10);
        }
      }
    });

    let hardwareSalesRevenue = 0;
    orders.forEach((o) => {
      if (o.paymentStatus !== 'REFUNDED') {
        hardwareSalesRevenue += o.totalAmount || 0;
      }
    });

    const totalRevenue = completedRepairsRevenue + hardwareSalesRevenue;

    const pendingBookingsCount = bookings.filter((b) =>
      b.status === 'Pending Dispatch' || b.status === 'Technician Assigned' || b.status === 'Device Received in Lab'
    ).length;

    const activeBookingsCount = bookings.filter((b) =>
      b.status !== 'Completed & Invoiced' && b.status !== 'Completed & Closed'
    ).length;

    const lowStockCount = products.filter(
      (p) => (p.stockQuantity ?? 0) <= (p.lowStockThreshold ?? 3)
    ).length;

    const openQuotesCount = quotes.filter(
      (q) => q.status === 'DRAFT' || q.status === 'SENT'
    ).length;

    const activeLeadsCount = leads.filter(
      (l) => l.status === 'NEW' || l.status === 'CONTACTED' || l.status === 'IN_PROGRESS'
    ).length;

    // Category breakdown
    const catMap = new Map<string, { count: number; value: number }>();
    products.forEach((p) => {
      const cat = p.category || 'Other';
      const existing = catMap.get(cat) || { count: 0, value: 0 };
      existing.count += p.stockQuantity ?? 1;
      existing.value += (p.price || 0) * (p.stockQuantity ?? 1);
      catMap.set(cat, existing);
    });

    const categoryBreakdown = Array.from(catMap.entries()).map(([category, val]) => ({
      category,
      count: val.count,
      value: val.value,
    }));

    return {
      totalRevenue,
      completedRepairsRevenue,
      hardwareSalesRevenue,
      activeBookingsCount,
      pendingBookingsCount,
      lowStockCount,
      openQuotesCount,
      activeLeadsCount,
      totalCustomersCount: customers.length,
      recentBookings: bookings.slice(0, 5),
      recentSales: orders.slice(0, 5),
      recentAuditLogs: auditLogs.slice(0, 8),
      categoryBreakdown,
    };
  }

  // ==========================================
  // HUB SETTINGS
  // ==========================================
  public getSettings(): HubSettings {
    return this.db.settings || { ...DEFAULT_SETTINGS };
  }

  public updateSettings(updates: Partial<HubSettings>, adminEmail: string = 'Admin'): HubSettings {
    this.db.settings = {
      ...this.getSettings(),
      ...updates,
    };
    this.save();
    this.logAuditEvent({
      adminEmail,
      action: 'SETTINGS_UPDATE',
      entityType: 'SETTINGS',
      entityId: 'hub_settings',
      details: `Updated hub settings: ${Object.keys(updates).join(', ')}`,
    });
    return this.db.settings;
  }

  // ==========================================
  // OTHER EXISTING DATA GETTERS
  // ==========================================
  public getCoverage(): HubCoverage[] {
    return this.db.coverage || [];
  }

  public getReviews(): ReviewItem[] {
    return this.db.reviews || [];
  }

  public getContactInquiries(): ContactInquiry[] {
    return this.db.contactInquiries || [];
  }

  public createContactInquiry(inquiry: Omit<ContactInquiry, 'id' | 'createdAt' | 'status'>): ContactInquiry {
    if (!this.db.contactInquiries) this.db.contactInquiries = [];
    const newInquiry: ContactInquiry = {
      id: `INQ-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: new Date().toISOString(),
      status: 'NEW',
      ...inquiry,
    };
    this.db.contactInquiries.unshift(newInquiry);

    // Also auto create lead so staff can manage in Lead pipeline
    this.createLead({
      name: inquiry.name,
      phone: inquiry.phone,
      source: 'phone_inquiry',
      serviceCategory: inquiry.inquiryType,
      status: 'NEW',
      priority: 'NORMAL',
      notes: inquiry.message,
    });

    this.save();
    return newInquiry;
  }

  public getDriveState(): DriveCloudState {
    return this.db.driveState;
  }

  public updateDriveState(state: DriveCloudState): DriveCloudState {
    this.db.driveState = state;
    this.save();
    return this.db.driveState;
  }
}

export const store = new DataStore();
