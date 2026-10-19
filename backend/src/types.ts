export type RepairStatus =
  | 'Pending Dispatch'
  | 'Technician Assigned'
  | 'Device Received in Lab'
  | 'BGA Diagnostics in Progress'
  | 'Awaiting OEM Parts'
  | 'Quality Testing & QC'
  | 'Ready for Delivery'
  | 'Completed & Invoiced'
  | 'Completed & Closed';

export interface RepairBooking {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deviceCategory: string;
  deviceModel: string;
  issueType: string;
  issueDescription: string;
  serviceMode: 'pickup' | 'walkin';
  hubLocation: string;
  address?: string;
  pincode: string;
  timeSlot: string;
  status: RepairStatus;
  statusStep: 1 | 2 | 3 | 4 | 5;
  assignedTechnician?: string;
  technicianPhone?: string;
  estimatedCost?: string;
  diagnosticNotes?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  mrp: number;
  condition: 'Brand New' | 'Certified Refurbished (Grade A+)';
  warranty: string;
  inStock: boolean;
  hubLocation: string;
  specs: string[];
  gstRate: number;
  icon: string;
  sku?: string;
  stockQuantity?: number;
  lowStockThreshold?: number;
  published?: boolean;
  image?: string;
  description?: string;
}

export interface StockMovement {
  id: string;
  timestamp: string;
  productId: string;
  productName: string;
  sku: string;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: 'PROCUREMENT' | 'CUSTOMER_SALE' | 'BENCH_CONSUMED' | 'DAMAGED_RMA' | 'STOCKTAKE_ADJUSTMENT';
  notes?: string;
  adminUser: string;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  readTime: string;
  author: string;
  authorRole: string;
  date: string;
  image: string;
  excerpt: string;
  content: string[];
  keyTakeaways: string[];
  body?: string;
  updated?: string;
  slug?: string;
  status?: 'Draft' | 'Published' | 'Archived';
  tags?: string[];
  metaDescription?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: 'laptop' | 'hardware' | 'network' | 'cctv' | 'amc';
  icon: string;
  badge: string;
  shortDesc: string;
  fullDesc: string;
  startingPrice: number;
  priceDisplay: string;
  warranty: string;
  turnaround: string;
  highlights: string[];
  published?: boolean;
  slug?: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface HubCoverage {
  pincode: string;
  area: string;
  zone: 'West' | 'South' | 'East' | 'North' | 'Central';
  dispatchHub: string;
  eta: string;
  status: 'Same-Day Dispatch' | 'Express 2-Hr Available';
}

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  company: string;
  location: string;
  rating: number;
  date: string;
  quote: string;
  serviceUsed: string;
  avatar: string;
}

export interface ContactInquiry {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  inquiryType: string;
  message: string;
  status: 'NEW' | 'CONTACTED' | 'RESOLVED';
}

export interface LeadItem {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  source: 'doorstep' | 'walkin' | 'web_rfp' | 'quote_request' | 'phone_inquiry' | 'direct';
  serviceCategory?: string;
  status: 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CONVERTED' | 'LOST';
  priority: 'NORMAL' | 'HIGH' | 'URGENT';
  followUpDate?: string;
  assignedTo?: string;
  notes: string;
  estimatedValue?: number;
}

export interface QuotationLine {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface Quotation {
  id: string;
  createdAt: string;
  validUntil: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  company?: string;
  items: QuotationLine[];
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  notes?: string;
  convertedOrderId?: string;
}

export interface OrderItem {
  product: ProductItem;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  paymentStatus: 'UNPAID' | 'PAID_CASH' | 'PAID_UPI' | 'PAID_NEFT' | 'REFUNDED';
  fulfillmentStatus: 'PENDING_CONFIRMATION' | 'PROCESSING' | 'DISPATCHED' | 'DELIVERED' | 'CANCELLED';
  status?: string;
  notes?: string;
}

export interface CustomerProfile {
  phone: string;
  name: string;
  email?: string;
  address?: string;
  totalBookings: number;
  totalOrders: number;
  totalSpend: number;
  lastActive: string;
  devices: string[];
  history: {
    type: 'BOOKING' | 'ORDER' | 'INQUIRY' | 'QUOTE';
    id: string;
    date: string;
    title: string;
    amount?: number;
    status: string;
  }[];
}

export interface AdminAuditLog {
  id: string;
  timestamp: string;
  adminEmail: string;
  action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'STOCK_ADJUST' | 'STATUS_CHANGE' | 'SETTINGS_UPDATE';
  entityType: 'SERVICE' | 'PRODUCT' | 'INVENTORY' | 'BOOKING' | 'LEAD' | 'QUOTE' | 'SALE' | 'BLOG' | 'SETTINGS';
  entityId: string;
  details: string;
  ipAddress?: string;
}

export interface HubSettings {
  businessName: string;
  supportPhone: string;
  supportEmail: string;
  whatsappPhone: string;
  headquartersAddress: string;
  gstin: string;
  emergencySlaMinutes: number;
  lowStockGlobalThreshold: number;
  maintenanceMode: boolean;
  announcementBanner?: string;
}

export interface CloudAuditLog {
  id: string;
  timestamp: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'SYNC';
  entity: 'SERVICE_TOKEN' | 'SALES_PRODUCT' | 'BLOG_POST' | 'PASSWORD_CHANGE';
  details: string;
  syncedToDrive: boolean;
  syncedToExcel: boolean;
}

export interface DriveCloudState {
  isConnected: boolean;
  lastSyncedAt: string;
  connectedEmail: string;
  cloudStorageUsedKb: number;
  files: {
    name: string;
    fileId: string;
    sizeKb: number;
    lastUpdated: string;
    type: 'json' | 'excel';
  }[];
  auditLogs: CloudAuditLog[];
}

export interface AdminCredentials {
  email: string;
  passwordHash: string;
  lastUpdated: string;
}

export interface DatabaseSchema {
  bookings: RepairBooking[];
  products: ProductItem[];
  blogs: BlogPost[];
  services: ServiceItem[];
  coverage: HubCoverage[];
  reviews: ReviewItem[];
  contactInquiries: ContactInquiry[];
  leads?: LeadItem[];
  quotes?: Quotation[];
  orders: Order[];
  stockMovements?: StockMovement[];
  auditLogs?: AdminAuditLog[];
  settings?: HubSettings;
  admin: AdminCredentials;
  driveState: DriveCloudState;
}
