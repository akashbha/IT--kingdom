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

export interface OrderItem {
  product: ProductItem;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  status: 'PENDING_CONFIRMATION' | 'DISPATCHED' | 'DELIVERED';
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
  orders: Order[];
  admin: AdminCredentials;
  driveState: DriveCloudState;
}
