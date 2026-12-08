// API Client for Shimoga Business Directory & SEO Platform
import { scaleImageDownToMaxSize } from './imageCompress';

const rawApiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const API_BASE_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('shimoga_token');
};

export const setAuthToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('shimoga_token', token);
  }
};

export const removeAuthToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('shimoga_token');
    localStorage.removeItem('shimoga_user');
  }
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;
  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Cannot connect to the API server. Please ensure the backend server is running on port 5000 and try again.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && endpoint !== '/auth/login') {
      removeAuthToken();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
    }
    const err = new Error(data.message || `Request failed with status ${response.status}`) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  return data as T;
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
  post: <T>(endpoint: string, body?: any) =>
    request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(endpoint: string, body?: any) =>
    request<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};

// Auth API Endpoints
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post<any>('/auth/login', credentials),
  register: (payload: any) =>
    api.post<any>('/auth/register', payload),
  getMe: () =>
    api.get<any>('/auth/me'),
  updateProfile: (data: any) =>
    api.put<any>('/auth/profile', data),
  changePassword: (data: any) =>
    api.put<any>('/auth/change-password', data),
  forgotPassword: (email: string) =>
    api.post<any>('/auth/forgot-password', { email }),
  resetPassword: (code: string, password: string) =>
    api.post<any>('/auth/reset-password', { code, password }),
};

// Business API Endpoints
export const businessAPI = {
  getAll: (params?: Record<string, string | number>) => {
    const query = params
      ? '?' +
        Object.entries(params)
          .filter(([_, v]) => v !== undefined && v !== '')
          .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
          .join('&')
      : '';
    return api.get<any>(`/businesses${query}`);
  },
  getFeatured: () =>
    api.get<any>('/businesses/featured'),
  getBySlug: (slug: string) =>
    api.get<any>(`/businesses/${slug}`),
  trackInteraction: (businessId: string, action: 'call' | 'whatsapp' | 'website' | 'directions' | 'view') =>
    request<any>(`/businesses/${businessId}/track`, {
      method: 'POST',
      body: JSON.stringify({ action }),
      keepalive: true,
    }),
  getMyDashboard: () =>
    api.get<any>('/businesses/my/dashboard'),
  updateMyProfile: (data: any) =>
    api.put<any>('/businesses/my/profile', data),
};

// Admin API Endpoints
export const adminAPI = {
  getDashboard: () =>
    api.get<any>('/admin/dashboard'),
  getBusinesses: (params?: Record<string, string | number>) => {
    const query = params
      ? '?' +
        Object.entries(params)
          .filter(([_, v]) => v !== undefined && v !== '')
          .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
          .join('&')
      : '';
    return api.get<any>(`/admin/businesses${query}`);
  },
  createBusiness: (data: any) =>
    api.post<any>('/admin/businesses', data),
  updateBusiness: (id: string, data: any) =>
    api.put<any>(`/admin/businesses/${id}`, data),
  updateCredentials: (id: string, data: any) =>
    api.put<any>(`/admin/businesses/${id}/credentials`, data),
  deleteBusiness: (id: string) =>
    api.delete<any>(`/admin/businesses/${id}`),
  getUsers: () =>
    api.get<any>('/admin/users'),
  getLeads: () =>
    api.get<any>('/admin/leads'),
  getActivityLogs: () =>
    api.get<any>('/admin/activity-logs'),
  createCategory: (data: any) =>
    api.post<any>('/admin/categories', data),
  updateCategory: (id: string, data: any) =>
    api.put<any>(`/admin/categories/${id}`, data),
  deleteCategory: (id: string) =>
    api.delete<any>(`/admin/categories/${id}`),
  createCity: (data: { name: string; district?: string; popularAreas?: string[] | string }) =>
    api.post<any>('/admin/cities', data),
  deleteCity: (id: string) =>
    api.delete<any>(`/admin/cities/${id}`),
  getBanners: () =>
    api.get<any>('/admin/banners'),
  createBanner: (data: any) =>
    api.post<any>('/admin/banners', data),
  updateBanner: (id: string, data: any) =>
    api.put<any>(`/admin/banners/${id}`, data),
  reorderBanners: (orderedIds: string[]) =>
    api.put<any>('/admin/banners/reorder', { orderedIds }),
  deleteBanner: (id: string) =>
    api.delete<any>(`/admin/banners/${id}`),
  getSubscriptionPlans: () =>
    api.get<any>('/admin/subscription-plans'),
  createSubscriptionPlan: (data: { durationValue: number; durationUnit: 'month' | 'year'; price: number }) =>
    api.post<any>('/admin/subscription-plans', data),
  updateSubscriptionPlan: (id: string, data: { durationValue: number; durationUnit: 'month' | 'year'; price: number }) =>
    api.put<any>(`/admin/subscription-plans/${id}`, data),
  deleteSubscriptionPlan: (id: string) =>
    api.delete<any>(`/admin/subscription-plans/${id}`),
  getLocalBrands: () =>
    api.get<any>('/admin/local-brands'),
  createLocalBrand: (data: any) =>
    api.post<any>('/admin/local-brands', data),
  updateLocalBrand: (id: string, data: any) =>
    api.put<any>(`/admin/local-brands/${id}`, data),
  deleteLocalBrand: (id: string) =>
    api.delete<any>(`/admin/local-brands/${id}`),
  backupBusinesses: () =>
    api.get<any>('/admin/businesses/backup'),
  importBusinesses: (businesses: any[], mode: 'skip' | 'upsert' = 'skip') =>
    api.post<any>('/admin/businesses/import', { businesses, mode }),
  clearData: (targets: string[]) =>
    api.post<any>('/admin/clear-data', { targets }),
};

// Categories & Cities & Leads & Reviews
export const categoryAPI = {
  getAll: () => api.get<any>('/categories'),
};

export const cityAPI = {
  getAll: () => api.get<any>('/cities'),
};

export const bannerAPI = {
  getAll: () => api.get<any>('/banners'),
};

export const localBrandAPI = {
  getAll: (city?: string) =>
    api.get<any>(`/local-brands${city ? `?city=${encodeURIComponent(city)}` : ''}`),
};

export const timeAPI = {
  getServerTime: () =>
    request<{ success: boolean; serverTimeMs: number; iso: string; timezone: string }>('/time', {
      method: 'GET',
      cache: 'no-store',
    }),
};

export const leadAPI = {
  submit: (leadData: {
    businessId: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    serviceNeeded?: string;
    message: string;
  }) => api.post<any>('/leads', leadData),
  getMyLeads: () => api.get<any>('/leads/my'),
};

export const reviewAPI = {
  submit: (reviewData: {
    businessId: string;
    name: string;
    rating: number;
    comment: string;
  }) => api.post<any>('/reviews', reviewData),
};

// Upload API Endpoints (Cloudinary)
export const uploadAPI = {
  uploadSingle: async (file: File, folder = 'general'): Promise<{ success: boolean; url: string; publicId?: string }> => {
    const scaledFile = await scaleImageDownToMaxSize(file);
    const token = getAuthToken();
    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('image', scaledFile);

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/upload/single`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.url) {
      throw new Error(data.message || `Upload failed with status ${response.status}`);
    }
    return data;
  },
  uploadMultiple: async (files: File[], folder = 'gallery'): Promise<{ success: boolean; urls: string[] }> => {
    const scaledFiles = await Promise.all(files.map((file) => scaleImageDownToMaxSize(file)));
    const token = getAuthToken();
    const formData = new FormData();
    formData.append('folder', folder);
    scaledFiles.forEach((file) => formData.append('images', file));

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/upload/multiple`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !Array.isArray(data.urls)) {
      throw new Error(data.message || `Upload failed with status ${response.status}`);
    }
    return data;
  },
};
