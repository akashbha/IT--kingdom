import fs from 'fs';
import path from 'path';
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

class DataStore {
  private db: DatabaseSchema;
  private filePath: string;

  constructor(filePath: string = DB_PATH) {
    this.filePath = filePath;
    this.db = this.load();
  }

  private load(): DatabaseSchema {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (err) {
      console.error('[Store] Error loading db.json, generating default database:', err);
    }

    const initial = getInitialDatabase();
    this.save(initial);
    return initial;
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

  // --- Bookings / Repair Tokens ---
  public getBookings(): RepairBooking[] {
    return this.db.bookings;
  }

  public getBookingById(id: string): RepairBooking | undefined {
    return this.db.bookings.find(
      (b) => b.id.toLowerCase() === id.toLowerCase()
    );
  }

  public createBooking(booking: RepairBooking): RepairBooking {
    const existingIndex = this.db.bookings.findIndex((b) => b.id === booking.id);
    if (existingIndex >= 0) {
      this.db.bookings[existingIndex] = booking;
    } else {
      this.db.bookings.unshift(booking);
    }
    this.save();
    return booking;
  }

  public updateBooking(id: string, updates: Partial<RepairBooking>): RepairBooking | null {
    const booking = this.getBookingById(id);
    if (!booking) return null;

    Object.assign(booking, updates);
    this.save();
    return booking;
  }

  public deleteBooking(id: string): boolean {
    const before = this.db.bookings.length;
    this.db.bookings = this.db.bookings.filter((b) => b.id.toLowerCase() !== id.toLowerCase());
    const deleted = this.db.bookings.length < before;
    if (deleted) this.save();
    return deleted;
  }

  // --- Products ---
  public getProducts(): ProductItem[] {
    return this.db.products;
  }

  public getProductById(id: string): ProductItem | undefined {
    return this.db.products.find((p) => p.id === id);
  }

  public createProduct(product: ProductItem): ProductItem {
    this.db.products.unshift(product);
    this.save();
    return product;
  }

  public updateProduct(id: string, updates: Partial<ProductItem>): ProductItem | null {
    const product = this.getProductById(id);
    if (!product) return null;
    Object.assign(product, updates);
    this.save();
    return product;
  }

  public deleteProduct(id: string): boolean {
    const before = this.db.products.length;
    this.db.products = this.db.products.filter((p) => p.id !== id);
    const deleted = this.db.products.length < before;
    if (deleted) this.save();
    return deleted;
  }

  // --- Blog Posts ---
  public getBlogs(): BlogPost[] {
    return this.db.blogs;
  }

  public getBlogById(id: string): BlogPost | undefined {
    return this.db.blogs.find((b) => b.id === id);
  }

  public createBlog(post: BlogPost): BlogPost {
    this.db.blogs.unshift(post);
    this.save();
    return post;
  }

  public updateBlog(id: string, updates: Partial<BlogPost>): BlogPost | null {
    const post = this.getBlogById(id);
    if (!post) return null;
    Object.assign(post, updates);
    this.save();
    return post;
  }

  public deleteBlog(id: string): boolean {
    const before = this.db.blogs.length;
    this.db.blogs = this.db.blogs.filter((b) => b.id !== id);
    const deleted = this.db.blogs.length < before;
    if (deleted) this.save();
    return deleted;
  }

  // --- Services, Coverage, Reviews ---
  public getServices(): ServiceItem[] {
    return this.db.services;
  }

  public getCoverage(): HubCoverage[] {
    return this.db.coverage;
  }

  public getReviews(): ReviewItem[] {
    return this.db.reviews;
  }

  // --- Contact Inquiries ---
  public getContactInquiries(): ContactInquiry[] {
    return this.db.contactInquiries || [];
  }

  public createContactInquiry(inquiry: Omit<ContactInquiry, 'id' | 'createdAt' | 'status'>): ContactInquiry {
    if (!this.db.contactInquiries) this.db.contactInquiries = [];
    const newInquiry: ContactInquiry = {
      id: `INQ-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: new Date().toLocaleString(),
      status: 'NEW',
      ...inquiry,
    };
    this.db.contactInquiries.unshift(newInquiry);
    this.save();
    return newInquiry;
  }

  // --- Orders ---
  public getOrders(): Order[] {
    return this.db.orders || [];
  }

  public createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'status'>): Order {
    if (!this.db.orders) this.db.orders = [];
    const newOrder: Order = {
      id: `ITK-ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: new Date().toLocaleString(),
      status: 'PENDING_CONFIRMATION',
      ...orderData,
    };
    this.db.orders.unshift(newOrder);
    this.save();
    return newOrder;
  }

  // --- Admin Auth ---
  public getAdminAuth(): AdminCredentials {
    return (
      this.db.admin || {
        email: process.env.ADMIN_EMAIL || 'rachutinexit4545@gmail.com',
        passwordHash: process.env.ADMIN_PASSWORD || 'Tinexit@1234',
        lastUpdated: 'Initial Provisioning',
      }
    );
  }

  public updateAdminPassword(newPassword: string): boolean {
    if (!this.db.admin) {
      this.db.admin = {
        email: process.env.ADMIN_EMAIL || 'rachutinexit4545@gmail.com',
        passwordHash: newPassword,
        lastUpdated: new Date().toLocaleString(),
      };
    } else {
      this.db.admin.passwordHash = newPassword;
      this.db.admin.lastUpdated = new Date().toLocaleString();
    }
    this.save();
    return true;
  }

  // --- Drive Cloud State ---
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
