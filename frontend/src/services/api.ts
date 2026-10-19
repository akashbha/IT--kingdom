import {
  RepairBooking,
  ProductItem,
  BlogPost,
  ServiceItem,
  HubCoverage,
  ReviewItem,
  StockMovement,
  LeadItem,
  Quotation,
  Order,
  CustomerProfile,
  AdminAuditLog,
  HubSettings,
  INITIAL_BOOKINGS,
  PRODUCTS_DATA,
  BLOG_POSTS,
  SERVICES_DATA,
  HUB_COVERAGE,
  REVIEWS_DATA,
} from '../data/mockData';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'itk_admin_token';

export function getStoredAdminToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string, remember: boolean = true): void {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
    if (remember) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch (err) {
    console.warn('Could not store admin token:', err);
  }
}

export function clearStoredAdminToken(): void {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
  } catch (err) {
    console.warn('Could not clear admin token:', err);
  }
}

// Helper for safe fetch with JSON response
async function fetchJson<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const token = getStoredAdminToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options?.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      headers['x-admin-token'] = token;
    }

    const res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      console.warn(`[API] ${options?.method || 'GET'} ${url} returned status ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`[API] Connection failed for ${url}:`, err);
    return null;
  }
}

// Strict mutation helper that surfaces errors and enforces backend persistence
async function sendMutation<T>(url: string, options: RequestInit): Promise<T> {
  const token = getStoredAdminToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['x-admin-token'] = token;
  }

  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const errMessage = data?.error || data?.message || `Request failed with HTTP status ${res.status}`;
    throw new Error(errMessage);
  }

  return data as T;
}

export const api = {
  // Backend health check
  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/health`, { method: 'GET' });
      return res.ok;
    } catch {
      return false;
    }
  },

  // ==========================================
  // AUTHENTICATION
  // ==========================================
  async adminLogin(
    email: string,
    password: string,
    remember: boolean = true
  ): Promise<{ authenticated: boolean; token?: string; email?: string; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.authenticated && data.token) {
        setStoredAdminToken(data.token, remember);
        return { authenticated: true, token: data.token, email: data.email };
      }
      return { authenticated: false, error: data.error || 'Authentication failed' };
    } catch (err: any) {
      return { authenticated: false, error: err?.message || 'Network connection failed' };
    }
  },

  async adminVerifySession(): Promise<boolean> {
    const token = getStoredAdminToken();
    if (!token) return false;
    try {
      const res = await fetch(`${API_BASE}/auth/session`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-admin-token': token,
        },
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  async adminLogout(): Promise<void> {
    const token = getStoredAdminToken();
    if (token) {
      try {
        await fetch(`${API_BASE}/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore network error on logout
      }
    }
    clearStoredAdminToken();
  },

  async adminChangePassword(newPassword: string): Promise<{ success: boolean; message?: string; error?: string }> {
    const res = await fetchJson<{ success: boolean; message?: string; error?: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    });
    return res || { success: false, error: 'Could not update password' };
  },

  // ==========================================
  // DEDICATED ADMIN HUB ENDPOINTS
  // ==========================================
  async adminGetOverview(): Promise<any | null> {
    const res = await fetchJson<{ success: boolean; data: any }>('/admin/overview');
    return res?.data ?? null;
  },

  async adminGetAuditLogs(): Promise<AdminAuditLog[]> {
    const res = await fetchJson<AdminAuditLog[]>('/admin/audit-logs');
    return res || [];
  },

  async adminGetCustomers(): Promise<CustomerProfile[]> {
    const res = await fetchJson<CustomerProfile[]>('/admin/customers');
    return res || [];
  },

  async adminGetStockMovements(): Promise<StockMovement[]> {
    const res = await fetchJson<StockMovement[]>('/admin/inventory/movements');
    return res || [];
  },

  async adminAdjustStock(
    productId: string,
    delta: number,
    reason: StockMovement['reason'],
    notes: string
  ): Promise<{ success: boolean; product?: ProductItem; movement?: StockMovement } | null> {
    return await fetchJson('/admin/inventory/adjust', {
      method: 'POST',
      body: JSON.stringify({ productId, delta, reason, notes }),
    });
  },

  // Leads
  async adminGetLeads(): Promise<LeadItem[]> {
    const res = await fetchJson<LeadItem[]>('/admin/leads');
    return res || [];
  },

  async adminCreateLead(lead: Omit<LeadItem, 'id' | 'createdAt'>): Promise<LeadItem | null> {
    return await fetchJson<LeadItem>('/admin/leads', {
      method: 'POST',
      body: JSON.stringify(lead),
    });
  },

  async adminUpdateLead(id: string, updates: Partial<LeadItem>): Promise<LeadItem | null> {
    return await fetchJson<LeadItem>(`/admin/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async adminDeleteLead(id: string): Promise<boolean> {
    const res = await fetchJson<{ success: boolean }>(`/admin/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res?.success ?? false;
  },

  // Quotes
  async adminGetQuotes(): Promise<Quotation[]> {
    const res = await fetchJson<Quotation[]>('/admin/quotes');
    return res || [];
  },

  async adminCreateQuote(quote: Omit<Quotation, 'id' | 'createdAt'>): Promise<Quotation | null> {
    return await fetchJson<Quotation>('/admin/quotes', {
      method: 'POST',
      body: JSON.stringify(quote),
    });
  },

  async adminUpdateQuote(id: string, updates: Partial<Quotation>): Promise<Quotation | null> {
    return await fetchJson<Quotation>(`/admin/quotes/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async adminConvertQuoteToOrder(id: string): Promise<{ success: boolean; order?: Order } | null> {
    return await fetchJson(`/admin/quotes/${encodeURIComponent(id)}/convert`, {
      method: 'POST',
    });
  },

  async adminDeleteQuote(id: string): Promise<boolean> {
    const res = await fetchJson<{ success: boolean }>(`/admin/quotes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res?.success ?? false;
  },

  // Settings
  async adminGetSettings(): Promise<HubSettings | null> {
    return await fetchJson<HubSettings>('/admin/settings');
  },

  async adminUpdateSettings(settings: Partial<HubSettings>): Promise<HubSettings | null> {
    return await fetchJson<HubSettings>('/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(settings),
    });
  },

  // ==========================================
  // BOOKINGS / REPAIR TOKENS
  // ==========================================
  async getBookings(): Promise<RepairBooking[]> {
    const remote = await fetchJson<RepairBooking[]>('/bookings');
    if (remote && Array.isArray(remote)) {
      return remote;
    }
    return INITIAL_BOOKINGS;
  },

  async getBookingById(id: string, phone?: string): Promise<any | null> {
    const query = phone ? `?phone=${encodeURIComponent(phone)}` : '';
    const remote = await fetchJson<any>(`/bookings/${encodeURIComponent(id)}${query}`);
    return remote;
  },

  async createBooking(booking: Partial<RepairBooking>): Promise<RepairBooking> {
    return await sendMutation<RepairBooking>('/bookings', {
      method: 'POST',
      body: JSON.stringify(booking),
    });
  },

  async updateBooking(
    id: string,
    updates: Partial<RepairBooking>
  ): Promise<RepairBooking> {
    return await sendMutation<RepairBooking>(`/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async deleteBooking(id: string): Promise<boolean> {
    const res = await sendMutation<{ success: boolean }>(`/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  // ==========================================
  // PRODUCTS / HARDWARE CATALOG
  // ==========================================
  async getProducts(): Promise<ProductItem[]> {
    const remote = await fetchJson<ProductItem[]>('/products');
    if (remote && Array.isArray(remote)) {
      return remote;
    }
    return PRODUCTS_DATA;
  },

  async getProductById(id: string): Promise<ProductItem | null> {
    return await fetchJson<ProductItem>(`/products/${encodeURIComponent(id)}`);
  },

  async createProduct(product: Partial<ProductItem>): Promise<ProductItem> {
    return await sendMutation<ProductItem>('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  async updateProduct(id: string, updates: Partial<ProductItem>): Promise<ProductItem> {
    return await sendMutation<ProductItem>(`/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async deleteProduct(id: string): Promise<boolean> {
    const res = await sendMutation<{ success: boolean }>(`/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  // ==========================================
  // BLOG POSTS / CMS
  // ==========================================
  async getBlogPosts(): Promise<BlogPost[]> {
    const remote = await fetchJson<BlogPost[]>('/blogs');
    if (remote && Array.isArray(remote)) {
      return remote;
    }
    return BLOG_POSTS;
  },

  async getBlogPostBySlug(idOrSlug: string): Promise<BlogPost | null> {
    return await fetchJson<BlogPost>(`/blogs/${encodeURIComponent(idOrSlug)}`);
  },

  async createBlogPost(post: Partial<BlogPost>): Promise<BlogPost> {
    return await sendMutation<BlogPost>('/blogs', {
      method: 'POST',
      body: JSON.stringify(post),
    });
  },

  async updateBlogPost(post: BlogPost): Promise<BlogPost> {
    return await sendMutation<BlogPost>(`/blogs/${encodeURIComponent(post.id)}`, {
      method: 'PUT',
      body: JSON.stringify(post),
    });
  },

  async deleteBlogPost(id: string): Promise<boolean> {
    const res = await sendMutation<{ success: boolean }>(`/blogs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  // ==========================================
  // SERVICES CATALOG
  // ==========================================
  async getServices(): Promise<ServiceItem[]> {
    const remote = await fetchJson<ServiceItem[]>('/services');
    return remote && Array.isArray(remote) ? remote : SERVICES_DATA;
  },

  async getServiceById(id: string): Promise<ServiceItem | null> {
    return await fetchJson<ServiceItem>(`/services/${encodeURIComponent(id)}`);
  },

  async createService(service: Partial<ServiceItem>): Promise<ServiceItem> {
    return await sendMutation<ServiceItem>('/services', {
      method: 'POST',
      body: JSON.stringify(service),
    });
  },

  async updateService(id: string, updates: Partial<ServiceItem>): Promise<ServiceItem> {
    return await sendMutation<ServiceItem>(`/services/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async deleteService(id: string): Promise<boolean> {
    const res = await sendMutation<{ success: boolean }>(`/services/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  // ==========================================
  // SALES & ORDERS
  // ==========================================
  async getOrders(): Promise<Order[]> {
    const remote = await fetchJson<Order[]>('/orders');
    return remote || [];
  },

  async submitOrder(orderData: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    address: string;
    items: any[];
    subtotal: number;
    gstAmount: number;
    totalAmount: number;
    paymentStatus?: Order['paymentStatus'];
    fulfillmentStatus?: Order['fulfillmentStatus'];
    notes?: string;
  }): Promise<{ success: boolean; orderId: string; message: string; order?: Order }> {
    return await sendMutation<{ success: boolean; orderId: string; message: string; order?: Order }>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },

  async updateOrder(id: string, updates: Partial<Order>): Promise<Order> {
    return await sendMutation<Order>(`/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async deleteOrder(id: string): Promise<boolean> {
    const res = await sendMutation<{ success: boolean }>(`/orders/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  // ==========================================
  // COVERAGE & REVIEWS
  // ==========================================
  async getCoverage(): Promise<HubCoverage[]> {
    const remote = await fetchJson<HubCoverage[]>('/coverage');
    return remote && Array.isArray(remote) ? remote : HUB_COVERAGE;
  },

  async getReviews(): Promise<ReviewItem[]> {
    const remote = await fetchJson<ReviewItem[]>('/reviews');
    return remote && Array.isArray(remote) ? remote : REVIEWS_DATA;
  },

  // ==========================================
  // CONTACT INQUIRIES
  // ==========================================
  async submitContact(data: {
    name: string;
    phone: string;
    inquiryType: string;
    message: string;
  }): Promise<{ success: boolean; message: string; inquiry?: any }> {
    return await sendMutation<{ success: boolean; message: string; inquiry?: any }>('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
