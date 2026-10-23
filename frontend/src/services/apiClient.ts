/**
 * IT Kingdom Bengaluru - Unified Full-Stack API Client
 */

const TOKEN_KEY = 'itk_admin_token';
const USER_KEY = 'itk_admin_user';

export function getAdminToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string, user?: any): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  } catch {}
}

export function clearAdminToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {}
}

export function getStoredAdminUser(): any | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');

  const token = getAdminToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(endpoint, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `HTTP error ${res.status}`);
  }

  return data;
}

// Public API methods
export async function submitBooking(payload: {
  customerName: string;
  phone: string;
  email?: string;
  address?: string;
  deviceType?: string;
  brandModel?: string;
  issueDescription: string;
  serviceType?: string;
}) {
  return request<{ success: boolean; tokenId: string; message: string; booking: any }>(
    '/api/bookings',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function trackToken(tokenId: string) {
  return request<{ success: boolean; data: any }>(
    `/api/bookings/track/${encodeURIComponent(tokenId)}`
  );
}

export async function submitDesktopQuote(payload: {
  customerName: string;
  phone: string;
  email: string;
  companyName?: string;
  location?: string;
  useCase?: string;
  budgetTier?: string;
  budgetRange?: string;
  quantity?: number;
  components?: Record<string, string>;
  specialRequirements?: string;
  gstin?: string;
}) {
  return request<{ success: boolean; quoteId: string; message: string; quote: any }>(
    '/api/desktop-quotes',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function submitLead(payload: {
  name: string;
  phone: string;
  email?: string;
  serviceCategory?: string;
  message: string;
  source?: string;
}) {
  return request<{ success: boolean; message: string; lead: any }>('/api/leads', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Admin API methods
export async function adminLogin(credentials: {
  email?: string;
  password?: string;
  googleCredential?: string;
}) {
  const res = await request<{
    success: boolean;
    token: string;
    user: { id?: string; email: string; role: string; name: string };
  }>('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

  if (res.token) {
    setAdminToken(res.token, res.user);
  }
  return res;
}

export async function fetchAdminMetrics() {
  return request<{ success: boolean; metrics: any }>('/api/admin/metrics');
}

export async function fetchAdminBookings(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
} = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.search) query.set('search', params.search);
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));

  return request<{
    success: boolean;
    items: any[];
    total: number;
    page: number;
    totalPages: number;
  }>(`/api/bookings/admin?${query.toString()}`);
}

export async function updateAdminBooking(
  id: string,
  updates: {
    status?: string;
    estimatedCost?: number;
    finalCost?: number;
    technicianNotes?: string;
    note?: string;
  }
) {
  return request<{ success: boolean; booking: any }>(`/api/bookings/admin/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function fetchAdminQuotes(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
} = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.search) query.set('search', params.search);
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));

  return request<{
    success: boolean;
    items: any[];
    total: number;
    page: number;
    totalPages: number;
  }>(`/api/desktop-quotes/admin?${query.toString()}`);
}

export async function updateAdminQuote(
  id: string,
  updates: {
    status?: string;
    estimatedTotal?: number;
    adminNotes?: string;
  }
) {
  return request<{ success: boolean; quote: any }>(`/api/desktop-quotes/admin/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function fetchAdminLeads(params: {
  status?: string;
  source?: string;
  search?: string;
  page?: number;
  limit?: number;
} = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.source) query.set('source', params.source);
  if (params.search) query.set('search', params.search);
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));

  return request<{
    success: boolean;
    items: any[];
    total: number;
    page: number;
    totalPages: number;
  }>(`/api/leads/admin?${query.toString()}`);
}

export async function updateAdminLead(
  id: string,
  updates: {
    status?: string;
    notes?: string;
  }
) {
  return request<{ success: boolean; lead: any }>(`/api/leads/admin/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function fetchNotifications() {
  return request<{ success: boolean; items: any[]; unreadCount: number }>('/api/notifications');
}

export async function markNotificationRead(id: string) {
  return request<{ success: boolean }>('/api/notifications/' + id + '/read', {
    method: 'PATCH',
  });
}

export async function markAllNotificationsRead() {
  return request<{ success: boolean }>('/api/notifications/mark-all-read', {
    method: 'POST',
  });
}

export async function createBenchJob(bookingId: string, benchNotes?: string, stage?: string) {
  return request<{ ok: boolean; success: boolean; booking: any; ref: string }>('/api/admin/bench-jobs', {
    method: 'POST',
    body: JSON.stringify({ bookingId, benchNotes, stage }),
  });
}

export async function fetchBenchJobs() {
  return request<{ ok: boolean; success: boolean; jobs: any[] }>('/api/admin/bench-jobs');
}

export async function fetchSyncStatus() {
  return request<any>('/api/admin/sync/status');
}

export async function pushSync() {
  return request<any>('/api/admin/sync/push', { method: 'POST' });
}

export async function pullSync() {
  return request<any>('/api/admin/sync/pull', { method: 'POST' });
}

export async function testSync() {
  return request<any>('/api/admin/sync/test', { method: 'POST' });
}

export async function testEmail(recipient?: string) {
  return request<any>('/api/admin/email/test', {
    method: 'POST',
    body: JSON.stringify({ recipient }),
  });
}

export async function checkBackendHealth() {
  return request<{ status: string; database: string; uptime: number }>('/api/health');
}
