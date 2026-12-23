const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const TOKEN_KEY = 'bloomyou_admin_token';

export function getAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
}

async function adminFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAdminToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined') {
      clearAdminToken();
      if (!window.location.pathname.startsWith('/admin/login')) {
        window.location.replace('/admin/login');
      }
    }
    throw new Error(json.message || `Request failed (${res.status})`);
  }

  return json as T;
}

export async function adminLoginApi(email: string, password: string) {
  return adminFetch<{ success: boolean; data: { token: string; expiresAt: string } }>(
    '/api/admin/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }
  );
}

export async function verifyAdminSession() {
  return adminFetch<{ success: boolean; data: { role: string } }>('/api/admin/me');
}

export interface AdminProduct {
  _id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  category: string;
  fragrance: string;
  availableSizes: string[];
  stock: number;
  sku: string;
  featured: boolean;
  bestseller: boolean;
  active: boolean;
  updatedAt: string;
}

export interface AdminStats {
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
  lowStockProducts: number;
  totalCategories: number;
  categoryBreakdown?: Array<{ name: string; count: number }>;
  recentProducts: AdminProduct[];
}

export async function fetchAdminStats() {
  return adminFetch<{ success: boolean; data: AdminStats }>('/api/admin/stats');
}

export async function fetchAdminProducts(params: {
  search?: string;
  category?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.category && params.category !== 'All') qs.set('category', params.category);
  if (params.status && params.status !== 'all') qs.set('status', params.status);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));

  return adminFetch<{
    success: boolean;
    data: AdminProduct[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>(`/api/admin/products?${qs.toString()}`);
}

export async function createAdminProduct(payload: Partial<AdminProduct>) {
  return adminFetch<{ success: boolean; data: AdminProduct }>('/api/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminProduct(id: string, payload: Partial<AdminProduct>) {
  return adminFetch<{ success: boolean; data: AdminProduct }>(`/api/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminProduct(id: string) {
  return adminFetch<{ success: boolean; message: string }>(`/api/products/${id}`, {
    method: 'DELETE',
  });
}

export async function uploadAdminImageApi(filename: string, dataUrl: string) {
  return adminFetch<{ success: boolean; data: { url: string } }>('/api/admin/upload', {
    method: 'POST',
    body: JSON.stringify({ filename, dataUrl }),
  });
}

export interface AdminCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  productCount: number;
}

export async function fetchAdminCategories() {
  return adminFetch<{ success: boolean; data: AdminCategory[] }>('/api/admin/categories');
}

export async function createAdminCategoryApi(name: string, description: string) {
  return adminFetch<{ success: boolean; data: AdminCategory }>('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  });
}

export async function updateAdminCategoryApi(
  id: string,
  name: string,
  description: string
) {
  return adminFetch<{ success: boolean; data: AdminCategory }>(
    `/api/admin/categories/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    }
  );
}

export async function deleteAdminCategoryApi(id: string) {
  return adminFetch<{ success: boolean; message: string }>(
    `/api/admin/categories/${id}`,
    {
      method: 'DELETE',
    }
  );
}
