import { RepairBooking, ProductItem, BlogPost } from '../data/mockData';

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

const STORAGE_KEY_DRIVE_STATE = 'itk_drive_cloud_state';

export const getInitialDriveCloudState = (): DriveCloudState => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_DRIVE_STATE);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Could not load drive cloud state', e);
  }

  return {
    isConnected: true,
    lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    connectedEmail: 'rachutinexit4545@gmail.com',
    cloudStorageUsedKb: 248.6,
    files: [
      {
        name: 'IT_Kingdom_Master_Database.json',
        fileId: 'drv-master-db-98412',
        sizeKb: 142.4,
        lastUpdated: 'Today, 10:45 AM',
        type: 'json',
      },
      {
        name: 'IT_Kingdom_Services_Tracker.csv',
        fileId: 'drv-sheet-svc-78190',
        sizeKb: 48.2,
        lastUpdated: 'Today, 10:45 AM',
        type: 'excel',
      },
      {
        name: 'IT_Kingdom_Sales_Hardware.csv',
        fileId: 'drv-sheet-sales-51024',
        sizeKb: 36.8,
        lastUpdated: 'Today, 10:45 AM',
        type: 'excel',
      },
      {
        name: 'IT_Kingdom_Blog_Repository.csv',
        fileId: 'drv-sheet-blog-39182',
        sizeKb: 21.2,
        lastUpdated: 'Today, 10:45 AM',
        type: 'excel',
      },
    ],
    auditLogs: [
      {
        id: 'log-init-1',
        timestamp: 'Today, 10:45 AM',
        action: 'SYNC',
        entity: 'SERVICE_TOKEN',
        details: 'Initial cloud database mirrored to Google Drive & Excel Sheets',
        syncedToDrive: true,
        syncedToExcel: true,
      },
    ],
  };
};

export const saveDriveCloudState = (state: DriveCloudState) => {
  try {
    localStorage.setItem(STORAGE_KEY_DRIVE_STATE, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save drive cloud state', e);
  }

  // Sync to backend if reachable
  const apiBase = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || '/api';
  fetch(`${apiBase}/drive/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  }).catch((err) => console.warn('Could not sync drive state to backend:', err));
};

// Export datasets to downloadable CSV for opening in Microsoft Excel / Google Sheets
export const exportToExcelCSV = (filename: string, rows: (string | number)[][]) => {
  const csvContent = rows
    .map((row) =>
      row
        .map((val) => {
          const stringVal = String(val ?? '').replace(/"/g, '""');
          return `"${stringVal}"`;
        })
        .join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Generate Services Excel rows
export const generateServicesExcelRows = (bookings: RepairBooking[]) => {
  const header = [
    'Token ID',
    'Created At',
    'Customer Name',
    'Phone',
    'Email',
    'Device Category',
    'Device Model',
    'Issue Type',
    'Status',
    'Service Mode',
    'Pincode',
    'Assigned Technician',
    'Estimated Cost',
    'Bench Notes',
  ];

  const data = bookings.map((b) => [
    b.id,
    b.createdAt,
    b.customerName,
    b.customerPhone,
    b.customerEmail || '',
    b.deviceCategory,
    b.deviceModel,
    b.issueType,
    b.status,
    b.serviceMode,
    b.pincode,
    b.assignedTechnician || '',
    b.estimatedCost || '',
    b.diagnosticNotes || '',
  ]);

  return [header, ...data];
};

// Generate Hardware Sales Excel rows
export const generateSalesExcelRows = (products: ProductItem[]) => {
  const header = [
    'Product ID',
    'Product Name',
    'Category',
    'Brand',
    'Price (INR)',
    'MRP (INR)',
    'Condition',
    'Warranty',
    'Hub Stock Location',
    'GST Rate (%)',
  ];

  const data = products.map((p) => [
    p.id,
    p.name,
    p.category,
    p.brand,
    p.price,
    p.mrp,
    p.condition,
    p.warranty,
    p.hubLocation,
    `${p.gstRate}%`,
  ]);

  return [header, ...data];
};

// Generate Blogs Excel rows
export const generateBlogExcelRows = (posts: BlogPost[]) => {
  const header = [
    'Article ID',
    'Title',
    'Category',
    'Author',
    'Author Role',
    'Date Published',
    'Read Time',
    'Excerpt',
    'Content Summary',
  ];

  const data = posts.map((p) => [
    p.id,
    p.title,
    p.category,
    p.author,
    p.authorRole,
    p.date,
    p.readTime,
    p.excerpt,
    p.content.join(' | '),
  ]);

  return [header, ...data];
};
