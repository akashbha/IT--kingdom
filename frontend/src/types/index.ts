/**
 * Core Data Models & TypeScript Interfaces for IT Kingdom
 * Clean type-only definitions — zero runtime JavaScript emitted.
 */

export interface ServiceItem {
  id: string;
  title: string;
  category: 'laptop' | 'hardware' | 'network' | 'cctv' | 'amc';
  icon: string;
  badge: string;
  shortDesc: string;
  fullDesc: string;
  warranty: string;
  turnaround: string;
  highlights: string[];
  published?: boolean;
  slug?: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  brand: string;
  condition: string;
  warranty: string;
  inStock: boolean;
  hubLocation: string;
  specs: string[];
  gstRate: number;
  icon: string;
  image?: string;
  sku?: string;
  stockQuantity?: number;
  lowStockThreshold?: number;
  published?: boolean;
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

export type ReviewSource = 'manual_verified' | 'google_api';
export type ReviewVerificationStatus = 'verified' | 'unverified';
export type ReviewPublicationStatus = 'published' | 'hidden' | 'archived';

export interface GoogleReviewItem {
  id: string;
  reviewerName: string;
  reviewerBadge?: string;
  reviewText: string;
  rating: number;
  reviewDate: string;
  reviewUrl?: string;
  source: ReviewSource;
  verificationStatus: ReviewVerificationStatus;
  isFeatured: boolean;
  displayOrder: number;
  status: ReviewPublicationStatus;
  internalNotes?: string;
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
  row?: number;
}

export interface PublicReviewItem {
  id: string;
  reviewerName: string;
  reviewerBadge?: string;
  reviewText: string;
  rating: number;
  reviewDate: string;
  reviewUrl?: string;
  source?: ReviewSource;
  verificationStatus?: 'verified';
  isFeatured?: boolean;
  displayOrder?: number;
}

export interface GoogleSyncSettings {
  listingUrl: string;
  placeId: string;
  syncStatus: 'not_configured' | 'configured' | 'syncing' | 'error';
  lastSyncAt: string | null;
  syncMethod: 'manual_only' | 'places_api' | 'business_profile_api';
  syncNotice: string;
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

export type SimpleOrderStatus =
  | 'Order Received'
  | 'Processing / Ready for Delivery'
  | 'Delivered';

export const SIMPLE_ORDER_STATUSES: readonly SimpleOrderStatus[] = [
  'Order Received',
  'Processing / Ready for Delivery',
  'Delivered',
] as const;

export type SimpleRepairStatus = 'Started' | 'Completed';

export const SIMPLE_REPAIR_STATUSES: readonly SimpleRepairStatus[] = [
  'Started',
  'Completed',
] as const;

export function toSimpleOrderStatus(raw?: string): SimpleOrderStatus {
  const s = String(raw || '').toLowerCase().trim();
  if (s.includes('deliv') || s.includes('complete') || s === 'done') {
    return 'Delivered';
  }
  if (
    s.includes('process') ||
    s.includes('ready') ||
    s.includes('dispatch') ||
    s.includes('transit') ||
    s.includes('packing')
  ) {
    return 'Processing / Ready for Delivery';
  }
  return 'Order Received';
}

export function toBackendFulfillmentStatus(
  simple: SimpleOrderStatus
): 'PENDING_CONFIRMATION' | 'PROCESSING' | 'DELIVERED' {
  switch (simple) {
    case 'Delivered':
      return 'DELIVERED';
    case 'Processing / Ready for Delivery':
      return 'PROCESSING';
    case 'Order Received':
    default:
      return 'PENDING_CONFIRMATION';
  }
}

export function toSimpleRepairStatus(raw?: string | number): SimpleRepairStatus {
  if (typeof raw === 'number') {
    return raw >= 3 ? 'Completed' : 'Started';
  }
  const s = String(raw || '').toLowerCase().trim();
  if (
    s.includes('complete') ||
    s.includes('handover') ||
    s.includes('done') ||
    s.includes('delivered') ||
    s.includes('closed') ||
    s.includes('invoiced')
  ) {
    return 'Completed';
  }
  return 'Started';
}

export function toBackendJobStatus(simple: SimpleRepairStatus): 'Received' | 'Handover' {
  return simple === 'Completed' ? 'Handover' : 'Received';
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
  orderStatus?: SimpleOrderStatus;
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
  clientIp?: string;
}

export interface HubSettings {
  businessName: string;
  supportPhone: string;
  supportEmail: string;
  whatsappPhone: string;
  headquartersAddress: string;
  gstin?: string;
  onlineSupportFee?: string;
  serviceAreas?: string;
  deviceBrands?: string;
  lowStockGlobalThreshold: number;
  maintenanceMode: boolean;
  announcementBanner?: string;
}

export interface HubCoverage {
  pincode: string;
  area: string;
  zone: 'West' | 'South' | 'East' | 'North' | 'Central';
  dispatchHub: string;
  eta: string;
  status: string;
}

export type RepairStatus =
  | 'Pending Dispatch'
  | 'Technician Assigned'
  | 'Device Received'
  | 'Diagnostics in Progress'
  | 'Awaiting Parts'
  | 'Quality Testing & QC'
  | 'Ready for Delivery'
  | 'Completed & Invoiced'
  | 'Completed & Closed'
  | 'Cancelled'
  | 'Rejected';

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
  serviceMode: 'pickup' | 'walkin' | 'online';
  hubLocation: string;
  address?: string;
  pincode: string;
  timeSlot: string;
  status: RepairStatus;
  statusStep: 1 | 2 | 3 | 4 | 5;
  assignedTechnician?: string;
  technicianPhone?: string;
  diagnosticNotes?: string;
}

export type DesktopQuoteStatus =
  | 'New'
  | 'Under Review'
  | 'Clarification Required'
  | 'Quotation Sent'
  | 'Approved'
  | 'Closed';

export type AssembledDesktopCategory =
  | 'office-business'
  | 'gaming-pc'
  | 'design-workstation'
  | 'bulk-corporate';

export interface DesktopQuotePayload {
  kind: 'desktop_quote';
  category?: AssembledDesktopCategory | string;
  budget?: string;
  primaryUsage: string;
  configPref: string;
  workloadTier: string;
  cpuBrand: string;
  cpuModel?: string;
  motherboard?: string;
  ramCapacity: string;
  ramType: string;
  primaryStorage: string;
  secondaryStorage?: string;
  gpuRequirement: string;
  gpuModel?: string;
  psu: string;
  cabinet: string;
  cooling: string;
  monitor: string;
  peripherals: string;
  connectivity: string;
  os: string;
  additionalSoftware?: string;
  quantity: number;
  warranty: string;
  delivery: string;
  requiredDate?: string;
  additionalNotes?: string;
  name: string;
  phone: string;
  email: string;
  company?: string;
  location: string;
  gst?: string;
  consent: boolean;
  website: '';
}

export interface AdminDesktopQuote {
  row: number;
  ref: string;
  received: string;
  status: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  location: string;
  primaryUsage: string;
  configPref: string;
  workloadTier?: string;
  quantity: string | number;
  cpu: string;
  motherboard: string;
  ram: string;
  primaryStorage: string;
  secondaryStorage: string;
  gpu: string;
  psu: string;
  cabinet: string;
  cooling: string;
  monitor: string;
  peripherals: string;
  connectivity: string;
  os: string;
  warranty: string;
  delivery: string;
  requiredDate: string;
  additionalNotes: string;
  gst: string;
  pdfStatus?: string;
  adminNotified?: string;
  customerNotified?: string;
  category?: string;
  budget?: string;
  adminNotificationStatus?: string;
  customerNotificationStatus?: string;

  // Extended schema alignment
  quoteId?: string;
  customerName?: string;
  companyName?: string;
  useCase?: string;
  targetTier?: string;
  specialRequirements?: string;
  gstin?: string;
  adminNotes?: string;
  pdfDriveUrl?: string;
  updatedAt?: string;
  createdAt?: string;
  history?: Array<{ status: string; at: string | Date; by: string; note?: string }>;
  components?: Record<string, string>;

  // Legacy & shorthand aliases for flexible data mapping
  area?: string;
  qty?: string | number;
  time?: string;
  mobo?: string;
  ssd?: string;
  hdd?: string;
  case?: string;
  cooler?: string;
  wifi?: string;
  notes?: string;
}

export type { SiteSettings } from '../lib/content';
