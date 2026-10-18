import {
  RepairBooking,
  ProductItem,
  BlogPost,
  ServiceItem,
  HubCoverage,
  ReviewItem,
  INITIAL_BOOKINGS,
  PRODUCTS_DATA,
  BLOG_POSTS,
  SERVICES_DATA,
  HUB_COVERAGE,
  REVIEWS_DATA,
} from '../data/mockData';
import { DriveCloudState, getInitialDriveCloudState } from './driveCloudService';
import { getAdminCredentials, saveAdminCredentials as saveLocalAdminCredentials } from './adminAuthService';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

// Helper for safe fetch with JSON response
async function fetchJson<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });
    if (!res.ok) {
      console.warn(`[API] ${options?.method || 'GET'} ${url} returned status ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`[API] Connection failed for ${url}, using local fallback.`, err);
    return null;
  }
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

  // --- Bookings / Repair Tokens ---
  async getBookings(): Promise<RepairBooking[]> {
    const remote = await fetchJson<RepairBooking[]>('/bookings');
    if (remote && Array.isArray(remote)) {
      try {
        localStorage.setItem('itk_bookings', JSON.stringify(remote));
      } catch (e) {
        console.error(e);
      }
      return remote;
    }
    try {
      const saved = localStorage.getItem('itk_bookings');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BOOKINGS;
  },

  async getBookingById(id: string): Promise<RepairBooking | null> {
    const remote = await fetchJson<RepairBooking>(`/bookings/${encodeURIComponent(id)}`);
    if (remote) return remote;

    const all = await this.getBookings();
    return all.find((b) => b.id.toLowerCase() === id.toLowerCase()) || null;
  },

  async createBooking(booking: RepairBooking): Promise<RepairBooking> {
    const remote = await fetchJson<RepairBooking>('/bookings', {
      method: 'POST',
      body: JSON.stringify(booking),
    });
    return remote || booking;
  },

  async updateBooking(
    id: string,
    updates: Partial<RepairBooking>
  ): Promise<RepairBooking | null> {
    const remote = await fetchJson<RepairBooking>(`/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    return remote;
  },

  async deleteBooking(id: string): Promise<boolean> {
    const res = await fetchJson<{ success: boolean }>(`/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res?.success ?? true;
  },

  // --- Products ---
  async getProducts(): Promise<ProductItem[]> {
    const remote = await fetchJson<ProductItem[]>('/products');
    if (remote && Array.isArray(remote)) {
      try {
        localStorage.setItem('itk_products_data', JSON.stringify(remote));
      } catch (e) {
        console.error(e);
      }
      return remote;
    }
    try {
      const saved = localStorage.getItem('itk_products_data');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return PRODUCTS_DATA;
  },

  async createProduct(product: ProductItem): Promise<ProductItem> {
    const remote = await fetchJson<ProductItem>('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
    return remote || product;
  },

  async deleteProduct(id: string): Promise<boolean> {
    const res = await fetchJson<{ success: boolean }>(`/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res?.success ?? true;
  },

  // --- Blog Posts ---
  async getBlogPosts(): Promise<BlogPost[]> {
    const remote = await fetchJson<BlogPost[]>('/blogs');
    if (remote && Array.isArray(remote)) {
      try {
        localStorage.setItem('itk_blog_posts', JSON.stringify(remote));
      } catch (e) {
        console.error(e);
      }
      return remote;
    }
    try {
      const saved = localStorage.getItem('itk_blog_posts');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return BLOG_POSTS;
  },

  async createBlogPost(post: BlogPost): Promise<BlogPost> {
    const remote = await fetchJson<BlogPost>('/blogs', {
      method: 'POST',
      body: JSON.stringify(post),
    });
    return remote || post;
  },

  async updateBlogPost(post: BlogPost): Promise<BlogPost> {
    const remote = await fetchJson<BlogPost>(`/blogs/${encodeURIComponent(post.id)}`, {
      method: 'PUT',
      body: JSON.stringify(post),
    });
    return remote || post;
  },

  async deleteBlogPost(id: string): Promise<boolean> {
    const res = await fetchJson<{ success: boolean }>(`/blogs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res?.success ?? true;
  },

  // --- Services, Coverage, Reviews ---
  async getServices(): Promise<ServiceItem[]> {
    const remote = await fetchJson<ServiceItem[]>('/services');
    return remote && Array.isArray(remote) ? remote : SERVICES_DATA;
  },

  async getCoverage(): Promise<HubCoverage[]> {
    const remote = await fetchJson<HubCoverage[]>('/coverage');
    return remote && Array.isArray(remote) ? remote : HUB_COVERAGE;
  },

  async getReviews(): Promise<ReviewItem[]> {
    const remote = await fetchJson<ReviewItem[]>('/reviews');
    return remote && Array.isArray(remote) ? remote : REVIEWS_DATA;
  },

  // --- Contact Inquiries ---
  async submitContact(data: {
    name: string;
    phone: string;
    inquiryType: string;
    message: string;
  }): Promise<{ success: boolean; message: string }> {
    const remote = await fetchJson<{ success: boolean; message: string }>('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return remote || { success: true, message: 'Inquiry saved locally.' };
  },

  // --- Orders & Cart Checkout ---
  async submitOrder(orderData: {
    customerName: string;
    customerPhone: string;
    address: string;
    items: any[];
    subtotal: number;
    gstAmount: number;
    totalAmount: number;
  }): Promise<{ success: boolean; orderId: string; message: string }> {
    const remote = await fetchJson<{ success: boolean; orderId: string; message: string }>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
    return (
      remote || {
        success: true,
        orderId: `ITK-ORD-${Math.floor(10000 + Math.random() * 90000)}`,
        message: 'Order placed locally.',
      }
    );
  },

  // --- Admin Authentication ---
  async verifyAdminLogin(email: string, pass: string): Promise<boolean> {
    const remote = await fetchJson<{ authenticated: boolean }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: pass }),
    });
    if (remote && typeof remote.authenticated === 'boolean') {
      return remote.authenticated;
    }
    const current = getAdminCredentials();
    return email.trim().toLowerCase() === current.email.toLowerCase() && pass === current.passwordHash;
  },

  async saveAdminPassword(newPassword: string): Promise<boolean> {
    const remote = await fetchJson<{ success: boolean }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    });
    saveLocalAdminCredentials(newPassword);
    return remote?.success ?? true;
  },

  // --- Drive Cloud State & Sync ---
  async getDriveCloudState(): Promise<DriveCloudState> {
    const remote = await fetchJson<DriveCloudState>('/drive/state');
    if (remote) return remote;
    return getInitialDriveCloudState();
  },

  async syncDriveState(state: DriveCloudState): Promise<DriveCloudState> {
    const remote = await fetchJson<DriveCloudState>('/drive/sync', {
      method: 'POST',
      body: JSON.stringify(state),
    });
    return remote || state;
  },
};
