import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { AuthTokens, LoginResponse, User, Note, Category } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const getTokens = (): AuthTokens | null => {
  if (typeof window === 'undefined') return null;
  const tokens = localStorage.getItem('tokens');
  return tokens ? JSON.parse(tokens) : null;
};

const setTokens = (tokens: AuthTokens): void => {
  localStorage.setItem('tokens', JSON.stringify(tokens));
};

const clearTokens = (): void => {
  localStorage.removeItem('tokens');
};

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const tokens = getTokens();
    if (tokens?.access) {
      config.headers.Authorization = `Bearer ${tokens.access}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const tokens = getTokens();
      
      if (tokens?.refresh) {
        try {
          const response = await axios.post<AuthTokens>(
            `${API_BASE_URL}/token/refresh/`,
            { refresh: tokens.refresh }
          );
          setTokens(response.data);
          originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
          return api(originalRequest);
        } catch (refreshError) {
          clearTokens();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: async (email: string, password: string): Promise<void> => {
    await api.post('/auth/register/', { email, password });
  },

  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login/', { email, password });
    setTokens({ access: response.data.access, refresh: response.data.refresh });
    return response.data;
  },

  logout: (): void => {
    clearTokens();
  },

  getMe: async (): Promise<User> => {
    const response = await api.get<User>('/auth/me/');
    return response.data;
  },

  isAuthenticated: (): boolean => {
    return !!getTokens()?.access;
  },
};

export const notesApi = {
  getAll: async (categoryId?: number): Promise<Note[]> => {
    const params = categoryId ? { category: categoryId } : {};
    const response = await api.get<Note[]>('/notes/', { params });
    return response.data;
  },

  getById: async (id: number): Promise<Note> => {
    const response = await api.get<Note>(`/notes/${id}/`);
    return response.data;
  },

  create: async (data: Partial<Note>): Promise<Note> => {
    const response = await api.post<Note>('/notes/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Note>): Promise<Note> => {
    const response = await api.patch<Note>(`/notes/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/notes/${id}/`);
  },

  getSummary: async (): Promise<{ total_notes: number; categories: Category[] }> => {
    const response = await api.get('/notes/summary/');
    return response.data;
  },
};

export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/notes/categories/');
    return response.data;
  },

  getById: async (id: number): Promise<Category> => {
    const response = await api.get<Category>(`/notes/categories/${id}/`);
    return response.data;
  },
};

export default api;
